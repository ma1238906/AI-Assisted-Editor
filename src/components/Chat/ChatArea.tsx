import { useState, useRef } from 'react';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { useStore } from '../../lib/store';
import { sendMessage } from '../../lib/api';
import { Settings, PlusCircle } from 'lucide-react';

interface ChatAreaProps {
    onOpenSettings: () => void;
}

export function ChatArea({ onOpenSettings }: ChatAreaProps) {
    const { messages, addMessage, clearMessages, documentContent, setDocumentContent } = useStore();
    const [isLoading, setIsLoading] = useState(false);
    const abortControllerRef = useRef<AbortController | null>(null);

    const handleNewChat = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        clearMessages();
    };

    const SYSTEM_PROMPT = `You are an intelligent writing assistant embedded in a "Canvas" interface.
- On the left is the chat interface where you interact with the user.
- On the right is a rich text document editor.
- You have access to tools to READ and WRITE to this document.
- When the user asks you to write, draft, edit, or review a document, YOU MUST USE THE TOOLS to update the editor content directly. Do not just output the text in the chat.
- Use 'update_document' for creating new documents or major rewrites. You must provide the COMPLETE HTML content.
- Use 'edit_document' for minor changes (fixing typos, changing names, rewriting paragraphs). You must provide the EXACT target HTML to replace.
- Be helpful, concise, and professional.`;

    const handleSend = async (content: string) => {
        const userMsg = {
            id: Date.now().toString(),
            role: 'user' as const,
            content,
            timestamp: Date.now(),
        };
        addMessage(userMsg);
        setIsLoading(true);
        abortControllerRef.current = new AbortController();

        try {
            let currentMessages = [
                { role: 'system', content: SYSTEM_PROMPT },
                ...messages.concat(userMsg).map(m => ({ role: m.role, content: m.content }))
            ];

            // Loop for multi-turn tool calls
            while (true) {
                const response = await sendMessage(currentMessages);
                const reader = response.body?.getReader();
                const decoder = new TextDecoder();

                if (!reader) throw new Error('No reader');

                let aiContent = '';
                let toolCalls: any[] = [];

                // Create a placeholder message for the AI response
                const aiMsgId = Date.now().toString();
                addMessage({
                    id: aiMsgId,
                    role: 'assistant',
                    content: '',
                    timestamp: Date.now(),
                });

                let buffer = '';

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });
                    const lines = buffer.split('\n');
                    buffer = lines.pop() || ''; // Keep the last incomplete line in buffer

                    for (const line of lines) {
                        if (line.trim() === '') continue;
                        if (line.startsWith('data: ')) {
                            const dataStr = line.slice(6);
                            if (dataStr === '[DONE]') continue;

                            try {
                                const data = JSON.parse(dataStr);
                                const choice = data.choices[0];
                                const delta = choice.delta;

                                // Handle Content
                                if (delta.content) {
                                    aiContent += delta.content;
                                    // Update UI
                                    useStore.setState(state => ({
                                        messages: state.messages.map(m =>
                                            m.id === aiMsgId ? { ...m, content: aiContent } : m
                                        )
                                    }));
                                }

                                // Handle Tool Calls
                                if (delta.tool_calls) {
                                    for (const tc of delta.tool_calls) {
                                        if (tc.index !== undefined) {
                                            // Ensure array size
                                            while (toolCalls.length <= tc.index) {
                                                toolCalls.push({ id: '', type: 'function', function: { name: '', arguments: '' } });
                                            }
                                            const current = toolCalls[tc.index];
                                            if (tc.id) current.id = tc.id;
                                            if (tc.function?.name) current.function.name += tc.function.name;
                                            if (tc.function?.arguments) current.function.arguments += tc.function.arguments;
                                        }
                                    }
                                    // Update UI with tool calls
                                    useStore.setState(state => ({
                                        messages: state.messages.map(m =>
                                            m.id === aiMsgId ? { ...m, tool_calls: toolCalls } : m
                                        )
                                    }));
                                }
                            } catch (e) {
                                console.error('Error parsing stream chunk', e);
                            }
                        }
                    }
                }

                // Stream finished.
                // If we have tool calls, execute them.
                if (toolCalls.length > 0) {
                    // Append the AI's tool call request to history
                    currentMessages.push({
                        role: 'assistant',
                        content: aiContent, // Can be null/empty if only tool call
                        // @ts-ignore - OpenAI types are strict but we are constructing raw objects
                        tool_calls: toolCalls,
                    });

                    for (const toolCall of toolCalls) {
                        const functionName = toolCall.function.name;
                        const argsString = toolCall.function.arguments;
                        let args;
                        try {
                            args = JSON.parse(argsString);
                        } catch (e) {
                            console.error("Failed to parse tool arguments", e);
                            continue;
                        }

                        let result = '';
                        if (functionName === 'update_document') {
                            setDocumentContent(args.content);
                            result = 'Document updated successfully.';
                        } else if (functionName === 'edit_document') {
                            const currentContent = documentContent;
                            if (currentContent.includes(args.target_content)) {
                                // Generate a unique ID for the suggestion
                                const suggestionId = Math.random().toString(36).substring(7);

                                // Store the replacement content
                                useStore.getState().addSuggestion(suggestionId, args.replacement_content);

                                // Mark the target content in the document
                                const markedContent = `<mark data-suggestion-id="${suggestionId}" class="suggestion-pending">${args.target_content}</mark>`;
                                const newContent = currentContent.replace(args.target_content, markedContent);

                                setDocumentContent(newContent);
                                result = 'Suggestion added. The user will review the change in the editor.';
                            } else {
                                result = `Error: Target content not found. Please ensure 'target_content' matches exactly (including HTML tags). Current document content start: ${currentContent.substring(0, 100)}...`;
                            }
                        } else if (functionName === 'read_document') {
                            result = documentContent;
                        }

                        // Append tool result to history
                        currentMessages.push({
                            role: 'tool',
                            // @ts-ignore
                            tool_call_id: toolCall.id,
                            content: result,
                        });
                    }
                    // Loop continues to send tool results back to AI
                } else {
                    // No tool calls, we are done.
                    break;
                }
            }

        } catch (error: any) {
            if (error.name === 'AbortError') return;
            addMessage({
                id: (Date.now() + 1).toString(),
                role: 'system',
                content: `Error: ${error.message}`,
                timestamp: Date.now(),
            });
        } finally {
            setIsLoading(false);
            abortControllerRef.current = null;
        }
    };

    return (
        <div className="flex h-full flex-col bg-muted/30 border-r border-border/50 backdrop-blur-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/40 bg-background/50 backdrop-blur-md sticky top-0 z-10">
                <h2 className="font-semibold text-lg tracking-tight">Chat</h2>
                <div className="flex items-center gap-1">
                    <button
                        onClick={handleNewChat}
                        className="p-2 hover:bg-secondary/80 rounded-full transition-all duration-200 text-muted-foreground hover:text-foreground"
                        title="New Chat"
                    >
                        <PlusCircle className="h-5 w-5" />
                    </button>
                    <button
                        onClick={onOpenSettings}
                        className="p-2 hover:bg-secondary/80 rounded-full transition-all duration-200 text-muted-foreground hover:text-foreground"
                    >
                        <Settings className="h-5 w-5" />
                    </button>
                </div>
            </div>
            <MessageList messages={messages} isLoading={isLoading} />
            <div className="p-4 bg-gradient-to-t from-background via-background/80 to-transparent">
                <ChatInput onSend={handleSend} disabled={isLoading} />
            </div>
        </div>
    );
}

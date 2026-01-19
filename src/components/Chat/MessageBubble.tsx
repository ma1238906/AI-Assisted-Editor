import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { User, Bot, ChevronDown, ChevronRight, Brain, Wrench } from 'lucide-react';
import { cn } from '../../lib/utils';

interface MessageBubbleProps {
    role: 'user' | 'assistant' | 'system' | 'tool';
    content: string;
    tool_calls?: any[];
}

export function MessageBubble({ role, content, tool_calls }: MessageBubbleProps) {
    const isUser = role === 'user';
    const [isThinkingOpen, setIsThinkingOpen] = useState(true);

    // Parse <think> tags
    let thinkingContent = '';
    let mainContent = content;

    const completeThinkMatch = content.match(/<think>([\s\S]*?)<\/think>/);
    const partialThinkMatch = content.match(/^<think>([\s\S]*?)$/);

    if (completeThinkMatch) {
        thinkingContent = completeThinkMatch[1].trim();
        mainContent = content.replace(/<think>([\s\S]*?<\/think>)/, '').trim();
    } else if (partialThinkMatch) {
        // Streaming case: We have an opening tag but no closing tag yet
        thinkingContent = partialThinkMatch[1].trim();
        mainContent = ''; // Hide main content while thinking
    }

    // Don't render tool output messages (role='tool')
    if (role === 'tool') return null;

    // If it's an assistant message with NO content and NO tool calls, don't render (unless it's loading? but loading is handled by MessageList)
    // Actually, during streaming, content might be empty but tool_calls exist.
    if (role === 'assistant' && !content && (!tool_calls || tool_calls.length === 0)) return null;

    return (
        <div className={cn("flex w-full gap-4 p-4", isUser ? "flex-row-reverse" : "flex-row")}>
            <div className={cn(
                "flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-full border",
                isUser ? "bg-background" : "bg-primary text-primary-foreground"
            )}>
                {isUser ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
            </div>
            <div className={cn(
                "flex-1 space-y-2 overflow-hidden",
                isUser ? "text-right" : "text-left"
            )}>
                {thinkingContent && !isUser && (
                    <div className="mb-2 rounded-lg border bg-muted/50 overflow-hidden">
                        <button
                            onClick={() => setIsThinkingOpen(!isThinkingOpen)}
                            className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted/80 transition-colors"
                        >
                            <Brain className="h-3 w-3" />
                            Thinking Process
                            {isThinkingOpen ? <ChevronDown className="h-3 w-3 ml-auto" /> : <ChevronRight className="h-3 w-3 ml-auto" />}
                        </button>
                        {isThinkingOpen && (
                            <div className="px-3 py-2 text-sm text-muted-foreground border-t bg-muted/20 whitespace-pre-wrap">
                                {thinkingContent}
                            </div>
                        )}
                    </div>
                )}

                {tool_calls && tool_calls.length > 0 && (
                    <div className="flex flex-col gap-2 mb-2">
                        {tool_calls.map((tool, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary/50 px-3 py-2 rounded-md">
                                <Wrench className="h-4 w-4" />
                                <span>
                                    Using tool: <span className="font-mono text-xs">{tool.function.name}</span>
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {mainContent && (
                    <div className={cn(
                        "inline-block rounded-2xl px-4 py-3 text-sm",
                        isUser
                            ? "bg-secondary text-secondary-foreground rounded-tr-sm"
                            : "prose prose-neutral dark:prose-invert max-w-none bg-transparent p-0"
                    )}>
                        {isUser ? (
                            content
                        ) : (
                            <ReactMarkdown>{mainContent}</ReactMarkdown>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

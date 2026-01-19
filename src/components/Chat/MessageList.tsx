import { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';

interface Message {
    id: string;
    role: 'user' | 'assistant' | 'system' | 'tool';
    content: string;
    tool_calls?: any[];
}

interface MessageListProps {
    messages: Message[];
    isLoading?: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    return (
        <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="flex flex-col gap-2 py-4">
                {messages.map((msg) => (
                    <MessageBubble key={msg.id} role={msg.role} content={msg.content} tool_calls={msg.tool_calls} />
                ))}
                {isLoading && (
                    <div className="flex w-full gap-4 p-4">
                        <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-full border bg-primary text-primary-foreground">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                        </div>
                        <div className="flex items-center">
                            <span className="text-sm text-muted-foreground">Thinking...</span>
                        </div>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>
        </div>
    );
}

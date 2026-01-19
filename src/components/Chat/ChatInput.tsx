import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ChatInputProps {
    onSend: (content: string) => void;
    disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
    const [input, setInput] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const adjustHeight = () => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    };

    useEffect(() => {
        adjustHeight();
    }, [input]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const handleSubmit = () => {
        if (!input.trim() || disabled) return;
        onSend(input);
        setInput('');
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
    };

    return (
        <div className="p-4 bg-background border-t">
            <div className="relative flex items-end gap-2 bg-secondary/50 rounded-3xl p-2 border border-transparent focus-within:border-ring/20 focus-within:bg-background transition-all">
                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask anything..."
                    className="flex-1 max-h-[200px] min-h-[44px] w-full resize-none bg-transparent px-4 py-3 text-sm focus:outline-none placeholder:text-muted-foreground"
                    rows={1}
                    disabled={disabled}
                />
                <button
                    onClick={handleSubmit}
                    disabled={!input.trim() || disabled}
                    className={cn(
                        "h-10 w-10 flex items-center justify-center rounded-full transition-all",
                        input.trim() && !disabled
                            ? "bg-primary text-primary-foreground hover:bg-primary/90"
                            : "bg-muted text-muted-foreground cursor-not-allowed"
                    )}
                >
                    <ArrowUp className="h-5 w-5" />
                </button>
            </div>
            <div className="text-xs text-center text-muted-foreground mt-2">
                AI 也会犯错，所以请仔细检查 AI 的回答。
            </div>
        </div>
    );
}

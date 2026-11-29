import { useEffect, useRef, useState } from 'react';
import { Download, FileText, ChevronDown } from 'lucide-react';
import { useStore } from '../../lib/store';
import { cn } from '../../lib/utils';

export function Header() {
    const { documentTitle, setDocumentTitle, documentContent } = useStore();
    const [exportOpen, setExportOpen] = useState(false);
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const exportMenuRef = useRef<HTMLDivElement>(null);

    // Close the export menu when clicking outside of it.
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
                setExportOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleExport = async (format: 'docx' | 'markdown') => {
        setExportOpen(false);
        try {
            if (format === 'docx') {
                const { exportToDocx } = await import('../../lib/docx-exporter');
                await exportToDocx(documentContent, documentTitle);
            } else {
                const { exportToMarkdown } = await import('../../lib/markdown-exporter');
                await exportToMarkdown(documentContent, documentTitle);
            }
        } catch (error) {
            console.error('Failed to export document:', error);
            alert('Failed to export document. Please try again.');
        }
    };

    return (
        <div className="flex items-center justify-between px-6 py-3 border-b bg-background">
            <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                <div
                    className={cn(
                        "rounded-md border px-2 py-0.5 -ml-1 transition-all duration-200",
                        isEditingTitle
                            ? "border-primary/50 bg-secondary/50 ring-2 ring-primary/20"
                            : "border-transparent hover:border-border/60"
                    )}
                >
                    <input
                        type="text"
                        value={documentTitle}
                        onChange={(e) => setDocumentTitle(e.target.value)}
                        onFocus={() => setIsEditingTitle(true)}
                        onBlur={() => setIsEditingTitle(false)}
                        className="text-lg font-medium bg-transparent border-none focus:outline-none focus:ring-0 placeholder:text-muted-foreground w-full min-w-[160px]"
                        placeholder="Untitled Document"
                    />
                </div>
            </div>
            <div className="relative flex items-center gap-2" ref={exportMenuRef}>
                <button
                    onClick={() => setExportOpen((open) => !open)}
                    className={cn(
                        "flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                        exportOpen
                            ? "text-foreground bg-secondary"
                            : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    )}
                >
                    <Download className="h-4 w-4" />
                    Export
                    <ChevronDown className="h-3.5 w-3.5" />
                </button>
                {exportOpen && (
                    <div className="absolute right-0 top-full mt-1 w-48 rounded-lg border border-border/60 bg-background shadow-lg py-1 z-50">
                        <button
                            onClick={() => handleExport('docx')}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-secondary transition-colors"
                        >
                            Word (.docx)
                        </button>
                        <button
                            onClick={() => handleExport('markdown')}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-secondary transition-colors"
                        >
                            Markdown (.md)
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

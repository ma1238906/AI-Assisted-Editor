import { Download, FileText } from 'lucide-react';
import { useStore } from '../../lib/store';

export function Header() {
    const { documentTitle, setDocumentTitle, documentContent } = useStore();

    const handleExport = async () => {
        try {
            const { exportToDocx } = await import('../../lib/docx-exporter');
            await exportToDocx(documentContent, documentTitle);
        } catch (error) {
            console.error('Failed to export DOCX:', error);
            alert('Failed to export document. Please try again.');
        }
    };

    return (
        <div className="flex items-center justify-between px-6 py-3 border-b bg-background">
            <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-primary" />
                <input
                    type="text"
                    value={documentTitle}
                    onChange={(e) => setDocumentTitle(e.target.value)}
                    className="text-lg font-medium bg-transparent border-none focus:outline-none focus:ring-0 placeholder:text-muted-foreground"
                    placeholder="Untitled Document"
                />
            </div>
            <div className="flex items-center gap-2">
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary rounded-md transition-colors"
                >
                    <Download className="h-4 w-4" />
                    Export
                </button>
            </div>
        </div>
    );
}

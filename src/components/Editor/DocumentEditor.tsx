import { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { Toolbar } from './Toolbar';
import { useStore } from '../../lib/store';
import { SuggestionMark } from './SuggestionMark';
import { Check, X } from 'lucide-react';

export function DocumentEditor() {
    const { documentContent, setDocumentContent, suggestions, removeSuggestion, addSuggestion } = useStore();
    const [editValue, setEditValue] = useState('');
    const [activeSuggestionId, setActiveSuggestionId] = useState<string | null>(null);

    const editor = useEditor({
        extensions: [
            StarterKit,
            Placeholder.configure({
                placeholder: 'Start writing...',
            }),
            SuggestionMark,
        ],
        content: documentContent,
        editorProps: {
            attributes: {
                class: 'editor-content prose prose-neutral dark:prose-invert max-w-3xl mx-auto focus:outline-none min-h-[calc(100vh-200px)] py-12 px-8',
            },
        },
        onUpdate: ({ editor }) => {
            setDocumentContent(editor.getHTML());
        },
        onSelectionUpdate: ({ editor }) => {
            const { from } = editor.state.selection;
            if (editor.isActive('suggestion')) {
                const node = editor.state.doc.nodeAt(from);
                if (node) {
                    const mark = node.marks.find(m => m.type.name === 'suggestion');
                    if (mark && mark.attrs.id) {
                        const id = mark.attrs.id;
                        if (activeSuggestionId !== id) {
                            setActiveSuggestionId(id);
                            setEditValue(suggestions[id] || '');
                        }
                        return;
                    }
                }
                const prevNode = editor.state.doc.nodeAt(from - 1);
                if (prevNode) {
                    const mark = prevNode.marks.find(m => m.type.name === 'suggestion');
                    if (mark && mark.attrs.id) {
                        const id = mark.attrs.id;
                        if (activeSuggestionId !== id) {
                            setActiveSuggestionId(id);
                            setEditValue(suggestions[id] || '');
                        }
                        return;
                    }
                }
            }
            setActiveSuggestionId(null);
        }
    });

    useEffect(() => {
        if (editor && documentContent) {
            const currentContent = editor.getHTML();
            if (currentContent !== documentContent) {
                editor.commands.setContent(documentContent);
            }
        }
    }, [documentContent, editor]);

    const handleAccept = () => {
        if (!editor || !activeSuggestionId) return;

        const { doc } = editor.state;
        let from = -1;
        let to = -1;

        doc.descendants((node, pos) => {
            const mark = node.marks.find(m => m.type.name === 'suggestion' && m.attrs.id === activeSuggestionId);
            if (mark) {
                if (from === -1) from = pos;
                to = pos + node.nodeSize;
            }
            return true;
        });

        if (from !== -1 && to !== -1) {
            editor.chain()
                .focus()
                .setTextSelection({ from, to })
                .unsetSuggestion()
                .insertContent(editValue)
                .run();

            removeSuggestion(activeSuggestionId);
            setActiveSuggestionId(null);
        }
    };

    const handleReject = () => {
        if (!editor || !activeSuggestionId) return;

        const { doc } = editor.state;
        let from = -1;
        let to = -1;

        doc.descendants((node, pos) => {
            const mark = node.marks.find(m => m.type.name === 'suggestion' && m.attrs.id === activeSuggestionId);
            if (mark) {
                if (from === -1) from = pos;
                to = pos + node.nodeSize;
            }
            return true;
        });

        if (from !== -1 && to !== -1) {
            editor.chain()
                .focus()
                .setTextSelection({ from, to })
                .unsetSuggestion()
                .run();

            removeSuggestion(activeSuggestionId);
            setActiveSuggestionId(null);
        }
    };

    return (
        <div className="flex flex-col h-full bg-muted/10 relative">
            <Toolbar editor={editor} />
            <div className="flex-1 flex justify-center overflow-hidden pb-8">
                <div className="w-full max-w-4xl bg-background shadow-sm border-x border-border/40 flex flex-col h-full relative">
                    <div className="flex-1 overflow-y-auto custom-scrollbar relative">
                        <EditorContent editor={editor} />
                    </div>

                    {/* Suggestion Review Panel */}
                    {editor && activeSuggestionId && (
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-2xl bg-background/95 backdrop-blur-md border border-border rounded-xl shadow-2xl p-4 z-50 animate-in slide-in-from-bottom-5 fade-in duration-200">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-xs font-semibold uppercase tracking-wider text-primary">Review Suggestion</span>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleReject}
                                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                                    >
                                        <X className="h-4 w-4" /> Reject
                                    </button>
                                    <button
                                        onClick={handleAccept}
                                        className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 rounded-md shadow-sm transition-colors"
                                    >
                                        <Check className="h-4 w-4" /> Accept
                                    </button>
                                </div>
                            </div>
                            <textarea
                                value={editValue}
                                onChange={(e) => {
                                    setEditValue(e.target.value);
                                    addSuggestion(activeSuggestionId, e.target.value);
                                }}
                                className="w-full p-3 text-sm bg-muted/30 border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 min-h-[80px] resize-none font-mono"
                                placeholder="Edit the suggestion here..."
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

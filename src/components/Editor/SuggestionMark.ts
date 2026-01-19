import { Mark, mergeAttributes } from '@tiptap/core';

export interface SuggestionOptions {
    HTMLAttributes: Record<string, any>;
}

declare module '@tiptap/core' {
    interface Commands<ReturnType> {
        suggestion: {
            setSuggestion: (id: string) => ReturnType;
            unsetSuggestion: () => ReturnType;
        };
    }
}

export const SuggestionMark = Mark.create<SuggestionOptions>({
    name: 'suggestion',

    addOptions() {
        return {
            HTMLAttributes: {},
        };
    },

    addAttributes() {
        return {
            id: {
                default: null,
                parseHTML: (element) => element.getAttribute('data-suggestion-id'),
                renderHTML: (attributes) => {
                    if (!attributes.id) {
                        return {};
                    }
                    return {
                        'data-suggestion-id': attributes.id,
                    };
                },
            },
        };
    },

    parseHTML() {
        return [
            {
                tag: 'mark.suggestion-pending',
            },
        ];
    },

    renderHTML({ HTMLAttributes }) {
        return ['mark', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, { class: 'suggestion-pending' }), 0];
    },

    addCommands() {
        return {
            setSuggestion:
                (id) =>
                    ({ commands }) => {
                        return commands.setMark(this.name, { id });
                    },
            unsetSuggestion:
                () =>
                    ({ commands }) => {
                        return commands.unsetMark(this.name);
                    },
        };
    },
});

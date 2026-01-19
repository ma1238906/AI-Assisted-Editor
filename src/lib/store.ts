import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Message {
    id: string;
    role: 'user' | 'assistant' | 'system' | 'tool';
    content: string;
    tool_calls?: any[];
    timestamp: number;
}

interface AppState {
    // Settings
    apiKey: string;
    apiUrl: string;
    model: string;
    setApiKey: (key: string) => void;
    setApiUrl: (url: string) => void;
    setModel: (model: string) => void;

    // Chat
    messages: Message[];
    addMessage: (message: Message) => void;
    clearMessages: () => void;

    // Editor
    documentTitle: string;
    setDocumentTitle: (title: string) => void;
    documentContent: string;
    setDocumentContent: (content: string) => void;

    // Suggestions
    suggestions: Record<string, string>;
    addSuggestion: (id: string, content: string) => void;
    removeSuggestion: (id: string) => void;
}

export const useStore = create<AppState>()(
    persist(
        (set) => ({
            apiKey: '',
            apiUrl: 'https://api.openai.com/v1',
            model: 'gpt-4o',
            setApiKey: (apiKey) => set({ apiKey }),
            setApiUrl: (apiUrl) => set({ apiUrl }),
            setModel: (model) => set({ model }),

            messages: [],
            addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
            clearMessages: () => set({ messages: [] }),

            documentTitle: 'Untitled Document',
            setDocumentTitle: (documentTitle) => set({ documentTitle }),
            documentContent: '',
            setDocumentContent: (documentContent) => set({ documentContent }),

            suggestions: {},
            addSuggestion: (id, content) => set((state) => ({ suggestions: { ...state.suggestions, [id]: content } })),
            removeSuggestion: (id) => set((state) => {
                const newSuggestions = { ...state.suggestions };
                delete newSuggestions[id];
                return { suggestions: newSuggestions };
            }),
        }),
        {
            name: 'gemini-canvas-storage',
        }
    )
);

import { useStore } from './store';

export const TOOLS = [
    {
        type: 'function',
        function: {
            name: 'update_document',
            description: 'Overwrite the ENTIRE content of the document editor. WARNING: This does not append or patch. You MUST first use read_document to get the current content, then combine it with your changes, and provide the FULL HTML content here. Failure to do so will delete the user\'s existing work.',
            parameters: {
                type: 'object',
                properties: {
                    content: {
                        type: 'string',
                        description: 'The FULL HTML content to replace the document with. Must include all existing content you wish to keep.',
                    },
                },
                required: ['content'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'edit_document',
            description: 'Replace a specific section of the document content. Use this for minor edits, corrections, or updates. You must provide the EXACT HTML content to be replaced.',
            parameters: {
                type: 'object',
                properties: {
                    target_content: {
                        type: 'string',
                        description: 'The exact HTML content to find in the document. This must match character-for-character, including tags and whitespace.',
                    },
                    replacement_content: {
                        type: 'string',
                        description: 'The new HTML content to replace the target content with.',
                    },
                },
                required: ['target_content', 'replacement_content'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'read_document',
            description: 'Read the current content of the document editor.',
            parameters: {
                type: 'object',
                properties: {},
            },
        },
    },
];

export async function sendMessage(messages: any[]) {
    const { apiKey, apiUrl, model } = useStore.getState();

    if (!apiKey) {
        throw new Error('API Key is missing. Please configure it in settings.');
    }

    const response = await fetch(`${apiUrl}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model,
            messages,
            tools: TOOLS,
            stream: true,
        }),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: { message: response.statusText } }));
        throw new Error(error.error?.message || 'Failed to send message');
    }

    return response;
}

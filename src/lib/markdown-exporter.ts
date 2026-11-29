import { saveAs } from 'file-saver';
import { htmlToMarkdown } from './html-to-markdown';

/**
 * Export the document HTML content as a Markdown file.
 */
export const exportToMarkdown = (htmlContent: string, title: string) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');

    const markdown = htmlToMarkdown(doc.body);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    saveAs(blob, `${title || 'document'}.md`);
};

import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';

export const exportToDocx = async (htmlContent: string, title: string) => {
    // Create a temporary DOM element to parse HTML
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');
    const body = doc.body;

    const children: (Paragraph)[] = [];

    // Helper to process nodes
    const processNode = (node: Node): Paragraph | null => {
        if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as HTMLElement;
            const tagName = element.tagName.toLowerCase();

            // Handle Headings
            if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName)) {
                const level = parseInt(tagName.charAt(1));
                return new Paragraph({
                    text: element.textContent || '',
                    heading: HeadingLevel[`HEADING_${level}` as keyof typeof HeadingLevel],
                    spacing: { after: 200, before: 200 },
                });
            }

            // Handle Paragraphs
            if (tagName === 'p') {
                const textRuns: TextRun[] = [];
                element.childNodes.forEach(child => {
                    if (child.nodeType === Node.TEXT_NODE) {
                        textRuns.push(new TextRun({ text: child.textContent || '' }));
                    } else if (child.nodeType === Node.ELEMENT_NODE) {
                        const childEl = child as HTMLElement;
                        const childTag = childEl.tagName.toLowerCase();
                        const text = childEl.textContent || '';

                        if (childTag === 'strong' || childTag === 'b') {
                            textRuns.push(new TextRun({ text, bold: true }));
                        } else if (childTag === 'em' || childTag === 'i') {
                            textRuns.push(new TextRun({ text, italics: true }));
                        } else if (childTag === 'code') {
                            textRuns.push(new TextRun({ text, font: "Courier New" }));
                        } else {
                            textRuns.push(new TextRun({ text }));
                        }
                    }
                });

                return new Paragraph({
                    children: textRuns,
                    indent: { firstLine: 720 }, // 0.5 inch indent (approx 2em)
                    spacing: { after: 200 },
                    alignment: AlignmentType.JUSTIFIED,
                });
            }

            // Handle Lists (Basic support)
            if (tagName === 'ul' || tagName === 'ol') {
                // We can't return a single paragraph for a list, this is a limitation of this simple parser.
                // For now, we will just extract text. A robust parser would recurse.
                // Let's just skip complex nesting for this MVP and focus on paragraphs/headings.
            }
        }
        return null;
    };

    // Iterate over top-level elements
    body.childNodes.forEach(node => {
        const paragraph = processNode(node);
        if (paragraph) {
            children.push(paragraph);
        }
    });

    // Create document
    const docx = new Document({
        sections: [{
            properties: {},
            children: children,
        }],
    });

    // Generate and save
    const blob = await Packer.toBlob(docx);
    saveAs(blob, `${title || 'document'}.docx`);
};

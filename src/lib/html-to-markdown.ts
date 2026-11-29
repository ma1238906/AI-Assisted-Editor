/**
 * Convert an HTML DOM (parsed from TipTap output) into Markdown.
 * Pure function — no side effects, so it can be unit-tested in isolation.
 */
export function htmlToMarkdown(body: HTMLElement): string {
    const blocks: string[] = [];
    body.childNodes.forEach((node) => {
        const text = nodeToMarkdown(node);
        if (text.trim()) {
            blocks.push(text.trim());
        }
    });
    return blocks.join('\n\n');
}

// Convert a single node (may be a block-level or inline element).
function nodeToMarkdown(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent || '';
        return text.trim() ? text : '';
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
        return '';
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const inline = Array.from(el.childNodes).map((child) => inlineToMarkdown(child)).join('');

    switch (tag) {
        case 'h1': return `# ${inline}`;
        case 'h2': return `## ${inline}`;
        case 'h3': return `### ${inline}`;
        case 'h4': return `#### ${inline}`;
        case 'h5': return `##### ${inline}`;
        case 'h6': return `###### ${inline}`;
        case 'p':
        case 'div':
            return inline;
        case 'blockquote':
            return inline.split('\n').map((line) => `> ${line}`).join('\n');
        case 'pre': {
            const code = el.textContent?.replace(/\n$/, '') || '';
            return '```\n' + code + '\n```';
        }
        case 'ul': return listToMarkdown(el, false);
        case 'ol': return listToMarkdown(el, true);
        default: return inlineToMarkdown(el);
    }
}

// Convert inline content (text and inline elements).
function inlineToMarkdown(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent || '';
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
        return '';
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const inner = Array.from(el.childNodes).map((child) => inlineToMarkdown(child)).join('');

    switch (tag) {
        case 'strong':
        case 'b':
            return `**${inner}**`;
        case 'em':
        case 'i':
            return `*${inner}*`;
        case 'code':
            return `\`${inner}\``;
        case 'a': {
            const href = el.getAttribute('href');
            return href ? `[${inner}](${href})` : inner;
        }
        case 'br':
            return '  \n';
        case 's':
        case 'strike':
        case 'del':
            return `~~${inner}~~`;
        // Elements that carry no markdown meaning (spans, suggestion marks, etc.)
        case 'span':
        case 'mark':
        default:
            return inner;
    }
}

// Convert a <ul>/<ol> list, including nested lists.
function listToMarkdown(list: HTMLElement, ordered: boolean): string {
    let result = '';
    const items = Array.from(list.children).filter(
        (child) => child.tagName?.toLowerCase() === 'li'
    );

    items.forEach((liEl, index) => {
        const li = liEl as HTMLElement;
        let content = '';

        Array.from(li.childNodes).forEach((child) => {
            if (child.nodeType === Node.ELEMENT_NODE) {
                const tag = (child as HTMLElement).tagName.toLowerCase();
                if (tag === 'ul' || tag === 'ol') {
                    // Nested list — indent each of its lines by two spaces.
                    content += '\n' + indentNested(listToMarkdown(child as HTMLElement, tag === 'ol'));
                } else {
                    content += inlineToMarkdown(child);
                }
            } else {
                content += inlineToMarkdown(child);
            }
        });

        const marker = ordered ? `${index + 1}. ` : '- ';
        result += `${marker}${content.trim()}\n`;
    });

    return result.trimEnd();
}

function indentNested(markdown: string): string {
    return markdown.split('\n').map((line) => `  ${line}`).join('\n');
}

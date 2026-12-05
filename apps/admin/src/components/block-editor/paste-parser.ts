import type { BlockNode, BlockType } from '@headless/core';

let blockCounter = 0;

export function createBlockId(): string {
  blockCounter += 1;
  return `blk_${Date.now()}_${blockCounter}_${Math.random().toString(36).slice(2, 7)}`;
}

export function makeBlock(type: BlockType, data: Record<string, unknown>): BlockNode {
  return {
    id: createBlockId(),
    type,
    data,
  };
}

function cleanText(text: string): string {
  return text
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Converts inline DOM nodes into clean text preserving inline markdown (`**bold**`, `*italic*`, `` `code` ``, `[text](url)`).
 */
function serializeInlineNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent || '';
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return '';
  }
  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  if (tag === 'br') return '\n';
  if (tag === 'img') return '';

  const inner = Array.from(el.childNodes).map(serializeInlineNode).join('');

  if (tag === 'strong' || tag === 'b') {
    const t = inner.trim();
    return t ? `**${t}**` : '';
  }
  if (tag === 'em' || tag === 'i') {
    const t = inner.trim();
    return t ? `*${t}*` : '';
  }
  if (tag === 'code' || tag === 'kbd' || tag === 'samp') {
    const t = inner.trim();
    return t ? `\`${t}\`` : '';
  }
  if (tag === 'a') {
    const href = el.getAttribute('href')?.trim();
    const t = inner.trim();
    if (href && t && !href.startsWith('javascript:')) {
      return `[${t}](${href})`;
    }
    return t;
  }

  return inner;
}

function detectCodeLanguage(el: HTMLElement | null, codeText: string): string {
  if (el) {
    const cls = `${el.className || ''} ${el.querySelector('code')?.className || ''}`;
    const langMatch = cls.match(/(?:language-|lang-)([a-zA-Z0-9_+-]+)/i);
    if (langMatch?.[1]) return langMatch[1].toLowerCase();
  }
  if (/^\s*(import|export|interface|type|const|let)\b/m.test(codeText)) return 'typescript';
  if (/^\s*(def |class |import |from .+ import )/m.test(codeText)) return 'python';
  if (/^\s*\{[\s\S]*"[\w-]+"\s*:/m.test(codeText)) return 'json';
  if (/^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE TABLE)\b/im.test(codeText)) return 'sql';
  if (/^\s*<(!DOCTYPE|html|div|section|p|h1)\b/i.test(codeText)) return 'html';
  return 'typescript';
}

function extractTableBlock(tableEl: HTMLTableElement): BlockNode | null {
  const headers: string[] = [];
  const rows: string[][] = [];

  const theadRows = Array.from(tableEl.querySelectorAll('thead tr'));
  const allRows = Array.from(tableEl.querySelectorAll('tr'));

  if (theadRows.length > 0) {
    const cells = Array.from(theadRows[0].querySelectorAll('th, td'));
    cells.forEach((c) => headers.push(cleanText(c.textContent || '')));
  } else if (allRows.length > 0) {
    const firstCells = Array.from(allRows[0].querySelectorAll('th, td'));
    if (firstCells.some((c) => c.tagName.toLowerCase() === 'th') || allRows.length > 1) {
      firstCells.forEach((c) => headers.push(cleanText(c.textContent || '')));
    }
  }

  const bodyRows = theadRows.length > 0
    ? Array.from(tableEl.querySelectorAll('tbody tr'))
    : allRows.slice(headers.length > 0 ? 1 : 0);

  for (const tr of bodyRows) {
    const cells = Array.from(tr.querySelectorAll('td, th')).map((c) =>
      cleanText(c.textContent || '')
    );
    if (cells.some((c) => c.length > 0)) {
      rows.push(cells);
    }
  }

  if (headers.length === 0 && rows.length === 0) return null;
  const colCount = Math.max(headers.length, ...rows.map((r) => r.length), 1);
  const normalizedHeaders =
    headers.length > 0
      ? Array.from({ length: colCount }, (_, i) => headers[i] || `Col ${i + 1}`)
      : Array.from({ length: colCount }, (_, i) => `Column ${i + 1}`);
  const normalizedRows = rows.map((r) =>
    Array.from({ length: colCount }, (_, i) => r[i] || '')
  );

  return makeBlock('table', {
    headers: normalizedHeaders,
    rows: normalizedRows,
  });
}

function walkHtmlNodes(nodes: NodeListOf<ChildNode> | ChildNode[], out: BlockNode[]): void {
  const nodeArr = Array.from(nodes);

  for (const node of nodeArr) {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = cleanText(node.textContent || '');
      if (txt) {
        // Check if text itself has multiple lines
        for (const para of txt.split(/\n{2,}/)) {
          const p = cleanText(para);
          if (p) out.push(makeBlock('paragraph', { text: p }));
        }
      }
      continue;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) continue;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    // Skip non-content tags
    if (['script', 'style', 'meta', 'link', 'noscript'].includes(tag)) continue;

    // 1. Headings H1 - H6
    const hMatch = tag.match(/^h([1-6])$/);
    if (hMatch) {
      const text = cleanText(el.textContent || '');
      if (text) {
        out.push(makeBlock('heading', { text, level: Number(hMatch[1]) }));
      }
      continue;
    }

    // 2. Horizontal Rule / Divider
    if (tag === 'hr') {
      out.push(makeBlock('divider', { style: 'solid', thickness: 1 }));
      continue;
    }

    // 3. Preformatted / Code block
    if (tag === 'pre') {
      const codeEl = el.querySelector('code');
      const rawCode = (codeEl ? codeEl.textContent : el.textContent) || '';
      const trimmed = rawCode.replace(/^\n+|\n+$/g, '');
      if (trimmed) {
        out.push(
          makeBlock('code', {
            code: trimmed,
            language: detectCodeLanguage(el, trimmed),
            filename: '',
            themeStyle: 'vscode',
            showLineNumbers: true,
          })
        );
      }
      continue;
    }

    // 4. Blockquote
    if (tag === 'blockquote') {
      const citeEl = el.querySelector('cite, footer');
      const author = citeEl ? cleanText(citeEl.textContent || '') : '';
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('cite, footer').forEach((c) => c.remove());
      const quoteText = cleanText(clone.textContent || '');
      if (quoteText) {
        out.push(
          makeBlock('quote', {
            quote: quoteText,
            author: author.replace(/^[-—]\s*/, ''),
            role: '',
          })
        );
      }
      continue;
    }

    // 5. Lists (UL / OL)
    if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(el.children)
        .filter((c) => c.tagName.toLowerCase() === 'li')
        .map((li) => cleanText(serializeInlineNode(li)))
        .filter(Boolean);
      if (items.length > 0) {
        out.push(
          makeBlock('list', {
            items,
            ordered: tag === 'ol',
          })
        );
      }
      continue;
    }

    // 6. Tables
    if (tag === 'table') {
      const tbl = extractTableBlock(el as HTMLTableElement);
      if (tbl) out.push(tbl);
      continue;
    }

    // 7. Figures & Images
    if (tag === 'figure') {
      const tbl = el.querySelector('table');
      if (tbl) {
        const tblBlock = extractTableBlock(tbl as HTMLTableElement);
        if (tblBlock) out.push(tblBlock);
        continue;
      }
      const img = el.querySelector('img');
      if (img) {
        const url = img.getAttribute('src') || img.getAttribute('data-src') || '';
        const alt = img.getAttribute('alt') || '';
        const caption = cleanText(el.querySelector('figcaption')?.textContent || '');
        if (url) {
          out.push(makeBlock('image', { url, alt, caption }));
        }
        continue;
      }
    }

    if (tag === 'img') {
      const url = el.getAttribute('src') || el.getAttribute('data-src') || '';
      const alt = el.getAttribute('alt') || '';
      if (url) {
        out.push(makeBlock('image', { url, alt, caption: '' }));
      }
      continue;
    }

    // 8. Iframes / Embeds
    if (tag === 'iframe') {
      const embedUrl = el.getAttribute('src') || '';
      if (embedUrl) {
        out.push(makeBlock('embed', { embedUrl, aspectRatio: '16/9' }));
      }
      continue;
    }

    // 9. Paragraphs
    if (tag === 'p') {
      // Check if paragraph only wraps an image
      const imgs = el.querySelectorAll('img');
      const textOnly = cleanText(el.textContent || '');
      if (imgs.length === 1 && !textOnly) {
        const img = imgs[0];
        const url = img.getAttribute('src') || img.getAttribute('data-src') || '';
        const alt = img.getAttribute('alt') || '';
        if (url) out.push(makeBlock('image', { url, alt, caption: '' }));
        continue;
      }

      const inlineText = cleanText(serializeInlineNode(el));
      if (inlineText) {
        // Google Docs bold-only short paragraphs often act as subheadings? Keep as paragraph unless styled as heading
        out.push(makeBlock('paragraph', { text: inlineText }));
      }
      continue;
    }

    // 10. Generic container (div, section, article, main, span with block children)
    const hasBlockChildren = Array.from(el.children).some((child) =>
      ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'blockquote', 'pre', 'table', 'figure', 'div', 'section', 'article', 'hr', 'img'].includes(
        child.tagName.toLowerCase()
      )
    );

    if (hasBlockChildren) {
      walkHtmlNodes(el.childNodes, out);
    } else {
      const text = cleanText(serializeInlineNode(el));
      if (text) {
        out.push(makeBlock('paragraph', { text }));
      }
    }
  }
}

/**
 * Parses clipboard HTML string into structured CMS BlockNodes.
 */
export function parseHtmlToBlocks(html: string): BlockNode[] {
  if (!html || typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return [];
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const blocks: BlockNode[] = [];
    walkHtmlNodes(doc.body.childNodes, blocks);
    return blocks;
  } catch {
    return [];
  }
}

/**
 * Parses plain text or Markdown into structured CMS BlockNodes.
 */
export function parsePlainTextToBlocks(rawText: string): BlockNode[] {
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) return [];

  const lines = normalized.split('\n');
  const blocks: BlockNode[] = [];

  let i = 0;
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
      const text = paragraphBuffer.join(' ').trim();
      if (text) {
        blocks.push(makeBlock('paragraph', { text }));
      }
      paragraphBuffer = [];
    }
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Blank line -> flush current paragraph
    if (!trimmed) {
      flushParagraph();
      i += 1;
      continue;
    }

    // 1. Fenced code block ```lang
    const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_+-]*)\s*$/);
    if (fenceMatch) {
      flushParagraph();
      const lang = fenceMatch[1] || '';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing ```
      const codeStr = codeLines.join('\n');
      blocks.push(
        makeBlock('code', {
          code: codeStr,
          language: lang || detectCodeLanguage(null, codeStr),
          filename: '',
          themeStyle: 'vscode',
          showLineNumbers: true,
        })
      );
      continue;
    }

    // 2. Markdown Horizontal Rule (---, ***, ___)
    if (/^(?:---+|___+|\*\*\*+)$/.test(trimmed)) {
      flushParagraph();
      blocks.push(makeBlock('divider', { style: 'solid', thickness: 1 }));
      i += 1;
      continue;
    }

    // 3. Markdown Headings (# to ######)
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      blocks.push(
        makeBlock('heading', {
          level: headingMatch[1].length,
          text: headingMatch[2].trim(),
        })
      );
      i += 1;
      continue;
    }

    // 4. Markdown Image ![alt](url)
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)$/);
    if (imgMatch) {
      flushParagraph();
      blocks.push(
        makeBlock('image', {
          alt: imgMatch[1] || '',
          url: imgMatch[2],
          caption: '',
        })
      );
      i += 1;
      continue;
    }

    // 5. Markdown Table (| a | b | followed by | --- | --- |)
    if (
      trimmed.startsWith('|') &&
      trimmed.endsWith('|') &&
      i + 1 < lines.length &&
      /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())
    ) {
      flushParagraph();
      const parseRow = (rowLine: string) =>
        rowLine
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseRow(trimmed);
      const rows: string[][] = [];
      i += 2; // skip header & separator
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      blocks.push(makeBlock('table', { headers, rows }));
      continue;
    }

    // 6. Blockquote (> ...)
    if (trimmed.startsWith('> ')) {
      flushParagraph();
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push(
        makeBlock('quote', {
          quote: quoteLines.join(' ').trim(),
          author: '',
          role: '',
        })
      );
      continue;
    }

    // 7. Unordered list (- , * , • )
    if (/^(?:[-*•])\s+(.+)$/.test(trimmed)) {
      flushParagraph();
      const items: string[] = [];
      while (i < lines.length && /^(?:[-*•])\s+(.+)$/.test(lines[i].trim())) {
        const m = lines[i].trim().match(/^(?:[-*•])\s+(.+)$/);
        if (m?.[1]) items.push(m[1].trim());
        i += 1;
      }
      blocks.push(makeBlock('list', { items, ordered: false }));
      continue;
    }

    // 8. Ordered list (1. , 2) )
    if (/^\d+[.)]\s+(.+)$/.test(trimmed)) {
      flushParagraph();
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+(.+)$/.test(lines[i].trim())) {
        const m = lines[i].trim().match(/^\d+[.)]\s+(.+)$/);
        if (m?.[1]) items.push(m[1].trim());
        i += 1;
      }
      blocks.push(makeBlock('list', { items, ordered: true }));
      continue;
    }

    // 9. Standalone YouTube/Vimeo URL -> Embed block
    if (/^https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|vimeo\.com\/)\S+$/i.test(trimmed)) {
      flushParagraph();
      blocks.push(makeBlock('embed', { embedUrl: trimmed, aspectRatio: '16/9' }));
      i += 1;
      continue;
    }

    // 10. Regular line -> if previous line looks like a multi-line article pasted with single newlines (no blank lines),
    // split distinct lines into separate paragraphs when there are multiple non-empty lines and no blank lines in input.
    if (!normalized.includes('\n\n') && lines.length > 1) {
      blocks.push(makeBlock('paragraph', { text: trimmed }));
    } else {
      paragraphBuffer.push(trimmed);
    }
    i += 1;
  }

  flushParagraph();
  return blocks;
}

/**
 * Main entry point for clipboard paste events.
 * Returns null if the paste is a simple single-line inline edit (let browser paste normally),
 * or returns structured BlockNode[] when multi-block / formatted content is detected.
 */
export function parseClipboardToBlocks(
  htmlData: string | undefined,
  plainText: string | undefined
): BlockNode[] | null {
  const html = (htmlData || '').trim();
  const text = (plainText || '').trim();

  // Prefer HTML when it contains block-level tags
  if (html && /<(?:h[1-6]|p|ul|ol|li|blockquote|pre|table|figure|img|hr|div|section|iframe)\b/i.test(html)) {
    const htmlBlocks = parseHtmlToBlocks(html);
    if (htmlBlocks.length > 1) {
      return htmlBlocks;
    }
    if (htmlBlocks.length === 1 && htmlBlocks[0].type !== 'paragraph') {
      return htmlBlocks;
    }
  }

  // Fallback to plain text / Markdown structural detection
  if (text) {
    const hasMultiLineOrStructure =
      text.includes('\n') ||
      /^(?:#{1,6}\s+|[-*•]\s+|\d+[.)]\s+|>\s+|```|---+|!\[)/m.test(text);

    if (hasMultiLineOrStructure) {
      const textBlocks = parsePlainTextToBlocks(text);
      if (textBlocks.length > 1) {
        return textBlocks;
      }
      if (textBlocks.length === 1 && textBlocks[0].type !== 'paragraph') {
        return textBlocks;
      }
    }
  }

  return null;
}

export function summarizeParsedBlocks(blocks: BlockNode[]): string {
  const counts: Record<string, number> = {};
  for (const b of blocks) {
    counts[b.type] = (counts[b.type] || 0) + 1;
  }
  const parts = Object.entries(counts).map(([type, count]) => `${count} ${type}${count > 1 ? 's' : ''}`);
  return `Pasted ${blocks.length} blocks (${parts.join(', ')})`;
}

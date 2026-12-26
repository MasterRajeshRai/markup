'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
import type { BlockNode, BlockType } from '@headless/core';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BlockPicker } from './block-picker';
import { cn } from '@/lib/utils';
import {
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  Plus,
  Settings,
  GripVertical,
  Sparkles,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Upload,
  Image as ImageIcon,
  Code as CodeIcon,
  FileCode,
  Terminal,
  Eye,
  Edit3,
  Check,
  CheckCheck,
  Bold,
  Italic,
  Link as LinkIcon,
  Maximize2,
  Pilcrow,
  Heading as HeadingIcon,
  Quote as QuoteIcon,
  Layers,
  Sparkle,
  Monitor,
  Laptop,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  List as ListIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  MoreVertical,
  CornerDownRight,
  HelpCircle,
  Folder,
  Undo2,
  Redo2,
  ListTree,
  ClipboardPaste,
  Table as TableIcon,
  Minus,
  Megaphone,
  SquarePlay,
  X,
} from 'lucide-react';
import { MediaPickerModal } from '@/components/media-picker-modal';
import {
  parseClipboardToBlocks,
  parseHtmlToBlocks,
  parsePlainTextToBlocks,
  summarizeParsedBlocks,
  createBlockId,
} from './paste-parser';

export type CodeThemeStyle = 'vscode' | 'terminal' | 'github' | 'dracula' | 'monokai';

interface ProgramStyleConfig {
  id: CodeThemeStyle;
  name: string;
  badge: string;
  bgClass: string;
  headerBg: string;
  borderClass: string;
  textColor: string;
  lineNumClass: string;
  dotsStyle: 'macos' | 'terminal' | 'minimal';
}

const PROGRAM_STYLES: ProgramStyleConfig[] = [
  {
    id: 'vscode',
    name: 'VS Code Dark',
    badge: 'Modern Dark',
    bgClass: 'bg-[#181825]',
    headerBg: 'bg-[#11111b] border-b border-[#313244]',
    borderClass: 'border-[#313244]',
    textColor: 'text-[#cdd6f4]',
    lineNumClass: 'text-[#585b70] bg-[#11111b]/40 border-r border-[#313244]/80',
    dotsStyle: 'macos',
  },
  {
    id: 'terminal',
    name: 'Mac Terminal',
    badge: 'Hacker Shell',
    bgClass: 'bg-black',
    headerBg: 'bg-zinc-900 border-b border-zinc-800',
    borderClass: 'border-zinc-800',
    textColor: 'text-emerald-400',
    lineNumClass: 'text-zinc-600 bg-zinc-950/80 border-r border-zinc-800',
    dotsStyle: 'macos',
  },
  {
    id: 'github',
    name: 'GitHub Light',
    badge: 'Clean Minimal',
    bgClass: 'bg-slate-50',
    headerBg: 'bg-slate-100 border-b border-slate-200',
    borderClass: 'border-slate-300',
    textColor: 'text-slate-900',
    lineNumClass: 'text-slate-400 bg-slate-200/50 border-r border-slate-200',
    dotsStyle: 'minimal',
  },
  {
    id: 'dracula',
    name: 'Dracula Neon',
    badge: 'Cyberpunk',
    bgClass: 'bg-[#282a36]',
    headerBg: 'bg-[#21222c] border-b border-purple-500/20',
    borderClass: 'border-purple-500/30',
    textColor: 'text-[#f8f8f2]',
    lineNumClass: 'text-[#6272a4] bg-[#21222c]/50 border-r border-purple-500/20',
    dotsStyle: 'macos',
  },
  {
    id: 'monokai',
    name: 'Monokai Warm',
    badge: 'Classic Retro',
    bgClass: 'bg-[#272822]',
    headerBg: 'bg-[#1e1f1c] border-b border-amber-500/20',
    borderClass: 'border-amber-500/25',
    textColor: 'text-[#f8f8f2]',
    lineNumClass: 'text-[#75715e] bg-[#1e1f1c]/50 border-r border-amber-500/20',
    dotsStyle: 'macos',
  },
];

const PROGRAM_LANGUAGES = [
  { value: 'typescript', label: 'TypeScript' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'html', label: 'HTML / XML' },
  { value: 'css', label: 'CSS / SCSS' },
  { value: 'sql', label: 'SQL' },
  { value: 'json', label: 'JSON' },
  { value: 'rust', label: 'Rust' },
  { value: 'go', label: 'Go' },
  { value: 'php', label: 'PHP' },
  { value: 'bash', label: 'Shell / Bash' },
  { value: 'yaml', label: 'YAML' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'cpp', label: 'C++' },
  { value: 'java', label: 'Java' },
  { value: 'graphql', label: 'GraphQL' },
];

/**
 * High-performance, lightweight syntax highlighting tokenizer.
 * Formats tokens with the appropriate theme colors.
 */
function highlightCodeTokens(lineText: string, theme: CodeThemeStyle) {
  if (!lineText) return <span>&nbsp;</span>;

  // Single line comments
  if (lineText.trim().startsWith('//') || lineText.trim().startsWith('#')) {
    const commentClass =
      theme === 'vscode'
        ? 'text-[#6c7086] italic'
        : theme === 'terminal'
        ? 'text-zinc-600 italic'
        : theme === 'github'
        ? 'text-[#6e7781] italic'
        : theme === 'dracula'
        ? 'text-[#6272a4] italic'
        : 'text-[#75715e] italic';
    return <span className={commentClass}>{lineText}</span>;
  }

  const tokenRegex =
    /("([^"\\]|\\.)*"|'([^'\\]|\\.)*'|`([^`\\]|\\.)*`|\b(?:import|export|from|default|const|let|var|function|return|class|if|else|switch|case|break|for|while|do|async|await|try|catch|finally|throw|new|typeof|instanceof|this|super|def|lambda|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|DELETE|JOIN|GROUP|BY|ORDER|HAVING|public|private|protected|interface|type|extends|implements|enum|package|namespace)\b|\b(?:\d+(?:\.\d+)?|true|false|null|undefined|None|True|False)\b|\b(?:string|number|boolean|any|void|never|unknown|object|Promise|Record|Array|Map|Set|int|float|str|bool|dict|list)\b|\b[a-zA-Z_$][a-zA-Z0-9_$]*(?=\s*\()|(=>|===|!==|==|!=|<=|>=|&&|\|\||[+\-*/%<>=!&|^~?:])|[^\s"'\w]+|\s+|\w+)/g;

  const elements: React.ReactNode[] = [];
  let match: RegExpExecArray | null;
  let keyIndex = 0;

  while ((match = tokenRegex.exec(lineText)) !== null) {
    const text = match[0];
    keyIndex++;

    // Strings
    if (/^(".*"|'.*'|`.*`)$/.test(text)) {
      const cls =
        theme === 'vscode'
          ? 'text-[#a6e3a1]'
          : theme === 'terminal'
          ? 'text-lime-300'
          : theme === 'github'
          ? 'text-[#0a3069]'
          : theme === 'dracula'
          ? 'text-[#f1fa8c]'
          : 'text-[#e6db74]';
      elements.push(<span key={keyIndex} className={cls}>{text}</span>);
    }
    // Keywords
    else if (
      /^\b(import|export|from|default|const|let|var|function|return|class|if|else|switch|case|break|for|while|do|async|await|try|catch|finally|throw|new|typeof|instanceof|this|super|def|lambda|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|DELETE|JOIN|GROUP|BY|ORDER|HAVING|public|private|protected|interface|type|extends|implements|enum|package|namespace)\b$/.test(
        text
      )
    ) {
      const cls =
        theme === 'vscode'
          ? 'text-[#cba6f7] font-semibold'
          : theme === 'terminal'
          ? 'text-emerald-400 font-bold'
          : theme === 'github'
          ? 'text-[#cf222e] font-semibold'
          : theme === 'dracula'
          ? 'text-[#ff79c6] font-semibold'
          : 'text-[#f92672] font-semibold';
      elements.push(<span key={keyIndex} className={cls}>{text}</span>);
    }
    // Numbers & Booleans
    else if (/^\b(\d+(\.\d+)?|true|false|null|undefined|None|True|False)\b$/.test(text)) {
      const cls =
        theme === 'vscode'
          ? 'text-[#fab387]'
          : theme === 'terminal'
          ? 'text-cyan-300'
          : theme === 'github'
          ? 'text-[#0550ae]'
          : theme === 'dracula'
          ? 'text-[#bd93f9]'
          : 'text-[#ae81ff]';
      elements.push(<span key={keyIndex} className={cls}>{text}</span>);
    }
    // Types
    else if (
      /^\b(string|number|boolean|any|void|never|unknown|object|Promise|Record|Array|Map|Set|int|float|str|bool|dict|list)\b$/.test(
        text
      )
    ) {
      const cls =
        theme === 'vscode'
          ? 'text-[#f9e2af]'
          : theme === 'terminal'
          ? 'text-emerald-300'
          : theme === 'github'
          ? 'text-[#953800]'
          : theme === 'dracula'
          ? 'text-[#8be9fd]'
          : 'text-[#66d9ef]';
      elements.push(<span key={keyIndex} className={cls}>{text}</span>);
    }
    // Operators
    else if (/^(=>|===|!==|==|!=|<=|>=|&&|\|\||[+\-*/%<>=!&|^~?:])+$/.test(text)) {
      const cls =
        theme === 'vscode'
          ? 'text-[#89dceb]'
          : theme === 'terminal'
          ? 'text-emerald-500'
          : theme === 'github'
          ? 'text-[#24292f]'
          : theme === 'dracula'
          ? 'text-[#ff79c6]'
          : 'text-[#f92672]';
      elements.push(<span key={keyIndex} className={cls}>{text}</span>);
    } else {
      elements.push(<span key={keyIndex}>{text}</span>);
    }
  }

  return elements.length > 0 ? elements : <span>{lineText}</span>;
}

/**
 * Auto-growing borderless textarea so paragraphs, headings, quotes, list items,
 * and FAQ answers expand naturally with zero inner scrollbars or resize handles.
 */
function AutoGrowTextarea({
  value,
  onChange,
  className,
  ...rest
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={(e) => {
        e.target.style.height = 'auto';
        e.target.style.height = `${e.target.scrollHeight}px`;
        onChange?.(e);
      }}
      className={cn('resize-none overflow-hidden', className)}
      {...rest}
    />
  );
}

/**
 * Inline Markdown Parser: renders neat & clean inline code `code`, links [text](url), **bold**, and *italic*
 */
function renderInlineMarkdown(content: string): React.ReactNode {
  if (!content) return null;

  // Split content by inline code backticks first
  const parts = content.split(/(`[^`]+`)/g);

  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      const codeSnippet = part.slice(1, -1);
      return (
        <code key={idx} className="gutenberg-inline-code">
          {codeSnippet}
        </code>
      );
    }

    // Process markdown links [label](url), bold (**...**), and italic (*...*)
    const subParts = part.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return (
      <span key={idx}>
        {subParts.map((sub, sIdx) => {
          const linkMatch = sub.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
          if (linkMatch) {
            const [, label, href] = linkMatch;
            const isExternal = /^https?:\/\//i.test(href);
            return (
              <a
                key={sIdx}
                href={href}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                className="text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary font-medium"
              >
                {label}
              </a>
            );
          }
          if (sub.startsWith('**') && sub.endsWith('**') && sub.length > 4) {
            return <strong key={sIdx} className="font-semibold text-foreground">{sub.slice(2, -2)}</strong>;
          }
          if (sub.startsWith('*') && sub.endsWith('*') && sub.length > 2) {
            return <em key={sIdx} className="italic text-foreground/90">{sub.slice(1, -1)}</em>;
          }
          return sub;
        })}
      </span>
    );
  });
}

function getBlockIcon(type: BlockType, level?: number) {
  switch (type) {
    case 'paragraph':
      return <Pilcrow className="h-3.5 w-3.5" />;
    case 'heading':
      return <span className="font-bold text-[11px] font-mono leading-none">H{level || 2}</span>;
    case 'code':
      return <CodeIcon className="h-3.5 w-3.5" />;
    case 'pre':
      return <Terminal className="h-3.5 w-3.5" />;
    case 'quote':
      return <QuoteIcon className="h-3.5 w-3.5" />;
    case 'list':
      return <ListIcon className="h-3.5 w-3.5" />;
    case 'image':
      return <ImageIcon className="h-3.5 w-3.5" />;
    case 'hero':
      return <Sparkles className="h-3.5 w-3.5" />;
    case 'cards':
      return <LayoutGrid className="h-3.5 w-3.5" />;
    case 'html':
    case 'rich_text':
      return <FileCode className="h-3.5 w-3.5 text-blue-500" />;
    case 'table':
      return <TableIcon className="h-3.5 w-3.5" />;
    case 'divider':
      return <Minus className="h-3.5 w-3.5" />;
    case 'spacer':
      return <Maximize2 className="h-3.5 w-3.5" />;
    case 'cta':
      return <Megaphone className="h-3.5 w-3.5" />;
    case 'button':
      return <SquarePlay className="h-3.5 w-3.5" />;
    case 'embed':
      return <ExternalLink className="h-3.5 w-3.5" />;
    default:
      return <Layers className="h-3.5 w-3.5" />;
  }
}

interface SlashCommandItem {
  id: string;
  label: string;
  description: string;
  type: BlockType;
  extraData?: Record<string, unknown>;
  keywords: string[];
}

const SLASH_COMMANDS: SlashCommandItem[] = [
  { id: 'p', label: 'Paragraph', description: 'Plain body text block', type: 'paragraph', keywords: ['paragraph', 'text', 'p'] },
  { id: 'h2', label: 'Heading 2', description: 'Section heading (H2)', type: 'heading', extraData: { level: 2 }, keywords: ['heading', 'h2', 'title', 'section'] },
  { id: 'h3', label: 'Heading 3', description: 'Sub-heading (H3)', type: 'heading', extraData: { level: 3 }, keywords: ['heading', 'h3', 'subtitle'] },
  { id: 'h1', label: 'Heading 1', description: 'Large display heading (H1)', type: 'heading', extraData: { level: 1 }, keywords: ['heading', 'h1'] },
  { id: 'ul', label: 'Bulleted List', description: 'Unordered bullet list', type: 'list', extraData: { ordered: false }, keywords: ['list', 'bullet', 'ul'] },
  { id: 'ol', label: 'Numbered List', description: 'Ordered numbered list', type: 'list', extraData: { ordered: true }, keywords: ['list', 'number', 'ol'] },
  { id: 'quote', label: 'Quote', description: 'Editorial blockquote with citation', type: 'quote', keywords: ['quote', 'blockquote', 'citation'] },
  { id: 'image', label: 'Image', description: 'Upload or pick image from R2 DAM', type: 'image', keywords: ['image', 'photo', 'media', 'img'] },
  { id: 'code', label: 'Code Block', description: 'Syntax-highlighted code snippet', type: 'code', keywords: ['code', 'snippet', 'pre'] },
  { id: 'table', label: 'Table', description: 'Structured data table', type: 'table', keywords: ['table', 'grid', 'data'] },
  { id: 'divider', label: 'Divider', description: 'Horizontal separator line', type: 'divider', keywords: ['divider', 'hr', 'line', 'separator'] },
  { id: 'spacer', label: 'Spacer', description: 'Vertical whitespace spacer', type: 'spacer', keywords: ['spacer', 'gap', 'space'] },
  { id: 'cta', label: 'Call to Action', description: 'Promotional CTA banner', type: 'cta', keywords: ['cta', 'banner', 'button'] },
  { id: 'accordion', label: 'Accordion / FAQ', description: 'Collapsible FAQ items', type: 'accordion', keywords: ['accordion', 'faq', 'toggle'] },
  { id: 'embed', label: 'Embed', description: 'YouTube, Vimeo or iframe embed', type: 'embed', keywords: ['embed', 'youtube', 'video', 'iframe'] },
  { id: 'html', label: 'Rich HTML', description: 'Raw HTML / Rich text block', type: 'html', keywords: ['html', 'raw', 'rich'] },
];

interface BlockEditorProps {
  blocks: BlockNode[];
  onChange: (blocks: BlockNode[]) => void;
}


interface HtmlBlockEditorProps {
  html: string;
  onChange: (val: string) => void;
  blockId: string;
}

function HtmlBlockEditor({ html, onChange, blockId }: HtmlBlockEditorProps) {
  const [tab, setTab] = useState<'visual' | 'code'>('visual');
  const wordCount = useMemo(() => {
    const text = (html || '').replace(/<[^>]*>/g, ' ').trim();
    return text ? text.split(/\s+/).length : 0;
  }, [html]);

  const insertTag = (openTag: string, closeTag: string) => {
    const textarea = document.getElementById(`html_textarea_${blockId}`) as HTMLTextAreaElement | null;
    if (!textarea) {
      onChange((html || '') + `${openTag}New text${closeTag}`);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const current = html || '';
    const selected = current.substring(start, end) || 'Text';
    const updated = current.substring(0, start) + openTag + selected + closeTag + current.substring(end);
    onChange(updated);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + openTag.length, start + openTag.length + selected.length);
    }, 20);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/60">
        <div className="flex items-center gap-1.5 bg-muted/60 p-1 rounded-lg">
          <Button
            type="button"
            size="sm"
            variant={tab === 'visual' ? 'default' : 'ghost'}
            onClick={() => setTab('visual')}
            className="h-7 text-xs gap-1.5 font-medium cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Visual Preview</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant={tab === 'code' ? 'default' : 'ghost'}
            onClick={() => setTab('code')}
            className="h-7 text-xs gap-1.5 font-medium cursor-pointer"
          >
            <FileCode className="h-3.5 w-3.5" />
            <span>HTML Source</span>
          </Button>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
          <span className="bg-primary/10 text-primary px-2 py-0.5 rounded font-semibold">
            {wordCount.toLocaleString()} words
          </span>
          <span>{(html || '').length.toLocaleString()} chars</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => insertTag('<p>', '</p>')}
          className="h-6.5 text-[11px] px-2 gap-1 font-mono cursor-pointer"
        >
          &lt;p&gt; Paragraph
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => insertTag('<h2>', '</h2>')}
          className="h-6.5 text-[11px] px-2 gap-1 font-mono cursor-pointer"
        >
          &lt;h2&gt; Subheading
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => insertTag('<h3>', '</h3>')}
          className="h-6.5 text-[11px] px-2 gap-1 font-mono cursor-pointer"
        >
          &lt;h3&gt; Section
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => insertTag('<strong>', '</strong>')}
          className="h-6.5 text-[11px] px-2 gap-1 font-mono cursor-pointer"
        >
          &lt;strong&gt; Bold
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => insertTag('<blockquote><p>', '</p></blockquote>')}
          className="h-6.5 text-[11px] px-2 gap-1 font-mono cursor-pointer"
        >
          &lt;quote&gt;
        </Button>
      </div>

      {tab === 'visual' ? (
        <div className="p-4 sm:p-6 rounded-xl border border-border bg-card/60 dark:bg-card/40 min-h-[300px] max-h-[600px] overflow-y-auto space-y-4">
          {html ? (
            <div
              className="editorial-html-content prose dark:prose-invert max-w-none text-foreground/90 space-y-4 text-[15px] leading-relaxed [&>p]:leading-relaxed [&>h2]:font-bold [&>h2]:text-xl [&>h2]:mt-6 [&>h3]:font-bold [&>h3]:text-lg [&>h3]:mt-4 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>blockquote]:border-l-4 [&>blockquote]:border-primary [&>blockquote]:pl-4 [&>blockquote]:italic"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          ) : (
            <div className="text-center py-12 text-muted-foreground text-xs italic">
              Empty HTML content block. Switch to &quot;HTML Source&quot; to write or paste HTML.
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-1.5">
          <textarea
            id={`html_textarea_${blockId}`}
            value={html || ''}
            onChange={(e) => onChange(e.target.value)}
            rows={16}
            placeholder="<p>Write or paste formatted HTML article body here...</p>"
            className="w-full rounded-xl border border-border bg-muted/20 p-4 font-mono text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-primary shadow-xs resize-y"
          />
        </div>
      )}
    </div>
  );
}

export function BlockEditor({ blocks, onChange }: BlockEditorProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [insertIndex, setInsertIndex] = useState<number | null>(null);
  const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [transformingBlockId, setTransformingBlockId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const [copiedBlockId, setCopiedBlockId] = useState<string | null>(null);
  const [mediaPickerBlockId, setMediaPickerBlockId] = useState<string | null>(null);

  // WordPress-like Undo / Redo history
  const [undoStack, setUndoStack] = useState<BlockNode[][]>([]);
  const [redoStack, setRedoStack] = useState<BlockNode[][]>([]);

  // Document Outline / List View Drawer
  const [isOutlineOpen, setIsOutlineOpen] = useState(false);

  // Paste Structured Content Modal & Toast Feedback
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [pasteModalText, setPasteModalText] = useState('');
  const [pasteToast, setPasteToast] = useState<string | null>(null);

  // Slash Command Menu State
  const [slashMenu, setSlashMenu] = useState<{
    blockId: string;
    index: number;
    query: string;
    selectedIdx: number;
  } | null>(null);

  // Full-Document Ctrl+A Selection State
  const [isAllSelected, setIsAllSelected] = useState(false);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const serializeBlocksToText = (targetBlocks: BlockNode[]): string => {
    return targetBlocks
      .map((b) => {
        if (b.type === 'heading') {
          const prefix = '#'.repeat(Math.min(6, Math.max(1, Number(b.data.level) || 2)));
          return `${prefix} ${String(b.data.text || '')}`;
        }
        if (b.type === 'paragraph' || b.type === 'pre') {
          return String(b.data.text || '');
        }
        if (b.type === 'quote') {
          const q = String(b.data.quote || '');
          const author = b.data.author ? `\n— ${b.data.author}` : '';
          return `> ${q}${author}`;
        }
        if (b.type === 'list') {
          const items = Array.isArray(b.data.items) ? b.data.items : [];
          return items
            .map((it: any, idx: number) => {
              const txt = typeof it === 'string' ? it : it?.title || it?.text || '';
              return b.data.ordered ? `${idx + 1}. ${txt}` : `- ${txt}`;
            })
            .join('\n');
        }
        if (b.type === 'code') {
          return `\`\`\`${String(b.data.language || '')}\n${String(b.data.code || '')}\n\`\`\``;
        }
        if (b.type === 'divider') return '---';
        if (b.type === 'image') return `![${String(b.data.alt || '')}](${String(b.data.url || '')})`;
        if (b.type === 'html' || (b.type as string) === 'richtext' || b.type === 'rich_text') {
          return String(b.data.html || b.data.text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        }
        return String(b.data.title || b.data.text || '');
      })
      .filter(Boolean)
      .join('\n\n');
  };

  const handleCanvasKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const isMod = e.ctrlKey || e.metaKey;

    // Escape clears full-document selection or active toolbar
    if (e.key === 'Escape') {
      if (isAllSelected) {
        e.preventDefault();
        setIsAllSelected(false);
        return;
      }
    }

    // Ctrl+A / Cmd+A -> First press selects within active input; 2nd press (or empty/canvas) selects ALL blocks!
    if (isMod && e.key.toLowerCase() === 'a') {
      const target = e.target as HTMLElement | null;
      const isTextControl =
        target &&
        (target.tagName === 'TEXTAREA' ||
          (target.tagName === 'INPUT' &&
            ['text', 'search', 'url', ''].includes((target as HTMLInputElement).type)));

      if (isTextControl) {
        const inputEl = target as HTMLTextAreaElement | HTMLInputElement;
        const val = inputEl.value || '';
        const allTextSelected =
          val.length === 0 ||
          (inputEl.selectionStart === 0 && inputEl.selectionEnd === val.length);

        if (!allTextSelected) {
          // Let native Ctrl+A select all text inside this single block first
          setIsAllSelected(false);
          return;
        }
      }

      if (blocks.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        setIsAllSelected(true);
        setActiveBlockId(null);
        // Blur input so subsequent Backspace / Delete / Ctrl+C acts on the whole document selection
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        canvasRef.current?.focus();
      }
      return;
    }

    // When ALL blocks are selected:
    if (isAllSelected) {
      if (isMod && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        const plain = serializeBlocksToText(blocks);
        navigator.clipboard?.writeText(plain).catch(() => {});
        showPasteToast(`Copied all ${blocks.length} blocks to clipboard`);
        return;
      }

      if (isMod && e.key.toLowerCase() === 'x') {
        e.preventDefault();
        const plain = serializeBlocksToText(blocks);
        navigator.clipboard?.writeText(plain).catch(() => {});
        const blank: BlockNode = { id: createBlockId(), type: 'paragraph', data: { text: '' } };
        commitBlocks([blank]);
        setIsAllSelected(false);
        setActiveBlockId(blank.id);
        setTimeout(() => document.getElementById(`textarea_${blank.id}`)?.focus(), 30);
        showPasteToast(`Cut all ${blocks.length} blocks to clipboard`);
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        const blank: BlockNode = { id: createBlockId(), type: 'paragraph', data: { text: '' } };
        commitBlocks([blank]);
        setIsAllSelected(false);
        setActiveBlockId(blank.id);
        setTimeout(() => document.getElementById(`textarea_${blank.id}`)?.focus(), 30);
        return;
      }
    }

    // Ctrl+Z / Ctrl+Shift+Z Undo/Redo when canvas is focused
    if (isMod && e.key.toLowerCase() === 'z' && !isAllSelected) {
      const target = e.target as HTMLElement | null;
      if (!target || (target.tagName !== 'TEXTAREA' && target.tagName !== 'INPUT')) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    }
  };

  const commitBlocks = (nextBlocks: BlockNode[], recordHistory = true) => {
    if (recordHistory) {
      setUndoStack((prev) => [...prev.slice(-39), blocks]);
      setRedoStack([]);
    }
    onChange(nextBlocks);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, blocks]);
    onChange(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, blocks]);
    onChange(next);
  };

  const showPasteToast = (msg: string) => {
    setPasteToast(msg);
    setTimeout(() => {
      setPasteToast((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  // Auto-resize paragraph textareas whenever blocks change so the canvas flows as one seamless document
  useEffect(() => {
    if (viewMode !== 'edit') return;
    blocks.forEach((b) => {
      if (b.type === 'paragraph') {
        const el = document.getElementById(`textarea_${b.id}`) as HTMLTextAreaElement | null;
        if (el) {
          el.style.height = 'auto';
          el.style.height = `${el.scrollHeight}px`;
        }
      }
    });
  }, [blocks, viewMode]);

  // Close transform dropdown & slash menu when clicking outside
  useEffect(() => {
    if (!transformingBlockId && !slashMenu) return;
    const handleWindowClick = () => {
      setTransformingBlockId(null);
      setSlashMenu(null);
    };
    window.addEventListener('click', handleWindowClick);
    return () => window.removeEventListener('click', handleWindowClick);
  }, [transformingBlockId, slashMenu]);

  const filteredSlashCommands = useMemo(() => {
    if (!slashMenu) return [];
    const q = slashMenu.query.toLowerCase().trim();
    if (!q) return SLASH_COMMANDS;
    return SLASH_COMMANDS.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.description.toLowerCase().includes(q) ||
        cmd.keywords.some((k) => k.includes(q))
    );
  }, [slashMenu]);

  const handleSelectSlashCommand = (cmd: SlashCommandItem) => {
    if (!slashMenu) return;
    const { blockId } = slashMenu;
    setSlashMenu(null);

    const defaultsByType: Record<string, Record<string, unknown>> = {
      paragraph: { text: '' },
      heading: { text: '', level: cmd.extraData?.level || 2 },
      list: { items: [''], ordered: Boolean(cmd.extraData?.ordered) },
      quote: { quote: '', author: '', role: '' },
      image: { url: '', alt: '', caption: '' },
      code: { code: '', language: 'typescript', filename: '', themeStyle: 'vscode', showLineNumbers: true },
      table: { headers: ['Column 1', 'Column 2', 'Column 3'], rows: [['', '', ''], ['', '', '']] },
      divider: { style: 'solid', thickness: 1 },
      spacer: { height: 32 },
      cta: { title: 'Ready to dive deeper?', description: '', buttonText: 'Read More', buttonUrl: '#' },
      accordion: { title: 'Frequently Asked Questions', items: [{ title: 'Question 1', content: 'Answer 1' }] },
      embed: { embedUrl: '', aspectRatio: '16/9' },
      html: { html: '<p></p>' },
    };

    const nextData = defaultsByType[cmd.type] || { text: '' };
    const updated = blocks.map((b) =>
      b.id === blockId ? { ...b, type: cmd.type, data: nextData } : b
    );
    commitBlocks(updated);
    setActiveBlockId(blockId);

    setTimeout(() => {
      const targetId =
        cmd.type === 'heading'
          ? `heading_${blockId}`
          : cmd.type === 'list'
          ? `list_${blockId}_0`
          : `textarea_${blockId}`;
      const el = document.getElementById(targetId) as HTMLElement | null;
      el?.focus();
    }, 40);
  };

  /**
   * Intelligent Multi-Block Clipboard Paste Handler (WordPress Block Editor style).
   * Splits pasted rich HTML or Markdown/multi-paragraph text into individual typed blocks.
   */
  const handleBlockPaste = (
    e: React.ClipboardEvent,
    index: number,
    blockId?: string
  ) => {
    const htmlData = e.clipboardData?.getData('text/html');
    const plainText = e.clipboardData?.getData('text/plain');
    const parsedBlocks = parseClipboardToBlocks(htmlData, plainText);

    if (!parsedBlocks || parsedBlocks.length === 0) {
      // Let single-line / inline paste proceed normally inside the current input
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    const updated = [...blocks];

    if (blocks.length === 0 || !blockId) {
      updated.splice(index, 0, ...parsedBlocks);
    } else {
      const currBlock = updated[index];
      const currText = String(currBlock?.data?.text || currBlock?.data?.quote || '').trim();
      if (!currText) {
        // Replace empty block with all parsed blocks
        updated.splice(index, 1, ...parsedBlocks);
      } else {
        // Insert parsed blocks right after the current non-empty block
        updated.splice(index + 1, 0, ...parsedBlocks);
      }
    }

    commitBlocks(updated);
    const lastInserted = parsedBlocks[parsedBlocks.length - 1];
    if (lastInserted) {
      setActiveBlockId(lastInserted.id);
    }
    showPasteToast(summarizeParsedBlocks(parsedBlocks));
  };

  /**
   * Handles paragraph text changes, Slash Commands (`/`), and WordPress Markdown shortcuts (`## `, `- `, `> `, etc.).
   */
  const handleParagraphChange = (
    blockId: string,
    index: number,
    value: string
  ) => {
    // 1. Slash command detection on single line starting with `/`
    if (value.startsWith('/') && !value.includes('\n')) {
      setSlashMenu({
        blockId,
        index,
        query: value.slice(1),
        selectedIdx: 0,
      });
    } else if (slashMenu?.blockId === blockId) {
      setSlashMenu(null);
    }

    // 2. WordPress-style Markdown shortcuts on Space
    const shortcuts: Array<{ pattern: RegExp; type: BlockType; data: (m: RegExpMatchArray) => Record<string, unknown> }> = [
      { pattern: /^(#{1,6})\s(.*)$/, type: 'heading', data: (m) => ({ level: m[1].length, text: m[2] }) },
      { pattern: /^[-*•]\s(.*)$/, type: 'list', data: (m) => ({ items: [m[1]], ordered: false }) },
      { pattern: /^1[.)]\s(.*)$/, type: 'list', data: (m) => ({ items: [m[1]], ordered: true }) },
      { pattern: /^>\s(.*)$/, type: 'quote', data: (m) => ({ quote: m[1], author: '', role: '' }) },
      { pattern: /^---$/, type: 'divider', data: () => ({ style: 'solid', thickness: 1 }) },
      { pattern: /^```([a-zA-Z0-9_+-]*)$/, type: 'code', data: (m) => ({ code: '', language: m[1] || 'typescript', filename: '', themeStyle: 'vscode', showLineNumbers: true }) },
    ];

    for (const sc of shortcuts) {
      const m = value.match(sc.pattern);
      if (m) {
        setSlashMenu(null);
        const updated = blocks.map((b) =>
          b.id === blockId ? { ...b, type: sc.type, data: sc.data(m) } : b
        );
        commitBlocks(updated);
        setActiveBlockId(blockId);
        setTimeout(() => {
          const targetId =
            sc.type === 'heading'
              ? `heading_${blockId}`
              : sc.type === 'list'
              ? `list_${blockId}_0`
              : `textarea_${blockId}`;
          const el = document.getElementById(targetId) as HTMLElement | null;
          el?.focus();
        }, 30);
        return;
      }
    }

    handleUpdateBlockData(blockId, 'text', value);
  };

  const openPicker = (index?: number) => {
    setInsertIndex(index !== undefined ? index : blocks.length);
    setIsPickerOpen(true);
  };

  const handleAddBlock = (type: BlockType, defaultData: Record<string, unknown>) => {
    // If adding a code block, default to vscode style with line numbers
    const initialData = { ...defaultData };
    if (type === 'code') {
      if (!initialData.themeStyle) initialData.themeStyle = 'vscode';
      if (initialData.showLineNumbers === undefined) initialData.showLineNumbers = true;
      if (!initialData.language) initialData.language = 'typescript';
    }

    const newBlock: BlockNode = {
      id: `blk_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      type,
      data: initialData,
    };

    const targetIdx = insertIndex !== null ? insertIndex : blocks.length;
    const updated = [...blocks];
    updated.splice(targetIdx, 0, newBlock);
    onChange(updated);
    setActiveBlockId(newBlock.id);
  };

  const handleUpdateBlockData = (id: string, key: string, value: unknown) => {
    const updated = blocks.map((b) => {
      if (b.id === id) {
        return { ...b, data: { ...b.data, [key]: value } };
      }
      return b;
    });
    onChange(updated);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= blocks.length) return;

    const updated = [...blocks];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    onChange(updated);
  };

  const handleDrop = (targetIndex: number) => {
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      setDropTargetIndex(null);
      return;
    }

    const updated = [...blocks];
    const [moved] = updated.splice(draggedIndex, 1);
    updated.splice(targetIndex, 0, moved);
    onChange(updated);
    setDraggedIndex(null);
    setDropTargetIndex(null);
  };

  const handleDuplicate = (index: number) => {
    const original = blocks[index];
    const copy: BlockNode = {
      ...JSON.parse(JSON.stringify(original)),
      id: `blk_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    };
    const updated = [...blocks];
    updated.splice(index + 1, 0, copy);
    onChange(updated);
  };

  const handleDelete = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id));
  };

  const handleUploadBlockImage = async (blockId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingBlockId(blockId);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('seoName', file.name.replace(/\.[^/.]+$/, ''));

      const res = await fetch('/api/v1/media/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      const uploadedUrl = data.assets?.[0]?.publicUrl || data.assets?.[0]?.variants?.[0]?.publicUrl;
      if (uploadedUrl) {
        handleUpdateBlockData(blockId, 'url', uploadedUrl);
        const curr = blocks.find((b) => b.id === blockId);
        if (!curr?.data.alt) {
          handleUpdateBlockData(blockId, 'alt', file.name.replace(/\.[^/.]+$/, ''));
        }
      }
    } catch (err) {
      console.error('Image upload failed:', err);
    } finally {
      setUploadingBlockId(null);
    }
  };

  // Helper to wrap selected text in paragraph with inline code or markdown syntax
  const handleWrapSelection = (blockId: string, currentText: string, prefix: string, suffix: string) => {
    const textarea = document.getElementById(`textarea_${blockId}`) as HTMLTextAreaElement | null;
    if (!textarea) {
      handleUpdateBlockData(blockId, 'text', currentText + `${prefix}code${suffix}`);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = currentText.substring(start, end);
    const replacement = selected ? `${prefix}${selected}${suffix}` : `${prefix}code${suffix}`;
    const newText = currentText.substring(0, start) + replacement + currentText.substring(end);
    handleUpdateBlockData(blockId, 'text', newText);

    setTimeout(() => {
      textarea.focus();
      if (selected) {
        textarea.selectionStart = start;
        textarea.selectionEnd = start + replacement.length;
      } else {
        textarea.selectionStart = start + prefix.length;
        textarea.selectionEnd = start + prefix.length + 4;
      }
    }, 0);
  };

  // ─── WordPress Gutenberg Block Type Transformer ───────────────────────────
  const handleTransformBlock = (
    blockId: string,
    targetType: BlockType,
    extraData?: Record<string, unknown>
  ) => {
    const block = blocks.find((b) => b.id === blockId);
    if (!block) return;

    // Extract raw text from the block
    let currentText = '';
    if (typeof block.data.text === 'string') {
      currentText = block.data.text;
    } else if (typeof block.data.code === 'string') {
      currentText = block.data.code;
    } else if (typeof block.data.quote === 'string') {
      currentText = block.data.quote;
    } else if (Array.isArray(block.data.items)) {
      currentText = block.data.items
        .map((item: any) => (typeof item === 'string' ? item : item?.title || item?.text || ''))
        .filter(Boolean)
        .join('\n');
    } else if (typeof block.data.title === 'string') {
      currentText = block.data.title;
    }

    let newData: Record<string, unknown> = {};

    switch (targetType) {
      case 'paragraph':
        newData = { text: currentText };
        break;
      case 'heading':
        newData = {
          text: currentText,
          level: (extraData?.level as number) || (block.data.level as number) || 2,
        };
        break;
      case 'code':
        newData = {
          code: currentText,
          language: (block.data.language as string) || 'typescript',
          filename: (block.data.filename as string) || '',
          themeStyle: (block.data.themeStyle as string) || 'vscode',
          showLineNumbers: block.data.showLineNumbers !== false,
        };
        break;
      case 'pre':
        newData = {
          text: currentText,
        };
        break;
      case 'quote':
        newData = {
          quote: currentText,
          author: (block.data.author as string) || '',
          role: (block.data.role as string) || '',
        };
        break;
      case 'list': {
        const items = currentText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
        newData = {
          items: items.length > 0 ? items : [currentText || 'List item'],
          ordered: Boolean(extraData?.ordered ?? false),
        };
        break;
      }
      default:
        newData = { ...block.data, text: currentText };
        break;
    }

    const updated = blocks.map((b) => {
      if (b.id === blockId) {
        return {
          ...b,
          type: targetType,
          data: newData,
        };
      }
      return b;
    });

    onChange(updated);
    setActiveBlockId(blockId);

    setTimeout(() => {
      if (targetType === 'paragraph' || targetType === 'pre') {
        const el = document.getElementById(`textarea_${blockId}`) as HTMLTextAreaElement | null;
        el?.focus();
      } else if (targetType === 'heading') {
        const el = document.getElementById(`heading_${blockId}`) as HTMLInputElement | null;
        el?.focus();
      }
    }, 50);
  };

  // ─── WordPress Block Editor Enter / Backspace / Slash Key Handler ──────
  const handleParagraphKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    index: number,
    blockId: string
  ) => {
    // Handle Slash Command navigation first when menu is open for this block
    if (slashMenu?.blockId === blockId && filteredSlashCommands.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSlashMenu((prev) =>
          prev
            ? { ...prev, selectedIdx: (prev.selectedIdx + 1) % filteredSlashCommands.length }
            : null
        );
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSlashMenu((prev) =>
          prev
            ? {
                ...prev,
                selectedIdx:
                  (prev.selectedIdx - 1 + filteredSlashCommands.length) %
                  filteredSlashCommands.length,
              }
            : null
        );
        return;
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const chosen = filteredSlashCommands[slashMenu.selectedIdx] || filteredSlashCommands[0];
        if (chosen) handleSelectSlashCommand(chosen);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setSlashMenu(null);
        return;
      }
    }

    // If Enter without Shift -> create new paragraph block below & focus it
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const textarea = e.currentTarget;
      const cursor = textarea.selectionStart ?? textarea.value.length;
      const fullText = textarea.value;
      const textBefore = fullText.slice(0, cursor);
      const textAfter = fullText.slice(cursor);

      // Update current block to textBefore
      const updated = [...blocks];
      updated[index] = {
        ...updated[index],
        data: { ...updated[index].data, text: textBefore },
      };

      // Create new paragraph block with textAfter
      const newBlock: BlockNode = {
        id: `blk_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        type: 'paragraph',
        data: { text: textAfter },
      };

      updated.splice(index + 1, 0, newBlock);
      onChange(updated);
      setActiveBlockId(newBlock.id);

      setTimeout(() => {
        const el = document.getElementById(`textarea_${newBlock.id}`) as HTMLTextAreaElement | null;
        if (el) {
          el.focus();
          el.setSelectionRange(0, 0);
        }
      }, 40);
      return;
    }

    // If Backspace at cursor 0 on an empty block and not the only block
    if (e.key === 'Backspace') {
      const textarea = e.currentTarget;
      if (textarea.selectionStart === 0 && textarea.selectionEnd === 0) {
        if (textarea.value === '' && blocks.length > 1) {
          e.preventDefault();
          const prevBlock = blocks[index - 1];
          const updated = blocks.filter((b) => b.id !== blockId);
          onChange(updated);
          if (prevBlock) {
            setActiveBlockId(prevBlock.id);
            setTimeout(() => {
              const targetId = prevBlock.type === 'heading' ? `heading_${prevBlock.id}` : `textarea_${prevBlock.id}`;
              const el = document.getElementById(targetId) as HTMLTextAreaElement | HTMLInputElement | null;
              if (el) {
                el.focus();
                const len = el.value.length;
                el.setSelectionRange(len, len);
              }
            }, 40);
          }
        }
      }
    }
  };

  // ─── WordPress Gutenberg Enter Key Handler for Headings ───────────────────
  const handleHeadingKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const newBlock: BlockNode = {
        id: `blk_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        type: 'paragraph',
        data: { text: '' },
      };
      const updated = [...blocks];
      updated.splice(index + 1, 0, newBlock);
      onChange(updated);
      setActiveBlockId(newBlock.id);
      setTimeout(() => {
        const el = document.getElementById(`textarea_${newBlock.id}`) as HTMLTextAreaElement | null;
        el?.focus();
      }, 40);
    }
  };

  // Live total word count across all visual blocks
  const totalWordCount = useMemo(() => {
    return blocks.reduce((acc, b) => {
      const rawText = JSON.stringify(b.data || {});
      const words = rawText.replace(/[^a-zA-Z0-9\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
      return acc + words.length;
    }, 0);
  }, [blocks]);

  return (
    <div className="space-y-4">
      {/* ── Top Block Canvas Action Bar (Always sleek single row) ────── */}
      <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl border border-border/60 bg-card/95 backdrop-blur-md shadow-2xs sticky top-0 z-10">
        <div className="flex items-center gap-1 min-w-0">
          <Button
            type="button"
            size="sm"
            onClick={() => openPicker(blocks.length)}
            className="h-7.5 px-2.5 text-xs gap-1 font-semibold shadow-2xs cursor-pointer shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </Button>

          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setIsPasteModalOpen(true)}
            className="h-7.5 px-2 text-xs gap-1 font-medium text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
            title="Paste formatted article, HTML, or Markdown and auto-split into blocks"
          >
            <ClipboardPaste className="h-3.5 w-3.5 text-primary" />
            <span className="hidden xl:inline">Paste</span>
          </Button>

          <span className="h-4 w-px bg-border/70 mx-0.5 shrink-0" />

          <Button
            type="button"
            size="icon"
            variant="ghost"
            disabled={undoStack.length === 0}
            onClick={handleUndo}
            className="h-7.5 w-7.5 text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
            title="Undo"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            className="h-7.5 w-7.5 text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
            title="Redo"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={isOutlineOpen ? 'secondary' : 'ghost'}
            onClick={() => setIsOutlineOpen((v) => !v)}
            className="h-7.5 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground cursor-pointer font-medium shrink-0"
            title="Toggle Document Outline / Block List View"
          >
            <ListTree className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Outline</span>
          </Button>
        </div>

        {/* Mode Switcher: Canvas vs Preview */}
        <div className="inline-flex items-center rounded-lg border border-border/70 bg-muted/45 p-0.5 text-xs font-medium shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('edit')}
            className={cn(
              'px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1',
              viewMode === 'edit'
                ? 'bg-card text-foreground shadow-2xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Edit3 className="h-3 w-3" />
            <span>Canvas</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            className={cn(
              'px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1',
              viewMode === 'preview'
                ? 'bg-card text-foreground shadow-2xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Eye className="h-3 w-3" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Multi-Block Paste Success Toast */}
      {pasteToast && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-medium animate-in fade-in slide-in-from-top-1">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{pasteToast}</span>
          </div>
          <button type="button" onClick={() => setPasteToast(null)} className="hover:opacity-70 cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Document Outline / List View Drawer */}
      {isOutlineOpen && blocks.length > 0 && (
        <div className="rounded-xl border bg-card/80 p-3 space-y-2 shadow-xs animate-in fade-in">
          <div className="flex items-center justify-between border-b pb-2">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <ListTree className="h-3.5 w-3.5 text-primary" />
              <span>Block List View ({blocks.length} blocks)</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOutlineOpen(false)}
              className="text-muted-foreground hover:text-foreground p-0.5 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-56 overflow-y-auto pr-1">
            {blocks.map((blk, bIdx) => {
              const snippet =
                String(
                  blk.data.text ||
                    blk.data.title ||
                    blk.data.quote ||
                    blk.data.caption ||
                    blk.data.code ||
                    (Array.isArray(blk.data.items) ? `${blk.data.items.length} items` : '') ||
                    blk.type
                )
                  .replace(/\s+/g, ' ')
                  .trim()
                  .slice(0, 42) || '(empty)';
              return (
                <div
                  key={blk.id}
                  onClick={() => {
                    setActiveBlockId(blk.id);
                    setViewMode('edit');
                    document.getElementById(`block_card_${blk.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className={cn(
                    'flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors',
                    activeBlockId === blk.id
                      ? 'bg-primary/10 border-primary/40 text-foreground font-medium'
                      : 'bg-background/60 hover:bg-muted text-muted-foreground hover:text-foreground'
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-mono opacity-60 w-4 shrink-0">{bIdx + 1}.</span>
                    <span className="text-primary shrink-0">{getBlockIcon(blk.type, Number(blk.data.level))}</span>
                    <span className="truncate">{snippet}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(blk.id);
                    }}
                    className="p-0.5 text-muted-foreground hover:text-destructive shrink-0 cursor-pointer"
                    title="Delete block"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Empty Canvas State ────────────────────────────────────────── */}
      {blocks.length === 0 ? (
        <div
          tabIndex={0}
          onPaste={(e) => handleBlockPaste(e, 0)}
          className="rounded-2xl border-2 border-dashed border-border/80 p-10 sm:p-12 text-center bg-card/40 focus:outline-none focus:border-primary/60 transition-colors"
        >
          <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
            <Sparkles className="h-6 w-6" />
          </div>
          <h3 className="font-semibold text-base text-foreground">Block Canvas is ready</h3>
          <p className="text-xs text-muted-foreground mt-1.5 max-w-lg mx-auto mb-5 leading-relaxed">
            Build your story with modular CMS blocks, or click here and press <kbd className="px-1.5 py-0.5 rounded bg-muted border text-[10px] font-mono">Ctrl+V</kbd> to paste any formatted article — headings, paragraphs, lists, tables, quotes, and images will automatically split into individual blocks.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button type="button" onClick={() => openPicker(0)} size="sm" className="gap-1.5 font-semibold cursor-pointer">
              <Plus className="h-4 w-4" />
              <span>Add First Block</span>
            </Button>
            <Button type="button" variant="outline" onClick={() => setIsPasteModalOpen(true)} size="sm" className="gap-1.5 font-medium cursor-pointer">
              <ClipboardPaste className="h-4 w-4 text-primary" />
              <span>Paste Structured Article</span>
            </Button>
          </div>
        </div>
      ) : viewMode === 'preview' ? (
        /* ── LIVE PREVIEW MODE ────────────────────────────────────────── */
        <div className="rounded-2xl border bg-card p-6 sm:p-10 shadow-sm space-y-8 max-w-3xl mx-auto">
          {blocks.map((block) => (
            <div key={block.id} className="space-y-4">
              {/* Heading */}
              {block.type === 'heading' && (
                <div className="pt-2">
                  {Number(block.data.level) === 1 && (
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground border-b pb-2">
                      {renderInlineMarkdown(String(block.data.text || ''))}
                    </h1>
                  )}
                  {Number(block.data.level) === 2 && (
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground border-b pb-1.5 mt-4">
                      {renderInlineMarkdown(String(block.data.text || ''))}
                    </h2>
                  )}
                  {Number(block.data.level) === 3 && (
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-3">
                      {renderInlineMarkdown(String(block.data.text || ''))}
                    </h3>
                  )}
                  {Number(block.data.level) >= 4 && (
                    <h4 className="text-lg font-semibold text-foreground mt-2">
                      {renderInlineMarkdown(String(block.data.text || ''))}
                    </h4>
                  )}
                </div>
              )}

              {/* Paragraph with Neat Inline Code */}
              {block.type === 'paragraph' && (
                <p className="text-[15px] sm:text-[16px] leading-relaxed text-foreground/90">
                  {renderInlineMarkdown(String(block.data.text || ''))}
                </p>
              )}

              {/* Quote */}
              {block.type === 'quote' && (
                <blockquote className="border-l-4 border-primary pl-4 py-2 italic text-foreground/80 bg-muted/20 rounded-r-lg">
                  <p className="text-base sm:text-lg">“{renderInlineMarkdown(String(block.data.quote || ''))}”</p>
                  {Boolean(block.data.author || block.data.role) && (
                    <footer className="text-xs font-semibold not-italic text-muted-foreground mt-1.5">
                      — {String(block.data.author || '')} {block.data.role ? `(${block.data.role})` : ''}
                    </footer>
                  )}
                </blockquote>
              )}

              {/* Code Block with Theme Styling */}
              {block.type === 'code' && (
                <CodeBlockDisplay
                  code={String(block.data.code || '')}
                  language={String(block.data.language || 'typescript')}
                  filename={String(block.data.filename || '')}
                  themeStyle={(block.data.themeStyle as CodeThemeStyle) || 'vscode'}
                  showLineNumbers={block.data.showLineNumbers !== false}
                />
              )}

              {/* Preformatted */}
              {block.type === 'pre' && (
                <pre className="font-mono text-xs sm:text-sm p-4 rounded-xl bg-muted/40 border border-border/70 overflow-x-auto whitespace-pre text-foreground">
                  {String(block.data.text || '')}
                </pre>
              )}

              {/* List */}
              {block.type === 'list' && (
                block.data.ordered ? (
                  <ol className="list-decimal pl-6 space-y-1.5 text-[15px] sm:text-[16px] text-foreground/90">
                    {((block.data.items as any[]) || []).map((item, idx) => (
                      <li key={idx}>
                        {renderInlineMarkdown(typeof item === 'string' ? item : item?.title || item?.text || '')}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <ul className="list-disc pl-6 space-y-1.5 text-[15px] sm:text-[16px] text-foreground/90">
                    {((block.data.items as any[]) || []).map((item, idx) => (
                      <li key={idx}>
                        {renderInlineMarkdown(typeof item === 'string' ? item : item?.title || item?.text || '')}
                      </li>
                    ))}
                  </ul>
                )
              )}

              {/* Image */}
              {block.type === 'image' && Boolean(block.data.url) && (
                <figure className="space-y-2 my-4">
                  <img
                    src={String(block.data.url)}
                    alt={String(block.data.alt || 'Visual')}
                    className="w-full rounded-xl object-cover shadow-sm border border-border"
                  />
                  {Boolean(block.data.caption) && (
                    <figcaption className="text-xs text-center text-muted-foreground italic">
                      {String(block.data.caption)}
                    </figcaption>
                  )}
                </figure>
              )}

              {/* Hero */}
              {block.type === 'hero' && (
                <div className="p-8 sm:p-12 rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border text-center space-y-4">
                  {Boolean(block.data.badge) && (
                    <Badge variant="secondary" className="px-3 py-1 font-semibold text-xs">
                      {String(block.data.badge)}
                    </Badge>
                  )}
                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
                    {String(block.data.title || '')}
                  </h1>
                  {Boolean(block.data.subtitle) && (
                    <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
                      {String(block.data.subtitle)}
                    </p>
                  )}
                </div>
              )}

              {/* Table */}
              {block.type === 'table' && (
                <div className="overflow-x-auto rounded-xl border border-border">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-muted/60 border-b">
                      <tr>
                        {((block.data.headers as string[]) || []).map((h, hIdx) => (
                          <th key={hIdx} className="px-4 py-2.5 font-semibold text-xs uppercase tracking-wider text-foreground">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {((block.data.rows as string[][]) || []).map((row, rIdx) => (
                        <tr key={rIdx} className="border-b last:border-b-0 even:bg-muted/20">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-4 py-2.5 text-foreground/90">
                              {renderInlineMarkdown(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Accordion / FAQ */}
              {block.type === 'accordion' && (
                <div className="rounded-xl border border-border overflow-hidden divide-y divide-border bg-card">
                  <div className="px-4 py-2.5 bg-muted/40 text-xs font-semibold text-foreground">
                    {String(block.data.title || 'Frequently Asked Questions')}
                  </div>
                  {((block.data.items as any[]) || []).map((item, idx) => (
                    <div key={idx} className="p-4 space-y-1.5">
                      <div className="font-semibold text-sm text-foreground">
                        {String(item?.title || item?.question || '')}
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {renderInlineMarkdown(String(item?.content || item?.answer || ''))}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Divider */}
              {block.type === 'divider' && (
                <hr
                  className={cn(
                    'my-4 border-border',
                    block.data.style === 'dashed' && 'border-dashed',
                    block.data.style === 'dotted' && 'border-dotted'
                  )}
                />
              )}

              {/* Spacer */}
              {block.type === 'spacer' && (
                <div style={{ height: `${Number(block.data.height || 32)}px` }} />
              )}

              {/* CTA */}
              {block.type === 'cta' && (
                <div className="p-6 sm:p-8 rounded-2xl border bg-muted/30 text-center space-y-3">
                  <h3 className="text-xl font-bold text-foreground">{String(block.data.title || '')}</h3>
                  {Boolean(block.data.description) && (
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">{String(block.data.description)}</p>
                  )}
                  {Boolean(block.data.buttonText) && (
                    <div>
                      <span className="inline-block px-5 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold">
                        {String(block.data.buttonText)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Button */}
              {block.type === 'button' && (
                <div>
                  <span className="inline-block px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold">
                    {String(block.data.label || 'Click Me')}
                  </span>
                </div>
              )}

              {/* Embed */}
              {block.type === 'embed' && Boolean(block.data.embedUrl) && (
                <div className="rounded-xl border bg-muted/30 p-4 text-xs text-muted-foreground font-mono truncate">
                  Embed: {String(block.data.embedUrl)}
                </div>
              )}

              {/* HTML / Rich Text */}
              {(block.type === 'html' || (block.type as string) === 'richtext' || block.type === 'rich_text') && (
                <div
                  className="prose prose-sm dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: String(block.data.html || block.data.text || '') }}
                />
              )}
            </div>
          ))}
        </div>
      ) : (
        /* ── SINGLE UNIFIED BLOCK CANVAS (WORDPRESS STYLE) ──────────── */
        <div
          ref={canvasRef}
          tabIndex={-1}
          onKeyDown={handleCanvasKeyDown}
          onPaste={(e) => {
            if (isAllSelected) {
              e.preventDefault();
              const htmlData = e.clipboardData?.getData('text/html');
              const plainText = e.clipboardData?.getData('text/plain');
              const parsed = parseClipboardToBlocks(htmlData, plainText);
              if (parsed && parsed.length > 0) {
                commitBlocks(parsed);
                setIsAllSelected(false);
                setActiveBlockId(parsed[parsed.length - 1].id);
                showPasteToast(summarizeParsedBlocks(parsed));
              }
            }
          }}
          className={cn(
            'rounded-2xl border bg-card text-card-foreground shadow-sm px-5 sm:px-10 py-6 sm:py-8 min-h-[520px] relative transition-all focus:outline-none',
            isAllSelected && 'ring-2 ring-primary/50 border-primary/60'
          )}
        >
          {/* Full-Document Selection Bar */}
          {isAllSelected && (
            <div className="sticky top-14 z-30 mb-4 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium shadow-lg animate-in fade-in">
              <div className="flex items-center gap-2">
                <CheckCheck className="h-4 w-4 shrink-0" />
                <span>
                  All <strong>{blocks.length}</strong> blocks selected
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] opacity-95">
                <span className="hidden sm:inline">Ctrl+C Copy All · Backspace Clear · Esc Deselect</span>
                <button
                  type="button"
                  onClick={() => setIsAllSelected(false)}
                  className="px-2 py-0.5 rounded bg-primary-foreground/20 hover:bg-primary-foreground/30 font-semibold cursor-pointer"
                >
                  Deselect
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            {blocks.map((block, index) => {
              const isDraggingThis = draggedIndex === index;
              const isDropTarget = dropTargetIndex === index;
              const isFocused = activeBlockId === block.id && !isAllSelected;

              return (
                <React.Fragment key={block.id}>
                  {/* Drop Insertion Bar */}
                  {isDropTarget && draggedIndex !== null && draggedIndex !== index && (
                    <div className="h-1 bg-primary rounded-full shadow-lg my-1 z-30 animate-pulse transition-all" />
                  )}

                  <div
                    id={`block_card_${block.id}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dropTargetIndex !== index) {
                        setDropTargetIndex(index);
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleDrop(index);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsAllSelected(false);
                      setActiveBlockId(block.id);
                    }}
                    onFocusCapture={() => {
                      setIsAllSelected(false);
                      setActiveBlockId(block.id);
                    }}
                    className={cn(
                      'rounded-lg transition-all relative group px-2.5 py-1 -mx-2.5',
                      isAllSelected
                        ? 'bg-primary/10 ring-1 ring-primary/25'
                        : isFocused
                        ? 'bg-muted/20 ring-1 ring-primary/35'
                        : 'hover:bg-muted/15',
                      isDraggingThis && 'opacity-40 border border-dashed border-primary'
                    )}
                  >
                    {/* ── Floating WordPress Block Toolbar (Appears ONLY on clicked/active block) ── */}
                    {isFocused && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="mb-1.5 inline-flex flex-wrap items-center gap-1 px-2 py-1 rounded-lg border bg-popover/95 backdrop-blur-md text-popover-foreground shadow-md text-xs select-none animate-in fade-in slide-in-from-bottom-1 duration-150"
                      >
                        {/* Left: Block Transformer & Controls */}
                        <div className="flex items-center gap-1.5 min-w-0">
                          {/* Block Type Transform Dropdown Button */}
                          <div className="relative">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setTransformingBlockId(transformingBlockId === block.id ? null : block.id);
                              }}
                              className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-background border hover:bg-muted text-foreground font-medium text-xs shadow-2xs cursor-pointer transition-colors"
                              title="Transform to another block type"
                            >
                              <span className="flex items-center text-primary">
                                {getBlockIcon(block.type, Number(block.data.level))}
                              </span>
                              <span className="font-semibold capitalize text-[11px] hidden sm:inline">
                                {block.type === 'pre' ? 'Preformatted' : block.type.replace('_', ' ')}
                              </span>
                              <ChevronDown className="h-3 w-3 text-muted-foreground" />
                            </button>

                            {/* Transform Popover Menu */}
                            {transformingBlockId === block.id && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="absolute left-0 top-full mt-1.5 w-60 rounded-xl border bg-popover text-popover-foreground shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95"
                              >
                            <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground px-2 py-1 font-semibold">
                              Transform to
                            </div>
                            <div className="space-y-0.5 mt-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  handleTransformBlock(block.id, 'paragraph');
                                  setTransformingBlockId(null);
                                }}
                                className={cn(
                                  'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium text-left hover:bg-muted transition-colors cursor-pointer',
                                  block.type === 'paragraph' && 'bg-primary/10 text-primary font-semibold'
                                )}
                              >
                                <Pilcrow className="h-4 w-4 text-primary shrink-0" />
                                <div>
                                  <div className="font-medium">Paragraph</div>
                                  <div className="text-[10px] text-muted-foreground font-normal">Standard body text</div>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  handleTransformBlock(block.id, 'heading', { level: 2 });
                                  setTransformingBlockId(null);
                                }}
                                className={cn(
                                  'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium text-left hover:bg-muted transition-colors cursor-pointer',
                                  block.type === 'heading' && 'bg-primary/10 text-primary font-semibold'
                                )}
                              >
                                <HeadingIcon className="h-4 w-4 text-primary shrink-0" />
                                <div>
                                  <div className="font-medium">Heading</div>
                                  <div className="text-[10px] text-muted-foreground font-normal">Section titles (H1 - H6)</div>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  handleTransformBlock(block.id, 'code');
                                  setTransformingBlockId(null);
                                }}
                                className={cn(
                                  'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium text-left hover:bg-muted transition-colors cursor-pointer',
                                  block.type === 'code' && 'bg-primary/10 text-primary font-semibold'
                                )}
                              >
                                <CodeIcon className="h-4 w-4 text-primary shrink-0" />
                                <div>
                                  <div className="font-medium">Code Block</div>
                                  <div className="text-[10px] text-muted-foreground font-normal">Syntax-highlighted code</div>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  handleTransformBlock(block.id, 'pre');
                                  setTransformingBlockId(null);
                                }}
                                className={cn(
                                  'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium text-left hover:bg-muted transition-colors cursor-pointer',
                                  block.type === 'pre' && 'bg-primary/10 text-primary font-semibold'
                                )}
                              >
                                <Terminal className="h-4 w-4 text-primary shrink-0" />
                                <div>
                                  <div className="font-medium">Preformatted (pre)</div>
                                  <div className="text-[10px] text-muted-foreground font-normal">Preserves spacing & tabs</div>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  handleTransformBlock(block.id, 'quote');
                                  setTransformingBlockId(null);
                                }}
                                className={cn(
                                  'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium text-left hover:bg-muted transition-colors cursor-pointer',
                                  block.type === 'quote' && 'bg-primary/10 text-primary font-semibold'
                                )}
                              >
                                <QuoteIcon className="h-4 w-4 text-primary shrink-0" />
                                <div>
                                  <div className="font-medium">Quote</div>
                                  <div className="text-[10px] text-muted-foreground font-normal">Blockquote with attribution</div>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  handleTransformBlock(block.id, 'list');
                                  setTransformingBlockId(null);
                                }}
                                className={cn(
                                  'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium text-left hover:bg-muted transition-colors cursor-pointer',
                                  block.type === 'list' && 'bg-primary/10 text-primary font-semibold'
                                )}
                              >
                                <ListIcon className="h-4 w-4 text-primary shrink-0" />
                                <div>
                                  <div className="font-medium">List</div>
                                  <div className="text-[10px] text-muted-foreground font-normal">Bulleted or numbered list</div>
                                </div>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Drag Handle & Up/Down Movers */}
                      <div className="flex items-center border-l pl-1 ml-0.5 text-muted-foreground">
                        <div
                          draggable={true}
                          onDragStart={(e) => {
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', index.toString());
                            setDraggedIndex(index);
                          }}
                          onDragEnd={() => {
                            setDraggedIndex(null);
                            setDropTargetIndex(null);
                          }}
                          className="p-1 rounded hover:bg-muted hover:text-foreground cursor-grab active:cursor-grabbing transition-colors"
                          title="Drag to reorder"
                        >
                          <GripVertical className="h-3.5 w-3.5" />
                        </div>
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMove(index, 'up');
                          }}
                          className="p-1 rounded hover:bg-muted hover:text-foreground disabled:opacity-30 cursor-pointer"
                          title="Move block up"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === blocks.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMove(index, 'down');
                          }}
                          className="p-1 rounded hover:bg-muted hover:text-foreground disabled:opacity-30 cursor-pointer"
                          title="Move block down"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Middle: Contextual In-Toolbar Format Tools */}
                    <div className="flex items-center gap-1">
                      {/* For Heading: H1-H6 level selector buttons directly in toolbar! */}
                      {block.type === 'heading' && (
                        <div className="flex items-center gap-0.5 bg-background border rounded-md p-0.5 shadow-2xs">
                          {[1, 2, 3, 4, 5, 6].map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateBlockData(block.id, 'level', lvl);
                              }}
                              className={cn(
                                'px-1.5 py-0.5 rounded text-[11px] font-bold cursor-pointer transition-colors',
                                (Number(block.data.level) || 2) === lvl
                                  ? 'bg-primary text-primary-foreground shadow-2xs'
                                  : 'text-muted-foreground hover:text-foreground'
                              )}
                            >
                              H{lvl}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* For Paragraph: Bold, Italic, Inline Code */}
                      {block.type === 'paragraph' && (
                        <div className="flex items-center gap-0.5 bg-background border rounded-md p-0.5 shadow-2xs">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleWrapSelection(block.id, String(block.data.text || ''), '**', '**');
                            }}
                            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                            title="Format Bold (**text**)"
                          >
                            <Bold className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleWrapSelection(block.id, String(block.data.text || ''), '*', '*');
                            }}
                            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                            title="Format Italic (*text*)"
                          >
                            <Italic className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleWrapSelection(block.id, String(block.data.text || ''), '`', '`');
                            }}
                            className="px-1.5 py-0.5 rounded hover:bg-primary/10 text-primary font-mono text-[11px] font-bold cursor-pointer"
                            title="Format Neat Inline Code (`code`)"
                          >
                            &lt;/&gt;
                          </button>
                        </div>
                      )}

                      {/* For List: Bullets vs Numbers */}
                      {block.type === 'list' && (
                        <div className="flex items-center gap-0.5 bg-background border rounded-md p-0.5 text-[11px] shadow-2xs">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateBlockData(block.id, 'ordered', false);
                            }}
                            className={cn(
                              'px-2 py-0.5 rounded cursor-pointer transition-colors font-medium',
                              !block.data.ordered ? 'bg-primary text-primary-foreground font-semibold' : 'text-muted-foreground hover:text-foreground'
                            )}
                          >
                            • Bullets
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateBlockData(block.id, 'ordered', true);
                            }}
                            className={cn(
                              'px-2 py-0.5 rounded cursor-pointer transition-colors font-medium',
                              block.data.ordered ? 'bg-primary text-primary-foreground font-semibold' : 'text-muted-foreground hover:text-foreground'
                            )}
                          >
                            1. Numbers
                          </button>
                        </div>
                      )}

                      {/* For Code: Theme display */}
                      {block.type === 'code' && (
                        <div className="hidden sm:flex items-center gap-1 bg-background border rounded-md px-1.5 py-0.5 text-[11px] font-mono shadow-2xs">
                          <span className="text-muted-foreground">Theme:</span>
                          <span className="font-semibold text-primary capitalize">
                            {String(block.data.themeStyle || 'vscode')}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Right: Reorder & Management Buttons */}
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDuplicate(index);
                        }}
                        className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                        title="Duplicate block"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(block.id);
                        }}
                        className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive cursor-pointer"
                        title="Delete block"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                    )}

                  {/* ── Block Content Area ────────────────────── */}
                  <div className="py-1">
                    {/* 1. HERO BLOCK */}
                    {block.type === 'hero' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-semibold text-muted-foreground">Badge Text</label>
                            <Input
                              value={String(block.data.badge || '')}
                              onChange={(e) => handleUpdateBlockData(block.id, 'badge', e.target.value)}
                              className="h-8 text-xs mt-1"
                              placeholder="e.g. Genesis Feature"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-muted-foreground">Main Title</label>
                            <Input
                              value={String(block.data.title || '')}
                              onChange={(e) => handleUpdateBlockData(block.id, 'title', e.target.value)}
                              className="h-8 text-xs font-semibold mt-1"
                              placeholder="Hero headline"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-muted-foreground">Subtitle</label>
                          <textarea
                            value={String(block.data.subtitle || '')}
                            onChange={(e) => handleUpdateBlockData(block.id, 'subtitle', e.target.value)}
                            rows={2}
                            className="w-full rounded-md border bg-background px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary mt-1"
                            placeholder="Hero supporting description..."
                          />
                        </div>
                      </div>
                    )}

                    {/* 2. HEADING BLOCK */}
                    {block.type === 'heading' && (
                      <div className="pt-2 pb-0.5">
                        <AutoGrowTextarea
                          id={`heading_${block.id}`}
                          value={String(block.data.text || '')}
                          onChange={(e) => handleUpdateBlockData(block.id, 'text', e.target.value)}
                          onKeyDown={(e) => handleHeadingKeyDown(e as any, index)}
                          onPaste={(e) => handleBlockPaste(e, index, block.id)}
                          placeholder="Section heading..."
                          className={cn(
                            'w-full bg-transparent border-0 outline-none text-foreground placeholder:text-muted-foreground/30 font-bold tracking-tight p-0 focus:ring-0 focus:outline-none leading-snug',
                            (Number(block.data.level) || 2) === 1 && 'text-2xl sm:text-3xl font-extrabold pb-2 border-b border-border/40',
                            (Number(block.data.level) || 2) === 2 && 'text-xl sm:text-2xl font-bold pb-1.5 border-b border-border/30',
                            (Number(block.data.level) || 2) === 3 && 'text-lg sm:text-xl font-semibold',
                            (Number(block.data.level) || 2) >= 4 && 'text-base sm:text-lg font-semibold'
                          )}
                        />
                      </div>
                    )}

                    {/* 3. PARAGRAPH BLOCK (WordPress Style with Multi-Block Paste, Markdown Shortcuts & `/` Slash Commands) */}
                    {block.type === 'paragraph' && (
                      <div className="py-0.5 relative">
                        <AutoGrowTextarea
                          id={`textarea_${block.id}`}
                          value={String(block.data.text || '')}
                          onChange={(e) => handleParagraphChange(block.id, index, e.target.value)}
                          onKeyDown={(e) => handleParagraphKeyDown(e, index, block.id)}
                          onPaste={(e) => handleBlockPaste(e, index, block.id)}
                          placeholder="Type / to choose a block, or paste an article..."
                          className="w-full bg-transparent border-0 outline-none text-foreground/90 text-[15px] sm:text-[16px] leading-[1.78] placeholder:text-muted-foreground/35 font-sans p-0 focus:ring-0 focus:outline-none min-h-[28px]"
                        />

                        {/* Floating Slash Command Menu */}
                        {slashMenu?.blockId === block.id && filteredSlashCommands.length > 0 && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute left-0 top-full mt-1 w-72 max-h-72 overflow-y-auto rounded-xl border bg-popover text-popover-foreground shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95"
                          >
                            <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-semibold flex items-center justify-between">
                              <span>Insert Block</span>
                              <span>↑↓ · Enter</span>
                            </div>
                            <div className="space-y-0.5 mt-0.5">
                              {filteredSlashCommands.map((cmd, cmdIdx) => (
                                <button
                                  key={cmd.id}
                                  type="button"
                                  onClick={() => handleSelectSlashCommand(cmd)}
                                  className={cn(
                                    'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer',
                                    slashMenu.selectedIdx === cmdIdx
                                      ? 'bg-primary text-primary-foreground'
                                      : 'hover:bg-muted text-foreground'
                                  )}
                                >
                                  <span
                                    className={cn(
                                      'h-7 w-7 rounded-md border flex items-center justify-center shrink-0',
                                      slashMenu.selectedIdx === cmdIdx
                                        ? 'bg-primary-foreground/15 border-primary-foreground/20 text-primary-foreground'
                                        : 'bg-background text-primary'
                                    )}
                                  >
                                    {getBlockIcon(cmd.type, Number(cmd.extraData?.level))}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="font-semibold truncate">{cmd.label}</div>
                                    <div
                                      className={cn(
                                        'text-[10px] truncate',
                                        slashMenu.selectedIdx === cmdIdx
                                          ? 'text-primary-foreground/80'
                                          : 'text-muted-foreground'
                                      )}
                                    >
                                      {cmd.description}
                                    </div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 4. CODE BLOCK WITH MULTIPLE PROGRAM STYLES */}
                    {block.type === 'code' && (
                      <CodeBlockEditor
                        block={block}
                        onUpdateData={(key, val) => handleUpdateBlockData(block.id, key, val)}
                      />
                    )}

                    {/* 5. PREFORMATTED BLOCK (WordPress Gutenberg Style) */}
                    {block.type === 'pre' && (
                      <div className="py-1">
                        <textarea
                          id={`textarea_${block.id}`}
                          value={String(block.data.text || '')}
                          onChange={(e) => handleUpdateBlockData(block.id, 'text', e.target.value)}
                          rows={4}
                          className="w-full rounded-lg border border-border/70 bg-muted/30 p-3 font-mono text-xs sm:text-sm leading-relaxed text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-2xs whitespace-pre"
                          placeholder="<pre> Preformatted text with preserved whitespace and tabs..."
                        />
                      </div>
                    )}

                    {/* 6. LIST BLOCK (Auto-growing clean items — zero scrollbars) */}
                    {block.type === 'list' && (
                      <div className="py-1 space-y-2">
                        {((block.data.items as any[]) || []).map((item, itemIdx) => (
                          <div key={itemIdx} className="flex items-start gap-2.5 group/item">
                            <span className="text-muted-foreground font-mono text-xs w-5 text-right shrink-0 select-none pt-1">
                              {block.data.ordered ? `${itemIdx + 1}.` : '•'}
                            </span>
                            <AutoGrowTextarea
                              id={`list_${block.id}_${itemIdx}`}
                              value={typeof item === 'string' ? item : item?.title || item?.text || ''}
                              onChange={(e) => {
                                const items = [...((block.data.items as any[]) || [])];
                                items[itemIdx] = e.target.value;
                                handleUpdateBlockData(block.id, 'items', items);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                  e.preventDefault();
                                  const items = [...((block.data.items as any[]) || [])];
                                  if (e.currentTarget.value.trim() === '' && items.length > 1) {
                                    items.splice(itemIdx, 1);
                                    handleUpdateBlockData(block.id, 'items', items);
                                    const newBlock: BlockNode = {
                                      id: `blk_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
                                      type: 'paragraph',
                                      data: { text: '' },
                                    };
                                    const updated = [...blocks];
                                    const blkIndex = blocks.findIndex((b) => b.id === block.id);
                                    updated.splice(blkIndex + 1, 0, newBlock);
                                    onChange(updated);
                                    setActiveBlockId(newBlock.id);
                                    setTimeout(() => {
                                      const el = document.getElementById(`textarea_${newBlock.id}`) as HTMLTextAreaElement | null;
                                      el?.focus();
                                    }, 40);
                                  } else {
                                    items.splice(itemIdx + 1, 0, '');
                                    handleUpdateBlockData(block.id, 'items', items);
                                    setTimeout(() => {
                                      const el = document.getElementById(`list_${block.id}_${itemIdx + 1}`) as HTMLTextAreaElement | null;
                                      el?.focus();
                                    }, 40);
                                  }
                                } else if (e.key === 'Backspace' && e.currentTarget.value === '' && ((block.data.items as any[]) || []).length > 1) {
                                  e.preventDefault();
                                  const items = [...((block.data.items as any[]) || [])];
                                  items.splice(itemIdx, 1);
                                  handleUpdateBlockData(block.id, 'items', items);
                                  setTimeout(() => {
                                    const prevEl = document.getElementById(`list_${block.id}_${Math.max(0, itemIdx - 1)}`) as HTMLTextAreaElement | null;
                                    prevEl?.focus();
                                  }, 40);
                                }
                              }}
                              placeholder="List item..."
                              className="flex-1 bg-transparent border-0 outline-none text-foreground/90 text-[15px] leading-[1.7] focus:ring-0 p-0"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const items = [...((block.data.items as any[]) || [])];
                                items.splice(itemIdx, 1);
                                handleUpdateBlockData(block.id, 'items', items);
                              }}
                              className="opacity-0 group-hover/item:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-opacity cursor-pointer shrink-0 mt-0.5"
                              title="Remove item"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            const items = [...((block.data.items as any[]) || [])];
                            items.push('');
                            handleUpdateBlockData(block.id, 'items', items);
                            setTimeout(() => {
                              const el = document.getElementById(`list_${block.id}_${items.length - 1}`) as HTMLInputElement | null;
                              el?.focus();
                            }, 40);
                          }}
                          className="text-xs text-primary hover:underline font-medium flex items-center gap-1 pt-1 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add list item</span>
                        </button>
                      </div>
                    )}

                    {/* 7. IMAGE BLOCK */}
                    {block.type === 'image' && (
                      <div className="space-y-3">
                        <input
                          type="file"
                          id={`img_input_${block.id}`}
                          accept="image/*"
                          onChange={(e) => handleUploadBlockImage(block.id, e)}
                          className="hidden"
                        />

                        {/* Image Preview & Upload Controls */}
                        <div className="flex flex-wrap items-center gap-4 p-3 rounded-xl border bg-muted/20">
                          <div className="h-20 w-32 rounded-lg border border-dashed bg-background flex items-center justify-center overflow-hidden shrink-0 relative shadow-2xs">
                            {block.data.url ? (
                              <img
                                src={String(block.data.url)}
                                alt={String(block.data.alt || 'Preview')}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex flex-col items-center justify-center text-muted-foreground/60">
                                <ImageIcon className="h-6 w-6 mb-1" />
                                <span className="text-[10px]">No Image</span>
                              </div>
                            )}
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={uploadingBlockId === block.id}
                                onClick={() => {
                                  const el = document.getElementById(`img_input_${block.id}`) as HTMLInputElement;
                                  el?.click();
                                }}
                                className="h-8 text-xs gap-1.5 cursor-pointer font-medium"
                              >
                                <Upload className={cn('h-3.5 w-3.5', uploadingBlockId === block.id && 'animate-spin')} />
                                <span>{uploadingBlockId === block.id ? 'Uploading...' : block.data.url ? 'Change Image' : 'Upload Image'}</span>
                              </Button>

                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setMediaPickerBlockId(block.id)}
                                className="h-8 text-xs gap-1.5 cursor-pointer font-medium"
                              >
                                <Folder className="h-3.5 w-3.5 text-amber-500" />
                                <span>Choose from Library</span>
                              </Button>

                              {block.data.url ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleUpdateBlockData(block.id, 'url', '')}
                                  className="h-8 text-xs text-destructive hover:bg-destructive/10 gap-1 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Clear</span>
                                </Button>
                              ) : null}
                            </div>
                            <p className="text-[10px] text-muted-foreground">
                              Images optimize with responsive presets and DAM pipeline automatically.
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-[10px] font-semibold text-muted-foreground uppercase">Image URL</label>
                            <Input
                              value={String(block.data.url || '')}
                              onChange={(e) => handleUpdateBlockData(block.id, 'url', e.target.value)}
                              placeholder="https://... or /media/..."
                              className="h-8 text-xs font-mono mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-semibold text-muted-foreground uppercase">Alt Text (SEO)</label>
                            <Input
                              value={String(block.data.alt || '')}
                              onChange={(e) => handleUpdateBlockData(block.id, 'alt', e.target.value)}
                              placeholder="Accessible description"
                              className="h-8 text-xs mt-1"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 6. QUOTE BLOCK (Editorial Pull-Quote Style — zero raw form boxes) */}
                    {block.type === 'quote' && (
                      <blockquote className="my-1 border-l-[3px] border-primary/75 bg-muted/20 rounded-r-xl pl-4 pr-3 py-3 space-y-2">
                        <AutoGrowTextarea
                          value={String(block.data.quote || '')}
                          onChange={(e) => handleUpdateBlockData(block.id, 'quote', e.target.value)}
                          className="w-full bg-transparent border-0 outline-none text-foreground/95 text-[15px] sm:text-[16px] italic leading-relaxed placeholder:text-muted-foreground/40 focus:ring-0 p-0"
                          placeholder="Write a pull-quote or key takeaway..."
                        />
                        <div className="flex items-center gap-2 text-xs text-muted-foreground pt-0.5 flex-wrap">
                          <span className="select-none opacity-60">—</span>
                          <input
                            type="text"
                            value={String(block.data.author || '')}
                            onChange={(e) => handleUpdateBlockData(block.id, 'author', e.target.value)}
                            placeholder="Attribution / Desk"
                            className="bg-transparent border-0 border-b border-transparent focus:border-primary/50 outline-none text-xs font-medium text-foreground/80 placeholder:text-muted-foreground/50 py-0.5 min-w-[140px] flex-1"
                          />
                          <span className="select-none opacity-40">·</span>
                          <input
                            type="text"
                            value={String(block.data.role || '')}
                            onChange={(e) => handleUpdateBlockData(block.id, 'role', e.target.value)}
                            placeholder="Label (e.g. At a Glance)"
                            className="bg-transparent border-0 border-b border-transparent focus:border-primary/50 outline-none text-xs text-muted-foreground placeholder:text-muted-foreground/50 py-0.5 min-w-[110px] flex-1"
                          />
                        </div>
                      </blockquote>
                    )}

                    {/* 7. CARDS GRID */}
                    {block.type === 'cards' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-muted-foreground">Genesis Feature Cards</span>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const items = (block.data.items as any[]) || [];
                              handleUpdateBlockData(block.id, 'items', [
                                ...items,
                                { title: `Feature ${items.length + 1}`, description: 'Feature description' },
                              ]);
                            }}
                            className="h-7 text-xs gap-1 cursor-pointer font-medium"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Add Card</span>
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {((block.data.items as any[]) || []).map((card, idx) => (
                            <div key={idx} className="p-3 rounded-lg border bg-background/60 space-y-2 text-xs">
                              <Input
                                value={card.title}
                                onChange={(e) => {
                                  const items = [...(block.data.items as any[])];
                                  items[idx].title = e.target.value;
                                  handleUpdateBlockData(block.id, 'items', items);
                                }}
                                placeholder="Card Title"
                                className="h-7.5 text-xs font-semibold"
                              />
                              <textarea
                                value={card.description}
                                onChange={(e) => {
                                  const items = [...(block.data.items as any[])];
                                  items[idx].description = e.target.value;
                                  handleUpdateBlockData(block.id, 'items', items);
                                }}
                                rows={2}
                                placeholder="Card description"
                                className="w-full rounded border bg-background p-2 text-xs"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 8. CALL TO ACTION (CTA) */}
                    {block.type === 'cta' && (
                      <div className="space-y-2.5 p-4 rounded-xl bg-primary/5 border border-primary/20">
                        <Input
                          value={String(block.data.title || '')}
                          onChange={(e) => handleUpdateBlockData(block.id, 'title', e.target.value)}
                          placeholder="CTA Headline"
                          className="h-8.5 text-xs font-bold"
                        />
                        <Input
                          value={String(block.data.description || '')}
                          onChange={(e) => handleUpdateBlockData(block.id, 'description', e.target.value)}
                          placeholder="Supporting call to action text..."
                          className="h-8 text-xs"
                        />
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <Input
                            value={String(block.data.buttonText || '')}
                            onChange={(e) => handleUpdateBlockData(block.id, 'buttonText', e.target.value)}
                            placeholder="Button Text"
                            className="h-8 text-xs font-semibold"
                          />
                          <Input
                            value={String(block.data.buttonUrl || '')}
                            onChange={(e) => handleUpdateBlockData(block.id, 'buttonUrl', e.target.value)}
                            placeholder="Target URL (/contact)"
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {/* 9. ACCORDION / FAQ (Clean Editorial Q&A Cards — zero cramped scrollbars) */}
                    {block.type === 'accordion' && (
                      <div className="rounded-xl border border-border/70 bg-muted/15 overflow-hidden">
                        <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-border/60 bg-muted/30">
                          <div className="flex items-center gap-2 min-w-0">
                            <HelpCircle className="h-4 w-4 text-primary shrink-0" />
                            <span className="text-xs font-semibold text-foreground truncate">
                              {String(block.data.title || 'Frequently Asked Questions')}
                            </span>
                            <span className="text-[11px] font-mono text-muted-foreground bg-background/80 px-1.5 py-0.5 rounded-md border border-border/50">
                              {((block.data.items as any[]) || []).length} Q&amp;A
                            </span>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const items = (block.data.items as any[]) || [];
                              handleUpdateBlockData(block.id, 'items', [
                                ...items,
                                { title: '', content: '' },
                              ]);
                            }}
                            className="h-7 px-2.5 text-xs gap-1 cursor-pointer font-medium shrink-0"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Add Q&amp;A</span>
                          </Button>
                        </div>
                        <div className="divide-y divide-border/60">
                          {((block.data.items as any[]) || []).map((item, idx) => (
                            <div key={idx} className="px-4 py-3.5 space-y-2 bg-card/60 hover:bg-card transition-colors group/faq">
                              <div className="flex items-start gap-2.5">
                                <span className="text-[11px] font-mono font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                                  Q{idx + 1}
                                </span>
                                <AutoGrowTextarea
                                  value={String(item.title || '')}
                                  onChange={(e) => {
                                    const items = [...(block.data.items as any[])];
                                    items[idx] = { ...items[idx], title: e.target.value };
                                    handleUpdateBlockData(block.id, 'items', items);
                                  }}
                                  placeholder="Enter question..."
                                  className="flex-1 bg-transparent border-0 outline-none text-[14px] font-semibold text-foreground placeholder:text-muted-foreground/45 focus:ring-0 p-0 leading-snug"
                                />
                                {((block.data.items as any[]) || []).length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const items = ((block.data.items as any[]) || []).filter((_, i) => i !== idx);
                                      handleUpdateBlockData(block.id, 'items', items);
                                    }}
                                    className="opacity-0 group-hover/faq:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-opacity cursor-pointer shrink-0"
                                    title="Remove question"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                              <div className="pl-8">
                                <AutoGrowTextarea
                                  value={String(item.content || '')}
                                  onChange={(e) => {
                                    const items = [...(block.data.items as any[])];
                                    items[idx] = { ...items[idx], content: e.target.value };
                                    handleUpdateBlockData(block.id, 'items', items);
                                  }}
                                  placeholder="Write a clear, helpful answer..."
                                  className="w-full bg-transparent border-0 outline-none text-[13.5px] text-muted-foreground focus:text-foreground leading-relaxed placeholder:text-muted-foreground/40 focus:ring-0 p-0"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 10. HTML / RICHTEXT CONTENT BLOCK */}
                    {(block.type === 'html' || (block.type as string) === 'richtext' || block.type === 'rich_text') && (
                      <HtmlBlockEditor
                        html={String(block.data.html || block.data.text || '')}
                        onChange={(newHtml) => handleUpdateBlockData(block.id, 'html', newHtml)}
                        blockId={block.id}
                      />
                    )}

                    {/* 11. TABLE BLOCK (Interactive Grid Editor) */}
                    {block.type === 'table' && (() => {
                      const headers = (block.data.headers as string[]) || ['Column 1', 'Column 2'];
                      const rows = (block.data.rows as string[][]) || [['', '']];
                      return (
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-muted-foreground">
                              Interactive Table ({headers.length} cols × {rows.length} rows)
                            </span>
                            <div className="flex items-center gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  const nextHeaders = [...headers, `Column ${headers.length + 1}`];
                                  const nextRows = rows.map((r) => [...r, '']);
                                  onChange(
                                    blocks.map((b) =>
                                      b.id === block.id ? { ...b, data: { ...b.data, headers: nextHeaders, rows: nextRows } } : b
                                    )
                                  );
                                }}
                                className="h-7 text-[11px] gap-1 cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                                <span>Add Col</span>
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  const nextRows = [...rows, headers.map(() => '')];
                                  handleUpdateBlockData(block.id, 'rows', nextRows);
                                }}
                                className="h-7 text-[11px] gap-1 cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                                <span>Add Row</span>
                              </Button>
                            </div>
                          </div>
                          <div className="overflow-x-auto rounded-lg border border-border">
                            <table className="w-full text-xs border-collapse">
                              <thead className="bg-muted/50 border-b">
                                <tr>
                                  {headers.map((h, cIdx) => (
                                    <th key={cIdx} className="p-1.5 border-r last:border-r-0 min-w-[110px]">
                                      <div className="flex items-center gap-1">
                                        <Input
                                          value={h}
                                          onChange={(e) => {
                                            const next = [...headers];
                                            next[cIdx] = e.target.value;
                                            handleUpdateBlockData(block.id, 'headers', next);
                                          }}
                                          className="h-7 text-xs font-semibold bg-background"
                                        />
                                        {headers.length > 1 && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const nextH = headers.filter((_, i) => i !== cIdx);
                                              const nextR = rows.map((r) => r.filter((_, i) => i !== cIdx));
                                              onChange(
                                                blocks.map((b) =>
                                                  b.id === block.id ? { ...b, data: { ...b.data, headers: nextH, rows: nextR } } : b
                                                )
                                              );
                                            }}
                                            className="p-1 text-muted-foreground hover:text-destructive cursor-pointer shrink-0"
                                            title="Remove column"
                                          >
                                            <Trash2 className="h-3 w-3" />
                                          </button>
                                        )}
                                      </div>
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {rows.map((row, rIdx) => (
                                  <tr key={rIdx} className="border-b last:border-b-0">
                                    {headers.map((_, cIdx) => (
                                      <td key={cIdx} className="p-1.5 border-r last:border-r-0">
                                        <Input
                                          value={row[cIdx] ?? ''}
                                          onChange={(e) => {
                                            const nextRows = rows.map((r, ri) =>
                                              ri === rIdx ? headers.map((__, ci) => (ci === cIdx ? e.target.value : r[ci] ?? '')) : r
                                            );
                                            handleUpdateBlockData(block.id, 'rows', nextRows);
                                          }}
                                          className="h-7 text-xs bg-background"
                                        />
                                      </td>
                                    ))}
                                    {rows.length > 1 && (
                                      <td className="p-1 w-8 text-center">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            handleUpdateBlockData(block.id, 'rows', rows.filter((_, i) => i !== rIdx));
                                          }}
                                          className="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
                                          title="Remove row"
                                        >
                                          <Trash2 className="h-3 w-3" />
                                        </button>
                                      </td>
                                    )}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })()}

                    {/* 12. DIVIDER BLOCK */}
                    {block.type === 'divider' && (
                      <div className="py-2 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-muted-foreground">Separator Line</span>
                          <div className="flex items-center gap-1">
                            {(['solid', 'dashed', 'dotted'] as const).map((style) => (
                              <button
                                key={style}
                                type="button"
                                onClick={() => handleUpdateBlockData(block.id, 'style', style)}
                                className={cn(
                                  'px-2 py-0.5 rounded text-[11px] capitalize border cursor-pointer',
                                  (block.data.style || 'solid') === style
                                    ? 'bg-primary text-primary-foreground border-primary'
                                    : 'bg-background text-muted-foreground hover:text-foreground'
                                )}
                              >
                                {style}
                              </button>
                            ))}
                          </div>
                        </div>
                        <hr
                          className={cn(
                            'border-border my-2',
                            block.data.style === 'dashed' && 'border-dashed',
                            block.data.style === 'dotted' && 'border-dotted'
                          )}
                        />
                      </div>
                    )}

                    {/* 13. SPACER BLOCK */}
                    {block.type === 'spacer' && (
                      <div className="flex items-center gap-4 py-2">
                        <span className="text-[11px] font-semibold text-muted-foreground shrink-0">
                          Vertical Spacer ({Number(block.data.height || 32)}px)
                        </span>
                        <input
                          type="range"
                          min={16}
                          max={128}
                          step={8}
                          value={Number(block.data.height || 32)}
                          onChange={(e) => handleUpdateBlockData(block.id, 'height', Number(e.target.value))}
                          className="flex-1 accent-primary cursor-pointer"
                        />
                      </div>
                    )}

                    {/* 14. BUTTON BLOCK */}
                    {block.type === 'button' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] font-semibold text-muted-foreground">Button Label</label>
                          <Input
                            value={String(block.data.label || '')}
                            onChange={(e) => handleUpdateBlockData(block.id, 'label', e.target.value)}
                            placeholder="Click Me"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-muted-foreground">Target URL</label>
                          <Input
                            value={String(block.data.url || '')}
                            onChange={(e) => handleUpdateBlockData(block.id, 'url', e.target.value)}
                            placeholder="https://..."
                            className="h-8 text-xs font-mono mt-1"
                          />
                        </div>
                      </div>
                    )}

                    {/* 15. EMBED BLOCK */}
                    {block.type === 'embed' && (
                      <div className="space-y-2">
                        <label className="text-[11px] font-semibold text-muted-foreground">
                          Embed URL (YouTube, Vimeo, or Iframe URL)
                        </label>
                        <Input
                          value={String(block.data.embedUrl || '')}
                          onChange={(e) => handleUpdateBlockData(block.id, 'embedUrl', e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="h-8 text-xs font-mono"
                        />
                      </div>
                    )}

                    {/* Fallback for other block types */}
                    {!['hero', 'heading', 'paragraph', 'code', 'pre', 'list', 'image', 'quote', 'cards', 'cta', 'accordion', 'html', 'richtext', 'rich_text', 'table', 'divider', 'spacer', 'button', 'embed'].includes(
                      block.type
                    ) && (
                      <div>
                        <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                          Block Data (JSON)
                        </label>
                        <textarea
                          value={JSON.stringify(block.data, null, 2)}
                          onChange={(e) => {
                            try {
                              const parsed = JSON.parse(e.target.value);
                              handleUpdateBlockData(block.id, 'data', parsed);
                            } catch {}
                          }}
                          rows={4}
                          className="w-full rounded-lg border bg-background p-2.5 font-mono text-xs focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* ── In-Between Block Inserter (Subtle on hover) ────────────────── */}
                <div className="relative h-2 group/insert flex items-center justify-center">
                  <div className="absolute inset-x-0 h-px bg-transparent group-hover/insert:bg-primary/25 transition-colors" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openPicker(index + 1);
                    }}
                    className="opacity-0 group-hover/insert:opacity-100 transition-all duration-150 transform scale-90 group-hover/insert:scale-100 h-5 px-2 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold flex items-center gap-1 shadow-md hover:bg-primary/90 cursor-pointer z-10"
                    title="Insert block here"
                  >
                    <Plus className="h-2.5 w-2.5" />
                    <span>Insert</span>
                  </button>
                </div>
              </React.Fragment>
            );
          })}
          </div>

          {/* Clickable Bottom Writing Area (WordPress style: click empty space below to keep writing) */}
          <div
            onClick={() => {
              setIsAllSelected(false);
              const last = blocks[blocks.length - 1];
              if (last && last.type === 'paragraph' && !String(last.data.text || '').trim()) {
                setActiveBlockId(last.id);
                document.getElementById(`textarea_${last.id}`)?.focus();
              } else {
                const newBlock: BlockNode = {
                  id: createBlockId(),
                  type: 'paragraph',
                  data: { text: '' },
                };
                commitBlocks([...blocks, newBlock]);
                setActiveBlockId(newBlock.id);
                setTimeout(() => {
                  document.getElementById(`textarea_${newBlock.id}`)?.focus();
                }, 30);
              }
            }}
            className="pt-6 pb-8 min-h-[100px] cursor-text flex items-start justify-between group/end"
          >
            <span className="text-xs text-muted-foreground/40 group-hover/end:text-muted-foreground/70 transition-colors select-none">
              Click here to continue writing, type <kbd className="font-mono">/</kbd> for blocks, or press <kbd className="font-mono">Ctrl+A</kbd> twice to select all...
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                openPicker(blocks.length);
              }}
              className="h-7 px-2.5 gap-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Block</span>
            </Button>
          </div>
        </div>
      )}

      {/* Block Picker Modal */}
      <BlockPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelectBlock={handleAddBlock}
      />

      {/* Media Picker Modal for In-Content Image Blocks */}
      <MediaPickerModal
        open={Boolean(mediaPickerBlockId)}
        onOpenChange={(open) => !open && setMediaPickerBlockId(null)}
        title="Select In-Article Image"
        description="Choose from existing media assets or upload a new image to insert into this content block."
        onSelect={(media) => {
          if (mediaPickerBlockId) {
            handleUpdateBlockData(mediaPickerBlockId, 'url', media.url);
            if (media.altText) {
              handleUpdateBlockData(mediaPickerBlockId, 'alt', media.altText);
            }
          }
          setMediaPickerBlockId(null);
        }}
      />

      {/* Paste Structured Article / HTML / Markdown Modal */}
      {isPasteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-2xl rounded-2xl border bg-card text-card-foreground shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <div>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <ClipboardPaste className="h-4 w-4 text-primary" />
                  <span>Paste Structured Content</span>
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Paste any article, Google Doc, WordPress HTML, or Markdown. Headings, paragraphs, lists, quotes, tables, code, and images will be split into individual blocks automatically.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsPasteModalOpen(false)}
                className="h-8 w-8 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-5 space-y-3">
              <textarea
                value={pasteModalText}
                onChange={(e) => setPasteModalText(e.target.value)}
                onPaste={(e) => {
                  const htmlData = e.clipboardData?.getData('text/html');
                  const plainText = e.clipboardData?.getData('text/plain');
                  const parsed = parseClipboardToBlocks(htmlData, plainText);
                  if (parsed && parsed.length > 0) {
                    e.preventDefault();
                    commitBlocks([...blocks, ...parsed]);
                    setIsPasteModalOpen(false);
                    setPasteModalText('');
                    showPasteToast(summarizeParsedBlocks(parsed));
                  }
                }}
                rows={12}
                placeholder="Press Ctrl+V here to paste formatted content from anywhere, or type/paste Markdown & HTML..."
                className="w-full rounded-xl border bg-background p-3.5 text-xs font-mono leading-relaxed focus:outline-none focus:ring-1 focus:ring-primary"
                autoFocus
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-muted-foreground">
                  Tip: You can also paste directly into any Paragraph block on the canvas!
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsPasteModalOpen(false)}
                    className="h-8 text-xs cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={!pasteModalText.trim()}
                    onClick={() => {
                      const trimmed = pasteModalText.trim();
                      const isHtml = /<(?:h[1-6]|p|ul|ol|li|blockquote|pre|table|figure|img|hr|div)\b/i.test(trimmed);
                      const parsed = isHtml
                        ? parseHtmlToBlocks(trimmed)
                        : parsePlainTextToBlocks(trimmed);
                      const finalBlocks =
                        parsed.length > 0
                          ? parsed
                          : [{ id: createBlockId(), type: 'paragraph' as BlockType, data: { text: trimmed } }];
                      commitBlocks([...blocks, ...finalBlocks]);
                      setIsPasteModalOpen(false);
                      setPasteModalText('');
                      showPasteToast(summarizeParsedBlocks(finalBlocks));
                    }}
                    className="h-8 text-xs gap-1.5 font-semibold cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Convert to Blocks</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// SUBCOMPONENT: CODE BLOCK EDITOR WITH MULTIPLE PROGRAM STYLES
// ────────────────────────────────────────────────────────────────────────────

interface CodeBlockEditorProps {
  block: BlockNode;
  onUpdateData: (key: string, value: unknown) => void;
}

function CodeBlockEditor({ block, onUpdateData }: CodeBlockEditorProps) {
  const [tabMode, setTabMode] = useState<'editor' | 'preview'>('editor');
  const [copied, setCopied] = useState(false);

  const code = String(block.data.code || '');
  const language = String(block.data.language || 'typescript');
  const filename = String(block.data.filename || '');
  const themeStyle = (block.data.themeStyle as CodeThemeStyle) || 'vscode';
  const showLineNumbers = block.data.showLineNumbers !== false;

  const currentTheme = PROGRAM_STYLES.find((t) => t.id === themeStyle) || PROGRAM_STYLES[0];

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Support Tab key indentation inside textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const val = target.value;
      const newVal = val.substring(0, start) + '  ' + val.substring(end);
      onUpdateData('code', newVal);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
    }
  };

  return (
    <div className="space-y-3">
      {/* Code Configuration Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg border bg-muted/30 text-xs">
        {/* Program Style Selector */}
        <div className="flex items-center gap-2">
          <span className="font-semibold text-muted-foreground flex items-center gap-1">
            <Terminal className="h-3.5 w-3.5 text-primary" />
            <span>Program Style:</span>
          </span>
          <div className="flex flex-wrap gap-1">
            {PROGRAM_STYLES.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => onUpdateData('themeStyle', style.id)}
                className={cn(
                  'px-2 py-0.5 rounded text-[11px] font-medium transition-all cursor-pointer border',
                  themeStyle === style.id
                    ? 'bg-primary text-primary-foreground border-primary font-semibold shadow-2xs'
                    : 'bg-background hover:bg-muted text-muted-foreground border-border'
                )}
                title={`${style.name} (${style.badge})`}
              >
                {style.name}
              </button>
            ))}
          </div>
        </div>

        {/* Right Tools: Line Numbers toggle & Editor/Preview tabs */}
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-muted-foreground font-medium select-none">
            <input
              type="checkbox"
              checked={showLineNumbers}
              onChange={(e) => onUpdateData('showLineNumbers', e.target.checked)}
              className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5"
            />
            <span>Line Numbers</span>
          </label>

          <div className="inline-flex items-center rounded-md border bg-background p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setTabMode('editor')}
              className={cn(
                'px-2 py-0.5 rounded transition-colors cursor-pointer',
                tabMode === 'editor' ? 'bg-muted text-foreground font-semibold' : 'text-muted-foreground'
              )}
            >
              Input Code
            </button>
            <button
              type="button"
              onClick={() => setTabMode('preview')}
              className={cn(
                'px-2 py-0.5 rounded transition-colors cursor-pointer',
                tabMode === 'preview' ? 'bg-muted text-foreground font-semibold' : 'text-muted-foreground'
              )}
            >
              Live Highlight
            </button>
          </div>
        </div>
      </div>

      {/* Language & Filename Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-muted-foreground shrink-0">Language:</span>
          <Select
            value={language}
            onValueChange={(val) => onUpdateData('language', val)}
          >
            <SelectTrigger className="h-8 flex-1 text-xs font-mono font-medium">
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
              {PROGRAM_LANGUAGES.map((lang) => (
                <SelectItem key={lang.value} value={lang.value}>
                  {lang.label} ({lang.value})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-muted-foreground shrink-0">Filename:</span>
          <Input
            value={filename}
            onChange={(e) => onUpdateData('filename', e.target.value)}
            placeholder="e.g. index.ts, schema.prisma, App.vue"
            className="h-8 text-xs font-mono flex-1"
          />
        </div>
      </div>

      {/* Code Editor or Live Program Styled Window */}
      {tabMode === 'editor' ? (
        <div className="relative rounded-xl border overflow-hidden shadow-sm">
          {/* Editor Header */}
          <div className="flex items-center justify-between px-3 py-1.5 bg-muted/60 border-b text-[11px] font-mono text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="text-primary font-semibold">{filename || `${language}.code`}</span>
              <span className="text-[10px] opacity-70">({language})</span>
            </div>
            <span className="text-[10px] text-muted-foreground/80">Press Tab to indent 2 spaces</span>
          </div>

          <textarea
            value={code}
            onChange={(e) => onUpdateData('code', e.target.value)}
            onKeyDown={handleKeyDown}
            rows={7}
            className="w-full bg-zinc-950 text-zinc-100 p-3 font-mono text-xs focus:outline-none leading-relaxed resize-y selection:bg-primary/40"
            placeholder={`// Write ${language} code here...\nfunction example() {\n  return "neat code";\n}`}
          />
        </div>
      ) : (
        /* Formatted IDE Style Window Preview */
        <CodeBlockDisplay
          code={code}
          language={language}
          filename={filename}
          themeStyle={themeStyle}
          showLineNumbers={showLineNumbers}
        />
      )}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// SUBCOMPONENT: CODE BLOCK DISPLAY (IDE WINDOW STYLED PREVIEW)
// ────────────────────────────────────────────────────────────────────────────

interface CodeBlockDisplayProps {
  code: string;
  language: string;
  filename: string;
  themeStyle: CodeThemeStyle;
  showLineNumbers: boolean;
}

function CodeBlockDisplay({
  code,
  language,
  filename,
  themeStyle,
  showLineNumbers,
}: CodeBlockDisplayProps) {
  const [copied, setCopied] = useState(false);
  const themeConfig = PROGRAM_STYLES.find((t) => t.id === themeStyle) || PROGRAM_STYLES[0];
  const lines = code ? code.split('\n') : ['// No code entered'];

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className={cn(
        'rounded-xl border overflow-hidden font-mono text-xs shadow-md transition-all',
        themeConfig.bgClass,
        themeConfig.borderClass
      )}
    >
      {/* Titlebar with Window Controls */}
      <div className={cn('flex items-center justify-between px-3 py-2 select-none', themeConfig.headerBg)}>
        {/* Left Window Dots */}
        <div className="flex items-center gap-2">
          {themeConfig.dotsStyle === 'macos' && (
            <div className="flex items-center gap-1.5 mr-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
            </div>
          )}

          {themeConfig.dotsStyle === 'minimal' && (
            <FileCode className="h-3.5 w-3.5 text-slate-500 mr-1" />
          )}

          <span
            className={cn(
              'font-semibold text-[11.5px] truncate max-w-[200px]',
              themeStyle === 'github' ? 'text-slate-800' : 'text-slate-200'
            )}
          >
            {filename || `${language || 'snippet'}`}
          </span>
          <Badge
            variant="outline"
            className="text-[9px] uppercase font-mono px-1.5 py-0 h-4 border-white/20 text-muted-foreground"
          >
            {language}
          </Badge>
        </div>

        {/* Right Tools: Copy Button & Theme Badge */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-muted-foreground/60 hidden sm:inline">
            {themeConfig.name}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className={cn(
              'p-1 px-2 rounded flex items-center gap-1 text-[10.5px] transition-colors cursor-pointer border',
              copied
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                : 'hover:bg-white/10 text-muted-foreground hover:text-white border-white/10'
            )}
            title="Copy Code to Clipboard"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                <span className="font-semibold text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Body with Optional Line Numbers */}
      <div className={cn('p-3 overflow-x-auto thin-scrollbar leading-relaxed', themeConfig.textColor)}>
        <pre className="font-mono text-xs m-0">
          <code>
            {lines.map((line, idx) => (
              <div key={idx} className="table-row">
                {showLineNumbers && (
                  <span
                    className={cn(
                      'table-cell select-none text-right pr-3 mr-3 font-mono text-[11px] opacity-60',
                      themeConfig.lineNumClass
                    )}
                    style={{ minWidth: '2.5rem' }}
                  >
                    {idx + 1}
                  </span>
                )}
                <span className="table-cell pl-3 font-mono whitespace-pre">
                  {highlightCodeTokens(line, themeStyle)}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

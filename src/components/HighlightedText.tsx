import type { HighlightSpan } from '../engine/types';

interface HighlightedTextProps {
  text: string;
  highlights: HighlightSpan[];
}

/**
 * Safely renders untrusted user text with highlighted suspicious spans using React text nodes only.
 * Never uses dangerouslySetInnerHTML.
 */
export function HighlightedText({ text, highlights }: HighlightedTextProps) {
  if (!text) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">No text submitted.</p>;
  }

  if (highlights.length === 0) {
    return (
      <p className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
        {text}
      </p>
    );
  }

  const segments: Array<{ key: string; content: string; highlight?: HighlightSpan }> = [];
  let cursor = 0;

  for (const span of highlights) {
    const safeStart = Math.max(cursor, Math.min(span.start, text.length));
    const safeEnd = Math.max(safeStart, Math.min(span.end, text.length));

    if (safeStart > cursor) {
      segments.push({
        key: `txt-${cursor}`,
        content: text.slice(cursor, safeStart),
      });
    }

    if (safeEnd > safeStart) {
      segments.push({
        key: `hl-${safeStart}-${safeEnd}`,
        content: text.slice(safeStart, safeEnd),
        highlight: span,
      });
    }

    cursor = safeEnd;
  }

  if (cursor < text.length) {
    segments.push({
      key: `txt-${cursor}`,
      content: text.slice(cursor),
    });
  }

  return (
    <p className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
      {segments.map((seg) =>
        seg.highlight ? (
          <mark
            key={seg.key}
            title={`Flagged by rule ${seg.highlight.ruleId} (${seg.highlight.category.replace('_', ' ')})`}
            className="rounded bg-[#EF4423]/20 px-1 py-0.5 font-semibold text-zinc-950 underline decoration-[#EF4423] decoration-2 underline-offset-2 dark:bg-[#EF4423]/28 dark:text-orange-100 dark:decoration-[#FF7857]"
          >
            {seg.content}
          </mark>
        ) : (
          <span key={seg.key}>{seg.content}</span>
        )
      )}
    </p>
  );
}

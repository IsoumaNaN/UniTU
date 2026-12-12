import { useMemo } from "react";
import katex from "katex";
import { marked } from "marked";

const katexCache = new Map<string, string>();

function renderKatex(tex: string, displayMode: boolean): string {
  const key = `${displayMode ? "D" : "I"}:${tex}`;
  const cached = katexCache.get(key);
  if (cached !== undefined) return cached;
  try {
    const out = katex.renderToString(tex.trim(), {
      displayMode,
      throwOnError: false,
      strict: "ignore",
      trust: false,
    });
    if (katexCache.size > 2000) katexCache.clear();
    katexCache.set(key, out);
    return out;
  } catch {
    return escapeHtml(tex);
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function replaceMathWithPlaceholders(
  input: string,
  stash: string[],
): string {
  let text = input;

  // 1. Display math $$...$$
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex: string) => {
    const id = stash.length;
    stash.push(`<div class="my-3 overflow-x-auto">${renderKatex(tex, true)}</div>`);
    return `@@UNITU_STASH_${id}@@`;
  });

  // 2. Display math \[...\]
  text = text.replace(/\\\[([\s\S]+?)\\\]/g, (_, tex: string) => {
    const id = stash.length;
    stash.push(`<div class="my-3 overflow-x-auto">${renderKatex(tex, true)}</div>`);
    return `@@UNITU_STASH_${id}@@`;
  });

  // 3. Inline math \(...\)
  text = text.replace(/\\\((.+?)\\\)/g, (_, tex: string) => {
    const id = stash.length;
    stash.push(renderKatex(tex, false));
    return `@@UNITU_STASH_${id}@@`;
  });

  // 4. Inline math $...$ (avoid matching currency like $5 and $10 on separate phrases with leading/trailing spaces)
  text = text.replace(/(?<!\\)\$(?!\s)((?:\\\$|[^$\n])+?)(?<!\s)\$/g, (_, tex: string) => {
    const id = stash.length;
    stash.push(renderKatex(tex, false));
    return `@@UNITU_STASH_${id}@@`;
  });

  return text;
}

function renderMarkdownWithMath(raw: string): string {
  const stash: string[] = [];
  let text = String(raw ?? "").replace(/\r\n/g, "\n");

  // Protect fenced code blocks from math scanning
  text = text.replace(/```([\w-]*)\n([\s\S]*?)```/g, (full) => {
    const id = stash.length;
    stash.push(full);
    return `@@UNITU_CODEBLOCK_${id}@@`;
  });

  // Protect inline code spans from math scanning
  text = text.replace(/`([^`\n]+)`/g, (full) => {
    const id = stash.length;
    stash.push(full);
    return `@@UNITU_CODEBLOCK_${id}@@`;
  });

  // Replace LaTeX segments with placeholders
  text = replaceMathWithPlaceholders(text, stash);

  // Restore protected code blocks before marked runs so marked formats code cleanly
  text = text.replace(/@@UNITU_CODEBLOCK_(\d+)@@/g, (_, idx: string) => stash[Number(idx)] ?? "");

  const parsed = marked.parse(text, {
    gfm: true,
    breaks: false,
    async: false,
  }) as string;

  return parsed.replace(/@@UNITU_STASH_(\d+)@@/g, (_, idx: string) => stash[Number(idx)] ?? "");
}

function renderInlineWithMath(raw: string): string {
  const stash: string[] = [];
  let text = String(raw ?? "").replace(/\r\n/g, "\n");

  // Protect inline code
  text = text.replace(/`([^`\n]+)`/g, (_, code: string) => {
    const id = stash.length;
    stash.push(`<code>${escapeHtml(code)}</code>`);
    return `@@UNITU_STASH_${id}@@`;
  });

  // Render inline/display math
  text = replaceMathWithPlaceholders(text, stash);

  // Escape remaining raw HTML
  text = escapeHtml(text);

  // Simple inline Markdown emphasis & line breaks
  text = text.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, "<em>$1</em>");
  text = text.replace(/\n/g, "<br />");

  return text.replace(/@@UNITU_STASH_(\d+)@@/g, (_, idx: string) => stash[Number(idx)] ?? "");
}

export interface MarkdownMathProps {
  content: string;
  mode?: "markdown" | "inline";
  className?: string;
}

export function MarkdownMath({
  content,
  mode = "inline",
  className = "",
}: MarkdownMathProps) {
  const html = useMemo(() => {
    if (!content) return "";
    return mode === "markdown"
      ? renderMarkdownWithMath(content)
      : renderInlineWithMath(content);
  }, [content, mode]);

  if (!content) return null;

  if (mode === "inline") {
    return (
      <span
        className={className}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div
      className={`study-prose [&_blockquote]:my-3 [&_blockquote]:border-l-3 [&_blockquote]:border-brand [&_blockquote]:bg-brand-soft [&_blockquote]:px-4 [&_blockquote]:py-2.5 [&_blockquote]:rounded-r-[6px] [&_h2]:mt-6 [&_h2]:mb-2.5 [&_h2]:border-b [&_h2]:border-border [&_h2]:pb-1.5 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_ol]:my-2.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2.5 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-[8px] [&_pre]:border [&_pre]:border-border [&_pre]:bg-[var(--code-bg)] [&_pre]:p-3.5 [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_table]:overflow-hidden [&_table]:rounded-[8px] [&_table]:border [&_table]:border-border [&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-2 [&_td]:text-sm [&_th]:border [&_th]:border-border [&_th]:bg-surface-alt [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-sm [&_th]:font-semibold [&_ul]:my-2.5 [&_ul]:list-disc [&_ul]:pl-6 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

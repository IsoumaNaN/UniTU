import { useEffect, useState } from "react";
import { Check, Copy, Play } from "lucide-react";
import { useTheme } from "@/store/themeStore";
import { copyToClipboard } from "@/components/study/utils";

type SupportedLang = "c" | "java" | "bash" | "text";

interface HighlighterLike {
  codeToHtml: (code: string, opts: { lang: string; theme: string }) => string;
}

let highlighterPromise: Promise<HighlighterLike | null> | null = null;
let cachedHighlighter: HighlighterLike | null = null;

function getShikiHighlighter(): Promise<HighlighterLike | null> {
  if (cachedHighlighter) return Promise.resolve(cachedHighlighter);
  if (!highlighterPromise) {
    highlighterPromise = import("./shikiHighlighter")
      .then(async ({ loadFineGrainedHighlighter }) => {
        const hl = await loadFineGrainedHighlighter();
        cachedHighlighter = hl as unknown as HighlighterLike;
        return cachedHighlighter;
      })
      .catch(() => null);
  }
  return highlighterPromise;
}

export interface CodeBlockProps {
  code: string;
  language?: SupportedLang | string;
  label?: string;
  onOpenInIde?: (code: string) => void;
  openInIdeLabel?: string;
  className?: string;
}

function normalizeLang(lang?: string): SupportedLang {
  const s = (lang ?? "text").toLowerCase().trim();
  if (s === "c" || s === "cpp" || s === "c++") return "c";
  if (s === "java") return "java";
  if (s === "bash" || s === "sh" || s === "shell") return "bash";
  return "text";
}

export function CodeBlock({
  code,
  language = "c",
  label,
  onOpenInIde,
  openInIdeLabel = "Mở trong C IDE",
  className = "",
}: CodeBlockProps) {
  const { resolvedTheme } = useTheme();
  const [html, setHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const normalizedLang = normalizeLang(language);
  const shikiTheme = resolvedTheme === "dark" ? "github-dark-default" : "github-light";

  useEffect(() => {
    if (!code || normalizedLang === "text") {
      setHtml(null);
      return;
    }

    let cancelled = false;

    const renderWith = (hl: HighlighterLike | null) => {
      if (cancelled || !hl) return;
      try {
        const rendered = hl.codeToHtml(code, {
          lang: normalizedLang,
          theme: shikiTheme,
        });
        if (!cancelled) setHtml(rendered);
      } catch {
        if (!cancelled) setHtml(null);
      }
    };

    if (cachedHighlighter) {
      renderWith(cachedHighlighter);
    } else {
      void getShikiHighlighter().then(renderWith);
    }

    return () => {
      cancelled = true;
    };
  }, [code, normalizedLang, shikiTheme]);

  if (!code) return null;

  const handleCopy = async () => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div
      className={`overflow-hidden rounded-[8px] border border-border bg-[var(--code-bg)] ${className}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border bg-[var(--code-head)] px-3 py-1.5">
        <span className="truncate font-mono text-xs font-medium text-muted">
          {label || normalizedLang.toUpperCase()}
        </span>
        <div className="flex shrink-0 items-center gap-1.5">
          {onOpenInIde && (
            <button
              type="button"
              onClick={() => onOpenInIde(code)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] border border-brand/30 bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand transition-colors hover:bg-brand hover:text-brand-on"
            >
              <Play className="h-3 w-3" />
              <span>{openInIdeLabel}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] border border-border bg-surface px-2 py-0.5 text-xs font-medium text-muted transition-colors hover:border-border-strong hover:text-ink"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-ok" />
                <span className="text-ok">Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Sao chép</span>
              </>
            )}
          </button>
        </div>
      </div>

      {html ? (
        <div
          className="shiki-wrap"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre
          tabIndex={0}
          className="m-0 overflow-x-auto bg-[var(--code-bg)] p-3.5 font-mono text-[0.84rem] leading-relaxed text-ink"
        >
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}

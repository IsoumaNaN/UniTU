import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Lightbulb,
  Play,
  Sparkles,
} from "lucide-react";
import { useProgress } from "@/store/progressStore";
import type {
  ChapterMeta,
  DiagramEntry,
  LessonBlock,
  LessonItem,
  SubjectId,
} from "@/types/study";
import { CodeBlock } from "./CodeBlock";
import { DiagramCard } from "./DiagramLightbox";
import { MarkdownMath } from "./MarkdownMath";
import { detectCodeLanguage, slugifyHeading } from "./utils";

export interface DocsLessonReaderProps {
  subjectId: SubjectId;
  lessons: LessonItem[];
  chapters: ChapterMeta[];
  diagrams?: Record<string, DiagramEntry>;
  initialLessonId?: string;
  onOpenVisualizer?: (vizMode: string) => void;
  onOpenPractice?: (chapterId: number | string) => void;
  onOpenInIde?: (code: string, label?: string) => void;
}

interface TocItem {
  id: string;
  text: string;
  level: number;
}

function renderCalloutKind(kind?: string): string {
  switch (kind) {
    case "tip":
      return "callout-tip";
    case "warn":
    case "trap":
      return "callout-warn";
    case "err":
    case "danger":
      return "callout-err";
    default:
      return "callout-note";
  }
}

export function DocsLessonReader({
  subjectId,
  lessons,
  chapters,
  diagrams = {},
  initialLessonId,
  onOpenVisualizer,
  onOpenPractice,
  onOpenInIde,
}: DocsLessonReaderProps) {
  const { getProgress, isQaMastered, toggleQaMastered, setLastViewed } = useProgress();
  const savedLastId = getProgress(subjectId).lastLessonId;

  const [activeId, setActiveId] = useState<string>(() => {
    const candidate = initialLessonId || savedLastId;
    if (candidate && lessons.some((l) => l.id === candidate)) return candidate;
    return lessons[0]?.id ?? "";
  });

  const [tocItems, setTocItems] = useState<TocItem[]>([]);
  const articleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (initialLessonId && lessons.some((l) => l.id === initialLessonId)) {
      setActiveId(initialLessonId);
    }
  }, [initialLessonId, lessons]);

  const activeIdx = useMemo(() => {
    const i = lessons.findIndex((l) => l.id === activeId);
    return i >= 0 ? i : 0;
  }, [lessons, activeId]);

  const activeLesson = lessons[activeIdx] ?? null;

  useEffect(() => {
    if (activeLesson?.id) {
      setLastViewed(subjectId, { lastLessonId: activeLesson.id });
    }
  }, [subjectId, activeLesson?.id, setLastViewed]);

  // Build TOC from rendered headings so both structured sections AND Markdown content work
  useEffect(() => {
    const container = articleRef.current;
    if (!container || !activeLesson) {
      setTocItems([]);
      return;
    }
    const headings = Array.from(container.querySelectorAll<HTMLElement>("h2, h3"));
    const items: TocItem[] = [];
    headings.forEach((el, idx) => {
      // Strip KaTeX MathML/annotation clones so TOC shows clean single text
      const clone = el.cloneNode(true) as HTMLElement;
      clone
        .querySelectorAll(".katex-mathml, annotation, .sr-only, .visually-hidden")
        .forEach((n) => n.remove());
      const text = (clone.textContent || "").replace(/\s+/g, " ").trim();
      if (!text) return;
      if (!el.id) {
        el.id = slugifyHeading(text, idx);
      }
      items.push({
        id: el.id,
        text,
        level: el.tagName === "H3" ? 3 : 2,
      });
    });
    setTocItems(items);
  }, [activeLesson?.id]);

  const chapterMap = useMemo(
    () => new Map(chapters.map((c) => [String(c.id), c])),
    [chapters],
  );

  const groupedLessons = useMemo(() => {
    const groups: { chapterId: string; label: string; fullLabel: string; items: LessonItem[] }[] =
      [];
    const byKey = new Map<
      string,
      { chapterId: string; label: string; fullLabel: string; items: LessonItem[] }
    >();
    for (const lesson of lessons) {
      const key = String(lesson.chapter);
      let g = byKey.get(key);
      if (!g) {
        const ch = chapterMap.get(key);
        const fullLabel = ch ? `${ch.short} · ${ch.title}` : `Chương ${key}`;
        const label = ch
          ? ch.short.includes("·")
            ? ch.short
            : `${ch.short} · ${ch.title}`
          : `Chương ${key}`;
        g = {
          chapterId: key,
          label,
          fullLabel,
          items: [],
        };
        byKey.set(key, g);
        groups.push(g);
      }
      g.items.push(lesson);
    }
    return groups;
  }, [lessons, chapterMap]);

  const completedCount = useMemo(
    () => lessons.filter((l) => isQaMastered(subjectId, l.id)).length,
    [lessons, isQaMastered, subjectId],
  );

  if (!activeLesson) {
    return (
      <div className="card text-center text-sm text-muted">
        Chưa có bài học lý thuyết cho môn học này.
      </div>
    );
  }

  const isDone = isQaMastered(subjectId, activeLesson.id);
  const prevLesson = activeIdx > 0 ? lessons[activeIdx - 1] : null;
  const nextLesson = activeIdx < lessons.length - 1 ? lessons[activeIdx + 1] : null;
  const takeaways = activeLesson.takeaways ?? activeLesson.keyTakeaways ?? [];
  const activeChapter = chapterMap.get(String(activeLesson.chapter));

  const selectLesson = (id: string) => {
    setActiveId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderBlock = (block: LessonBlock, idx: number) => {
    switch (block.type) {
      case "p":
        return (
          <p key={idx} className="my-2.5 leading-relaxed">
            <MarkdownMath content={block.text} mode="inline" />
          </p>
        );
      case "ul":
        return (
          <ul key={idx} className="my-2.5 list-disc space-y-1.5 pl-5">
            {block.items.map((item, i) => (
              <li key={i}>
                <MarkdownMath content={item} mode="inline" />
              </li>
            ))}
          </ul>
        );
      case "ol":
        return (
          <ol key={idx} className="my-2.5 list-decimal space-y-1.5 pl-5">
            {block.items.map((item, i) => (
              <li key={i}>
                <MarkdownMath content={item} mode="inline" />
              </li>
            ))}
          </ol>
        );
      case "code": {
        const lang = detectCodeLanguage(block.language || block.filename, subjectId);
        return (
          <CodeBlock
            key={idx}
            code={block.code}
            language={lang}
            label={block.filename || lang.toUpperCase()}
            onOpenInIde={
              subjectId === "ct175" && lang === "c" && onOpenInIde
                ? (c) => onOpenInIde(c, block.filename || activeLesson.title)
                : undefined
            }
            className="my-3.5"
          />
        );
      }
      case "table":
        return (
          <div key={idx} className="study-table-wrap my-3.5">
            <table className="study-table">
              {block.caption && <caption>{block.caption}</caption>}
              <thead>
                <tr>
                  {block.headers.map((h, i) => (
                    <th key={i}>
                      <MarkdownMath content={h} mode="inline" />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci}>
                        <MarkdownMath content={cell} mode="inline" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case "callout":
        return (
          <div key={idx} className={`callout my-3.5 ${renderCalloutKind(block.kind)}`}>
            {block.title && (
              <div className="callout-title flex items-center gap-1.5">
                {block.kind === "warn" || block.kind === "trap" ? (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-warn" />
                ) : (
                  <Lightbulb className="h-4 w-4 shrink-0 text-brand" />
                )}
                <span>{block.title}</span>
              </div>
            )}
            <div className="text-sm">
              <MarkdownMath content={block.text} mode="inline" />
            </div>
          </div>
        );
      case "diagram": {
        const entry = diagrams[block.id];
        if (!entry) return null;
        return <DiagramCard key={idx} diagram={entry} className="my-4" />;
      }
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {/* Mobile Lesson Picker */}
      <div className="card flex flex-col gap-2 p-3 lg:hidden">
        <div className="flex items-center justify-between text-xs text-muted">
          <span className="font-semibold">Chọn bài học</span>
          <span className="font-mono">
            {completedCount}/{lessons.length} đã học
          </span>
        </div>
        <select
          aria-label="Chọn bài học"
          value={activeLesson.id}
          onChange={(e) => selectLesson(e.target.value)}
          className="w-full rounded-[6px] border border-border-strong bg-surface px-2.5 py-2 text-sm text-ink"
        >
          {groupedLessons.map((g) => (
            <optgroup key={g.chapterId} label={g.label}>
              {g.items.map((l) => (
                <option key={l.id} value={l.id}>
                  {isQaMastered(subjectId, l.id) ? "✓ " : ""}
                  {l.code} — {l.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* 3-Column Academic Docs Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[290px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[310px_minmax(0,1fr)_240px]">
        {/* Left Sidebar */}
        <aside
          aria-label="Mục lục bài học"
          className="sticky top-[108px] hidden max-h-[calc(100vh-124px)] overflow-y-auto rounded-[8px] border border-border bg-surface p-3.5 lg:block"
        >
          <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              <BookOpen className="h-3.5 w-3.5" />
              Giáo trình
            </span>
            <span className="font-mono text-xs text-muted">
              {completedCount}/{lessons.length}
            </span>
          </div>

          <div className="space-y-4">
            {groupedLessons.map((group) => (
              <div key={group.chapterId}>
                <div
                  title={group.fullLabel}
                  className="mb-1.5 px-2 text-[11.5px] font-semibold leading-snug tracking-tight text-muted"
                >
                  {group.label}
                </div>
                <ul className="m-0 list-none space-y-0.5 p-0">
                  {group.items.map((lesson) => {
                    const selected = lesson.id === activeLesson.id;
                    const mastered = isQaMastered(subjectId, lesson.id);
                    return (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          onClick={() => selectLesson(lesson.id)}
                          aria-current={selected ? "page" : undefined}
                          className={`flex w-full cursor-pointer items-start gap-2 rounded-[6px] border-0 px-2 py-2 text-left text-[13px] leading-snug transition-colors ${
                            selected
                              ? "bg-brand-soft font-semibold text-brand"
                              : "bg-transparent text-ink hover:bg-surface-alt"
                          }`}
                        >
                          <span className="mt-0.5 shrink-0">
                            {mastered ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-ok" />
                            ) : (
                              <Circle className="h-3.5 w-3.5 text-border-strong" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="mr-1.5 font-mono text-[11.5px] opacity-75">
                              {lesson.code}
                            </span>
                            {lesson.title}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* Center Prose Column */}
        <article ref={articleRef} className="card mx-auto w-full max-w-[1060px] min-w-0 p-6 sm:p-8 lg:p-9">
          {/* Header Metadata */}
          <header className="mb-6 border-b border-border pb-5">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="tag tag-primary font-mono">{activeLesson.code}</span>
              {activeChapter && <span className="tag">{activeChapter.short}</span>}
              {activeLesson.readMin && (
                <span className="tag">
                  <Clock className="h-3 w-3" />
                  {activeLesson.readMin} phút đọc
                </span>
              )}
              {activeLesson.errataCount ? (
                <span className="tag tag-warn">
                  Đính chính {activeLesson.errataCount} Errata
                </span>
              ) : null}
              {isDone && <span className="tag tag-mastered">Đã học xong</span>}
            </div>

            <h1 className="m-0 text-xl font-bold tracking-tight sm:text-2xl">
              {activeLesson.title}
            </h1>

            {activeLesson.summary && (
              <p className="mt-2 mb-0 text-sm leading-relaxed text-muted">
                <MarkdownMath content={activeLesson.summary} mode="inline" />
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleQaMastered(subjectId, activeLesson.id)}
                className={`btn btn-sm ${isDone ? "btn-secondary" : "btn-brand"}`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isDone ? "Bỏ đánh dấu đã học" : "Đánh dấu đã học"}</span>
              </button>

              {activeLesson.vizMode && onOpenVisualizer && (
                <button
                  type="button"
                  onClick={() => onOpenVisualizer(activeLesson.vizMode!)}
                  className="btn btn-secondary btn-sm"
                >
                  <Play className="h-3.5 w-3.5 text-brand" />
                  <span>{activeLesson.vizLabel || "Mở mô phỏng trực quan"}</span>
                </button>
              )}

              {onOpenPractice && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenPractice(activeLesson.practiceChapter ?? activeLesson.chapter)
                  }
                  className="btn btn-ghost btn-sm"
                >
                  <span>Sang luyện tập chương này →</span>
                </button>
              )}
            </div>
          </header>

          {/* Lesson Hero Diagram */}
          {activeLesson.diagram && diagrams[activeLesson.diagram] && (
            <DiagramCard diagram={diagrams[activeLesson.diagram]} className="mb-6" />
          )}

          {/* Body: Structured Sections (CT175/CT176) OR Markdown+KaTeX (TN012) */}
          {activeLesson.sections && activeLesson.sections.length > 0 ? (
            <div className="study-prose space-y-6">
              {activeLesson.sections.map((section, sIdx) => {
                const secId = section.id || slugifyHeading(section.heading, sIdx);
                return (
                  <section key={secId} className="scroll-mt-20">
                    <h2
                      id={secId}
                      className="mb-3 border-b border-border pb-1.5 text-lg font-bold tracking-tight"
                    >
                      {section.heading}
                    </h2>
                    <div>{section.blocks.map((b, bIdx) => renderBlock(b, bIdx))}</div>
                  </section>
                );
              })}
            </div>
          ) : activeLesson.content ? (
            <MarkdownMath content={activeLesson.content} mode="markdown" />
          ) : null}

          {/* Key Takeaways */}
          {takeaways.length > 0 && (
            <aside className="callout callout-tip mt-7">
              <div className="callout-title flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-ok" />
                <span>Tóm tắt trọng tâm cần nhớ</span>
              </div>
              <ul className="m-0 mt-1.5 list-disc space-y-1 pl-5 text-sm">
                {takeaways.map((t, i) => (
                  <li key={i}>
                    <MarkdownMath content={t} mode="inline" />
                  </li>
                ))}
              </ul>
            </aside>
          )}

          {/* Prev / Next Footer */}
          <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            {prevLesson ? (
              <button
                type="button"
                onClick={() => selectLesson(prevLesson.id)}
                className="btn btn-secondary btn-sm max-w-[48%] text-left"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {prevLesson.code}: {prevLesson.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextLesson ? (
              <button
                type="button"
                onClick={() => selectLesson(nextLesson.id)}
                className="btn btn-primary btn-sm max-w-[48%] text-right"
              >
                <span className="truncate">
                  {nextLesson.code}: {nextLesson.title}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => toggleQaMastered(subjectId, activeLesson.id)}
                className="btn btn-brand btn-sm"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isDone ? "Đã hoàn tất giáo trình" : "Hoàn thành bài cuối"}</span>
              </button>
            )}
          </footer>
        </article>

        {/* Right Sticky TOC */}
        <aside
          aria-label="Trong bài này"
          className="sticky top-[108px] hidden max-h-[calc(100vh-124px)] overflow-y-auto xl:block"
        >
          {tocItems.length > 0 && (
            <div className="border-l border-border pl-4">
              <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                Trong bài này
              </div>
              <ul className="m-0 list-none space-y-2 p-0">
                {tocItems.map((item) => (
                  <li key={item.id} className={item.level === 3 ? "pl-3" : ""}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        const target = document.getElementById(item.id);
                        target?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className="block text-[12.5px] leading-snug text-muted no-underline transition-colors hover:text-brand"
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

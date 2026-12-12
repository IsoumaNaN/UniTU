import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Layers,
  List,
  RotateCcw,
  Search,
  Shuffle,
} from "lucide-react";
import { useProgress } from "@/store/progressStore";
import type {
  ChapterMeta,
  DiagramEntry,
  FlashcardItem,
  SubjectId,
} from "@/types/study";
import { CodeBlock } from "./CodeBlock";
import { DiagramCard } from "./DiagramLightbox";
import { MarkdownMath } from "./MarkdownMath";
import { detectCodeLanguage, normalizeVN, shuffleArray } from "./utils";

export interface FlashcardDeckProps {
  subjectId: SubjectId;
  cards: FlashcardItem[];
  chapters: ChapterMeta[];
  diagrams?: Record<string, DiagramEntry>;
}

export function FlashcardDeck({
  subjectId,
  cards,
  chapters,
  diagrams = {},
}: FlashcardDeckProps) {
  const { getQaStatus, setQaStatus } = useProgress();

  const [viewMode, setViewMode] = useState<"3d" | "list">("3d");
  const [chapterFilter, setChapterFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "unmastered" | "review" | "mastered">(
    "all",
  );
  const [query, setQuery] = useState("");
  const [shuffled, setShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [allExpanded, setAllExpanded] = useState(false);

  const chapterMap = useMemo(
    () => new Map(chapters.map((c) => [String(c.id), c])),
    [chapters],
  );

  const stats = useMemo(() => {
    let mastered = 0;
    let review = 0;
    for (const c of cards) {
      const st = getQaStatus(subjectId, c.id);
      if (st === "mastered") mastered++;
      else if (st === "review") review++;
    }
    return { mastered, review, total: cards.length };
  }, [cards, getQaStatus, subjectId]);

  const filteredIds = useMemo(() => {
    const qNorm = normalizeVN(query);
    const matched = cards.filter((c) => {
      if (chapterFilter !== "all" && String(c.chapter) !== chapterFilter) return false;
      const st = getQaStatus(subjectId, c.id);
      if (statusFilter === "mastered" && st !== "mastered") return false;
      if (statusFilter === "review" && st !== "review") return false;
      if (statusFilter === "unmastered" && st === "mastered") return false;
      if (qNorm) {
        const hay = normalizeVN(`${c.q} ${c.a} ${c.note || ""} ${c.full || ""}`);
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    });
    const ids = matched.map((c) => String(c.id));
    return shuffled ? shuffleArray(ids) : ids;
    // Keep deck stable while studying in 3D mode until filters/shuffle change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards, chapterFilter, statusFilter, query, shuffled, shuffleSeed, subjectId]);

  const cardMap = useMemo(
    () => new Map(cards.map((c) => [String(c.id), c])),
    [cards],
  );

  const deck = useMemo(
    () =>
      filteredIds
        .map((id) => cardMap.get(id))
        .filter((c): c is FlashcardItem => Boolean(c)),
    [filteredIds, cardMap],
  );

  const safeIdx = Math.min(idx, Math.max(0, deck.length - 1));
  const currentCard = deck[safeIdx] ?? null;

  useEffect(() => {
    setFlipped(false);
  }, [safeIdx, currentCard?.id]);

  const goPrev = useCallback(() => {
    if (safeIdx > 0) setIdx(safeIdx - 1);
  }, [safeIdx]);

  const goNext = useCallback(() => {
    if (safeIdx < deck.length - 1) setIdx(safeIdx + 1);
  }, [safeIdx, deck.length]);

  const markStatus = useCallback(
    (status: "mastered" | "review" | null, advance = true) => {
      if (!currentCard) return;
      setQaStatus(subjectId, currentCard.id, status);
      if (advance && safeIdx < deck.length - 1) {
        setTimeout(() => setIdx((i) => Math.min(deck.length - 1, i + 1)), 180);
      }
    },
    [currentCard, setQaStatus, subjectId, safeIdx, deck.length],
  );

  // Keyboard shortcuts in 3D mode: Space flip, 1 review, 2 mastered, 3 reset, Left/Right nav
  useEffect(() => {
    if (viewMode !== "3d") return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!currentCard) return;

      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "1") {
        e.preventDefault();
        markStatus("review", true);
      } else if (e.key === "2") {
        e.preventDefault();
        markStatus("mastered", true);
      } else if (e.key === "3") {
        e.preventDefault();
        markStatus(null, false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode, currentCard, goPrev, goNext, markStatus]);

  const codeLang = detectCodeLanguage(undefined, subjectId);

  return (
    <div className="space-y-4">
      {/* Controls */}
      <section className="card space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-[6px] border border-border bg-surface-alt p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              className={`btn btn-sm !min-h-8 border-0 ${
                viewMode === "3d" ? "bg-surface text-ink font-semibold shadow-xs" : "bg-transparent text-muted"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Thẻ lật 3D</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`btn btn-sm !min-h-8 border-0 ${
                viewMode === "list" ? "bg-surface text-ink font-semibold shadow-xs" : "bg-transparent text-muted"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Danh sách Accordion</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="tag tag-mastered font-mono">
              Đã thuộc {stats.mastered}/{stats.total}
            </span>
            {stats.review > 0 && (
              <span className="tag tag-warn font-mono">Ôn lại: {stats.review}</span>
            )}
            <button
              type="button"
              onClick={() => {
                setShuffled((s) => !s);
                setShuffleSeed((n) => n + 1);
                setIdx(0);
              }}
              className={`btn btn-sm ${shuffled ? "btn-brand" : "btn-secondary"}`}
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Trộn</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIdx(0);
              }}
              placeholder="Tìm nhanh thuật ngữ, khái niệm..."
              aria-label="Tìm flashcard"
              className="w-full rounded-[6px] border border-border-strong bg-surface py-1.5 pr-2.5 pl-8 text-sm text-ink"
            />
          </div>

          <select
            aria-label="Lọc theo chương"
            value={chapterFilter}
            onChange={(e) => {
              setChapterFilter(e.target.value);
              setIdx(0);
            }}
            className="rounded-[6px] border border-border-strong bg-surface px-2.5 py-1.5 text-sm text-ink"
          >
            <option value="all">Tất cả chương ({cards.length})</option>
            {chapters.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.short} — {c.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc trạng thái thẻ"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter);
              setIdx(0);
            }}
            className="rounded-[6px] border border-border-strong bg-surface px-2.5 py-1.5 text-sm text-ink"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="unmastered">Chưa thuộc</option>
            <option value="review">Cần ôn lại ({stats.review})</option>
            <option value="mastered">Đã thuộc ({stats.mastered})</option>
          </select>
        </div>
      </section>

      {deck.length === 0 ? (
        <div className="card space-y-3 py-10 text-center">
          <p className="m-0 text-sm text-muted">Không có thẻ nào khớp bộ lọc hiện tại.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setChapterFilter("all");
              setStatusFilter("all");
              setQuery("");
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại bộ lọc
          </button>
        </div>
      ) : viewMode === "3d" && currentCard ? (
        <div className="mx-auto max-w-3xl space-y-4">
          {(() => {
            const st = getQaStatus(subjectId, currentCard.id);
            const ch = chapterMap.get(String(currentCard.chapter));
            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <div className="flex items-center gap-1.5">
                    <span className="tag tag-primary font-mono">
                      Thẻ {safeIdx + 1}/{deck.length}
                    </span>
                    {ch && <span className="tag">{ch.short}</span>}
                    {st === "mastered" && <span className="tag tag-mastered">Đã thuộc</span>}
                    {st === "review" && <span className="tag tag-warn">Cần ôn lại</span>}
                  </div>
                  <span className="hidden sm:inline">
                    <kbd>Space</kbd> lật · <kbd>1</kbd> ôn lại · <kbd>2</kbd> đã thuộc ·{" "}
                    <kbd>←</kbd>/<kbd>→</kbd> chuyển
                  </span>
                </div>

                {/* 3D Flip Stage */}
                <div className="flashcard-stage">
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label={flipped ? "Mặt sau flashcard, nhấn để lật lại" : "Mặt trước flashcard, nhấn để xem đáp án"}
                    onClick={() => setFlipped((f) => !f)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        setFlipped((f) => !f);
                      }
                    }}
                    className={`flashcard-3d ${flipped ? "is-flipped" : ""}`}
                  >
                    {/* Front Face */}
                    <div className="fc-face fc-front items-center text-center">
                      <span className="mb-3 font-mono text-[11px] uppercase tracking-wider text-muted">
                        Câu hỏi · Nhấn để lật đáp án
                      </span>
                      <div className="study-prose max-w-[60ch] text-lg font-semibold leading-relaxed">
                        <MarkdownMath content={currentCard.q} mode="inline" />
                      </div>
                    </div>

                    {/* Back Face */}
                    <div className="fc-face fc-back items-start text-left">
                      <span className="mb-2 font-mono text-[11px] uppercase tracking-wider text-brand">
                        Đáp án
                      </span>
                      <div className="study-prose w-full text-sm leading-relaxed">
                        <MarkdownMath content={currentCard.a} mode="inline" />
                      </div>
                      {currentCard.note && (
                        <div className="callout callout-note mt-3 w-full text-xs">
                          <MarkdownMath content={currentCard.note} mode="inline" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Extra Code / Diagram / Full Detail outside 3D transform for crisp scrolling */}
                {flipped &&
                  (currentCard.code || currentCard.diagram || currentCard.full) && (
                    <div className="card space-y-3 p-4">
                      {currentCard.code && (
                        <CodeBlock code={currentCard.code} language={codeLang} />
                      )}
                      {currentCard.diagram && diagrams[currentCard.diagram] && (
                        <DiagramCard diagram={diagrams[currentCard.diagram]} />
                      )}
                      {currentCard.full && (
                        <details className="rounded-[6px] border border-border bg-surface-alt p-3">
                          <summary className="cursor-pointer text-xs font-semibold text-ink">
                            Xem giải thích đầy đủ
                          </summary>
                          <div className="mt-2 text-sm leading-relaxed">
                            <MarkdownMath content={currentCard.full} mode="inline" />
                          </div>
                        </details>
                      )}
                    </div>
                  )}

                {/* Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={safeIdx === 0}
                    onClick={goPrev}
                    className="btn btn-secondary btn-sm"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Trước</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => markStatus("review", true)}
                      className="btn btn-secondary btn-sm border-warn/50 text-warn"
                    >
                      1 · Cần ôn lại
                    </button>
                    <button
                      type="button"
                      onClick={() => markStatus("mastered", true)}
                      className="btn btn-brand btn-sm"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>2 · Đã thuộc</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFlipped((f) => !f)}
                      className="btn btn-ghost btn-sm"
                    >
                      Lật thẻ
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={safeIdx >= deck.length - 1}
                    onClick={goNext}
                    className="btn btn-primary btn-sm"
                  >
                    <span>Tiếp</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            );
          })()}
        </div>
      ) : (
        /* Accordion List View */
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">Hiển thị {deck.length} thẻ hỏi–đáp</span>
            <button
              type="button"
              onClick={() => setAllExpanded((v) => !v)}
              className="btn btn-secondary btn-sm text-xs"
            >
              {allExpanded ? "Thu gọn tất cả" : "Mở tất cả"}
            </button>
          </div>

          <div className="divide-y divide-border rounded-[8px] border border-border bg-surface">
            {deck.map((item, i) => {
              const st = getQaStatus(subjectId, item.id);
              const ch = chapterMap.get(String(item.chapter));
              return (
                <details key={item.id} open={allExpanded} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium hover:bg-surface-alt/60">
                    <span className="flex min-w-0 flex-1 items-baseline gap-2">
                      <span className="font-mono text-xs text-muted">#{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <MarkdownMath content={item.q} mode="inline" />
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      {ch && <span className="tag hidden sm:inline-flex">{ch.short}</span>}
                      {st === "mastered" && <span className="tag tag-mastered">Đã thuộc</span>}
                      {st === "review" && <span className="tag tag-warn">Ôn lại</span>}
                    </span>
                  </summary>

                  <div className="space-y-3 border-t border-border/70 bg-surface-alt/30 px-4 py-3.5 text-sm">
                    <div className="leading-relaxed">
                      <MarkdownMath content={item.a} mode="inline" />
                    </div>
                    {item.note && (
                      <div className="callout callout-note text-xs">
                        <MarkdownMath content={item.note} mode="inline" />
                      </div>
                    )}
                    {item.code && <CodeBlock code={item.code} language={codeLang} />}
                    {item.diagram && diagrams[item.diagram] && (
                      <DiagramCard diagram={diagrams[item.diagram]} />
                    )}
                    {item.full && (
                      <div className="rounded-[6px] border border-border bg-surface p-3 text-xs leading-relaxed text-muted">
                        <MarkdownMath content={item.full} mode="inline" />
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setQaStatus(
                            subjectId,
                            item.id,
                            st === "mastered" ? null : "mastered",
                          )
                        }
                        className={`btn btn-sm ${st === "mastered" ? "btn-brand" : "btn-secondary"}`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{st === "mastered" ? "Đã thuộc" : "Đánh dấu đã thuộc"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setQaStatus(subjectId, item.id, st === "review" ? null : "review")
                        }
                        className={`btn btn-sm ${
                          st === "review" ? "btn-secondary border-warn text-warn" : "btn-ghost"
                        }`}
                      >
                        Cần ôn lại
                      </button>
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

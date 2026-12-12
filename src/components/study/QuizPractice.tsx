import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileCode2,
  RotateCcw,
  Shuffle,
  Star,
  XCircle,
} from "lucide-react";
import { useProgress } from "@/store/progressStore";
import type {
  ChapterMeta,
  DiagramEntry,
  McqContext,
  McqQuestion,
  McqSetMeta,
  SubjectId,
} from "@/types/study";
import { CodeBlock } from "./CodeBlock";
import { DiagramCard } from "./DiagramLightbox";
import { MarkdownMath } from "./MarkdownMath";
import { detectCodeLanguage, getAnswerIndex, shuffleArray } from "./utils";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export interface QuizPracticeProps {
  subjectId: SubjectId;
  questions: McqQuestion[];
  chapters: ChapterMeta[];
  sets?: McqSetMeta[];
  diagrams?: Record<string, DiagramEntry>;
  contexts?: Record<string, McqContext>;
  initialChapter?: number | string | null;
}

type StatusFilter = "all" | "unmastered" | "wrong" | "starred" | "traps";

export function QuizPractice({
  subjectId,
  questions,
  chapters,
  sets = [],
  diagrams = {},
  contexts = {},
  initialChapter = null,
}: QuizPracticeProps) {
  const { getMcqRecord, recordMcqAnswer, toggleMcqStar, toggleMcqMastered } = useProgress();

  const [scope, setScope] = useState<string>(() =>
    initialChapter !== null && initialChapter !== undefined
      ? `chapter:${String(initialChapter)}`
      : "all",
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [shuffled, setShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [autoNext, setAutoNext] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [contextOpen, setContextOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(true);

  useEffect(() => {
    if (initialChapter !== null && initialChapter !== undefined) {
      setScope(`chapter:${String(initialChapter)}`);
      setCurrentIdx(0);
      setSelectedChoice(null);
    }
  }, [initialChapter]);

  const chapterMap = useMemo(
    () => new Map(chapters.map((c) => [String(c.id), c])),
    [chapters],
  );

  const hasTrapsOrErrata = useMemo(
    () => questions.some((q) => Boolean(q.trap) || Boolean(q.errata)),
    [questions],
  );

  // Compute filtered list (keeping index stable when answering in "all" mode; only reshuffle on explicit filter/seed change)
  const filteredIds = useMemo(() => {
    const matched = questions.filter((q) => {
      if (scope.startsWith("chapter:")) {
        if (String(q.chapter) !== scope.slice(8)) return false;
      } else if (scope.startsWith("set:")) {
        const setId = scope.slice(4);
        const setObj = sets.find((s) => String(s.id) === setId);
        if (q.set !== undefined) {
          if (String(q.set) !== setId) return false;
        } else if (setObj?.from !== undefined && setObj?.to !== undefined) {
          const numId = Number(q.id);
          if (numId < setObj.from || numId > setObj.to) return false;
        }
      }

      if (statusFilter === "all") return true;
      const rec = getMcqRecord(subjectId, q.id);
      if (statusFilter === "unmastered") return !rec.mastered;
      if (statusFilter === "wrong") return rec.wrong > 0 && !rec.mastered;
      if (statusFilter === "starred") return rec.starred;
      if (statusFilter === "traps") return Boolean(q.trap) || Boolean(q.errata);
      return true;
    });

    const ids = matched.map((q) => String(q.id));
    return shuffled ? shuffleArray(ids) : ids;
    // Intentionally exclude progress mutations during active question so current question doesn't vanish immediately on answer
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions, sets, scope, statusFilter, shuffled, shuffleSeed, subjectId]);

  const questionMap = useMemo(
    () => new Map(questions.map((q) => [String(q.id), q])),
    [questions],
  );

  const activeList = useMemo(
    () => filteredIds.map((id) => questionMap.get(id)).filter((q): q is McqQuestion => Boolean(q)),
    [filteredIds, questionMap],
  );

  const safeIdx = Math.min(currentIdx, Math.max(0, activeList.length - 1));
  const currentQ = activeList[safeIdx] ?? null;

  useEffect(() => {
    setSelectedChoice(null);
    setContextOpen(false);
  }, [currentQ?.id, safeIdx]);

  const goPrev = useCallback(() => {
    if (safeIdx > 0) setCurrentIdx(safeIdx - 1);
  }, [safeIdx]);

  const goNext = useCallback(() => {
    if (safeIdx < activeList.length - 1) setCurrentIdx(safeIdx + 1);
  }, [safeIdx, activeList.length]);

  const handleChoose = useCallback(
    (optIdx: number) => {
      if (!currentQ || selectedChoice !== null) return;
      const correctIdx = getAnswerIndex(currentQ.answer);
      const isRight = optIdx === correctIdx;
      setSelectedChoice(optIdx);
      recordMcqAnswer(subjectId, currentQ.id, isRight);

      if (isRight && autoNext && safeIdx < activeList.length - 1) {
        setTimeout(() => {
          setCurrentIdx((i) => Math.min(activeList.length - 1, i + 1));
        }, 700);
      }
    },
    [currentQ, selectedChoice, recordMcqAnswer, subjectId, autoNext, safeIdx, activeList.length],
  );

  // Keyboard shortcuts: 1-4 pick option, Left/Right navigate, S star, Enter next
  useEffect(() => {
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
      if (!currentQ) return;

      if (e.key >= "1" && e.key <= "6") {
        const idx = Number(e.key) - 1;
        if (idx < currentQ.options.length && selectedChoice === null) {
          e.preventDefault();
          handleChoose(idx);
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "Enter" && selectedChoice !== null) {
        e.preventDefault();
        goNext();
      } else if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        toggleMcqStar(subjectId, currentQ.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentQ, selectedChoice, handleChoose, goPrev, goNext, toggleMcqStar, subjectId]);

  const stats = useMemo(() => {
    let mastered = 0;
    let wrong = 0;
    let starred = 0;
    for (const q of questions) {
      const r = getMcqRecord(subjectId, q.id);
      if (r.mastered) mastered++;
      if (r.wrong > 0 && !r.mastered) wrong++;
      if (r.starred) starred++;
    }
    return { mastered, wrong, starred, total: questions.length };
  }, [questions, getMcqRecord, subjectId]);

  const codeLang = detectCodeLanguage(undefined, subjectId);

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      {/* Toolbar */}
      <section className="card flex flex-wrap items-end justify-between gap-3 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="quiz-scope" className="text-xs font-semibold text-muted">
              Phạm vi câu hỏi
            </label>
            <select
              id="quiz-scope"
              value={scope}
              onChange={(e) => {
                setScope(e.target.value);
                setCurrentIdx(0);
              }}
              className="rounded-[6px] border border-border-strong bg-surface px-2.5 py-1.5 text-sm text-ink"
            >
              <option value="all">Tất cả ({questions.length} câu)</option>
              {chapters.length > 0 && (
                <optgroup label="Theo Chương">
                  {chapters.map((ch) => (
                    <option key={`ch-${ch.id}`} value={`chapter:${ch.id}`}>
                      {ch.short} — {ch.title}
                    </option>
                  ))}
                </optgroup>
              )}
              {sets.length > 0 && (
                <optgroup label="Theo Bộ đề">
                  {sets.map((s) => (
                    <option key={`set-${s.id}`} value={`set:${s.id}`}>
                      {s.label || s.title || `Bộ ${s.id}`}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="quiz-status" className="text-xs font-semibold text-muted">
              Lọc trạng thái
            </label>
            <select
              id="quiz-status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as StatusFilter);
                setCurrentIdx(0);
              }}
              className="rounded-[6px] border border-border-strong bg-surface px-2.5 py-1.5 text-sm text-ink"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="unmastered">Chưa thuộc</option>
              <option value="wrong">Hay làm sai ({stats.wrong})</option>
              <option value="starred">Đánh dấu sao ({stats.starred})</option>
              {hasTrapsOrErrata && <option value="traps">Câu bẫy / Errata</option>}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShuffled((v) => !v);
              setShuffleSeed((n) => n + 1);
              setCurrentIdx(0);
            }}
            aria-pressed={shuffled}
            className={`btn btn-sm ${shuffled ? "btn-brand" : "btn-secondary"}`}
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>{shuffled ? "Đang trộn" : "Trộn câu"}</span>
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={autoNext}
              onChange={(e) => setAutoNext(e.target.checked)}
              className="m-0"
            />
            <span>Tự chuyển khi đúng</span>
          </label>

          <span className="font-mono text-xs text-muted">
            Đã thuộc {stats.mastered}/{stats.total}
          </span>
        </div>
      </section>

      {!currentQ ? (
        <div className="card space-y-3 py-10 text-center">
          <p className="m-0 text-sm text-muted">
            Không có câu hỏi nào khớp bộ lọc hiện tại.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setScope("all");
              setStatusFilter("all");
              setCurrentIdx(0);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_310px] xl:grid-cols-[minmax(0,1fr)_330px]">
          {/* Active Question Card */}
          {(() => {
            const rec = getMcqRecord(subjectId, currentQ.id);
            const correctIdx = getAnswerIndex(currentQ.answer);
            const isAnswered = selectedChoice !== null;
            const isRight = selectedChoice === correctIdx;
            const chMeta = chapterMap.get(String(currentQ.chapter));
            const ctx = currentQ.context ? contexts[currentQ.context] : undefined;
            const explainText = currentQ.explain || currentQ.note;

            return (
              <article className="card space-y-5 p-6 sm:p-7">
                {/* Meta Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="tag tag-primary font-mono">
                      Câu {safeIdx + 1}/{activeList.length}
                    </span>
                    <span className="tag font-mono">#{currentQ.id}</span>
                    {currentQ.origLabel && <span className="tag">{currentQ.origLabel}</span>}
                    {chMeta && <span className="tag">{chMeta.short}</span>}
                    {currentQ.trap && <span className="tag tag-warn">Bẫy thi</span>}
                    {currentQ.errata && <span className="tag tag-err">Errata</span>}
                    {rec.mastered && <span className="tag tag-mastered">Đã thuộc</span>}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleMcqMastered(subjectId, currentQ.id)}
                      className="btn btn-ghost btn-sm text-xs"
                    >
                      <CheckCircle2
                        className={`h-4 w-4 ${rec.mastered ? "text-ok" : "text-muted"}`}
                      />
                      <span>{rec.mastered ? "Đã thuộc" : "Đánh dấu thuộc"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleMcqStar(subjectId, currentQ.id)}
                      aria-pressed={rec.starred}
                      title="Đánh dấu sao (phím S)"
                      className={`btn btn-sm ${
                        rec.starred ? "btn-secondary border-warn text-warn" : "btn-ghost"
                      }`}
                    >
                      <Star
                        className="h-4 w-4"
                        fill={rec.starred ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </div>

                {/* Shared Context Disclosure (CT176 OOP multi-class context) */}
                {ctx && (
                  <div className="rounded-[8px] border border-border bg-surface-alt">
                    <button
                      type="button"
                      onClick={() => setContextOpen((v) => !v)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 border-0 bg-transparent px-3.5 py-2.5 text-left text-xs font-semibold text-ink"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <FileCode2 className="h-4 w-4 text-brand" />
                        <span>{ctx.title}</span>
                      </span>
                      {contextOpen ? (
                        <ChevronUp className="h-4 w-4 text-muted" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted" />
                      )}
                    </button>
                    {contextOpen && (
                      <div className="space-y-3 border-t border-border p-3.5">
                        {ctx.note && (
                          <div className="callout callout-note text-xs">
                            <MarkdownMath content={ctx.note} mode="inline" />
                          </div>
                        )}
                        {ctx.diagram && diagrams[ctx.diagram] && (
                          <DiagramCard diagram={diagrams[ctx.diagram]} />
                        )}
                        {ctx.files?.map((f, i) => (
                          <CodeBlock
                            key={i}
                            code={f.code}
                            language={codeLang}
                            label={f.name || f.filename || "Source"}
                          />
                        ))}
                        {!ctx.files && ctx.code && (
                          <CodeBlock code={ctx.code} language={codeLang} label={ctx.title} />
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Question Text */}
                <div className="study-prose text-[17px] font-semibold leading-relaxed sm:text-lg">
                  <MarkdownMath content={currentQ.q} mode="inline" />
                </div>

                {/* Optional Question Code */}
                {currentQ.code && (
                  <CodeBlock
                    code={currentQ.code}
                    language={codeLang}
                    label={`Đoạn mã · Câu #${currentQ.id}`}
                  />
                )}

                {/* Optional Question Diagram */}
                {currentQ.diagram && diagrams[currentQ.diagram] && (
                  <DiagramCard diagram={diagrams[currentQ.diagram]} />
                )}

                {/* Options */}
                <div className="space-y-2.5" role="group" aria-label="Các phương án trả lời">
                  {currentQ.options.map((opt, idx) => {
                    const isPicked = selectedChoice === idx;
                    const isCorrectOpt = idx === correctIdx;
                    const isMultiline = opt.includes("\n");

                    let styleClass =
                      "border-border bg-surface text-ink hover:border-border-strong hover:bg-surface-alt";
                    if (isAnswered) {
                      if (isCorrectOpt) {
                        styleClass = "border-ok bg-ok-soft text-ink";
                      } else if (isPicked) {
                        styleClass = "border-err bg-err-soft text-ink";
                      } else {
                        styleClass = "border-border bg-surface text-muted opacity-70";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleChoose(idx)}
                        className={`flex w-full cursor-pointer items-start gap-3 rounded-[8px] border p-4 text-left transition-colors disabled:cursor-default ${styleClass}`}
                      >
                        <span
                          className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] border font-mono text-xs font-bold ${
                            isAnswered && isCorrectOpt
                              ? "border-ok bg-ok text-white"
                              : isAnswered && isPicked
                                ? "border-err bg-err text-white"
                                : "border-border-strong bg-surface-alt text-muted"
                          }`}
                        >
                          {LETTERS[idx] ?? idx + 1}
                        </span>
                        <span className="min-w-0 flex-1 text-[15px] leading-relaxed">
                          {isMultiline ? (
                            <pre className="m-0 overflow-x-auto whitespace-pre-wrap font-mono text-[13px] leading-relaxed">
                              {opt}
                            </pre>
                          ) : (
                            <MarkdownMath content={opt} mode="inline" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Feedback & Explanation */}
                {isAnswered && (
                  <div
                    className={`callout space-y-2 ${isRight ? "callout-tip" : "callout-err"}`}
                  >
                    <div className="flex items-center gap-2 font-semibold">
                      {isRight ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-ok" />
                          <span className="text-ok">Chính xác!</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-err" />
                          <span className="text-err">
                            Chưa đúng — Đáp án đúng là {LETTERS[correctIdx]}
                          </span>
                        </>
                      )}
                    </div>

                    {explainText && (
                      <div className="text-sm leading-relaxed">
                        <MarkdownMath content={explainText} mode="inline" />
                      </div>
                    )}

                    {currentQ.pdfAnswer !== undefined &&
                      getAnswerIndex(currentQ.pdfAnswer) !== correctIdx && (
                        <div className="flex items-center gap-1.5 text-xs text-warn">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Lưu ý đính chính: Đáp án gốc PDF ghi{" "}
                            <strong>{LETTERS[getAnswerIndex(currentQ.pdfAnswer)]}</strong>, đã hiệu
                            đính lại thành <strong>{LETTERS[correctIdx]}</strong>.
                          </span>
                        </div>
                      )}
                  </div>
                )}

                {/* Navigation Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                  <button
                    type="button"
                    disabled={safeIdx === 0}
                    onClick={goPrev}
                    className="btn btn-secondary btn-sm"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Câu trước</span>
                  </button>

                  <span className="hidden text-xs text-muted sm:inline">
                    Phím tắt: <kbd>1</kbd>–<kbd>4</kbd> chọn · <kbd>←</kbd>/<kbd>→</kbd> chuyển ·{" "}
                    <kbd>S</kbd> sao
                  </span>

                  <button
                    type="button"
                    disabled={safeIdx >= activeList.length - 1}
                    onClick={goNext}
                    className="btn btn-primary btn-sm"
                  >
                    <span>Câu tiếp</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })()}

          {/* Question Palette Sidebar */}
          <aside className="card space-y-3.5 p-4 lg:sticky lg:top-[108px]">
            <div className="flex items-center justify-between">
              <h3 className="m-0 text-xs font-semibold uppercase tracking-wide text-muted">
                Bản đồ câu hỏi ({activeList.length})
              </h3>
              <button
                type="button"
                onClick={() => setPaletteOpen((v) => !v)}
                className="btn btn-ghost btn-sm !min-h-7 !px-1.5 text-xs lg:hidden"
              >
                {paletteOpen ? "Thu gọn" : "Mở"}
              </button>
            </div>

            {paletteOpen && (
              <>
                <div className="grid max-h-[460px] grid-cols-6 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-8 lg:grid-cols-6">
                  {activeList.map((q, idx) => {
                    const r = getMcqRecord(subjectId, q.id);
                    const isCurrent = idx === safeIdx;
                    let tone = "border-border bg-surface text-muted hover:border-border-strong";
                    if (r.mastered) tone = "border-ok/40 bg-ok-soft text-ok";
                    else if (r.wrong > 0) tone = "border-err/40 bg-err-soft text-err";

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`relative flex h-8 cursor-pointer items-center justify-center rounded-[5px] border font-mono text-xs font-medium transition-colors ${tone} ${
                          isCurrent ? "ring-2 ring-brand ring-offset-1 ring-offset-surface font-bold" : ""
                        }`}
                      >
                        {idx + 1}
                        {r.starred && (
                          <span
                            aria-hidden="true"
                            className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-warn"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-3 border-t border-border pt-2.5 text-[11px] text-muted">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-[2px] border border-ok/50 bg-ok-soft" />
                    Đã thuộc
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-[2px] border border-err/50 bg-err-soft" />
                    Từng sai
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-warn" />
                    Đánh sao
                  </span>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Square,
} from "lucide-react";
import { useProgress } from "@/store/progressStore";
import type { DiagramEntry, PracticalExam, SubjectId } from "@/types/study";
import { CodeBlock } from "./CodeBlock";
import { DiagramCard } from "./DiagramLightbox";
import { MarkdownMath } from "./MarkdownMath";
import { detectCodeLanguage, formatTime } from "./utils";

export interface PracticalExamsViewProps {
  subjectId: SubjectId;
  exams: PracticalExam[];
  diagrams?: Record<string, DiagramEntry>;
}

export function PracticalExamsView({
  subjectId,
  exams,
  diagrams = {},
}: PracticalExamsViewProps) {
  const {
    isQaMastered,
    toggleQaMastered,
    getExamRubric,
    toggleRubricItem,
    setLastViewed,
  } = useProgress();

  const [activeExamId, setActiveExamId] = useState<string>(() => exams[0]?.id ?? "");
  const [timerSec, setTimerSec] = useState<number>(() => (exams[0]?.durationMin ?? 60) * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [activeSolutionIdx, setActiveSolutionIdx] = useState(0);
  const [showSolutions, setShowSolutions] = useState(false);
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openQuestionSol, setOpenQuestionSol] = useState<Record<number, boolean>>({});

  const activeExam = useMemo(
    () => exams.find((e) => e.id === activeExamId) ?? exams[0] ?? null,
    [exams, activeExamId],
  );

  useEffect(() => {
    if (!activeExam) return;
    setTimerSec((activeExam.durationMin || 60) * 60);
    setTimerRunning(false);
    setActiveSolutionIdx(0);
    setShowSolutions(false);
    setOpenHints({});
    setOpenQuestionSol({});
    setLastViewed(subjectId, { lastExamId: activeExam.id });
  }, [activeExam?.id, activeExam?.durationMin, subjectId, setLastViewed]);

  useEffect(() => {
    if (!timerRunning) return;
    if (timerSec <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setTimerSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSec]);

  if (!activeExam) {
    return (
      <div className="card text-center text-sm text-muted">
        Chưa có đề thi thực hành / tự luận cho môn này.
      </div>
    );
  }

  const isDone = isQaMastered(subjectId, activeExam.id);
  const rubricState = getExamRubric(subjectId, activeExam.id);

  // Calculate rubric points if CT176 Java Practical Exam
  const rubricParts = [activeExam.partA, activeExam.partB].filter(
    (p): p is NonNullable<PracticalExam["partA"]> => Boolean(p),
  );
  const earnedRubricPoints = rubricParts.reduce((sum, part) => {
    return (
      sum +
      part.items.reduce(
        (acc, it) => acc + (rubricState[it.id] ? Number(it.points) || 0 : 0),
        0,
      )
    );
  }, 0);

  const codeLang = detectCodeLanguage(undefined, subjectId);

  return (
    <div className="space-y-5">
      {/* Exam Selector Strip */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {exams.map((ex) => {
          const selected = ex.id === activeExam.id;
          const done = isQaMastered(subjectId, ex.id);
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => setActiveExamId(ex.id)}
              className={`flex cursor-pointer flex-col gap-1 rounded-[8px] border p-3.5 text-left transition-colors ${
                selected
                  ? "border-brand bg-brand-soft"
                  : "border-border bg-surface hover:border-border-strong hover:bg-surface-alt"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-xs font-bold ${
                    selected ? "text-brand" : "text-ink"
                  }`}
                >
                  {ex.code || ex.badge || ex.id}
                </span>
                {done && <CheckCircle2 className="h-4 w-4 text-ok" />}
              </div>
              <span className="line-clamp-2 text-xs font-medium text-ink">{ex.title}</span>
              <span className="font-mono text-[11px] text-muted">
                {ex.durationMin} phút · {ex.totalPoints}
              </span>
            </button>
          );
        })}
      </div>

      {/* Exam Header + Timer Bar */}
      <section className="card space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tag tag-primary font-mono">
                {activeExam.code || activeExam.badge || activeExam.id}
              </span>
              {activeExam.semester && <span className="tag">{activeExam.semester}</span>}
              <span className="tag font-mono">{activeExam.durationMin} phút</span>
              <span className="tag font-mono">{activeExam.totalPoints}</span>
              {activeExam.relation && <span className="tag">{activeExam.relation}</span>}
            </div>
            <h2 className="m-0 text-lg font-bold tracking-tight sm:text-xl">
              {activeExam.title}
            </h2>
            {activeExam.desc && (
              <p className="m-0 max-w-3xl text-sm text-muted">
                <MarkdownMath content={activeExam.desc} mode="inline" />
              </p>
            )}
          </div>

          {/* Interactive Exam Timer & Done Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface-alt px-2.5 py-1.5 font-mono text-sm font-bold tabular-nums">
              <Clock className="h-4 w-4 text-brand" />
              <span>{formatTime(timerSec)}</span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="btn btn-ghost btn-sm !min-h-6 !px-1.5"
                title={timerRunning ? "Tạm dừng" : "Bắt đầu bấm giờ"}
              >
                {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSec((activeExam.durationMin || 60) * 60);
                }}
                className="btn btn-ghost btn-sm !min-h-6 !px-1.5"
                title="Đặt lại đồng hồ"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => toggleQaMastered(subjectId, activeExam.id)}
              className={`btn btn-sm ${isDone ? "btn-secondary" : "btn-brand"}`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isDone ? "Đã hoàn thành đề" : "Đánh dấu hoàn thành"}</span>
            </button>
          </div>
        </div>

        {activeExam.submitNote && (
          <div className="callout callout-note text-xs">
            <MarkdownMath content={activeExam.submitNote} mode="inline" />
          </div>
        )}

        {activeExam.diagram && diagrams[activeExam.diagram] && (
          <DiagramCard diagram={diagrams[activeExam.diagram]} />
        )}
      </section>

      {/* MODE A: CT176 Java Practical Exam (Rubric Checklist + Hints + Solutions) */}
      {rubricParts.length > 0 && (
        <div className="space-y-4">
          <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-muted">
                Tự chấm theo Rubric thang {activeExam.totalPoints}
              </div>
              <div className="font-mono text-lg font-bold text-brand">
                {earnedRubricPoints.toFixed(2)} / {activeExam.totalPoints} điểm
              </div>
            </div>
            <div className="w-full max-w-xs">
              <progress
                value={earnedRubricPoints}
                max={Number(activeExam.totalPoints) || 10}
                aria-label="Điểm rubric tự chấm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {rubricParts.map((part, pIdx) => (
              <section key={pIdx} className="card space-y-3 p-5">
                <h3 className="m-0 text-sm font-bold">{part.title}</h3>
                <ul className="m-0 list-none space-y-2 p-0">
                  {part.items.map((item) => {
                    const checked = Boolean(rubricState[item.id]);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => toggleRubricItem(subjectId, activeExam.id, item.id)}
                          className={`flex w-full cursor-pointer items-start gap-2.5 rounded-[6px] border p-2.5 text-left text-xs leading-relaxed transition-colors ${
                            checked
                              ? "border-ok/40 bg-ok-soft/50 text-ink"
                              : "border-border bg-surface text-ink hover:bg-surface-alt"
                          }`}
                        >
                          <span className="mt-0.5 shrink-0">
                            {checked ? (
                              <CheckSquare className="h-4 w-4 text-ok" />
                            ) : (
                              <Square className="h-4 w-4 text-muted" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <MarkdownMath content={item.text} mode="inline" />
                          </span>
                          <span className="shrink-0 font-mono text-[11px] font-semibold text-brand">
                            +{item.points}đ
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>

          {/* Hints & Pitfalls */}
          {((activeExam.hints && activeExam.hints.length > 0) ||
            (activeExam.pitfalls && activeExam.pitfalls.length > 0)) && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {activeExam.hints && activeExam.hints.length > 0 && (
                <div className="callout callout-tip space-y-1.5">
                  <div className="callout-title flex items-center gap-1.5 text-sm">
                    <Lightbulb className="h-4 w-4 text-ok" />
                    <span>Gợi ý cài đặt</span>
                  </div>
                  <ul className="m-0 list-disc space-y-1 pl-5 text-xs">
                    {activeExam.hints.map((h, i) => (
                      <li key={i}>
                        <MarkdownMath content={h} mode="inline" />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeExam.pitfalls && activeExam.pitfalls.length > 0 && (
                <div className="callout callout-warn space-y-1.5">
                  <div className="callout-title flex items-center gap-1.5 text-sm">
                    <AlertTriangle className="h-4 w-4 text-warn" />
                    <span>Lỗi hay mất điểm</span>
                  </div>
                  <ul className="m-0 list-disc space-y-1 pl-5 text-xs">
                    {activeExam.pitfalls.map((p, i) => (
                      <li key={i}>
                        <MarkdownMath content={p} mode="inline" />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Tabbed Solutions */}
          {activeExam.solutions && activeExam.solutions.length > 0 && (
            <section className="card space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="m-0 inline-flex items-center gap-2 text-sm font-bold">
                  <Code2 className="h-4 w-4 text-brand" />
                  <span>Bài giải tham khảo ({activeExam.solutions.length} tệp)</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowSolutions((v) => !v)}
                  className="btn btn-secondary btn-sm"
                >
                  {showSolutions ? "Ẩn code lời giải" : "Hiện code lời giải chuẩn"}
                </button>
              </div>

              {showSolutions && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5 border-b border-border pb-2">
                    {activeExam.solutions.map((sol, idx) => (
                      <button
                        key={sol.filename}
                        type="button"
                        onClick={() => setActiveSolutionIdx(idx)}
                        className={`btn btn-sm font-mono text-xs ${
                          idx === activeSolutionIdx ? "btn-brand" : "btn-secondary"
                        }`}
                      >
                        {sol.filename}
                      </button>
                    ))}
                  </div>
                  {activeExam.solutions[activeSolutionIdx] && (
                    <div className="space-y-2">
                      {activeExam.solutions[activeSolutionIdx].summary && (
                        <p className="m-0 text-xs text-muted">
                          {activeExam.solutions[activeSolutionIdx].summary}
                        </p>
                      )}
                      <CodeBlock
                        code={activeExam.solutions[activeSolutionIdx].code}
                        language={
                          activeExam.solutions[activeSolutionIdx].language || codeLang
                        }
                        label={activeExam.solutions[activeSolutionIdx].filename}
                      />
                    </div>
                  )}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* MODE B: TN012 Written Mock Exam (KaTeX Essay Questions) */}
      {activeExam.questions && activeExam.questions.length > 0 && (
        <div className="space-y-4">
          {activeExam.questions.map((q) => {
            const hintOpen = Boolean(openHints[String(q.num)]);
            const solOpen = Boolean(openQuestionSol[q.num]);

            return (
              <article key={q.num} className="card space-y-3.5 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
                  <h3 className="m-0 text-base font-bold">
                    <MarkdownMath content={q.title} mode="inline" />
                  </h3>
                  <span className="tag tag-primary font-mono">{q.points}</span>
                </div>

                <div className="rounded-[8px] border border-border bg-surface-alt/40 p-4">
                  <MarkdownMath content={q.problem} mode="markdown" />
                </div>

                <div className="flex flex-wrap gap-2">
                  {q.hint && (
                    <button
                      type="button"
                      onClick={() =>
                        setOpenHints((prev) => ({
                          ...prev,
                          [String(q.num)]: !prev[String(q.num)],
                        }))
                      }
                      className="btn btn-secondary btn-sm"
                    >
                      <Lightbulb className="h-3.5 w-3.5 text-warn" />
                      <span>{hintOpen ? "Ẩn gợi ý" : "Xem gợi ý"}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setOpenQuestionSol((prev) => ({ ...prev, [q.num]: !prev[q.num] }))
                    }
                    className="btn btn-brand btn-sm"
                  >
                    <span>{solOpen ? "Ẩn đáp án chi tiết" : "Xem đáp án chi tiết"}</span>
                    {solOpen ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {hintOpen && q.hint && (
                  <div className="callout callout-warn text-sm">
                    <MarkdownMath content={q.hint} mode="inline" />
                  </div>
                )}

                {solOpen && (
                  <div className="rounded-[8px] border border-ok/30 bg-ok-soft/40 p-4">
                    <MarkdownMath content={q.solution} mode="markdown" />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

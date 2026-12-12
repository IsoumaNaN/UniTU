import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flag,
  History,
  Play,
  RotateCcw,
  Send,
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
import {
  detectCodeLanguage,
  formatDateShort,
  formatTime,
  getAnswerIndex,
  shuffleArray,
} from "./utils";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export interface MockExamRunnerProps {
  subjectId: SubjectId;
  questions: McqQuestion[];
  chapters: ChapterMeta[];
  sets?: McqSetMeta[];
  diagrams?: Record<string, DiagramEntry>;
  contexts?: Record<string, McqContext>;
}

type ExamPhase = "setup" | "active" | "result";

export function MockExamRunner({
  subjectId,
  questions,
  chapters,
  sets = [],
  diagrams = {},
  contexts = {},
}: MockExamRunnerProps) {
  const { getProgress, addExamRecord, recordMcqAnswer } = useProgress();
  const examHistory = getProgress(subjectId).exams;

  const [phase, setPhase] = useState<ExamPhase>("setup");
  const [scope, setScope] = useState("all");
  const [questionCount, setQuestionCount] = useState<number>(() =>
    Math.min(questions.length, questions.length >= 40 ? 40 : questions.length >= 25 ? 25 : questions.length),
  );
  const [durationMin, setDurationMin] = useState<number>(30);

  // Active exam state
  const [examQuestions, setExamQuestions] = useState<McqQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [idx, setIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(0);
  const [startedAtSec, setStartedAtSec] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  // Result state
  const [lastResult, setLastResult] = useState<{
    correct: number;
    total: number;
    score: number;
    durationSec: number;
    scopeLabel: string;
  } | null>(null);
  const [reviewFilter, setReviewFilter] = useState<"all" | "wrong" | "right">("wrong");

  const pool = useMemo(() => {
    return questions.filter((q) => {
      if (scope === "all") return true;
      if (scope.startsWith("chapter:")) return String(q.chapter) === scope.slice(8);
      if (scope.startsWith("set:")) {
        const setId = scope.slice(4);
        const setObj = sets.find((s) => String(s.id) === setId);
        if (q.set !== undefined) return String(q.set) === setId;
        if (setObj?.from !== undefined && setObj?.to !== undefined) {
          const n = Number(q.id);
          return n >= setObj.from && n <= setObj.to;
        }
      }
      return true;
    });
  }, [questions, sets, scope]);

  const scopeLabel = useMemo(() => {
    if (scope === "all") return "Tổng hợp toàn môn";
    if (scope.startsWith("chapter:")) {
      const ch = chapters.find((c) => String(c.id) === scope.slice(8));
      return ch ? `${ch.short}: ${ch.title}` : `Chương ${scope.slice(8)}`;
    }
    if (scope.startsWith("set:")) {
      const s = sets.find((x) => String(x.id) === scope.slice(4));
      return s?.label || s?.title || `Bộ đề ${scope.slice(4)}`;
    }
    return "Tổng hợp";
  }, [scope, chapters, sets]);

  const effectiveCount = Math.min(questionCount, pool.length);

  const finalizeExam = useCallback(() => {
    if (examQuestions.length === 0) return;
    let correct = 0;
    for (const q of examQuestions) {
      const picked = answers[String(q.id)];
      if (picked !== undefined) {
        const isRight = picked === getAnswerIndex(q.answer);
        if (isRight) correct++;
        recordMcqAnswer(subjectId, q.id, isRight);
      }
    }
    const total = examQuestions.length;
    const score = Number(((correct / total) * 10).toFixed(2));
    const usedSec = Math.max(1, startedAtSec - remainingSec);

    addExamRecord(subjectId, {
      score,
      correct,
      total,
      durationSec: usedSec,
      label: scopeLabel,
      scopeLabel,
    });

    setLastResult({ correct, total, score, durationSec: usedSec, scopeLabel });
    setReviewFilter(correct === total ? "all" : "wrong");
    setConfirmSubmit(false);
    setPhase("result");
  }, [
    examQuestions,
    answers,
    recordMcqAnswer,
    subjectId,
    startedAtSec,
    remainingSec,
    addExamRecord,
    scopeLabel,
  ]);

  // Countdown tick
  useEffect(() => {
    if (phase !== "active") return;
    if (remainingSec <= 0) {
      finalizeExam();
      return;
    }
    const timer = window.setInterval(() => {
      setRemainingSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, remainingSec, finalizeExam]);

  const startExam = () => {
    if (pool.length === 0) return;
    const picked = shuffleArray(pool).slice(0, Math.max(1, effectiveCount));
    const totalSec = durationMin * 60;
    setExamQuestions(picked);
    setAnswers({});
    setFlagged({});
    setIdx(0);
    setRemainingSec(totalSec);
    setStartedAtSec(totalSec);
    setConfirmSubmit(false);
    setPhase("active");
  };

  const codeLang = detectCodeLanguage(undefined, subjectId);

  if (phase === "setup") {
    const countPresets = [15, 25, 40, pool.length].filter(
      (v, i, arr) => v > 0 && v <= pool.length && arr.indexOf(v) === i,
    );

    return (
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="card space-y-5 p-6 sm:p-7">
          <div>
            <span className="tag tag-primary font-mono">Thi thử Thang 10</span>
            <h2 className="mt-2 mb-1 text-xl font-bold tracking-tight">
              Tạo đề thi thử bấm giờ
            </h2>
            <p className="m-0 text-sm text-muted">
              Chọn ngẫu nhiên từ ngân hàng {questions.length} câu, chấm điểm tự động thang 10 và
              lưu lại lịch sử điểm thi.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="mock-scope" className="text-xs font-semibold text-muted">
                Phạm vi đề thi
              </label>
              <select
                id="mock-scope"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="rounded-[6px] border border-border-strong bg-surface px-3 py-2 text-sm text-ink"
              >
                <option value="all">Toàn bộ môn ({questions.length} câu)</option>
                {chapters.length > 0 && (
                  <optgroup label="Theo Chương">
                    {chapters.map((ch) => (
                      <option key={ch.id} value={`chapter:${ch.id}`}>
                        {ch.short} — {ch.title}
                      </option>
                    ))}
                  </optgroup>
                )}
                {sets.length > 0 && (
                  <optgroup label="Theo Bộ đề">
                    {sets.map((s) => (
                      <option key={s.id} value={`set:${s.id}`}>
                        {s.label || s.title || `Bộ ${s.id}`}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-muted">
                Số câu hỏi (tối đa {pool.length} câu)
              </span>
              <div className="flex flex-wrap gap-2">
                {countPresets.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setQuestionCount(n)}
                    className={`btn btn-sm ${
                      effectiveCount === n ? "btn-brand" : "btn-secondary"
                    }`}
                  >
                    {n === pool.length ? `Tất cả (${n})` : `${n} câu`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-muted">Thời gian làm bài</span>
              <div className="flex flex-wrap gap-2">
                {[15, 30, 45, 60].map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => setDurationMin(min)}
                    className={`btn btn-sm ${
                      durationMin === min ? "btn-brand" : "btn-secondary"
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {min} phút
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              disabled={pool.length === 0}
              onClick={startExam}
              className="btn btn-brand btn-lg w-full sm:w-auto"
            >
              <Play className="h-4 w-4" />
              <span>
                Bắt đầu thi ({effectiveCount} câu · {durationMin} phút)
              </span>
            </button>
          </div>
        </section>

        {/* Exam History */}
        <section className="card space-y-3 p-6">
          <div className="flex items-center justify-between">
            <h3 className="m-0 inline-flex items-center gap-2 text-base font-semibold">
              <History className="h-4 w-4 text-brand" />
              <span>Lịch sử thi thử ({examHistory.length})</span>
            </h3>
            {examHistory.length > 0 && (
              <span className="tag tag-mastered font-mono">
                Cao nhất: {Math.max(...examHistory.map((e) => e.score)).toFixed(2)}
              </span>
            )}
          </div>

          {examHistory.length === 0 ? (
            <p className="m-0 py-8 text-center text-sm text-muted">
              Chưa có lượt thi thử nào. Hãy làm bài đầu tiên để đo mức độ sẵn sàng.
            </p>
          ) : (
            <div className="study-table-wrap max-h-[440px] overflow-y-auto">
              <table className="study-table">
                <thead>
                  <tr>
                    <th>Thời điểm</th>
                    <th>Phạm vi</th>
                    <th>Đúng</th>
                    <th>Điểm</th>
                  </tr>
                </thead>
                <tbody>
                  {examHistory.slice(0, 15).map((rec, i) => (
                    <tr key={i}>
                      <td className="whitespace-nowrap font-mono text-xs text-muted">
                        {formatDateShort(rec.date)}
                      </td>
                      <td className="text-xs">{rec.scopeLabel || rec.label || "Tổng hợp"}</td>
                      <td className="whitespace-nowrap font-mono text-xs">
                        {rec.correct}/{rec.total}
                      </td>
                      <td className="whitespace-nowrap font-mono text-xs font-bold text-brand">
                        {rec.score.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    );
  }

  if (phase === "active") {
    const q = examQuestions[idx];
    const answeredCount = Object.keys(answers).length;
    const unansweredCount = examQuestions.length - answeredCount;
    const isLowTime = remainingSec <= 120;
    const ctx = q?.context ? contexts[q.context] : undefined;

    return (
      <div className="mx-auto w-full max-w-[1440px] space-y-5">
        {/* Sticky Exam Header */}
        <div className="card sticky top-[102px] z-30 flex flex-wrap items-center justify-between gap-3 p-3.5">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 font-mono text-sm font-bold tabular-nums ${
                isLowTime
                  ? "border-err bg-err-soft text-err"
                  : "border-border bg-surface-alt text-ink"
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatTime(remainingSec)}
            </span>
            <span className="font-mono text-xs text-muted">
              Đã chọn {answeredCount}/{examQuestions.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!confirmSubmit ? (
              <button
                type="button"
                onClick={() => setConfirmSubmit(true)}
                className="btn btn-brand btn-sm"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Nộp bài</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted">
                  {unansweredCount > 0 ? `Còn ${unansweredCount} câu chưa chọn.` : "Xác nhận nộp?"}
                </span>
                <button type="button" onClick={finalizeExam} className="btn btn-brand btn-sm">
                  Nộp ngay
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Làm tiếp
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_310px] xl:grid-cols-[minmax(0,1fr)_330px]">
          {q && (
            <article className="card space-y-5 p-6 sm:p-7">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="tag tag-primary font-mono">
                  Câu {idx + 1} / {examQuestions.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFlagged((prev) => ({ ...prev, [String(q.id)]: !prev[String(q.id)] }))
                  }
                  className={`btn btn-sm ${
                    flagged[String(q.id)] ? "btn-secondary border-warn text-warn" : "btn-ghost"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>{flagged[String(q.id)] ? "Đã gắn cờ" : "Xem lại sau"}</span>
                </button>
              </div>

              {ctx && (
                <details className="rounded-[8px] border border-border bg-surface-alt p-3">
                  <summary className="cursor-pointer text-xs font-semibold">{ctx.title}</summary>
                  <div className="mt-3 space-y-2.5">
                    {ctx.diagram && diagrams[ctx.diagram] && (
                      <DiagramCard diagram={diagrams[ctx.diagram]} />
                    )}
                    {ctx.files?.map((f, i) => (
                      <CodeBlock
                        key={i}
                        code={f.code}
                        language={codeLang}
                        label={f.name || f.filename}
                      />
                    ))}
                  </div>
                </details>
              )}

              <div className="study-prose text-[17px] font-semibold leading-relaxed sm:text-lg">
                <MarkdownMath content={q.q} mode="inline" />
              </div>

              {q.code && <CodeBlock code={q.code} language={codeLang} />}
              {q.diagram && diagrams[q.diagram] && <DiagramCard diagram={diagrams[q.diagram]} />}

              <div className="space-y-2.5">
                {q.options.map((opt, optIdx) => {
                  const chosen = answers[String(q.id)] === optIdx;
                  const isMultiline = opt.includes("\n");
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [String(q.id)]: optIdx }))
                      }
                      className={`flex w-full cursor-pointer items-start gap-3 rounded-[8px] border p-3.5 text-left transition-colors ${
                        chosen
                          ? "border-brand bg-brand-soft text-ink"
                          : "border-border bg-surface text-ink hover:border-border-strong hover:bg-surface-alt"
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] border font-mono text-xs font-bold ${
                          chosen
                            ? "border-brand bg-brand text-brand-on"
                            : "border-border-strong bg-surface-alt text-muted"
                        }`}
                      >
                        {LETTERS[optIdx] ?? optIdx + 1}
                      </span>
                      <span className="min-w-0 flex-1 text-sm leading-relaxed">
                        {isMultiline ? (
                          <pre className="m-0 overflow-x-auto whitespace-pre-wrap font-mono text-xs">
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

              <div className="flex items-center justify-between border-t border-border pt-4">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => setIdx((i) => Math.max(0, i - 1))}
                  className="btn btn-secondary btn-sm"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Trước</span>
                </button>
                <button
                  type="button"
                  disabled={idx >= examQuestions.length - 1}
                  onClick={() => setIdx((i) => Math.min(examQuestions.length - 1, i + 1))}
                  className="btn btn-primary btn-sm"
                >
                  <span>Tiếp</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          )}

          {/* Exam Navigator */}
          <aside className="card space-y-3.5 p-4 lg:sticky lg:top-[174px]">
            <h3 className="m-0 text-xs font-semibold uppercase tracking-wide text-muted">
              Danh sách câu hỏi
            </h3>
            <div className="grid grid-cols-6 gap-1.5">
              {examQuestions.map((item, i) => {
                const isAnswered = answers[String(item.id)] !== undefined;
                const isFlagged = Boolean(flagged[String(item.id)]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIdx(i)}
                    className={`relative flex h-8 cursor-pointer items-center justify-center rounded-[5px] border font-mono text-xs font-medium ${
                      isAnswered
                        ? "border-brand/50 bg-brand-soft text-brand"
                        : "border-border bg-surface text-muted"
                    } ${i === idx ? "ring-2 ring-brand ring-offset-1 ring-offset-surface font-bold" : ""}`}
                  >
                    {i + 1}
                    {isFlagged && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-warn"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // Result & Review Phase
  const reviewItems = examQuestions.filter((q) => {
    const picked = answers[String(q.id)];
    const isRight = picked === getAnswerIndex(q.answer);
    if (reviewFilter === "wrong") return !isRight;
    if (reviewFilter === "right") return isRight;
    return true;
  });

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      {lastResult && (
        <section className="card flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="space-y-1">
            <span className="tag tag-primary font-mono">{lastResult.scopeLabel}</span>
            <h2 className="m-0 flex items-center gap-2 text-2xl font-bold">
              <Award className="h-6 w-6 text-brand" />
              <span>Điểm thi: {lastResult.score.toFixed(2)} / 10</span>
            </h2>
            <p className="m-0 text-sm text-muted">
              Đúng <strong>{lastResult.correct}</strong> / {lastResult.total} câu · Thời gian:{" "}
              <span className="font-mono">{formatTime(lastResult.durationSec)}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={startExam} className="btn btn-brand btn-sm">
              <RotateCcw className="h-4 w-4" />
              <span>Thi lại đề mới</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase("setup")}
              className="btn btn-secondary btn-sm"
            >
              Đổi cấu hình
            </button>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["wrong", "Câu sai & bỏ trống"],
            ["all", `Tất cả (${examQuestions.length})`],
            ["right", "Câu đúng"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setReviewFilter(key)}
            className={`btn btn-sm ${reviewFilter === key ? "btn-primary" : "btn-secondary"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {reviewItems.length === 0 ? (
          <div className="card text-center text-sm text-muted">
            Không có câu nào trong mục lọc này.
          </div>
        ) : (
          reviewItems.map((q) => {
            const picked = answers[String(q.id)];
            const correctIdx = getAnswerIndex(q.answer);
            const isRight = picked === correctIdx;
            const explainText = q.explain || q.note;

            return (
              <article key={q.id} className="card space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="tag font-mono">Câu #{q.id}</span>
                  {isRight ? (
                    <span className="tag tag-mastered">
                      <CheckCircle2 className="h-3 w-3" /> Đúng
                    </span>
                  ) : (
                    <span className="tag tag-err">
                      <XCircle className="h-3 w-3" />{" "}
                      {picked === undefined
                        ? `Bỏ trống · Đáp án ${LETTERS[correctIdx]}`
                        : `Chọn ${LETTERS[picked]} · Đúng ${LETTERS[correctIdx]}`}
                    </span>
                  )}
                </div>

                <div className="text-sm font-semibold">
                  <MarkdownMath content={q.q} mode="inline" />
                </div>

                <div className="space-y-1.5">
                  {q.options.map((opt, oi) => {
                    const isCorrectOpt = oi === correctIdx;
                    const isPickedOpt = oi === picked;
                    return (
                      <div
                        key={oi}
                        className={`rounded-[6px] border px-3 py-2 text-xs ${
                          isCorrectOpt
                            ? "border-ok bg-ok-soft text-ink"
                            : isPickedOpt
                              ? "border-err bg-err-soft text-ink"
                              : "border-border bg-surface text-muted"
                        }`}
                      >
                        <strong className="mr-1.5 font-mono">{LETTERS[oi]}.</strong>
                        <MarkdownMath content={opt} mode="inline" />
                      </div>
                    );
                  })}
                </div>

                {explainText && (
                  <div className="callout callout-note text-xs">
                    <MarkdownMath content={explainText} mode="inline" />
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}

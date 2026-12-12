import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Bug,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Code2,
  FlaskConical,
  Play,
  Square,
  Terminal,
} from "lucide-react";
import { useProgress } from "@/store/progressStore";
import type {
  DiagramEntry,
  LabExercise,
  LabSession,
  LabTestCase,
  SubjectId,
} from "@/types/study";
import { CodeBlock } from "./CodeBlock";
import { DiagramCard } from "./DiagramLightbox";
import { MarkdownMath } from "./MarkdownMath";

export interface IdeLaunchPayload {
  initialCode: string;
  initialStdin?: string;
  initialFiles?: Record<string, string>;
  exerciseTitle: string;
  exerciseSpec: string;
  testCases?: LabTestCase[];
  storageId: string;
}

export interface LabsWorkspaceProps {
  subjectId: SubjectId;
  labs: LabSession[];
  diagrams?: Record<string, DiagramEntry>;
  onOpenVisualizer?: (vizMode: string) => void;
  onLaunchInIde?: (payload: IdeLaunchPayload) => void;
}

type ExtendedLabExercise = LabExercise & {
  virtualFiles?: Record<string, string>;
  solutionCode?: string;
};

type ExtendedLabTestCase = LabTestCase & {
  virtualFiles?: Record<string, string>;
};

function normalizeExerciseForIde(
  lab: LabSession,
  ex: ExtendedLabExercise,
  useSolution = false,
): IdeLaunchPayload {
  const normalizedTests: LabTestCase[] | undefined = ex.testCases?.map((tc) => {
    const ext = tc as ExtendedLabTestCase;
    return {
      ...tc,
      files: tc.files ?? ext.virtualFiles,
    };
  });

  const firstTest = normalizedTests?.[0];
  const initialFiles: Record<string, string> = {
    ...(firstTest?.files ?? {}),
    ...(ex.virtualFiles ?? {}),
    ...(ex.initialFiles ?? {}),
  };

  const codeToUse = useSolution
    ? ex.solutionCode || ex.code
    : ex.starterCode || ex.code;

  return {
    initialCode: codeToUse,
    initialStdin: firstTest?.stdin ?? "",
    initialFiles: Object.keys(initialFiles).length > 0 ? initialFiles : undefined,
    exerciseTitle: `${lab.code} · ${ex.title}`,
    exerciseSpec: ex.spec,
    testCases: normalizedTests,
    storageId: `ct175_lab_${ex.id}`,
  };
}

export function LabsWorkspace({
  subjectId,
  labs,
  diagrams = {},
  onOpenVisualizer,
  onLaunchInIde,
}: LabsWorkspaceProps) {
  const {
    getProgress,
    isQaMastered,
    toggleQaMastered,
    isLabChecked,
    toggleLabCheck,
    setLastViewed,
  } = useProgress();

  const savedLabId = getProgress(subjectId).lastLabId;
  const [activeLabId, setActiveLabId] = useState<string>(() => {
    if (savedLabId && labs.some((l) => l.id === savedLabId)) return savedLabId;
    return labs[0]?.id ?? "";
  });

  const [showBugAnswer, setShowBugAnswer] = useState(false);
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  const activeLab = useMemo(
    () => labs.find((l) => l.id === activeLabId) ?? labs[0] ?? null,
    [labs, activeLabId],
  );

  useEffect(() => {
    setShowBugAnswer(false);
    if (activeLab?.id) {
      setLastViewed(subjectId, { lastLabId: activeLab.id });
    }
  }, [subjectId, activeLab?.id, setLastViewed]);

  if (!activeLab) {
    return (
      <div className="card text-center text-sm text-muted">
        Chưa có buổi thực hành cho môn này.
      </div>
    );
  }

  const labDone = isQaMastered(subjectId, activeLab.id);
  const checkedInActive = activeLab.exercises.filter((ex) =>
    isLabChecked(subjectId, ex.id),
  ).length;

  const toggleSolution = (exId: string) => {
    setExpandedSolutions((prev) => ({ ...prev, [exId]: !prev[exId] }));
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      {/* Lab Session Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {labs.map((lab) => {
          const isActive = lab.id === activeLab.id;
          const done = isQaMastered(subjectId, lab.id);
          const exDone = lab.exercises.filter((e) => isLabChecked(subjectId, e.id)).length;
          return (
            <button
              key={lab.id}
              type="button"
              onClick={() => setActiveLabId(lab.id)}
              className={`flex cursor-pointer flex-col gap-1 rounded-[8px] border p-3 text-left transition-colors ${
                isActive
                  ? "border-brand bg-brand-soft"
                  : "border-border bg-surface hover:border-border-strong hover:bg-surface-alt"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`font-mono text-xs font-bold ${
                    isActive ? "text-brand" : "text-ink"
                  }`}
                >
                  {lab.code}
                </span>
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-ok" />
                ) : (
                  <span className="font-mono text-[11px] text-muted">
                    {exDone}/{lab.exercises.length}
                  </span>
                )}
              </div>
              <span className="line-clamp-2 text-xs leading-snug text-muted">
                {lab.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Lab Header */}
      <section className="card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tag tag-primary font-mono">{activeLab.code}</span>
              {activeLab.week && <span className="tag">{activeLab.week}</span>}
              <span className="tag font-mono">
                {checkedInActive}/{activeLab.exercises.length} bài đã tick
              </span>
              {labDone && <span className="tag tag-mastered">Đã hoàn thành buổi</span>}
            </div>
            <h2 className="m-0 text-lg font-bold tracking-tight sm:text-xl">
              {activeLab.title}
            </h2>
            <p className="m-0 max-w-5xl text-sm leading-relaxed text-muted">
              <MarkdownMath content={activeLab.summary} mode="inline" />
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleQaMastered(subjectId, activeLab.id)}
              className={`btn btn-sm ${labDone ? "btn-secondary" : "btn-brand"}`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{labDone ? "Bỏ hoàn thành buổi" : "Hoàn thành buổi"}</span>
            </button>
            {activeLab.vizMode && onOpenVisualizer && (
              <button
                type="button"
                onClick={() => onOpenVisualizer(activeLab.vizMode!)}
                className="btn btn-secondary btn-sm"
              >
                <Play className="h-3.5 w-3.5 text-brand" />
                <span>Mở mô phỏng</span>
              </button>
            )}
          </div>
        </div>

        {activeLab.diagram && diagrams[activeLab.diagram] && (
          <DiagramCard diagram={diagrams[activeLab.diagram]} />
        )}
      </section>

      {/* Bug Hunt Card */}
      {activeLab.bugHunt && (
        <section className="card space-y-3 border-l-3 border-l-warn">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="m-0 inline-flex items-center gap-2 text-base font-semibold">
              <Bug className="h-4 w-4 text-warn" />
              <span>{activeLab.bugHunt.title}</span>
            </h3>
            <button
              type="button"
              onClick={() => setShowBugAnswer((v) => !v)}
              className="btn btn-secondary btn-sm"
            >
              {showBugAnswer ? "Ẩn lời giải lỗi" : "Xem phân tích lỗi"}
            </button>
          </div>
          <CodeBlock
            code={activeLab.bugHunt.buggyCode}
            language="c"
            label="Đoạn code C có lỗi"
          />
          {showBugAnswer && (
            <div className="callout callout-tip text-sm">
              <MarkdownMath content={activeLab.bugHunt.answer} mode="inline" />
            </div>
          )}
        </section>
      )}

      {/* Exercises List */}
      <div className="space-y-4">
        {activeLab.exercises.map((rawEx, idx) => {
          const ex = rawEx as ExtendedLabExercise;
          const checked = isLabChecked(subjectId, ex.id);
          const isExpanded = Boolean(expandedSolutions[ex.id]);
          const testCount = ex.testCases?.length ?? 0;

          return (
            <article key={ex.id} className="card space-y-4 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleLabCheck(subjectId, ex.id)}
                    aria-label={`Đánh dấu đã làm ${ex.title}`}
                    className="mt-0.5 shrink-0 cursor-pointer border-0 bg-transparent p-0 text-muted hover:text-brand"
                  >
                    {checked ? (
                      <CheckSquare className="h-5 w-5 text-ok" />
                    ) : (
                      <Square className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs text-muted">#{idx + 1}</span>
                      <span className="tag">{ex.kind}</span>
                      {testCount > 0 && (
                        <span className="tag tag-primary">
                          <FlaskConical className="h-3 w-3" />
                          {testCount} test tự chấm
                        </span>
                      )}
                      {checked && <span className="tag tag-mastered">Đã làm</span>}
                    </div>
                    <h3 className="m-0 text-base font-semibold leading-snug">{ex.title}</h3>
                  </div>
                </div>

                {onLaunchInIde && (
                  <button
                    type="button"
                    onClick={() => onLaunchInIde(normalizeExerciseForIde(activeLab, ex, false))}
                    className="btn btn-brand btn-sm shrink-0"
                  >
                    <Terminal className="h-4 w-4" />
                    <span>Tự code &amp; Chấm test trong C IDE</span>
                  </button>
                )}
              </div>

              <div className="study-prose text-[15px] leading-relaxed">
                <MarkdownMath content={ex.spec} mode="inline" />
              </div>

              {ex.sampleIO && (
                <div className="rounded-[6px] border border-border bg-surface-alt p-3.5">
                  <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-muted">
                    Ví dụ Input / Output
                  </div>
                  <pre className="m-0 overflow-x-auto whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-ink">
                    {ex.sampleIO}
                  </pre>
                </div>
              )}

              {ex.trap && (
                <div className="callout callout-warn flex items-start gap-2 text-sm">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
                  <div>
                    <strong className="mr-1">Bẫy hay sai:</strong>
                    <MarkdownMath content={ex.trap} mode="inline" />
                  </div>
                </div>
              )}

              {/* Reference Solution Disclosure */}
              <div className="border-t border-border pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleSolution(ex.id)}
                    className="btn btn-ghost btn-sm !px-2 text-xs"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>{isExpanded ? "Ẩn code mẫu C" : "Xem code mẫu C chuẩn"}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {isExpanded && onLaunchInIde && (
                    <button
                      type="button"
                      onClick={() => onLaunchInIde(normalizeExerciseForIde(activeLab, ex, true))}
                      className="btn btn-secondary btn-sm text-xs"
                    >
                      <Play className="h-3 w-3 text-brand" />
                      <span>Nạp lời giải vào C IDE để chạy thử</span>
                    </button>
                  )}
                </div>

                {isExpanded && (
                  <CodeBlock
                    code={ex.solutionCode || ex.code}
                    language="c"
                    label={`${ex.id}.c — Lời giải tham khảo`}
                    onOpenInIde={
                      onLaunchInIde
                        ? () => onLaunchInIde(normalizeExerciseForIde(activeLab, ex, true))
                        : undefined
                    }
                    className="mt-2.5"
                  />
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

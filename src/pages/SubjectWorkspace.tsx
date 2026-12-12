import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import {
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  FilePenLine,
  FlaskConical,
  Home,
  Layers,
  Loader2,
  Network,
  Play,
  Terminal,
} from "lucide-react";
import { loadSubjectBundle, SUBJECTS } from "@/data/subjects";
import { useProgress } from "@/store/progressStore";
import type { SubjectBundle, SubjectConfig, SubjectId } from "@/types/study";
import type { CPlaygroundProps } from "@/components/c-ide/CPlayground";
import type { GraphVizMode } from "@/components/graph/CytoscapeVisualizer";
import { AppHeader, type HeaderNavTab } from "@/components/layout/AppHeader";
import { DocsLessonReader } from "@/components/study/DocsLessonReader";
import { EssayExercisesView } from "@/components/study/EssayExercisesView";
import { FlashcardDeck } from "@/components/study/FlashcardDeck";
import { HandbookView } from "@/components/study/HandbookView";
import {
  LabsWorkspace,
  type IdeLaunchPayload,
} from "@/components/study/LabsWorkspace";
import { MockExamRunner } from "@/components/study/MockExamRunner";
import { PracticalExamsView } from "@/components/study/PracticalExamsView";
import { QuizPractice } from "@/components/study/QuizPractice";

const LazyCPlayground = lazy(() =>
  import("@/components/c-ide/CPlayground").then((m) => ({ default: m.CPlayground })),
);

const LazyCytoscapeVisualizer = lazy(() =>
  import("@/components/graph/CytoscapeVisualizer").then((m) => ({
    default: m.CytoscapeVisualizer,
  })),
);

const VALID_VIZ_MODES = new Set<GraphVizMode>([
  "repr",
  "bfs",
  "dfs",
  "color",
  "tarjan",
  "dijkstra",
  "bellman",
  "topo",
  "cpm",
  "mst",
  "maxflow",
]);

function normalizeSubjectId(raw?: string): SubjectId | null {
  if (!raw) return null;
  const lower = raw.toLowerCase();
  const byId = SUBJECTS.find(
    (s) => s.id === lower || s.legacyId === lower || s.code.toLowerCase() === lower,
  );
  return byId ? byId.id : null;
}

function HeavyToolFallback({ label }: { label: string }) {
  return (
    <div className="card flex min-h-[340px] flex-col items-center justify-center gap-3 text-sm text-muted">
      <Loader2 className="h-6 w-6 animate-spin text-brand" />
      <span>{label}</span>
    </div>
  );
}

export function SubjectWorkspace() {
  const { subjectId: rawSubjectId, tab: rawTab } = useParams<{
    subjectId: string;
    tab?: string;
  }>();
  const navigate = useNavigate();
  const { getProgress, getSubjectSummary, isQaMastered, getMcqRecord } = useProgress();

  const subjectId = normalizeSubjectId(rawSubjectId);
  const subjectConfig: SubjectConfig | undefined = useMemo(
    () => SUBJECTS.find((s) => s.id === subjectId),
    [subjectId],
  );

  const [bundle, setBundle] = useState<SubjectBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Cross-tab jump states
  const [vizMode, setVizMode] = useState<GraphVizMode>("repr");
  const [practiceChapter, setPracticeChapter] = useState<number | string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | undefined>(undefined);
  const [ideProps, setIdeProps] = useState<CPlaygroundProps>({});
  const [examSubMode, setExamSubMode] = useState<"practical" | "mock">("practical");

  // Sync subject accent token to document root so dialogs/header inherit it cleanly
  useEffect(() => {
    if (!subjectId) return;
    document.documentElement.dataset.subject = subjectId;
    return () => {
      delete document.documentElement.dataset.subject;
    };
  }, [subjectId]);

  // Lazy-load the selected subject's data chunk
  useEffect(() => {
    if (!subjectId) return;
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    setBundle(null);
    setPracticeChapter(null);
    setSelectedLessonId(undefined);
    setIdeProps({});

    void loadSubjectBundle(subjectId)
      .then((loaded) => {
        if (!cancelled) {
          setBundle(loaded);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Không thể tải dữ liệu học phần.");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [subjectId]);

  // Build dynamic tabs matching the subject's capabilities & loaded bundle
  const tabs = useMemo<HeaderNavTab[]>(() => {
    if (!subjectConfig) return [];
    const caps = new Set(subjectConfig.capabilities);
    const list: HeaderNavTab[] = [
      { id: "overview", label: "Tổng quan", icon: <Home className="h-3.5 w-3.5" /> },
    ];

    if (caps.has("lessons") || (bundle?.lessons && bundle.lessons.length > 0)) {
      list.push({
        id: "lessons",
        label: "Lý thuyết",
        badge: bundle?.lessons?.length ?? subjectConfig.stats.lessons,
        icon: <BookOpen className="h-3.5 w-3.5" />,
      });
    }

    if (caps.has("visualizer")) {
      list.push({
        id: "visualizer",
        label: "Mô phỏng",
        badge: 11,
        icon: <Network className="h-3.5 w-3.5" />,
      });
    }

    if (caps.has("labs") || (bundle?.labs && bundle.labs.length > 0)) {
      list.push({
        id: "labs",
        label: "Thực hành C",
        badge: bundle?.labs?.length ?? subjectConfig.stats.labs,
        icon: <FlaskConical className="h-3.5 w-3.5" />,
      });
    }

    if (caps.has("playground")) {
      list.push({
        id: "c-ide",
        label: "C IDE",
        icon: <Terminal className="h-3.5 w-3.5" />,
      });
    }

    if (caps.has("exercises") || (bundle?.exercises && bundle.exercises.length > 0)) {
      list.push({
        id: "essays",
        label: "Tự luận",
        badge: bundle?.exercises?.length ?? subjectConfig.stats.exercises,
        icon: <FilePenLine className="h-3.5 w-3.5" />,
      });
    }

    if (caps.has("mcq") || (bundle?.mcq && bundle.mcq.length > 0)) {
      list.push({
        id: "practice",
        label: "Trắc nghiệm",
        badge: bundle?.mcq?.length ?? subjectConfig.stats.mcq,
        icon: <ClipboardCheck className="h-3.5 w-3.5" />,
      });
    }

    if (
      caps.has("mock-exam") ||
      caps.has("practical-exams") ||
      (bundle?.practicalExams && bundle.practicalExams.length > 0) ||
      (bundle?.mcq && bundle.mcq.length > 0)
    ) {
      const hasPractical =
        caps.has("practical-exams") ||
        Boolean(bundle?.practicalExams && bundle.practicalExams.length > 0);
      const hasMock = caps.has("mock-exam") || Boolean(bundle?.mcq && bundle.mcq.length > 0);
      list.push({
        id: "exams",
        label: hasPractical && !hasMock ? "Đề mẫu" : "Thi thử",
        badge:
          hasPractical && !hasMock
            ? bundle?.practicalExams?.length ?? subjectConfig.stats.exams
            : undefined,
        icon: <Award className="h-3.5 w-3.5" />,
      });
    }

    if (caps.has("flashcards") || (bundle?.flashcards && bundle.flashcards.length > 0)) {
      list.push({
        id: "flashcards",
        label: "Flashcard",
        badge: bundle?.flashcards?.length ?? subjectConfig.stats.qa,
        icon: <Layers className="h-3.5 w-3.5" />,
      });
    }

    if (caps.has("handbook") || bundle?.handbook) {
      list.push({
        id: "handbook",
        label: "Sổ tay",
        icon: <BookMarked className="h-3.5 w-3.5" />,
      });
    }

    return list;
  }, [subjectConfig, bundle]);

  const activeTab = useMemo(() => {
    if (!rawTab) return "overview";
    const aliases: Record<string, string> = {
      playground: "c-ide",
      exercises: "essays",
      mcq: "practice",
      "mock-exam": "exams",
      "practical-exams": "exams",
    };
    const normalized = aliases[rawTab] || rawTab;
    return tabs.some((t) => t.id === normalized) ? normalized : "overview";
  }, [rawTab, tabs]);

  const selectTab = useCallback(
    (tabId: string) => {
      if (!subjectId) return;
      navigate(tabId === "overview" ? `/${subjectId}` : `/${subjectId}/${tabId}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [subjectId, navigate],
  );

  const handleOpenVisualizer = useCallback(
    (mode: string) => {
      const valid: GraphVizMode = VALID_VIZ_MODES.has(mode as GraphVizMode)
        ? (mode as GraphVizMode)
        : "repr";
      setVizMode(valid);
      selectTab("visualizer");
    },
    [selectTab],
  );

  const handleOpenPracticeForChapter = useCallback(
    (chapterId: number | string) => {
      setPracticeChapter(chapterId);
      if (bundle?.mcq && bundle.mcq.length > 0) {
        selectTab("practice");
      } else if (bundle?.exercises && bundle.exercises.length > 0) {
        selectTab("essays");
      }
    },
    [bundle, selectTab],
  );

  const handleLaunchLabInIde = useCallback(
    (payload: IdeLaunchPayload) => {
      setIdeProps({
        initialCode: payload.initialCode,
        initialStdin: payload.initialStdin,
        initialFiles: payload.initialFiles,
        exerciseTitle: payload.exerciseTitle,
        exerciseSpec: payload.exerciseSpec,
        testCases: payload.testCases,
        storageId: payload.storageId,
      });
      selectTab("c-ide");
    },
    [selectTab],
  );

  const handleOpenSnippetInIde = useCallback(
    (code: string, title?: string) => {
      setIdeProps({
        initialCode: code,
        exerciseTitle: title || "Đoạn mã C từ tài liệu CT175",
        storageId: `ct175_snippet_${(title || "custom").slice(0, 24)}`,
      });
      selectTab("c-ide");
    },
    [selectTab],
  );

  if (!subjectId || !subjectConfig) {
    return <Navigate to="/" replace />;
  }

  // Canonicalize legacy slug URLs (e.g. /ly-thuyet-do-thi -> /ct175)
  if (rawSubjectId !== subjectId) {
    return (
      <Navigate to={rawTab ? `/${subjectId}/${rawTab}` : `/${subjectId}`} replace />
    );
  }

  const summary = getSubjectSummary(subjectId, subjectConfig.stats.total);
  const progress = getProgress(subjectId);
  const pct = summary.total ? Math.round((summary.mastered / summary.total) * 100) : 0;

  const hasMcq = Boolean(bundle?.mcq && bundle.mcq.length > 0);
  const hasPracticalExams = Boolean(bundle?.practicalExams && bundle.practicalExams.length > 0);
  const isFluidWorkspace = activeTab === "c-ide" || activeTab === "visualizer";

  return (
    <div data-subject={subjectId} className="flex min-h-dvh flex-col">
      <AppHeader
        subject={{
          id: subjectConfig.id,
          code: subjectConfig.code,
          shortName: subjectConfig.shortName,
        }}
        tabs={tabs}
        activeTabId={activeTab}
        onSelectTab={selectTab}
        progressText={`${summary.mastered}/${summary.total}`}
        progressLabel={`${summary.mastered} trên ${summary.total} mục đã hoàn thành`}
        fluid={isFluidWorkspace}
      />

      <main
        className={`flex-1 ${
          isFluidWorkspace
            ? "container-fluid py-4 pb-8"
            : "container-academic py-6 pb-14"
        }`}
      >
        {loading ? (
          <HeavyToolFallback label={`Đang tải dữ liệu ${subjectConfig.code}...`} />
        ) : loadError || !bundle ? (
          <div className="card space-y-3 border-err/40 p-6 text-center">
            <p className="m-0 text-sm text-err">
              {loadError || "Không tìm thấy dữ liệu cho môn học này."}
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate("/")}
            >
              Về trang chủ UniTU
            </button>
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Hero Overview Card */}
                <section className="card space-y-5 p-6 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="max-w-4xl space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tag tag-primary font-mono">{subjectConfig.code}</span>
                        <span className="tag">{subjectConfig.group}</span>
                        <span className="tag font-mono">{subjectConfig.stats.chapters} chương</span>
                      </div>
                      <h1 className="m-0 text-2xl font-bold tracking-tight">
                        {subjectConfig.name}
                      </h1>
                      <p className="m-0 text-sm leading-relaxed text-muted">
                        {subjectConfig.description}
                      </p>
                    </div>

                    {/* Quick Resume / Launch Actions */}
                    <div className="flex flex-wrap gap-2">
                      {bundle.lessons && bundle.lessons.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLessonId(progress.lastLessonId || bundle.lessons?.[0]?.id);
                            selectTab("lessons");
                          }}
                          className="btn btn-brand btn-sm"
                        >
                          <BookOpen className="h-4 w-4" />
                          <span>
                            {progress.lastLessonId ? "Học tiếp lý thuyết" : "Bắt đầu học lý thuyết"}
                          </span>
                        </button>
                      )}
                      {subjectConfig.capabilities.includes("playground") && (
                        <button
                          type="button"
                          onClick={() => selectTab("c-ide")}
                          className="btn btn-secondary btn-sm"
                        >
                          <Terminal className="h-4 w-4 text-brand" />
                          <span>Mở C IDE (WASM)</span>
                        </button>
                      )}
                      {subjectConfig.capabilities.includes("visualizer") && (
                        <button
                          type="button"
                          onClick={() => selectTab("visualizer")}
                          className="btn btn-secondary btn-sm"
                        >
                          <Network className="h-4 w-4 text-brand" />
                          <span>Mô phỏng 11 chế độ</span>
                        </button>
                      )}
                      {hasMcq && (
                        <button
                          type="button"
                          onClick={() => selectTab("practice")}
                          className={`btn btn-sm ${
                            bundle.lessons?.length ? "btn-secondary" : "btn-brand"
                          }`}
                        >
                          <ClipboardCheck className="h-4 w-4" />
                          <span>Luyện trắc nghiệm</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Metric Tiles */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-[6px] border border-border bg-surface-alt p-3.5">
                      <div className="font-mono text-xl font-bold text-brand">{pct}%</div>
                      <div className="text-xs text-muted">Tiến độ tổng</div>
                    </div>
                    <div className="rounded-[6px] border border-border bg-surface-alt p-3.5">
                      <div className="font-mono text-xl font-bold text-ink">
                        {summary.mastered}/{summary.total}
                      </div>
                      <div className="text-xs text-muted">Mục đã hoàn thành</div>
                    </div>
                    <div className="rounded-[6px] border border-border bg-surface-alt p-3.5">
                      <div className="font-mono text-xl font-bold text-ink">
                        {summary.bestScore !== null ? summary.bestScore.toFixed(2) : "—"}
                      </div>
                      <div className="text-xs text-muted">
                        Điểm thi cao nhất ({summary.examsCount} lượt)
                      </div>
                    </div>
                    <div className="rounded-[6px] border border-border bg-surface-alt p-3.5">
                      <div className="font-mono text-xl font-bold text-ink">
                        {bundle.chapters.length}
                      </div>
                      <div className="text-xs text-muted">Chương học phần</div>
                    </div>
                  </div>
                </section>

                {/* Quick Module Jump Cards */}
                <section aria-label="Phân khu học tập" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {tabs
                    .filter((t) => t.id !== "overview")
                    .map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => selectTab(tab.id)}
                        className="card flex cursor-pointer items-center justify-between gap-3 p-4 text-left transition-colors hover:border-border-strong hover:bg-surface-alt/50"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-brand-soft text-brand">
                            {tab.icon}
                          </span>
                          <div>
                            <div className="text-sm font-semibold text-ink">{tab.label}</div>
                            <div className="text-xs text-muted">
                              {tab.badge !== undefined ? `${tab.badge} mục sẵn sàng` : "Mở công cụ tương tác"}
                            </div>
                          </div>
                        </div>
                        <Play className="h-4 w-4 text-muted" />
                      </button>
                    ))}
                </section>

                {/* Chapters Breakdown */}
                {bundle.chapters.length > 0 && (
                  <section className="space-y-3">
                    <h2 className="m-0 text-base font-bold tracking-tight">
                      Lộ trình theo Chương
                    </h2>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {bundle.chapters.map((ch) => {
                        const chLessons = (bundle.lessons || []).filter(
                          (l) => String(l.chapter) === String(ch.id),
                        );
                        const chLessonsDone = chLessons.filter((l) =>
                          isQaMastered(subjectId, l.id),
                        ).length;
                        const chMcq = (bundle.mcq || []).filter(
                          (q) => String(q.chapter) === String(ch.id),
                        );
                        const chMcqDone = chMcq.filter(
                          (q) => getMcqRecord(subjectId, q.id).mastered,
                        ).length;
                        const chExercises = (bundle.exercises || []).filter(
                          (e) => String(e.chapter) === String(ch.id),
                        );
                        const chExDone = chExercises.filter(
                          (e) => getMcqRecord(subjectId, e.id).mastered,
                        ).length;

                        return (
                          <div key={ch.id} className="card flex flex-col justify-between gap-3 p-4">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="tag tag-primary font-mono">{ch.short}</span>
                                {ch.weeks && (
                                  <span className="font-mono text-xs text-muted">{ch.weeks}</span>
                                )}
                              </div>
                              <h3 className="m-0 text-sm font-bold">{ch.title}</h3>
                              {ch.summary && (
                                <p className="m-0 text-xs text-muted">{ch.summary}</p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
                              <div className="flex flex-wrap gap-2 font-mono text-muted">
                                {chLessons.length > 0 && (
                                  <span className="inline-flex items-center gap-1">
                                    <CheckCircle2 className="h-3 w-3 text-ok" />
                                    {chLessonsDone}/{chLessons.length} bài
                                  </span>
                                )}
                                {chMcq.length > 0 && (
                                  <span>
                                    {chMcqDone}/{chMcq.length} TN
                                  </span>
                                )}
                                {chExercises.length > 0 && (
                                  <span>
                                    {chExDone}/{chExercises.length} tự luận
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5">
                                {chLessons.length > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedLessonId(chLessons[0].id);
                                      selectTab("lessons");
                                    }}
                                    className="btn btn-ghost btn-sm !min-h-7 !px-2 text-xs text-brand"
                                  >
                                    Đọc bài
                                  </button>
                                )}
                                {(chMcq.length > 0 || chExercises.length > 0) && (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenPracticeForChapter(ch.id)}
                                    className="btn btn-secondary btn-sm !min-h-7 !px-2 text-xs"
                                  >
                                    Luyện tập →
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* LESSONS TAB */}
            {activeTab === "lessons" && (
              <DocsLessonReader
                subjectId={subjectId}
                lessons={bundle.lessons ?? []}
                chapters={bundle.chapters}
                diagrams={bundle.diagrams}
                initialLessonId={selectedLessonId}
                onOpenVisualizer={
                  subjectConfig.capabilities.includes("visualizer")
                    ? handleOpenVisualizer
                    : undefined
                }
                onOpenPractice={
                  hasMcq || (bundle.exercises && bundle.exercises.length > 0)
                    ? handleOpenPracticeForChapter
                    : undefined
                }
                onOpenInIde={
                  subjectConfig.capabilities.includes("playground")
                    ? handleOpenSnippetInIde
                    : undefined
                }
              />
            )}

            {/* VISUALIZER TAB (Lazy Cytoscape.js) */}
            {activeTab === "visualizer" && (
              <Suspense
                fallback={
                  <HeavyToolFallback label="Đang tải mô phỏng đồ thị tương tác Cytoscape.js..." />
                }
              >
                <LazyCytoscapeVisualizer key={vizMode} initialMode={vizMode} />
              </Suspense>
            )}

            {/* LABS TAB (CT175 6 Buổi C) */}
            {activeTab === "labs" && (
              <LabsWorkspace
                subjectId={subjectId}
                labs={bundle.labs ?? []}
                diagrams={bundle.diagrams}
                onOpenVisualizer={handleOpenVisualizer}
                onLaunchInIde={handleLaunchLabInIde}
              />
            )}

            {/* C PLAYGROUND TAB (Lazy CodeMirror 6 + Clang WASM Worker) */}
            {activeTab === "c-ide" && (
              <Suspense
                fallback={
                  <HeavyToolFallback label="Đang khởi tạo C Playground (CodeMirror 6 + WASI)..." />
                }
              >
                <LazyCPlayground
                  key={ideProps.storageId || "ct175-default-ide"}
                  {...ideProps}
                />
              </Suspense>
            )}

            {/* ESSAY EXERCISES TAB (TN012) */}
            {activeTab === "essays" && (
              <EssayExercisesView
                subjectId={subjectId}
                exercises={bundle.exercises ?? []}
                chapters={bundle.chapters}
                initialChapter={practiceChapter}
              />
            )}

            {/* MCQ PRACTICE TAB */}
            {activeTab === "practice" && (
              <QuizPractice
                subjectId={subjectId}
                questions={bundle.mcq ?? []}
                chapters={bundle.chapters}
                sets={bundle.sets}
                diagrams={bundle.diagrams}
                contexts={bundle.contexts}
                initialChapter={practiceChapter}
              />
            )}

            {/* EXAMS TAB (Supports Practical Exams, Mock Exam Thang 10, or BOTH via clean sub-switcher) */}
            {activeTab === "exams" && (
              <div className="space-y-4">
                {hasPracticalExams && hasMcq && (
                  <div className="inline-flex rounded-[6px] border border-border bg-surface-alt p-1">
                    <button
                      type="button"
                      onClick={() => setExamSubMode("practical")}
                      className={`btn btn-sm !min-h-8 border-0 ${
                        examSubMode === "practical"
                          ? "bg-surface font-semibold text-ink shadow-xs"
                          : "bg-transparent text-muted"
                      }`}
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      <span>Đề thực hành ({bundle.practicalExams?.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setExamSubMode("mock")}
                      className={`btn btn-sm !min-h-8 border-0 ${
                        examSubMode === "mock"
                          ? "bg-surface font-semibold text-ink shadow-xs"
                          : "bg-transparent text-muted"
                      }`}
                    >
                      <Award className="h-3.5 w-3.5" />
                      <span>Thi thử Trắc nghiệm (Thang 10)</span>
                    </button>
                  </div>
                )}

                {hasPracticalExams && (!hasMcq || examSubMode === "practical") ? (
                  <PracticalExamsView
                    subjectId={subjectId}
                    exams={bundle.practicalExams ?? []}
                    diagrams={bundle.diagrams}
                  />
                ) : (
                  <MockExamRunner
                    subjectId={subjectId}
                    questions={bundle.mcq ?? []}
                    chapters={bundle.chapters}
                    sets={bundle.sets}
                    diagrams={bundle.diagrams}
                    contexts={bundle.contexts}
                  />
                )}
              </div>
            )}

            {/* FLASHCARDS TAB */}
            {activeTab === "flashcards" && (
              <FlashcardDeck
                subjectId={subjectId}
                cards={bundle.flashcards ?? []}
                chapters={bundle.chapters}
                diagrams={bundle.diagrams}
              />
            )}

            {/* HANDBOOK TAB */}
            {activeTab === "handbook" && (
              <HandbookView
                subjectId={subjectId}
                handbook={bundle.handbook}
                diagrams={bundle.diagrams}
                onOpenInIde={
                  subjectConfig.capabilities.includes("playground")
                    ? handleOpenSnippetInIde
                    : undefined
                }
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

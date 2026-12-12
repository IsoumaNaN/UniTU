import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Search,
  Star,
} from "lucide-react";
import { useProgress } from "@/store/progressStore";
import type { ChapterMeta, EssayExercise, SubjectId } from "@/types/study";
import { MarkdownMath } from "./MarkdownMath";
import { normalizeVN } from "./utils";

export interface EssayExercisesViewProps {
  subjectId: SubjectId;
  exercises: EssayExercise[];
  chapters: ChapterMeta[];
  initialChapter?: number | string | null;
}

export function EssayExercisesView({
  subjectId,
  exercises,
  chapters,
  initialChapter = null,
}: EssayExercisesViewProps) {
  const { getMcqRecord, patchMcqRecord, toggleMcqStar } = useProgress();

  const [chapterFilter, setChapterFilter] = useState<string>(() =>
    initialChapter !== null && initialChapter !== undefined ? String(initialChapter) : "all",
  );
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});

  const chapterMap = useMemo(
    () => new Map(chapters.map((c) => [String(c.id), c])),
    [chapters],
  );

  const levels = useMemo(() => {
    const map = new Map<string, string>();
    for (const ex of exercises) {
      if (ex.level !== undefined) {
        map.set(String(ex.level), ex.levelLabel || `Mức ${ex.level}`);
      }
    }
    return Array.from(map.entries());
  }, [exercises]);

  const stats = useMemo(() => {
    let mastered = 0;
    let review = 0;
    let starred = 0;
    for (const ex of exercises) {
      const r = getMcqRecord(subjectId, ex.id);
      if (r.mastered) mastered++;
      if (r.review) review++;
      if (r.starred) starred++;
    }
    return { mastered, review, starred };
  }, [exercises, getMcqRecord, subjectId]);

  const filtered = useMemo(() => {
    const qNorm = normalizeVN(query);
    return exercises.filter((ex) => {
      if (chapterFilter !== "all" && String(ex.chapter) !== chapterFilter) return false;
      if (levelFilter !== "all" && String(ex.level) !== levelFilter) return false;
      const r = getMcqRecord(subjectId, ex.id);
      if (statusFilter === "mastered" && !r.mastered) return false;
      if (statusFilter === "review" && !r.review) return false;
      if (statusFilter === "todo" && (r.mastered || r.review)) return false;
      if (statusFilter === "starred" && !r.starred) return false;
      if (qNorm) {
        const hay = normalizeVN(`${ex.title} ${ex.problem}`);
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    });
  }, [exercises, chapterFilter, levelFilter, statusFilter, query, getMcqRecord, subjectId]);

  const toggleSolution = (id: string) => {
    setOpenSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {/* Filter Toolbar */}
      <section className="card space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tag tag-mastered font-mono">
              Đã làm: {stats.mastered}/{exercises.length}
            </span>
            <span className="tag tag-warn font-mono">Cần ôn: {stats.review}</span>
            <span className="tag font-mono">Sao: {stats.starred}</span>
          </div>
          <span className="font-mono">Đang hiện {filtered.length} bài</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm dạng bài, từ khóa..."
              aria-label="Tìm bài tập tự luận"
              className="w-full rounded-[6px] border border-border-strong bg-surface py-1.5 pr-2.5 pl-8 text-sm text-ink"
            />
          </div>

          <select
            aria-label="Lọc theo chương"
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value)}
            className="rounded-[6px] border border-border-strong bg-surface px-2.5 py-1.5 text-sm text-ink"
          >
            <option value="all">Tất cả chương</option>
            {chapters.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.short} — {c.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo mức độ"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="rounded-[6px] border border-border-strong bg-surface px-2.5 py-1.5 text-sm text-ink"
          >
            <option value="all">Tất cả mức độ</option>
            {levels.map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-[6px] border border-border-strong bg-surface px-2.5 py-1.5 text-sm text-ink"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="todo">Chưa làm</option>
            <option value="mastered">Đã làm được</option>
            <option value="review">Cần ôn lại</option>
            <option value="starred">Đánh dấu sao</option>
          </select>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="card space-y-3 py-10 text-center">
          <p className="m-0 text-sm text-muted">Không tìm thấy bài tập tự luận nào khớp bộ lọc.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setChapterFilter("all");
              setLevelFilter("all");
              setStatusFilter("all");
              setQuery("");
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((ex) => {
            const r = getMcqRecord(subjectId, ex.id);
            const ch = chapterMap.get(String(ex.chapter));
            const isOpen = Boolean(openSolutions[String(ex.id)]);

            return (
              <article key={ex.id} className="card space-y-3.5 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="tag font-mono">Bài #{ex.id}</span>
                      {ch && <span className="tag">{ch.short}</span>}
                      {ex.levelLabel && <span className="tag tag-primary">{ex.levelLabel}</span>}
                      {r.mastered && <span className="tag tag-mastered">Đã làm được</span>}
                      {r.review && <span className="tag tag-warn">Cần ôn lại</span>}
                    </div>
                    <h3 className="m-0 text-base font-semibold leading-snug">{ex.title}</h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        patchMcqRecord(subjectId, ex.id, { mastered: !r.mastered })
                      }
                      className={`btn btn-sm ${r.mastered ? "btn-brand" : "btn-secondary"}`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Đã làm</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => patchMcqRecord(subjectId, ex.id, { review: !r.review })}
                      className={`btn btn-sm ${
                        r.review ? "btn-secondary border-warn text-warn" : "btn-ghost"
                      }`}
                    >
                      Cần ôn
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleMcqStar(subjectId, ex.id)}
                      aria-label="Đánh dấu sao"
                      className={`btn btn-sm ${r.starred ? "text-warn" : "btn-ghost"}`}
                    >
                      <Star className="h-4 w-4" fill={r.starred ? "currentColor" : "none"} />
                    </button>
                  </div>
                </div>

                <div className="rounded-[8px] border border-border bg-surface-alt/50 p-4">
                  <MarkdownMath content={ex.problem} mode="markdown" />
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => toggleSolution(String(ex.id))}
                    className="btn btn-secondary btn-sm"
                  >
                    <span>{isOpen ? "Ẩn lời giải chi tiết" : "Xem lời giải từng bước"}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="mt-3 rounded-[8px] border border-ok/30 bg-ok-soft/40 p-4">
                      <MarkdownMath content={ex.solution} mode="markdown" />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

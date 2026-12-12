import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import { PLANNED_SUBJECTS, SUBJECTS } from "@/data/subjects";
import { useProgress } from "@/store/progressStore";
import { useTheme } from "@/store/themeStore";
import { AppHeader } from "@/components/layout/AppHeader";
import { normalizeVN } from "@/components/study/utils";

const SUBJECT_DISPLAY_ORDER: Record<string, number> = {
  ct175: 0,
  ct176: 1,
  tn012: 2,
  ct190: 3,
  ml018: 4,
};

export function HomePage() {
  const { getSubjectSummary } = useProgress();
  const { resolvedTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");

  const orderedReady = useMemo(
    () =>
      [...SUBJECTS].sort(
        (a, b) => (SUBJECT_DISPLAY_ORDER[a.id] ?? 9) - (SUBJECT_DISPLAY_ORDER[b.id] ?? 9),
      ),
    [],
  );

  const totals = useMemo(() => {
    let totalItems = 0;
    let totalMastered = 0;
    let totalExams = 0;
    for (const subj of orderedReady) {
      const s = getSubjectSummary(subj.id, subj.stats.total);
      totalItems += s.total;
      totalMastered += s.mastered;
      totalExams += s.examsCount;
    }
    const pct = totalItems ? Math.round((totalMastered / totalItems) * 100) : 0;
    return { totalItems, totalMastered, totalExams, pct };
  }, [orderedReady, getSubjectSummary]);

  const qNorm = normalizeVN(searchQuery);

  const filteredReady = useMemo(() => {
    if (!qNorm) return orderedReady;
    return orderedReady.filter((s) =>
      normalizeVN(`${s.code} ${s.name} ${s.shortName} ${s.group} ${s.description} ${s.features.join(" ")}`).includes(
        qNorm,
      ),
    );
  }, [orderedReady, qNorm]);

  const filteredPlanned = useMemo(() => {
    if (!qNorm) return PLANNED_SUBJECTS;
    return PLANNED_SUBJECTS.filter((s) =>
      normalizeVN(`${s.code} ${s.name} ${s.shortName} ${s.group} ${s.description}`).includes(qNorm),
    );
  }, [qNorm]);

  const hubQuickLinks = useMemo(
    () =>
      orderedReady.map((s) => ({
        id: s.id,
        label: `${s.code} · ${s.shortName}`,
        to: `/${s.id}`,
      })),
    [orderedReady],
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader
        hubQuickLinks={hubQuickLinks}
        progressText={`${totals.totalMastered}/${totals.totalItems}`}
        progressLabel={`Tổng tiến độ ${totals.totalMastered} trên ${totals.totalItems} mục`}
      />

      <main className="container-academic flex-1 py-8 sm:py-10">
        {/* Top Portal Header */}
        <section
          aria-labelledby="hub-main-heading"
          className="mb-7 flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end"
        >
          <div className="space-y-1.5">
            <h1
              id="hub-main-heading"
              className="m-0 text-2xl font-bold tracking-tight sm:text-[1.7rem]"
            >
              Học phần ôn thi
            </h1>
            <p className="m-0 text-sm text-muted">
              <strong className="text-ink">{orderedReady.length}</strong> môn sẵn sàng ·{" "}
              <strong className="font-mono text-ink">
                {totals.totalMastered}/{totals.totalItems}
              </strong>{" "}
              mục đã hoàn thành (<span className="font-mono">{totals.pct}%</span>) ·{" "}
              <span className="font-mono">{totals.totalExams}</span> lần thi thử
            </p>
          </div>

          <div className="relative w-full md:w-80 lg:w-96">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Lọc nhanh mã môn, tên môn..."
              aria-label="Tìm môn học theo tên hoặc mã học phần"
              className="w-full rounded-[6px] border border-border-strong bg-surface py-1.5 pr-3 pl-9 text-sm text-ink"
            />
          </div>
        </section>

        {/* Ready Subjects Grid */}
        <section aria-label="Danh sách học phần sẵn sàng">
          {filteredReady.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">
              Không có học phần nào khớp từ khóa &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredReady.map((subj) => {
                const progress = getSubjectSummary(subj.id, subj.stats.total);
                const pct = progress.total
                  ? Math.round((progress.mastered / progress.total) * 100)
                  : 0;
                const accent = resolvedTheme === "dark" ? subj.accentDark : subj.accent;
                const unitLabel =
                  subj.unitLabel ||
                  (subj.id === "ct175" || subj.id === "ct176" || subj.id === "tn012"
                    ? "mục"
                    : "câu");

                return (
                  <Link
                    key={subj.id}
                    to={`/${subj.id}`}
                    style={{ "--card-accent": accent } as React.CSSProperties}
                    className="group flex flex-col justify-between overflow-hidden rounded-[8px] border border-border bg-surface text-ink no-underline transition-colors hover:border-border-strong hover:bg-surface-alt/40"
                  >
                    <div
                      aria-hidden="true"
                      className="h-[3px] w-full"
                      style={{ backgroundColor: accent }}
                    />

                    <div className="flex flex-1 flex-col gap-3.5 p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="rounded-[4px] border px-2 py-0.5 font-mono text-xs font-bold"
                          style={{
                            color: accent,
                            borderColor: `color-mix(in srgb, ${accent} 32%, transparent)`,
                            backgroundColor: `color-mix(in srgb, ${accent} 10%, transparent)`,
                          }}
                        >
                          {subj.code}
                        </span>
                        <span className="text-xs text-muted">{subj.group}</span>
                      </div>

                      <div>
                        <h2 className="m-0 text-[17px] font-bold tracking-tight group-hover:text-[var(--card-accent)]">
                          {subj.name}
                        </h2>
                        <p className="mt-1.5 mb-0 line-clamp-3 text-[13px] leading-relaxed text-muted">
                          {subj.description}
                        </p>
                      </div>

                      <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                        {subj.features.map((feat, i) => (
                          <li key={i} className="tag text-[11px] font-medium">
                            {feat}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-auto space-y-1.5 pt-2">
                        <div className="flex items-center justify-between text-xs text-muted">
                          <span>
                            <strong className="font-mono text-ink">{progress.mastered}</strong> /{" "}
                            <span className="font-mono">{progress.total}</span> {unitLabel} (
                            <span className="font-mono">{pct}%</span>)
                          </span>
                          <span className="font-mono">
                            {progress.bestScore !== null
                              ? `Cao nhất ${progress.bestScore.toFixed(2)}`
                              : `${subj.stats.chapters} chương`}
                          </span>
                        </div>
                        <div className="h-1 w-full overflow-hidden rounded-full bg-surface-alt">
                          <div
                            className="h-full rounded-full transition-[width] duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: accent,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border bg-surface-alt/40 px-5 py-2.5 text-xs font-semibold text-muted transition-colors group-hover:text-ink">
                      <span>Vào học &amp; ôn tập</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Planned Subjects Accordion */}
        {filteredPlanned.length > 0 && (
          <section aria-label="Học phần dự kiến" className="mt-8">
            <details className="rounded-[8px] border border-border bg-surface">
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-muted hover:text-ink">
                <span>
                  {filteredPlanned.length} học phần dự kiến (chưa có dữ liệu)
                </span>
                <ChevronDown className="h-4 w-4" />
              </summary>
              <ul className="m-0 list-none divide-y divide-border border-t border-border p-0">
                {filteredPlanned.map((s) => (
                  <li
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-muted">{s.code}</span>
                      <span className="font-medium text-ink">{s.name}</span>
                    </span>
                    <span className="text-muted">{s.group}</span>
                  </li>
                ))}
              </ul>
            </details>
          </section>
        )}
      </main>

      <footer className="mt-auto border-t border-border py-4 text-xs text-muted">
        <div className="container-academic flex flex-wrap items-center justify-between gap-2">
          <p className="m-0">
            <strong className="text-ink">UniTU v2</strong> · Đại học Cần Thơ
          </p>
          <p className="m-0">
            Tĩnh 100% · Chạy C WASM ngay trên trình duyệt · Tiến độ lưu cục bộ (tương thích v1)
          </p>
        </div>
      </footer>
    </div>
  );
}

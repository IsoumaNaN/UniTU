import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Moon, Settings, Sun } from "lucide-react";
import { useTheme } from "@/store/themeStore";
import type { SubjectId } from "@/types/study";
import { SettingsDialog } from "./SettingsDialog";

export interface HeaderNavTab {
  id: string;
  label: string;
  badge?: string | number;
  icon?: ReactNode;
  to?: string;
}

export interface AppHeaderProps {
  /** Subject breadcrumb mode when inside a subject workspace */
  subject?: {
    id: SubjectId;
    code: string;
    shortName: string;
  };
  tabs?: HeaderNavTab[];
  activeTabId?: string;
  onSelectTab?: (tabId: string) => void;
  progressText?: string;
  progressLabel?: string;
  hubQuickLinks?: { id: SubjectId; label: string; to: string }[];
  /** Stretch header container to 100% viewport width on fluid tool workspaces (C IDE / Graph Visualizer) */
  fluid?: boolean;
}

export function AppHeader({
  subject,
  tabs,
  activeTabId,
  onSelectTab,
  progressText,
  progressLabel,
  hubQuickLinks,
  fluid = false,
}: AppHeaderProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Track horizontal overflow affordance on narrow viewports
  const navRef = useRef<HTMLElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    updateScrollState();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => updateScrollState())
        : null;
    ro?.observe(el);
    window.addEventListener("resize", updateScrollState);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [tabs?.length, updateScrollState]);

  const scrollTabsBy = (delta: number) => {
    navRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  const toggleQuickTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const hasSubjectTabs = Boolean(tabs && tabs.length > 0);
  const containerClass = fluid ? "container-fluid" : "container-academic";

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-surface/96 shadow-[var(--shadow-card)] backdrop-blur-md">
        {/* Top Row: Brand / Breadcrumb + Hub Links + Right Actions */}
        <div className={`${containerClass} flex min-h-[50px] items-center justify-between gap-3`}>
          <div className="flex min-w-0 shrink-0 items-center gap-1.5">
            {subject ? (
              <>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1 rounded-[6px] px-1.5 py-1 text-sm font-semibold text-muted no-underline transition-colors hover:bg-surface-alt hover:text-ink"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>UniTU</span>
                </Link>
                <span aria-hidden="true" className="select-none text-border-strong">
                  /
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTab?.("overview")}
                  className="inline-flex cursor-pointer items-baseline gap-1.5 border-0 bg-transparent px-1 py-1 text-left text-ink"
                >
                  <span className="truncate text-sm font-bold tracking-tight">
                    {subject.shortName}
                  </span>
                  <span className="hidden font-mono text-xs font-medium text-muted sm:inline">
                    {subject.code}
                  </span>
                </button>
              </>
            ) : (
              <Link
                to="/"
                className="inline-flex items-baseline gap-2 text-ink no-underline"
              >
                <span className="text-[15px] font-bold tracking-tight">UniTU</span>
                <span className="font-mono text-xs font-medium text-muted">CTU Study v2</span>
              </Link>
            )}
          </div>

          {!hasSubjectTabs && hubQuickLinks && hubQuickLinks.length > 0 ? (
            <nav
              aria-label="Chuyển nhanh môn học"
              className="hidden min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto md:flex"
            >
              {hubQuickLinks.map((item) => (
                <Link
                  key={item.id}
                  to={item.to}
                  className="whitespace-nowrap rounded-[6px] border border-transparent px-2.5 py-1.5 text-xs font-medium text-ink/80 no-underline transition-colors hover:border-border hover:bg-surface-alt hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : (
            <div className="flex-1" />
          )}

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-1.5">
            {progressText && (
              <div
                aria-label={progressLabel || `Tiến độ ${progressText}`}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-border-strong bg-surface-alt px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-ink"
              >
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ok" />
                <span>{progressText}</span>
              </div>
            )}

            <button
              type="button"
              onClick={toggleQuickTheme}
              aria-label={
                resolvedTheme === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"
              }
              title={resolvedTheme === "dark" ? "Chế độ Sáng" : "Chế độ Tối"}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-border bg-surface text-ink transition-colors hover:border-border-strong hover:bg-surface-alt"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Cài đặt giao diện và sao lưu"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] border border-border bg-surface px-2.5 text-xs font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-alt"
            >
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Cài đặt</span>
            </button>
          </div>
        </div>

        {/* Dedicated Full-Width Subject Tabs Row (prevents desktop clipping on 9-tab subjects like CT175) */}
        {hasSubjectTabs && tabs && (
          <div className="border-t border-border bg-surface">
            <div className={containerClass}>
              <div className="relative flex items-center">
                {canScrollLeft && (
                  <button
                    type="button"
                    aria-label="Cuộn thanh điều hướng sang trái"
                    onClick={() => scrollTabsBy(-180)}
                    className="absolute left-0 z-10 flex h-full cursor-pointer items-center border-0 bg-gradient-to-r from-surface via-surface/95 to-transparent pr-3 pl-0.5 text-ink hover:text-brand"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                )}

                <nav
                  ref={navRef}
                  onScroll={updateScrollState}
                  aria-label="Điều hướng môn học"
                  className="flex min-w-0 flex-1 items-stretch overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  <ul className="m-0 flex list-none items-stretch justify-start gap-1 p-0">
                    {tabs.map((tab) => {
                      const isActive = tab.id === activeTabId;
                      return (
                        <li key={tab.id} className="relative flex shrink-0 items-center py-1.5">
                          <button
                            type="button"
                            aria-current={isActive ? "page" : undefined}
                            onClick={() => onSelectTab?.(tab.id)}
                            className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border px-3 text-[13.5px] transition-colors ${
                              isActive
                                ? "border-[var(--brand-border)] bg-[var(--brand-soft)] font-semibold text-[var(--brand)]"
                                : "border-transparent bg-transparent font-medium text-[var(--text-muted)] hover:border-[var(--border)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
                            }`}
                          >
                            {tab.icon && (
                              <span
                                className={`inline-flex items-center ${
                                  isActive ? "text-[var(--brand)]" : "opacity-80"
                                }`}
                              >
                                {tab.icon}
                              </span>
                            )}
                            <span>{tab.label}</span>
                            {tab.badge !== undefined && tab.badge !== "" && (
                              <span
                                className={`rounded px-1.5 py-0.25 font-mono text-[11px] font-semibold ${
                                  isActive
                                    ? "bg-[var(--brand)] text-[var(--brand-on)]"
                                    : "bg-[var(--surface-alt)] text-[var(--text-muted)]"
                                }`}
                              >
                                {tab.badge}
                              </span>
                            )}
                          </button>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-1 bottom-0 h-[3px] rounded-t-full bg-[var(--brand)]"
                            />
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                {canScrollRight && (
                  <button
                    type="button"
                    aria-label="Cuộn thanh điều hướng sang phải"
                    onClick={() => scrollTabsBy(180)}
                    className="absolute right-0 z-10 flex h-full cursor-pointer items-center border-0 bg-gradient-to-l from-surface via-surface/95 to-transparent pr-0.5 pl-3 text-ink hover:text-brand"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        activeSubjectId={subject?.id}
        activeSubjectLabel={subject ? `${subject.code} · ${subject.shortName}` : undefined}
      />
    </>
  );
}

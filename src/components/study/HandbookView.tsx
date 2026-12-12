import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  AlertTriangle,
  BookMarked,
  Code2,
  ExternalLink,
  Image as ImageIcon,
  Lightbulb,
  Search,
  Sparkles,
  Table2,
} from "lucide-react";
import type {
  DiagramEntry,
  HandbookData,
  HandbookTable,
  SourceItem,
  SubjectId,
} from "@/types/study";
import { CodeBlock } from "./CodeBlock";
import { DiagramCard } from "./DiagramLightbox";
import { MarkdownMath } from "./MarkdownMath";
import { detectCodeLanguage, normalizeVN } from "./utils";

export interface HandbookViewProps {
  subjectId: SubjectId;
  handbook?: HandbookData;
  diagrams?: Record<string, DiagramEntry>;
  onOpenInIde?: (code: string, title?: string) => void;
}

interface HandbookTabDef {
  id: string;
  label: string;
  count: number;
  icon: ReactNode;
}

function UntilFoundPanel({
  id,
  tabId,
  active,
  onBeforeMatch,
  children,
}: {
  id: string;
  tabId: string;
  active: boolean;
  onBeforeMatch: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (active) {
      el.removeAttribute("hidden");
    } else {
      el.setAttribute("hidden", "until-found");
    }
  }, [active]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handler = () => onBeforeMatch();
    el.addEventListener("beforematch", handler);
    return () => el.removeEventListener("beforematch", handler);
  }, [onBeforeMatch]);

  return (
    <div
      ref={ref}
      id={id}
      role="tabpanel"
      aria-labelledby={tabId}
      tabIndex={0}
      className="space-y-4 focus:outline-none"
    >
      {children}
    </div>
  );
}

export function HandbookView({
  subjectId,
  handbook = {},
  diagrams = {},
  onOpenInIde,
}: HandbookViewProps) {
  const [query, setQuery] = useState("");
  const qNorm = normalizeVN(query);

  const allTables = useMemo<HandbookTable[]>(() => {
    const list: HandbookTable[] = [];
    if (handbook.tables) list.push(...handbook.tables);
    if (handbook.algoTable) list.push(handbook.algoTable);
    if (handbook.errataTable) list.push(handbook.errataTable);
    return list;
  }, [handbook]);

  const templates = handbook.templates ?? [];
  const errata = handbook.errata ?? [];
  const cheatsheet = handbook.cheatsheet ?? [];
  const workedExamples = handbook.workedExamples ?? [];
  const azotaSets = handbook.azotaSets ?? [];
  const diagramList = useMemo(
    () => Object.entries(diagrams).map(([id, entry]) => ({ ...entry, id })),
    [diagrams],
  );

  const sourcesList = useMemo<SourceItem[]>(() => {
    if (!handbook.sources) return [];
    if (Array.isArray(handbook.sources)) return handbook.sources;
    return Object.entries(handbook.sources).map(([key, val]) => ({
      id: key,
      title: key.toUpperCase(),
      detail: String(val),
    }));
  }, [handbook.sources]);

  // Build available tabs dynamically per subject
  const tabs = useMemo<HandbookTabDef[]>(() => {
    const defs: HandbookTabDef[] = [];
    if (allTables.length > 0) {
      defs.push({
        id: "tables",
        label: "Bảng tổng hợp",
        count: allTables.length,
        icon: <Table2 className="h-3.5 w-3.5" />,
      });
    }
    if (templates.length > 0) {
      defs.push({
        id: "templates",
        label: "Khung code",
        count: templates.length,
        icon: <Code2 className="h-3.5 w-3.5" />,
      });
    }
    if (workedExamples.length > 0) {
      defs.push({
        id: "examples",
        label: "Bài giải mẫu",
        count: workedExamples.length,
        icon: <Sparkles className="h-3.5 w-3.5" />,
      });
    }
    if (cheatsheet.length > 0 || azotaSets.length > 0) {
      defs.push({
        id: "cheatsheet",
        label: "Mẹo & Công thức",
        count: cheatsheet.reduce((acc, g) => acc + g.items.length, 0) + azotaSets.length,
        icon: <Lightbulb className="h-3.5 w-3.5" />,
      });
    }
    if (diagramList.length > 0) {
      defs.push({
        id: "diagrams",
        label: "Thư viện sơ đồ",
        count: diagramList.length,
        icon: <ImageIcon className="h-3.5 w-3.5" />,
      });
    }
    if (errata.length > 0) {
      defs.push({
        id: "errata",
        label: "Errata & Bẫy",
        count: errata.length,
        icon: <AlertTriangle className="h-3.5 w-3.5" />,
      });
    }
    if (sourcesList.length > 0) {
      defs.push({
        id: "sources",
        label: "Tài liệu gốc",
        count: sourcesList.length,
        icon: <BookMarked className="h-3.5 w-3.5" />,
      });
    }
    return defs;
  }, [
    allTables.length,
    templates.length,
    workedExamples.length,
    cheatsheet,
    azotaSets.length,
    diagramList.length,
    errata.length,
    sourcesList.length,
  ]);

  const [activeTab, setActiveTab] = useState<string>(() => tabs[0]?.id ?? "");

  useEffect(() => {
    if (tabs.length > 0 && !tabs.some((t) => t.id === activeTab)) {
      setActiveTab(tabs[0].id);
    }
  }, [tabs, activeTab]);

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (index + 1) % tabs.length;
    else if (e.key === "ArrowLeft") nextIdx = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = tabs.length - 1;

    if (nextIdx !== null && tabs[nextIdx]) {
      e.preventDefault();
      const nextId = tabs[nextIdx].id;
      setActiveTab(nextId);
      tabRefs.current[nextId]?.focus();
    }
  };

  const matches = (...fields: (string | undefined)[]) => {
    if (!qNorm) return true;
    return normalizeVN(fields.filter(Boolean).join(" ")).includes(qNorm);
  };

  if (tabs.length === 0) {
    return (
      <div className="card text-center text-sm text-muted">
        Chưa có dữ liệu sổ tay tra cứu cho môn học này.
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      {/* Search + ARIA Tablist */}
      <div className="space-y-3">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm không dấu trong sổ tay (thuật toán, errata, công thức...)"
            aria-label="Tìm trong sổ tay"
            className="w-full rounded-[6px] border border-border-strong bg-surface py-1.5 pr-3 pl-9 text-sm text-ink"
          />
        </div>

        <div
          role="tablist"
          aria-label="Mục sổ tay tra cứu"
          className="flex items-center gap-1 overflow-x-auto border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((tab, idx) => {
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                id={`hb-tab-${tab.id}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`hb-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => onTabKeyDown(e, idx)}
                className={`relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-0 bg-transparent px-3 py-2.5 text-sm transition-colors ${
                  selected
                    ? "font-semibold text-ink"
                    : "font-medium text-muted hover:text-ink"
                }`}
              >
                <span className={selected ? "text-brand" : "opacity-75"}>{tab.icon}</span>
                <span>{tab.label}</span>
                <span className="font-mono text-xs text-muted">{tab.count}</span>
                {selected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 bottom-0 h-[2px] bg-brand"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panels (hidden="until-found" for native browser find-in-page!) */}
      {allTables.length > 0 && (
        <UntilFoundPanel
          id="hb-panel-tables"
          tabId="hb-tab-tables"
          active={activeTab === "tables"}
          onBeforeMatch={() => setActiveTab("tables")}
        >
          {allTables.map((tbl, tIdx) => {
            const filteredRows = qNorm
              ? tbl.rows.filter((row) => matches(tbl.title, tbl.caption, ...row))
              : tbl.rows;
            if (qNorm && filteredRows.length === 0) return null;
            return (
              <section key={tbl.id || tIdx} className="space-y-2">
                {tbl.title && <h3 className="m-0 text-base font-bold">{tbl.title}</h3>}
                <div className="study-table-wrap">
                  <table className="study-table">
                    {tbl.caption && <caption>{tbl.caption}</caption>}
                    <thead>
                      <tr>
                        {tbl.headers.map((h, i) => (
                          <th key={i}>
                            <MarkdownMath content={h} mode="inline" />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRows.map((row, ri) => (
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
                {tbl.note && (
                  <p className="m-0 text-xs text-muted">
                    <MarkdownMath content={tbl.note} mode="inline" />
                  </p>
                )}
              </section>
            );
          })}
        </UntilFoundPanel>
      )}

      {templates.length > 0 && (
        <UntilFoundPanel
          id="hb-panel-templates"
          tabId="hb-tab-templates"
          active={activeTab === "templates"}
          onBeforeMatch={() => setActiveTab("templates")}
        >
          {templates
            .filter((tpl) => matches(tpl.title, tpl.filename, tpl.summary, tpl.code))
            .map((tpl, idx) => {
              const lang = detectCodeLanguage(tpl.language || tpl.filename, subjectId);
              return (
                <article key={tpl.id || idx} className="card space-y-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="m-0 text-base font-bold">{tpl.title}</h3>
                    {tpl.tag && <span className="tag tag-primary">{tpl.tag}</span>}
                  </div>
                  {tpl.summary && (
                    <p className="m-0 text-sm text-muted">
                      <MarkdownMath content={tpl.summary} mode="inline" />
                    </p>
                  )}
                  <CodeBlock
                    code={tpl.code}
                    language={lang}
                    label={tpl.filename || tpl.title}
                    onOpenInIde={
                      subjectId === "ct175" && lang === "c" && onOpenInIde
                        ? (c) => onOpenInIde(c, tpl.title)
                        : undefined
                    }
                  />
                  {tpl.tips && tpl.tips.length > 0 && (
                    <ul className="m-0 list-disc space-y-1 pl-5 text-xs text-muted">
                      {tpl.tips.map((tip, i) => (
                        <li key={i}>
                          <MarkdownMath content={tip} mode="inline" />
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
        </UntilFoundPanel>
      )}

      {workedExamples.length > 0 && (
        <UntilFoundPanel
          id="hb-panel-examples"
          tabId="hb-tab-examples"
          active={activeTab === "examples"}
          onBeforeMatch={() => setActiveTab("examples")}
        >
          {workedExamples
            .filter((ex) =>
              matches(ex.title, ex.summary, ex.answer, ex.tip, ...(ex.steps || [])),
            )
            .map((ex) => (
              <article key={ex.id} className="card space-y-3.5 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tag tag-primary font-mono">Chương {ex.chapter}</span>
                  <h3 className="m-0 text-base font-bold">{ex.title}</h3>
                </div>
                {ex.summary && (
                  <p className="m-0 text-sm text-muted">
                    <MarkdownMath content={ex.summary} mode="inline" />
                  </p>
                )}
                {ex.diagram && diagrams[ex.diagram] && (
                  <DiagramCard diagram={diagrams[ex.diagram]} />
                )}
                {ex.steps && ex.steps.length > 0 && (
                  <ol className="m-0 list-decimal space-y-1.5 pl-5 text-sm">
                    {ex.steps.map((s, i) => (
                      <li key={i}>
                        <MarkdownMath content={s} mode="inline" />
                      </li>
                    ))}
                  </ol>
                )}
                {ex.table && (
                  <div className="study-table-wrap">
                    <table className="study-table">
                      {ex.table.caption && <caption>{ex.table.caption}</caption>}
                      <thead>
                        <tr>
                          {ex.table.headers.map((h, i) => (
                            <th key={i}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {ex.table.rows.map((r, ri) => (
                          <tr key={ri}>
                            {r.map((c, ci) => (
                              <td key={ci}>
                                <MarkdownMath content={c} mode="inline" />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {ex.answer && (
                  <div className="callout callout-tip text-sm">
                    <strong>Kết luận: </strong>
                    <MarkdownMath content={ex.answer} mode="inline" />
                  </div>
                )}
                {ex.tip && (
                  <div className="callout callout-warn text-xs">
                    <strong>Mẹo đi thi: </strong>
                    <MarkdownMath content={ex.tip} mode="inline" />
                  </div>
                )}
              </article>
            ))}
        </UntilFoundPanel>
      )}

      {(cheatsheet.length > 0 || azotaSets.length > 0) && (
        <UntilFoundPanel
          id="hb-panel-cheatsheet"
          tabId="hb-tab-cheatsheet"
          active={activeTab === "cheatsheet"}
          onBeforeMatch={() => setActiveTab("cheatsheet")}
        >
          {cheatsheet.map((grp, gIdx) => {
            const items = grp.items.filter((it) => matches(grp.group, it.key, it.desc));
            if (items.length === 0) return null;
            return (
              <section key={gIdx} className="card space-y-3 p-5">
                <h3 className="m-0 text-base font-bold">{grp.group}</h3>
                <dl className="m-0 divide-y divide-border">
                  {items.map((it, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-1 gap-1.5 py-3 sm:grid-cols-[240px_minmax(0,1fr)] sm:gap-5 lg:grid-cols-[280px_minmax(0,1fr)]"
                    >
                      <dt className="font-mono text-[13px] font-semibold text-brand">
                        <MarkdownMath content={it.key} mode="inline" />
                      </dt>
                      <dd className="m-0 text-sm leading-relaxed">
                        <MarkdownMath content={it.desc} mode="inline" />
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            );
          })}

          {azotaSets.length > 0 && (
            <section className="card space-y-3 p-5">
              <h3 className="m-0 text-base font-bold">Link luyện đề Azota tham khảo</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
                {azotaSets.map((s) => (
                  <a
                    key={s.id}
                    href={s.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-[6px] border border-border bg-surface-alt px-3 py-2 text-xs font-medium text-ink no-underline transition-colors hover:border-brand hover:text-brand"
                  >
                    <span>{s.label || `Đề ${s.id}`}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                ))}
              </div>
            </section>
          )}
        </UntilFoundPanel>
      )}

      {diagramList.length > 0 && (
        <UntilFoundPanel
          id="hb-panel-diagrams"
          tabId="hb-tab-diagrams"
          active={activeTab === "diagrams"}
          onBeforeMatch={() => setActiveTab("diagrams")}
        >
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {diagramList
              .filter((d) => matches(d.id, d.title, d.caption))
              .map((d) => (
                <DiagramCard key={d.id} diagram={d} />
              ))}
          </div>
        </UntilFoundPanel>
      )}

      {errata.length > 0 && (
        <UntilFoundPanel
          id="hb-panel-errata"
          tabId="hb-tab-errata"
          active={activeTab === "errata"}
          onBeforeMatch={() => setActiveTab("errata")}
        >
          <div className="space-y-3">
            {errata
              .filter((e) => matches(e.title, e.detail, e.issue, e.fix, e.source))
              .map((item, i) => (
                <article key={item.id ?? i} className="card space-y-2 border-l-3 border-l-warn p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.chapter !== undefined && (
                      <span className="tag font-mono">Ch.{item.chapter}</span>
                    )}
                    {item.source && <span className="tag">{item.source}</span>}
                    {item.severity && <span className="tag tag-warn">{item.severity}</span>}
                  </div>
                  <h3 className="m-0 text-sm font-bold">{item.title}</h3>
                  {item.detail && (
                    <p className="m-0 text-sm leading-relaxed text-muted">
                      <MarkdownMath content={item.detail} mode="inline" />
                    </p>
                  )}
                  {item.issue && (
                    <p className="m-0 text-xs text-err">
                      <strong>Lỗi gốc: </strong>
                      <MarkdownMath content={item.issue} mode="inline" />
                    </p>
                  )}
                  {item.fix && (
                    <p className="m-0 text-xs text-ok">
                      <strong>Đính chính: </strong>
                      <MarkdownMath content={item.fix} mode="inline" />
                    </p>
                  )}
                </article>
              ))}
          </div>
        </UntilFoundPanel>
      )}

      {sourcesList.length > 0 && (
        <UntilFoundPanel
          id="hb-panel-sources"
          tabId="hb-tab-sources"
          active={activeTab === "sources"}
          onBeforeMatch={() => setActiveTab("sources")}
        >
          <div className="space-y-3">
            {sourcesList.map((src, i) => (
              <article key={src.id || i} className="card space-y-1 p-4">
                <div className="flex items-center gap-2">
                  <h3 className="m-0 text-sm font-bold">{src.title}</h3>
                  {src.badge && <span className="tag">{src.badge}</span>}
                </div>
                <p className="m-0 text-xs leading-relaxed text-muted">
                  <MarkdownMath content={src.detail} mode="inline" />
                </p>
              </article>
            ))}
          </div>
        </UntilFoundPanel>
      )}
    </div>
  );
}

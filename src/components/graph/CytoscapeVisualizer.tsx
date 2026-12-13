import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileCode2,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useTheme } from "@/store/themeStore";
import {
  buildAlgoRun,
  createLabMatrixFromPreset,
  formatCustomGraphText,
  getDefaultCustomInputText,
  getModeGraphConfig,
  getTraversalPreset,
  GRAPH_VIZ_MODES,
  LAB_NODES,
  parseCustomGraphInput,
  supportsCustomGraph,
  TRAVERSAL_PRESETS,
  type AlgoVizMode,
  type CustomGraphInput,
  type GraphEdgeSnapshot,
  type GraphNodeSnapshot,
  type GraphVizMode,
  type LabPreset,
  type LegendItem,
  type ToneKind,
  type TraversalPresetId,
} from "./algorithms";
import { CytoscapeCanvas, type GraphLayoutName } from "./CytoscapeCanvas";

export type { GraphVizMode };

export interface CytoscapeVisualizerProps {
  initialMode?: GraphVizMode;
}

const SPEED_OPTIONS = [
  { label: "0.5×", ms: 2000 },
  { label: "1×", ms: 1200 },
  { label: "1.5×", ms: 800 },
  { label: "2×", ms: 500 },
] as const;

const MODE_ALLOWS_DIR_OVERRIDE: Partial<Record<AlgoVizMode, boolean>> = {
  bfs: true,
  dfs: true,
  dijkstra: true,
  bellman: true,
};

function legendDotStyle(tone: ToneKind): string {
  switch (tone) {
    case "brand":
      return "bg-[var(--brand)] border-[var(--brand)]";
    case "ok":
      return "bg-[#16a34a] border-[#15803d]";
    case "warn":
      return "bg-[#f59e0b] border-[#b45309]";
    case "err":
      return "bg-[#dc2626] border-[#991b1b]";
    case "muted":
      return "bg-[#64748b] border-[#334155]";
    default:
      return "bg-[var(--surface)] border-[#64748b]";
  }
}

function LegendStrip({ items }: { items: LegendItem[] }) {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border)] bg-[var(--surface-alt)] px-4 py-2.5 text-[13px] font-medium text-[var(--text)]">
      {items.map((item, idx) => (
        <span key={idx} className="inline-flex items-center gap-2">
          <i className={`inline-block h-3.5 w-3.5 shrink-0 rounded-full border-[1.5px] ${legendDotStyle(item.tone)}`} />
          {item.text}
        </span>
      ))}
    </div>
  );
}

interface CustomSlotState {
  graph: CustomGraphInput;
  startVertex?: number;
  targetVertex?: number;
}

export function CytoscapeVisualizer({
  initialMode = "repr",
}: CytoscapeVisualizerProps): React.JSX.Element {
  const { resolvedTheme } = useTheme();

  // Active mode & per-mode variant selections
  const [activeMode, setActiveMode] = useState<GraphVizMode>(initialMode);
  const [variants, setVariants] = useState<Partial<Record<AlgoVizMode, string>>>({
    bfs: "enqueue",
    dfs: "rec",
    color: "cycle",
    bellman: "neg",
    mst: "kruskal",
  });
  const [travPreset, setTravPreset] = useState<TraversalPresetId>("default");
  const [fullGraph, setFullGraph] = useState<boolean>(false);
  const [presetTick, setPresetTick] = useState<number>(0);

  // Sync if caller changes initialMode (e.g. Lesson -> Visualizer deep jump)
  useEffect(() => {
    if (initialMode) {
      setActiveMode(initialMode);
    }
  }, [initialMode]);

  // Shared Cytoscape layout selector & Fullscreen mode
  const [layoutName, setLayoutName] = useState<GraphLayoutName>("preset");
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Lock background page scroll while Fullscreen overlay is open
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  /* -------------------- MODE 1: LIVE GRAPH LAB STATE -------------------- */
  const [labDirected, setLabDirected] = useState<boolean>(false);
  const [labAdj, setLabAdj] = useState<number[][]>(() => createLabMatrixFromPreset("simple").adj);
  const [selectedLabNode, setSelectedLabNode] = useState<number | null>(null);
  const [labPresetTick, setLabPresetTick] = useState<number>(0);

  const handleLabPreset = useCallback((preset: LabPreset) => {
    const { directed, adj } = createLabMatrixFromPreset(preset);
    setLabDirected(directed);
    setLabAdj(adj);
    setSelectedLabNode(null);
    setLabPresetTick((t) => t + 1);
  }, []);

  const handleLabDirectionChange = useCallback(
    (wantDirected: boolean) => {
      if (wantDirected === labDirected) return;
      setLabDirected(wantDirected);
      setSelectedLabNode(null);
      if (!wantDirected) {
        setLabAdj((prev) => {
          const next = prev.map((row) => [...row]);
          const n = LAB_NODES.length;
          for (let i = 1; i <= n; i++) {
            for (let j = i + 1; j <= n; j++) {
              const v = next[i][j] || next[j][i] ? 1 : 0;
              next[i][j] = v;
              next[j][i] = v;
            }
          }
          return next;
        });
      }
    },
    [labDirected],
  );

  const toggleLabEdge = useCallback(
    (u: number, v: number) => {
      setLabAdj((prev) => {
        const next = prev.map((row) => [...row]);
        const val = next[u][v] ? 0 : 1;
        next[u][v] = val;
        if (!labDirected && u !== v) {
          next[v][u] = val;
        }
        return next;
      });
    },
    [labDirected],
  );

  const handleLabNodeTap = useCallback(
    (nodeId: string) => {
      const id = Number(nodeId);
      if (!Number.isInteger(id)) return;
      setSelectedLabNode((prev) => {
        if (prev == null) return id;
        toggleLabEdge(prev, id);
        return null;
      });
    },
    [toggleLabEdge],
  );

  const labComputed = useMemo(() => {
    const n = LAB_NODES.length;
    const edgeList: [number, number][] = [];
    const edges: GraphEdgeSnapshot[] = [];

    for (let u = 1; u <= n; u++) {
      for (let v = labDirected ? 1 : u; v <= n; v++) {
        if (labAdj[u][v] > 0) {
          edgeList.push([u, v]);
          edges.push({
            id: `lab-${u}-${v}`,
            u: String(u),
            v: String(v),
            directed: labDirected,
            state: u === v ? "err" : "brand",
          });
        }
      }
    }

    const degrees: { id: number; deg?: number; hasLoop: boolean; inDeg?: number; outDeg?: number }[] = [];
    const nodes: GraphNodeSnapshot[] = LAB_NODES.map((nd) => {
      const hasLoop = labAdj[nd.id][nd.id] > 0;
      let badge = "";
      if (labDirected) {
        let ind = 0;
        let outd = 0;
        for (let k = 1; k <= n; k++) {
          outd += labAdj[nd.id][k];
          ind += labAdj[k][nd.id];
        }
        degrees.push({ id: nd.id, hasLoop, inDeg: ind, outDeg: outd });
        badge = `in=${ind} out=${outd}`;
      } else {
        let d = 0;
        for (let k = 1; k <= n; k++) d += labAdj[nd.id][k];
        d += labAdj[nd.id][nd.id]; // Self-loop contributes +2 to undirected degree
        degrees.push({ id: nd.id, hasLoop, deg: d });
        badge = `deg=${d}${hasLoop ? " (+2 khuyên)" : ""}`;
      }
      return {
        id: String(nd.id),
        label: String(nd.id),
        x: nd.x,
        y: nd.y,
        state: selectedLabNode === nd.id ? "selected" : hasLoop ? "err" : "brand",
        botBadge: badge,
        botTone: hasLoop ? "err" : "brand",
      };
    });

    const adjLists: { id: number; neighbors: number[] }[] = [];
    for (let u = 1; u <= n; u++) {
      const nb: number[] = [];
      for (let v = 1; v <= n; v++) {
        if (labAdj[u][v] > 0) nb.push(v);
      }
      adjLists.push({ id: u, neighbors: nb });
    }

    const degSum = labDirected
      ? degrees.reduce((acc, d) => acc + (d.outDeg ?? 0), 0)
      : degrees.reduce((acc, d) => acc + (d.deg ?? 0), 0);

    return { nodes, edges, edgeList, adjLists, degrees, degSum };
  }, [labAdj, labDirected, selectedLabNode]);

  /* -------------------- MODES 2-11: STEPPER & CUSTOM GRAPH -------------------- */
  const activeAlgoMode: AlgoVizMode | null = activeMode === "repr" ? null : activeMode;
  const activeVariant = activeAlgoMode ? variants[activeAlgoMode] : undefined;
  const isTraversalMode = activeAlgoMode === "bfs" || activeAlgoMode === "dfs";
  const activeTravPresetMeta = getTraversalPreset(travPreset);
  const slotKey = activeAlgoMode ? `${activeAlgoMode}:${activeVariant ?? "default"}` : "repr";

  const [customSlots, setCustomSlots] = useState<Record<string, CustomSlotState>>({});
  const [customOpen, setCustomOpen] = useState<boolean>(false);
  const [customDraft, setCustomDraft] = useState<string>("");
  const [customDirected, setCustomDirected] = useState<boolean>(false);
  const [customStart, setCustomStart] = useState<string>("1");
  const [customTarget, setCustomTarget] = useState<string>("6");
  const [customError, setCustomError] = useState<string | null>(null);
  const [customWarnings, setCustomWarnings] = useState<string[]>([]);
  const [customApplyTick, setCustomApplyTick] = useState<number>(0);

  // Sync draft editor defaults when mode, variant, or traversal preset changes
  useEffect(() => {
    if (!activeAlgoMode) return;
    const cfg = getModeGraphConfig(activeAlgoMode, activeVariant);
    const saved = customSlots[slotKey];
    setCustomError(null);
    setCustomWarnings([]);

    if (saved) {
      setCustomDirected(saved.graph.directed);
      setCustomStart(String(saved.startVertex ?? 1));
      setCustomTarget(String(saved.targetVertex ?? saved.graph.n));
      const lines = [
        `${saved.graph.n} ${saved.graph.m}`,
        ...saved.graph.edges.map((e) => (cfg.weighted ? `${e.u} ${e.v} ${e.w}` : `${e.u} ${e.v}`)),
      ];
      setCustomDraft(lines.join("\n"));
    } else if (isTraversalMode) {
      const preset = getTraversalPreset(travPreset);
      setCustomDraft(formatCustomGraphText(preset.graph));
      setCustomDirected(cfg.directed);
      setCustomStart("1");
      setCustomTarget(String(preset.graph.n));
    } else {
      const defText = getDefaultCustomInputText(activeAlgoMode, activeVariant);
      const firstLine = defText.split("\n")[0] ?? "6 0";
      const defN = Number(firstLine.split(/\s+/)[0]) || 6;
      setCustomDraft(defText);
      setCustomDirected(cfg.directed);
      setCustomStart("1");
      setCustomTarget(String(defN));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotKey, travPreset]);

  const activeCustomSlot = customSlots[slotKey];

  const algoRun = useMemo(() => {
    if (!activeAlgoMode) return null;
    const presetGraph = isTraversalMode ? activeTravPresetMeta.graph : undefined;
    return buildAlgoRun(activeAlgoMode, {
      variant: activeVariant,
      customGraph: activeCustomSlot?.graph ?? presetGraph,
      startVertex: activeCustomSlot?.startVertex,
      targetVertex: activeCustomSlot?.targetVertex,
      fullGraph: isTraversalMode ? fullGraph : undefined,
    });
  }, [
    activeAlgoMode,
    activeVariant,
    activeCustomSlot,
    isTraversalMode,
    activeTravPresetMeta,
    fullGraph,
  ]);

  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(1200);

  // Reset stepper whenever active run source changes
  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [slotKey, activeCustomSlot, travPreset, fullGraph]);

  // Auto-play timer (chained timeout avoids state-update-in-updater warnings)
  useEffect(() => {
    if (!isPlaying || !algoRun) return;
    const maxIdx = algoRun.steps.length - 1;
    if (stepIdx >= maxIdx) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(maxIdx, prev + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, algoRun, speedMs, stepIdx]);

  // Keyboard ArrowLeft / ArrowRight & Escape (exit Fullscreen or Lab deselect)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isEditable =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        Boolean((e.target as HTMLElement | null)?.isContentEditable);
      if (isEditable) return;

      if (e.key === "Escape" && isFullscreen) {
        e.preventDefault();
        setIsFullscreen(false);
        return;
      }

      if (activeMode === "repr") {
        if (e.key === "Escape") setSelectedLabNode(null);
        return;
      }

      if (!algoRun) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setIsPlaying(false);
        setStepIdx((prev) => Math.max(0, prev - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setIsPlaying(false);
        setStepIdx((prev) => Math.min(algoRun.steps.length - 1, prev + 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeMode, algoRun, isFullscreen]);

  const handleApplyCustomGraph = () => {
    if (!activeAlgoMode) return;
    const cfg = getModeGraphConfig(activeAlgoMode, activeVariant);
    const allowDirOverride = Boolean(MODE_ALLOWS_DIR_OVERRIDE[activeAlgoMode]);
    const useDirected = allowDirOverride ? customDirected : cfg.directed;

    const parsed = parseCustomGraphInput(customDraft, {
      directed: useDirected,
      weighted: cfg.weighted,
    });

    if (!parsed.ok) {
      setCustomError(parsed.error);
      setCustomWarnings([]);
      return;
    }

    const sParsed = Number(customStart);
    const tParsed = Number(customTarget);
    const startV =
      Number.isInteger(sParsed) && sParsed >= 1 && sParsed <= parsed.graph.n ? sParsed : 1;
    const targetV =
      Number.isInteger(tParsed) && tParsed >= 1 && tParsed <= parsed.graph.n
        ? tParsed
        : parsed.graph.n;

    setCustomError(null);
    setCustomWarnings(parsed.warnings);
    setCustomStart(String(startV));
    setCustomTarget(String(targetV));
    setCustomSlots((prev) => ({
      ...prev,
      [slotKey]: {
        graph: parsed.graph,
        startVertex: cfg.hasStart ? startV : undefined,
        targetVertex: cfg.hasTarget ? targetV : undefined,
      },
    }));
    setCustomApplyTick((t) => t + 1);
  };

  const handleSelectTraversalPreset = useCallback((presetId: TraversalPresetId) => {
    const preset = getTraversalPreset(presetId);
    setIsPlaying(false);
    setTravPreset(presetId);
    setPresetTick((t) => t + 1);
    if (preset.autoFullGraph) {
      setFullGraph(true);
    }
    setCustomSlots((prev) => {
      const next: Record<string, CustomSlotState> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!k.startsWith("bfs:") && !k.startsWith("dfs:")) {
          next[k] = v;
        }
      }
      return next;
    });
    setCustomDraft(formatCustomGraphText(preset.graph));
    setCustomDirected(false);
    setCustomStart("1");
    setCustomTarget(String(preset.graph.n));
    setCustomError(null);
    setCustomWarnings([]);
  }, []);

  const handleResetCustomGraph = () => {
    if (!activeAlgoMode) return;
    const cfg = getModeGraphConfig(activeAlgoMode, activeVariant);
    const defText = isTraversalMode
      ? formatCustomGraphText(activeTravPresetMeta.graph)
      : getDefaultCustomInputText(activeAlgoMode, activeVariant);
    const firstLine = defText.split("\n")[0] ?? "6 0";
    const defN = Number(firstLine.split(/\s+/)[0]) || 6;

    setCustomSlots((prev) => {
      const next = { ...prev };
      delete next[slotKey];
      return next;
    });
    setCustomDraft(defText);
    setCustomDirected(cfg.directed);
    setCustomStart("1");
    setCustomTarget(String(defN));
    setCustomError(null);
    setCustomWarnings([]);
    setCustomApplyTick((t) => t + 1);
  };

  const activeModeMeta = GRAPH_VIZ_MODES.find((m) => m.id === activeMode)!;
  const clampedStepIdx = algoRun ? Math.min(stepIdx, algoRun.steps.length - 1) : 0;
  const currentStep = algoRun ? algoRun.steps[clampedStepIdx] : null;
  const modeCfg = activeAlgoMode ? getModeGraphConfig(activeAlgoMode, activeVariant) : null;

  return (
    <section
      className={
        isFullscreen
          ? "fixed inset-0 z-50 flex w-full flex-col gap-4 overflow-y-auto bg-[var(--bg)] p-4 sm:p-5"
          : "flex w-full flex-col gap-4"
      }
      aria-label="Phòng mô phỏng Đồ thị CT175"
    >
      {/* 11-Mode Wrapping Flex Pill Bar (all 11 modes visible at a glance, zero scrolling) */}
      <div
        className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 shadow-[var(--shadow-card)]"
        role="group"
        aria-label="Chọn chế độ mô phỏng thuật toán CT175"
      >
        {GRAPH_VIZ_MODES.map((m) => {
          const pressed = m.id === activeMode;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => {
                setIsPlaying(false);
                setActiveMode(m.id);
              }}
              className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13px] leading-snug transition-colors cursor-pointer ${
                pressed
                  ? "border-[var(--brand)] bg-[var(--brand)] font-semibold text-[var(--brand-on)] shadow-sm"
                  : "border-[var(--border-strong)] bg-[var(--surface)] font-medium text-[var(--text)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* ==================== MODE 1: LIVE GRAPH REPRESENTATION LAB ==================== */}
      {activeMode === "repr" && (
        <div className="flex flex-col gap-4">
          {/* Subbar: Undirected/Directed + Presets */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-card)]">
            <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-alt)] p-1" role="group" aria-label="Loại đồ thị">
              <button
                type="button"
                aria-pressed={!labDirected}
                onClick={() => handleLabDirectionChange(false)}
                className={`rounded-md px-3.5 py-1.5 text-[13px] cursor-pointer transition-colors ${
                  !labDirected
                    ? "bg-[var(--brand)] font-semibold text-[var(--brand-on)] shadow-sm"
                    : "border border-[var(--border-strong)] bg-[var(--surface)] font-medium text-[var(--text)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
                }`}
              >
                Vô hướng
              </button>
              <button
                type="button"
                aria-pressed={labDirected}
                onClick={() => handleLabDirectionChange(true)}
                className={`rounded-md px-3.5 py-1.5 text-[13px] cursor-pointer transition-colors ${
                  labDirected
                    ? "bg-[var(--brand)] font-semibold text-[var(--brand-on)] shadow-sm"
                    : "border border-[var(--border-strong)] bg-[var(--surface)] font-medium text-[var(--text)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
                }`}
              >
                Có hướng
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleLabPreset("simple")}>
                Mẫu đơn đồ thị
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleLabPreset("loop")}>
                Mẫu có khuyên
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleLabPreset("directed")}>
                Mẫu có hướng
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleLabPreset("k4")}>
                Đầy đủ K4
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => handleLabPreset("clear")}
                title="Xóa toàn bộ cung"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Xóa cung
              </button>
            </div>
          </div>

          {/* Lab Main Grid */}
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(380px,1fr)] xl:grid-cols-[minmax(0,1.55fr)_minmax(420px,1fr)]">
            <div className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]">
              <CytoscapeCanvas
                nodes={labComputed.nodes}
                edges={labComputed.edges}
                directed={labDirected}
                layoutName={layoutName}
                onLayoutChange={setLayoutName}
                graphKey={`lab-${labPresetTick}`}
                interactive
                onNodeTap={handleLabNodeTap}
                resolvedTheme={resolvedTheme}
                isFullscreen={isFullscreen}
                onToggleFullscreen={() => setIsFullscreen((f) => !f)}
                stageHeaderLeft={
                  <span>
                    Hình vẽ tương tác · {labDirected ? "Có hướng" : "Vô hướng"} (n = 5, m = {labComputed.edgeList.length})
                  </span>
                }
                stageHeaderRight={
                  selectedLabNode != null ? (
                    <span className="inline-flex items-center gap-1.5 rounded-md border-[1.5px] border-[var(--brand)] bg-[var(--brand-soft)] px-2.5 py-1 font-mono text-[12px] font-bold text-[var(--brand)]">
                      Đang chọn đỉnh {selectedLabNode} — bấm đỉnh đích
                      <button
                        type="button"
                        onClick={() => setSelectedLabNode(null)}
                        className="underline cursor-pointer"
                      >
                        Hủy
                      </button>
                    </span>
                  ) : (
                    <span className="font-mono text-[12px] font-medium text-[var(--text-muted)]">
                      Bấm 2 đỉnh (hoặc bấm 2 lần cùng 1 đỉnh để tạo khuyên)
                    </span>
                  )
                }
              />
              <LegendStrip
                items={[
                  {
                    tone: "brand",
                    text: "Bấm 2 đỉnh bất kỳ trên khung Cytoscape (hoặc bấm ô ma trận) để bật/tắt cung · Kéo đỉnh để sắp xếp",
                  },
                  { tone: "err", text: "Khuyên (u, u) tính +2 bậc vô hướng" },
                ]}
              />
            </div>

            {/* Live Representation Panels */}
            <div className="flex flex-col gap-4">
              {/* 1. Interactive Adjacency Matrix */}
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)]">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-[13px] font-bold uppercase tracking-wide text-[var(--text)]">
                    1. Ma trận kề <code>A[u][v]</code> (bấm ô để bật/tắt)
                  </h3>
                  <span className="rounded-md border-[1.5px] border-[var(--brand-border)] bg-[var(--brand-soft)] px-2.5 py-0.5 font-mono text-[13px] font-bold text-[var(--brand)]">
                    {labDirected ? `Σin = Σout = ${labComputed.degSum}` : `Σdeg = ${labComputed.degSum} = 2m`}
                  </span>
                </div>
                <table className="w-full border-collapse font-mono text-[14px]">
                  <thead>
                    <tr>
                      <th className="border border-[var(--border-strong)] bg-[var(--surface-alt)] p-2 font-bold text-[var(--text)]">
                        A
                      </th>
                      {LAB_NODES.map((col) => (
                        <th
                          key={col.id}
                          className="border border-[var(--border-strong)] bg-[var(--surface-alt)] p-2 font-bold text-[var(--text)]"
                        >
                          {col.id}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {LAB_NODES.map((row) => (
                      <tr key={row.id}>
                        <th className="border border-[var(--border-strong)] bg-[var(--surface-alt)] p-2 font-bold text-[var(--text)]">
                          {row.id}
                        </th>
                        {LAB_NODES.map((col) => {
                          const val = labAdj[row.id][col.id];
                          const isLoop = row.id === col.id && val > 0;
                          return (
                            <td key={col.id} className="border border-[var(--border)] bg-[var(--surface)] p-1 text-center">
                              <button
                                type="button"
                                onClick={() => toggleLabEdge(row.id, col.id)}
                                aria-label={`Bật tắt cung (${row.id}, ${col.id})`}
                                className={`h-10 w-full rounded-md font-mono text-[14.5px] transition-colors cursor-pointer ${
                                  isLoop
                                    ? "border-[1.5px] border-[var(--err)] bg-[var(--err-soft)] font-bold text-[var(--err)] shadow-xs hover:bg-[var(--err)] hover:text-white"
                                    : val > 0
                                      ? "border-[1.5px] border-[var(--brand)] bg-[var(--brand)] font-bold text-[var(--brand-on)] shadow-xs hover:bg-[var(--brand-hover)]"
                                      : "border border-[var(--border)] bg-[var(--bg)] font-medium text-[var(--text-muted)]/60 hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
                                }`}
                              >
                                {val}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 2. Edge List */}
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)]">
                <h3 className="mb-3 mt-0 text-[13px] font-bold uppercase tracking-wide text-[var(--text)]">
                  2. Danh sách cung{" "}
                  <code>edges[0..{Math.max(0, labComputed.edgeList.length - 1)}]</code>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {labComputed.edgeList.length > 0 ? (
                    labComputed.edgeList.map(([u, v], idx) => (
                      <span
                        key={`${u}-${v}-${idx}`}
                        className={`rounded-md border-[1.5px] px-2.5 py-1 font-mono text-[13px] ${
                          u === v
                            ? "border-[var(--err)] bg-[var(--err-soft)] font-bold text-[var(--err)]"
                            : "border-[var(--brand-border)] bg-[var(--brand-soft)] font-semibold text-[var(--brand)]"
                        }`}
                      >
                        e[{idx}]: ({u}, {v})
                      </span>
                    ))
                  ) : (
                    <span className="text-[13px] text-[var(--text-muted)]">Chưa có cung nào (m = 0)</span>
                  )}
                </div>
              </div>

              {/* 3. Adjacency List & Live Degrees */}
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)]">
                <h3 className="mb-3 mt-0 text-[13px] font-bold uppercase tracking-wide text-[var(--text)]">
                  3. Danh sách kề <code>neighbours(u)</code> & Bậc đỉnh
                </h3>
                <div className="flex flex-col gap-2 font-mono text-[14px]">
                  {labComputed.adjLists.map((row, idx) => {
                    const degInfo = labComputed.degrees[idx];
                    return (
                      <div
                        key={row.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2"
                      >
                        <div>
                          <strong className="text-[var(--text)]">{row.id}</strong>{" "}
                          <span className="text-[var(--text-muted)]">→</span>{" "}
                          {row.neighbors.length > 0 ? (
                            <span className="font-semibold text-[var(--text)]">{row.neighbors.join(", ")}</span>
                          ) : (
                            <span className="text-[var(--text-muted)]">∅</span>
                          )}
                        </div>
                        {labDirected ? (
                          <span className="rounded-md border-[1.5px] border-[var(--brand)] bg-[var(--brand-soft)] px-2 py-0.5 text-[12.5px] font-bold text-[var(--brand)]">
                            in={degInfo.inDeg} · out={degInfo.outDeg}
                          </span>
                        ) : (
                          <span
                            className={`rounded-md border-[1.5px] px-2 py-0.5 text-[12.5px] font-bold ${
                              degInfo.hasLoop
                                ? "border-[var(--err)] bg-[var(--err-soft)] text-[var(--err)]"
                                : "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                            }`}
                          >
                            deg={degInfo.deg}
                            {degInfo.hasLoop ? " (+2 khuyên)" : ""}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODES 2-11: ALGORITHM STEPPER ==================== */}
      {activeMode !== "repr" && algoRun && currentStep && (
        <div className="flex flex-col gap-4">
          {/* Subbar: Title + Variants + Stepper Controls */}
          <div className="flex flex-col gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="m-0 text-[1rem] font-bold text-[var(--text)]">
                  {algoRun.title}
                </h3>
                {activeModeMeta.sub && (
                  <div
                    className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-alt)] p-1"
                    role="group"
                    aria-label="Biến thể thuật toán"
                  >
                    {activeModeMeta.sub.map((sub) => {
                      const pressed = (activeVariant ?? activeModeMeta.sub![0].id) === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          aria-pressed={pressed}
                          onClick={() => {
                            setIsPlaying(false);
                            setVariants((prev) => ({ ...prev, [activeMode]: sub.id }));
                          }}
                          className={`rounded-md px-3 py-1.5 text-[13px] cursor-pointer transition-colors ${
                            pressed
                              ? "bg-[var(--brand)] font-semibold text-[var(--brand-on)] shadow-sm"
                              : "border border-[var(--border-strong)] bg-[var(--surface)] font-medium text-[var(--text)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
                          }`}
                        >
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Stepper Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={clampedStepIdx === 0}
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((p) => Math.max(0, p - 1));
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Lùi
                </button>
                <button
                  type="button"
                  className="btn btn-brand btn-sm"
                  onClick={() => {
                    if (isPlaying) {
                      setIsPlaying(false);
                    } else {
                      if (clampedStepIdx >= algoRun.steps.length - 1) setStepIdx(0);
                      setIsPlaying(true);
                    }
                  }}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4" />
                      Tạm dừng
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      Tự chạy
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={clampedStepIdx >= algoRun.steps.length - 1}
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((p) => Math.min(algoRun.steps.length - 1, p + 1));
                  }}
                >
                  Tiếp
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Đầu
                </button>

                <label className="inline-flex items-center gap-1 text-[13px] text-[var(--text)]">
                  <span className="sr-only">Tốc độ phát</span>
                  <select
                    aria-label="Tốc độ tự chạy"
                    value={speedMs}
                    onChange={(e) => setSpeedMs(Number(e.target.value))}
                    className="h-8 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 font-mono text-[13px] font-medium text-[var(--text)] shadow-2xs"
                  >
                    {SPEED_OPTIONS.map((sp) => (
                      <option key={sp.ms} value={sp.ms}>
                        {sp.label}
                      </option>
                    ))}
                  </select>
                </label>

                <span className="ml-1 rounded-md border border-[var(--border-strong)] bg-[var(--surface-alt)] px-2.5 py-1 font-mono text-[13px] font-bold text-[var(--text)] tabular-nums">
                  Bước {clampedStepIdx + 1} / {algoRun.steps.length}
                </span>
              </div>
            </div>

            {/* Traversal Presets (Thầy Thức CTU) + Full-Graph Disconnected Toggle (BFS & DFS only) */}
            {isTraversalMode && (
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border)] pt-2.5">
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Chọn đồ thị mẫu Thầy Thức CTU"
                >
                  <span className="mr-1 text-[12.5px] font-semibold text-[var(--text-muted)]">
                    Đồ thị mẫu:
                  </span>
                  {TRAVERSAL_PRESETS.map((preset) => {
                    const active = !activeCustomSlot && travPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        aria-pressed={active}
                        title={preset.description}
                        onClick={() => handleSelectTraversalPreset(preset.id)}
                        className={`rounded-full border px-3 py-1 text-[12.5px] leading-snug cursor-pointer transition-colors ${
                          active
                            ? "border-[var(--brand)] bg-[var(--brand)] font-semibold text-[var(--brand-on)] shadow-2xs"
                            : "border-[var(--border-strong)] bg-[var(--surface)] font-medium text-[var(--text)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
                        }`}
                      >
                        {preset.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <label
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[12.5px] font-semibold cursor-pointer select-none transition-colors ${
                    fullGraph
                      ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)] shadow-2xs"
                      : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
                  }`}
                  title="Bật vòng lặp ngoài for (u = 1..n) if (!mark[u]) để duyệt đủ các thành phần liên thông và đếm số BPLT"
                >
                  <input
                    type="checkbox"
                    checked={fullGraph}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setFullGraph(e.target.checked);
                    }}
                    className="h-3.5 w-3.5 cursor-pointer accent-[var(--brand)]"
                  />
                  <span>Duyệt toàn đồ thị (nhiều BPLT)</span>
                </label>
              </div>
            )}

            {/* Scrubber + Custom Input Collapsible Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-2.5">
              <div className="flex min-w-[200px] flex-1 items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, algoRun.steps.length - 1)}
                  value={clampedStepIdx}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setStepIdx(Number(e.target.value));
                  }}
                  aria-label="Thanh trượt chọn bước thuật toán"
                  className="h-2 flex-1 cursor-pointer accent-[var(--brand)]"
                />
                <span className="hidden text-[12px] font-medium text-[var(--text-muted)] sm:inline">
                  Phím <kbd>←</kbd> <kbd>→</kbd> để bước
                </span>
              </div>

              {supportsCustomGraph(activeMode) && (
                <button
                  type="button"
                  onClick={() => setCustomOpen((o) => !o)}
                  aria-expanded={customOpen}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[13px] cursor-pointer transition-colors ${
                    activeCustomSlot
                      ? "border-[var(--brand)] bg-[var(--brand-soft)] font-semibold text-[var(--brand)]"
                      : "border-[var(--border-strong)] bg-[var(--surface)] font-medium text-[var(--text)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Nhập đồ thị tùy chỉnh (<code>n m</code>)
                  {activeCustomSlot && (
                    <span className="rounded bg-[var(--brand)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--brand-on)]">
                      n={activeCustomSlot.graph.n}, m={activeCustomSlot.graph.m}
                    </span>
                  )}
                  {customOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>

            {/* Collapsible Custom Graph Moodle Input Panel */}
            {supportsCustomGraph(activeMode) && customOpen && modeCfg && (
              <div className="rounded-md border border-[var(--border)] bg-[var(--surface-alt)] p-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--text)]">
                    <Sparkles className="h-4 w-4 text-[var(--brand)]" />
                    Dán trực tiếp đề Moodle CT175: dòng đầu <code>n m</code>, theo sau <code>m</code> dòng{" "}
                    <code>{modeCfg.weighted ? "u v w" : "u v"}</code>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
                    {MODE_ALLOWS_DIR_OVERRIDE[activeMode] ? (
                      <label className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                        <input
                          type="checkbox"
                          checked={customDirected}
                          onChange={(e) => setCustomDirected(e.target.checked)}
                          className="accent-[var(--brand)]"
                        />
                        Có hướng
                      </label>
                    ) : (
                      <span className="tag">
                        {modeCfg.directed ? "Đồ thị có hướng" : "Đồ thị vô hướng"}
                      </span>
                    )}
                    {modeCfg.hasStart && (
                      <label className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                        Đỉnh đầu <code>s</code>:
                        <input
                          type="number"
                          min={1}
                          max={24}
                          value={customStart}
                          onChange={(e) => setCustomStart(e.target.value)}
                          className="h-8 w-16 rounded border border-[var(--border-strong)] bg-[var(--surface)] px-2 font-mono text-[13px] text-[var(--text)]"
                        />
                      </label>
                    )}
                    {modeCfg.hasTarget && (
                      <label className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                        Đỉnh đích <code>t</code>:
                        <input
                          type="number"
                          min={1}
                          max={24}
                          value={customTarget}
                          onChange={(e) => setCustomTarget(e.target.value)}
                          className="h-8 w-16 rounded border border-[var(--border-strong)] bg-[var(--surface)] px-2 font-mono text-[13px] text-[var(--text)]"
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
                  <textarea
                    value={customDraft}
                    onChange={(e) => setCustomDraft(e.target.value)}
                    rows={5}
                    spellCheck={false}
                    aria-label="Ô nhập đồ thị tùy chỉnh định dạng n m"
                    placeholder={modeCfg.weighted ? "4 5\n1 2 4\n1 3 5\n3 2 -4\n2 4 2\n3 4 6" : "5 6\n1 2\n1 3\n2 4\n3 4\n4 5\n2 5"}
                    className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--surface)] p-3 font-mono text-[13.5px] leading-relaxed text-[var(--text)]"
                  />
                  <div className="flex flex-row gap-2 md:flex-col md:justify-start">
                    <button
                      type="button"
                      className="btn btn-brand btn-sm"
                      onClick={handleApplyCustomGraph}
                    >
                      Áp dụng đồ thị
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleResetCustomGraph}
                    >
                      Khôi phục mẫu
                    </button>
                  </div>
                </div>

                {customError && (
                  <p
                    role="alert"
                    className="mt-2.5 mb-0 rounded border border-[color-mix(in_srgb,var(--err)_35%,var(--border))] bg-[var(--err-soft)] px-3 py-2 text-[13px] font-medium text-[var(--err)]"
                  >
                    {customError}
                  </p>
                )}
                {customWarnings.length > 0 && (
                  <div className="mt-2.5 rounded border border-[color-mix(in_srgb,var(--warn)_35%,var(--border))] bg-[var(--warn-soft)] px-3 py-2 text-[13px] text-[var(--warn)]">
                    {customWarnings.map((w, idx) => (
                      <div key={idx}>{w}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Main 2-Column Algorithm Stage */}
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(380px,1fr)] xl:grid-cols-[minmax(0,1.55fr)_minmax(420px,1fr)]">
            {/* Left: Cytoscape Stage + Legend + Live Vietnamese Step Explanation */}
            <div className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]">
              <CytoscapeCanvas
                nodes={currentStep.nodes}
                edges={currentStep.edges}
                directed={currentStep.directed}
                layoutName={layoutName}
                onLayoutChange={setLayoutName}
                graphKey={`${slotKey}-${
                  activeCustomSlot
                    ? `custom-${customApplyTick}`
                    : isTraversalMode
                      ? `preset-${travPreset}-${presetTick}`
                      : "default"
                }`}
                resolvedTheme={resolvedTheme}
                cutOverlay={currentStep.cutOverlay}
                isFullscreen={isFullscreen}
                onToggleFullscreen={() => setIsFullscreen((f) => !f)}
                stageHeaderLeft={
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <span>
                      {currentStep.directed ? "Có hướng" : "Vô hướng"} · {currentStep.nodes.length} đỉnh,{" "}
                      {currentStep.edges.length} cung
                    </span>
                    {activeCustomSlot ? (
                      <span className="tag tag-primary">Đồ thị tùy chỉnh</span>
                    ) : isTraversalMode && travPreset !== "default" ? (
                      <span className="tag tag-primary">{activeTravPresetMeta.shortLabel}</span>
                    ) : null}
                    {isTraversalMode && fullGraph && (
                      <span className="tag">Toàn đồ thị (BPLT)</span>
                    )}
                  </span>
                }
              />

              <LegendStrip items={currentStep.legend} />

              {/* Live Vietnamese Step Explanation Banner */}
              <div
                className="border-t-2 border-[var(--brand)] bg-[var(--brand-soft)] px-4 py-3.5 text-[0.96rem] font-semibold leading-relaxed text-[var(--text)]"
                aria-live="polite"
              >
                <span className="mr-2.5 inline-block rounded bg-[var(--brand)] px-2 py-0.5 font-mono text-[12px] font-bold text-[var(--brand-on)]">
                  B{clampedStepIdx + 1}
                </span>
                {currentStep.msg}
              </div>
            </div>

            {/* Right: C Variable State Cards + Highlighted C Pseudocode */}
            <div className="flex flex-col gap-4">
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)]">
                <h4 className="mb-3 mt-0 text-[13px] font-bold uppercase tracking-wide text-[var(--text)]">
                  Trạng thái biến C tại bước hiện tại
                </h4>
                <div className="flex flex-col gap-2.5">
                  {currentStep.vars.map((v, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col gap-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5"
                    >
                      <span className="text-[12.5px] font-bold text-[var(--text-muted)]">
                        {v.name}
                      </span>
                      <span className="break-words font-mono text-[14px] font-semibold leading-snug text-[var(--text)]">
                        {v.val}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)]">
                <h4 className="mb-3 mt-0 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide text-[var(--text)]">
                  <FileCode2 className="h-4 w-4 text-[var(--brand)]" />
                  Khung lệnh C đang thực thi
                </h4>
                <div className="overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--code-bg)] py-2 font-mono text-[13.5px] leading-[1.7] [font-variant-ligatures:none]">
                  {algoRun.code.map((lineText, idx) => {
                    const isHl = idx + 1 === currentStep.line;
                    return (
                      <div
                        key={idx}
                        className={`flex items-baseline gap-3 whitespace-pre px-3.5 py-1 transition-colors ${
                          isHl
                            ? "border-l-[4px] border-[var(--brand)] bg-[var(--brand-soft)] font-bold text-[var(--brand)]"
                            : "border-l-[4px] border-transparent text-[var(--text)]/80"
                        }`}
                      >
                        <span className="w-5 shrink-0 select-none text-right text-[12px] opacity-65 tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{lineText}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

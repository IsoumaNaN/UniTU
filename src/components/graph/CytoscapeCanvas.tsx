import { useCallback, useEffect, useRef, useState } from "react";
import cytoscape, {
  type Core,
  type ElementDefinition,
  type LayoutOptions,
  type StylesheetCSS,
  type StylesheetStyle,
} from "cytoscape";
import { Maximize2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import type { ResolvedTheme } from "@/store/themeStore";
import type {
  CutOverlayInfo,
  GraphEdgeSnapshot,
  GraphNodeSnapshot,
  ToneKind,
} from "./algorithms";

export type GraphLayoutName = "preset" | "circle" | "breadthfirst" | "cose";

export interface CytoscapeCanvasProps {
  nodes: GraphNodeSnapshot[];
  edges: GraphEdgeSnapshot[];
  directed: boolean;
  layoutName: GraphLayoutName;
  onLayoutChange: (layout: GraphLayoutName) => void;
  /** Changes only when switching graph/mode/custom-input so step transitions preserve dragged positions */
  graphKey: string;
  interactive?: boolean;
  onNodeTap?: (nodeId: string) => void;
  resolvedTheme: ResolvedTheme;
  cutOverlay?: CutOverlayInfo;
  stageHeaderLeft?: React.ReactNode;
  stageHeaderRight?: React.ReactNode;
}

interface Palette {
  isDark: boolean;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  borderStrong: string;
  brand: string;
  brandSoft: string;
  brandOn: string;
  ok: string;
  okSoft: string;
  okOn: string;
  warn: string;
  warnSoft: string;
  warnOn: string;
  err: string;
  errSoft: string;
  errOn: string;
}

interface BadgePosition {
  id: string;
  x: number;
  y: number;
  halfH: number;
  topBadge?: string;
  botBadge?: string;
  topTone?: ToneKind;
  botTone?: ToneKind;
}

const LAYOUT_OPTIONS: { id: GraphLayoutName; label: string }[] = [
  { id: "preset", label: "Mặc định" },
  { id: "circle", label: "Vòng tròn" },
  { id: "breadthfirst", label: "Phân tầng" },
  { id: "cose", label: "Tự bung (CoSE)" },
];

function readCssVar(el: HTMLElement | null, name: string, fallback: string): string {
  if (!el || typeof window === "undefined") return fallback;
  const val = window.getComputedStyle(el).getPropertyValue(name).trim();
  return val || fallback;
}

function resolvePalette(el: HTMLElement | null, resolvedTheme: ResolvedTheme): Palette {
  const isDark = resolvedTheme === "dark";
  const suf = isDark ? "dark" : "light";
  return {
    isDark,
    surface: readCssVar(el, `--surface-${suf}`, isDark ? "#17181b" : "#ffffff"),
    surfaceAlt: readCssVar(el, `--surface-alt-${suf}`, isDark ? "#1f2125" : "#f3f3f0"),
    text: readCssVar(el, `--text-${suf}`, isDark ? "#eceef1" : "#161618"),
    muted: readCssVar(el, `--text-muted-${suf}`, isDark ? "#949aa4" : "#5c5c63"),
    border: readCssVar(el, `--border-${suf}`, isDark ? "#2a2d33" : "#e5e5e0"),
    borderStrong: readCssVar(el, `--border-strong-${suf}`, isDark ? "#4a505c" : "#b8b8b0"),
    brand: readCssVar(el, `--brand-${suf}`, isDark ? "#a78bfa" : "#6d28d9"),
    brandSoft: readCssVar(el, `--brand-soft-${suf}`, isDark ? "#22193d" : "#f5f3ff"),
    brandOn: readCssVar(el, `--brand-on-${suf}`, isDark ? "#120b24" : "#ffffff"),
    ok: readCssVar(el, `--ok-${suf}`, isDark ? "#4ade80" : "#15803d"),
    okSoft: readCssVar(el, `--ok-soft-${suf}`, isDark ? "#12281c" : "#f0fdf4"),
    okOn: isDark ? "#052010" : "#ffffff",
    warn: readCssVar(el, `--warn-${suf}`, isDark ? "#fbbf24" : "#b45309"),
    warnSoft: readCssVar(el, `--warn-soft-${suf}`, isDark ? "#2a2210" : "#fefce8"),
    warnOn: "#140f04",
    err: readCssVar(el, `--err-${suf}`, isDark ? "#f87171" : "#b91c1c"),
    errSoft: readCssVar(el, `--err-soft-${suf}`, isDark ? "#2e1517" : "#fef2f2"),
    errOn: isDark ? "#260809" : "#ffffff",
  };
}

function buildCytoscapeStyle(p: Palette): (StylesheetStyle | StylesheetCSS)[] {
  return [
    {
      selector: "node",
      style: {
        width: 44,
        height: 44,
        shape: "ellipse",
        "background-color": p.surface,
        "border-width": 2.2,
        "border-color": p.borderStrong,
        label: "data(label)",
        color: p.text,
        "font-family": '"Inter", "Be Vietnam Pro", system-ui, sans-serif',
        "font-size": 14,
        "font-weight": 700,
        "text-valign": "center",
        "text-halign": "center",
        "text-wrap": "none",
        "overlay-opacity": 0,
        "transition-property": "background-color, border-color, color",
        "transition-duration": 140,
      },
    },
    {
      selector: 'node[state = "current"]',
      style: {
        "background-color": p.warn,
        "border-color": p.warn,
        "border-width": 3,
        color: p.warnOn,
        "overlay-color": p.warn,
        "overlay-padding": 7,
        "overlay-opacity": 0.24,
        "z-index": 30,
      },
    },
    {
      selector: 'node[state = "selected"]',
      style: {
        "background-color": p.brand,
        "border-color": p.brand,
        "border-width": 3,
        color: p.brandOn,
        "overlay-color": p.brand,
        "overlay-padding": 7,
        "overlay-opacity": 0.25,
        "z-index": 30,
      },
    },
    {
      selector: 'node[state = "queued"], node[state = "brand"]',
      style: {
        "background-color": p.brandSoft,
        "border-color": p.brand,
        "border-width": 2.6,
        color: p.brand,
      },
    },
    {
      selector: 'node[state = "brand-solid"]',
      style: {
        "background-color": p.brand,
        "border-color": p.brand,
        "border-width": 2.6,
        color: p.brandOn,
      },
    },
    {
      selector: 'node[state = "ok"]',
      style: {
        "background-color": p.okSoft,
        "border-color": p.ok,
        "border-width": 2.6,
        color: p.ok,
      },
    },
    {
      selector: 'node[state = "ok-solid"]',
      style: {
        "background-color": p.ok,
        "border-color": p.ok,
        "border-width": 2.6,
        color: p.okOn,
      },
    },
    {
      selector: 'node[state = "warn"]',
      style: {
        "background-color": p.warnSoft,
        "border-color": p.warn,
        "border-width": 2.6,
        color: p.warn,
      },
    },
    {
      selector: 'node[state = "err"]',
      style: {
        "background-color": p.errSoft,
        "border-color": p.err,
        "border-width": 2.6,
        color: p.err,
      },
    },
    {
      selector: 'node[state = "err-solid"]',
      style: {
        "background-color": p.err,
        "border-color": p.err,
        "border-width": 2.6,
        color: p.errOn,
      },
    },
    {
      selector: 'node[state = "black"]',
      style: {
        "background-color": p.surfaceAlt,
        "border-color": p.muted,
        "border-width": 2.2,
        color: p.muted,
      },
    },
    {
      selector: "edge",
      style: {
        width: 2.2,
        "line-color": p.borderStrong,
        "target-arrow-color": p.borderStrong,
        "target-arrow-shape": "none",
        "arrow-scale": 1.12,
        "curve-style": "bezier",
        "control-point-step-size": 38,
        "loop-direction": "0deg",
        "loop-sweep": "-56deg",
        "font-family": '"JetBrains Mono", ui-monospace, monospace',
        "font-size": 11.5,
        "font-weight": 700,
        color: p.text,
        "text-background-color": p.surface,
        "text-background-opacity": 0.96,
        "text-background-shape": "roundrectangle",
        "text-background-padding": "4px",
        "text-border-width": 1,
        "text-border-opacity": 1,
        "text-border-color": p.borderStrong,
        "overlay-opacity": 0,
        "transition-property": "line-color, target-arrow-color, width, opacity",
        "transition-duration": 140,
      },
    },
    {
      selector: "edge[?directed]",
      style: {
        "target-arrow-shape": "triangle",
      },
    },
    {
      selector: "edge[?hasLabel]",
      style: {
        label: "data(label)",
      },
    },
    {
      selector: "edge[?hasBend]",
      style: {
        "curve-style": "unbundled-bezier",
        "control-point-distances": "data(bend)",
        "control-point-weights": 0.5,
      },
    },
    {
      selector: "edge[?dashed]",
      style: {
        "line-style": "dashed",
        "line-dash-pattern": [6, 4],
      },
    },
    {
      selector: 'edge[state = "active"]',
      style: {
        width: 3.4,
        "line-color": p.warn,
        "target-arrow-color": p.warn,
        color: p.warn,
        "text-background-color": p.warnSoft,
        "text-border-color": p.warn,
        "z-index": 20,
      },
    },
    {
      selector: 'edge[state = "tree"], edge[state = "ok"]',
      style: {
        width: 3.2,
        "line-color": p.ok,
        "target-arrow-color": p.ok,
        color: p.ok,
        "text-background-color": p.okSoft,
        "text-border-color": p.ok,
        "z-index": 15,
      },
    },
    {
      selector: 'edge[state = "brand"]',
      style: {
        width: 2.8,
        "line-color": p.brand,
        "target-arrow-color": p.brand,
        color: p.brand,
        "text-background-color": p.brandSoft,
        "text-border-color": p.brand,
        "z-index": 10,
      },
    },
    {
      selector: 'edge[state = "err"]',
      style: {
        width: 3.2,
        "line-color": p.err,
        "target-arrow-color": p.err,
        color: p.err,
        "text-background-color": p.errSoft,
        "text-border-color": p.err,
        "z-index": 25,
      },
    },
    {
      selector: 'edge[state = "dim"]',
      style: {
        width: 1.6,
        "line-color": p.borderStrong,
        "target-arrow-color": p.borderStrong,
        "line-style": "dashed",
        opacity: 0.45,
      },
    },
  ];
}

function buildLayoutOptions(layoutName: GraphLayoutName, directed: boolean): LayoutOptions {
  if (layoutName === "circle") {
    return {
      name: "circle",
      padding: 46,
      animate: true,
      animationDuration: 260,
      avoidOverlap: true,
    };
  }
  if (layoutName === "breadthfirst") {
    return {
      name: "breadthfirst",
      directed,
      padding: 46,
      spacingFactor: 1.15,
      animate: true,
      animationDuration: 260,
      avoidOverlap: true,
    };
  }
  if (layoutName === "cose") {
    return {
      name: "cose",
      padding: 46,
      animate: false,
      nodeOverlap: 24,
      idealEdgeLength: () => 105,
      nodeRepulsion: () => 5500,
    };
  }
  return {
    name: "preset",
    padding: 46,
    fit: true,
  };
}

function toElementDefs(nodes: GraphNodeSnapshot[], edges: GraphEdgeSnapshot[], defaultDirected: boolean): ElementDefinition[] {
  const nodeDefs: ElementDefinition[] = nodes.map((n) => ({
    group: "nodes",
    data: {
      id: n.id,
      label: n.label,
      state: n.state,
    },
    position: { x: n.x, y: n.y },
  }));

  const edgeDefs: ElementDefinition[] = edges.map((e) => ({
    group: "edges",
    data: {
      id: e.id,
      source: e.u,
      target: e.v,
      label: e.label ?? "",
      hasLabel: e.label != null && e.label !== "",
      state: e.state,
      directed: e.directed ?? defaultDirected,
      dashed: Boolean(e.dashed),
      bend: e.bend ?? 0,
      hasBend: Boolean(e.bend && e.bend !== 0),
    },
  }));

  return [...nodeDefs, ...edgeDefs];
}

function badgeToneClasses(tone: ToneKind | undefined): string {
  switch (tone) {
    case "brand":
      return "text-[var(--brand)] border-[color-mix(in_srgb,var(--brand)_35%,var(--border))]";
    case "ok":
      return "text-[var(--ok)] border-[color-mix(in_srgb,var(--ok)_35%,var(--border))]";
    case "warn":
      return "text-[var(--warn)] border-[color-mix(in_srgb,var(--warn)_40%,var(--border))]";
    case "err":
      return "text-[var(--err)] border-[color-mix(in_srgb,var(--err)_40%,var(--border))]";
    default:
      return "text-[var(--text-muted)] border-[var(--border)]";
  }
}

export function CytoscapeCanvas({
  nodes,
  edges,
  directed,
  layoutName,
  onLayoutChange,
  graphKey,
  interactive = false,
  onNodeTap,
  resolvedTheme,
  cutOverlay,
  stageHeaderLeft,
  stageHeaderRight,
}: CytoscapeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cyRef = useRef<Core | null>(null);
  const nodesRef = useRef<GraphNodeSnapshot[]>(nodes);
  const onNodeTapRef = useRef(onNodeTap);
  const prevGraphKeyRef = useRef<string | null>(null);
  const prevLayoutRef = useRef<GraphLayoutName>(layoutName);
  const rafRef = useRef<number | null>(null);

  const [badges, setBadges] = useState<BadgePosition[]>([]);

  nodesRef.current = nodes;
  onNodeTapRef.current = onNodeTap;

  const syncBadges = useCallback(() => {
    const cy = cyRef.current;
    if (!cy || cy.destroyed()) return;
    const snapMap = new Map(nodesRef.current.map((n) => [n.id, n]));
    const next: BadgePosition[] = [];
    cy.nodes().forEach((ele) => {
      const snap = snapMap.get(ele.id());
      if (!snap || (!snap.topBadge && !snap.botBadge)) return;
      const pos = ele.renderedPosition();
      const halfH = Math.max(14, ele.renderedOuterHeight() / 2);
      if (Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
        next.push({
          id: snap.id,
          x: pos.x,
          y: pos.y,
          halfH,
          topBadge: snap.topBadge,
          botBadge: snap.botBadge,
          topTone: snap.topTone,
          botTone: snap.botTone,
        });
      }
    });
    setBadges(next);
  }, []);

  const scheduleBadgeSync = useCallback(() => {
    if (typeof window === "undefined") return;
    if (rafRef.current != null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      syncBadges();
    });
  }, [syncBadges]);

  // 1. Mount & destroy Cytoscape cleanly
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const palette = resolvePalette(container, resolvedTheme);
    const cy = cytoscape({
      container,
      elements: [],
      style: buildCytoscapeStyle(palette),
      minZoom: 0.4,
      maxZoom: 2.4,
      wheelSensitivity: 0.2,
      boxSelectionEnabled: false,
      autounselectify: true,
    });
    cyRef.current = cy;
    prevGraphKeyRef.current = null;

    const handleTap = (evt: cytoscape.EventObject) => {
      const id = evt.target?.id?.();
      if (typeof id === "string" && onNodeTapRef.current) {
        onNodeTapRef.current(id);
      }
    };
    cy.on("tap", "node", handleTap);
    cy.on("pan zoom position render layoutstop", scheduleBadgeSync);

    let ro: ResizeObserver | null = null;
    let wasZeroSize = container.clientWidth === 0 || container.clientHeight === 0;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        if (!cy.destroyed()) {
          cy.resize();
          if (wasZeroSize && container.clientWidth > 0 && container.clientHeight > 0) {
            wasZeroSize = false;
            cy.fit(undefined, 48);
          }
          scheduleBadgeSync();
        }
      });
      ro.observe(container);
    }

    return () => {
      if (rafRef.current != null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (ro) ro.disconnect();
      cy.removeListener("tap", "node", handleTap);
      cy.removeListener("pan zoom position render layoutstop", scheduleBadgeSync);
      cy.destroy();
      cyRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Sync Light / Dark theme stylesheet live
  useEffect(() => {
    const cy = cyRef.current;
    const container = containerRef.current;
    if (!cy || cy.destroyed() || !container) return;
    const palette = resolvePalette(container, resolvedTheme);
    cy.style(buildCytoscapeStyle(palette));
  }, [resolvedTheme]);

  // 3. Sync elements & layouts without clobbering dragged node positions across steps
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy || cy.destroyed()) return;

    const topologyChanged = prevGraphKeyRef.current !== graphKey;
    const layoutChanged = prevLayoutRef.current !== layoutName;

    if (topologyChanged) {
      cy.batch(() => {
        cy.elements().remove();
        cy.add(toElementDefs(nodes, edges, directed));
      });
      prevGraphKeyRef.current = graphKey;
      prevLayoutRef.current = layoutName;

      if (layoutName === "preset") {
        cy.fit(undefined, 48);
      } else {
        cy.layout(buildLayoutOptions(layoutName, directed)).run();
      }
      scheduleBadgeSync();
      return;
    }

    // Incremental update inside same graph (algorithm step change or Mode 1 edge toggle)
    cy.batch(() => {
      const nextNodeIds = new Set(nodes.map((n) => n.id));
      cy.nodes().forEach((ele) => {
        if (!nextNodeIds.has(ele.id())) ele.remove();
      });

      for (const n of nodes) {
        const existing = cy.getElementById(n.id);
        if (existing.length > 0) {
          existing.data({ label: n.label, state: n.state });
        } else {
          cy.add({
            group: "nodes",
            data: { id: n.id, label: n.label, state: n.state },
            position: { x: n.x, y: n.y },
          });
        }
      }

      const nextEdgeIds = new Set(edges.map((e) => e.id));
      cy.edges().forEach((ele) => {
        if (!nextEdgeIds.has(ele.id())) ele.remove();
      });

      for (const e of edges) {
        const existing = cy.getElementById(e.id);
        const data = {
          id: e.id,
          source: e.u,
          target: e.v,
          label: e.label ?? "",
          hasLabel: e.label != null && e.label !== "",
          state: e.state,
          directed: e.directed ?? directed,
          dashed: Boolean(e.dashed),
          bend: e.bend ?? 0,
          hasBend: Boolean(e.bend && e.bend !== 0),
        };
        if (existing.length > 0 && existing.source().id() === e.u && existing.target().id() === e.v) {
          existing.data(data);
        } else {
          if (existing.length > 0) existing.remove();
          cy.add({ group: "edges", data });
        }
      }
    });

    if (layoutChanged) {
      prevLayoutRef.current = layoutName;
      if (layoutName === "preset") {
        cy.batch(() => {
          for (const n of nodes) {
            const ele = cy.getElementById(n.id);
            if (ele.length > 0) ele.position({ x: n.x, y: n.y });
          }
        });
        cy.fit(undefined, 48);
      } else {
        cy.layout(buildLayoutOptions(layoutName, directed)).run();
      }
    }

    scheduleBadgeSync();
  }, [nodes, edges, directed, graphKey, layoutName, scheduleBadgeSync]);

  const handleZoom = (factor: number) => {
    const cy = cyRef.current;
    if (!cy || cy.destroyed()) return;
    const nextZoom = Math.min(2.4, Math.max(0.4, cy.zoom() * factor));
    cy.zoom({
      level: nextZoom,
      renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 },
    });
  };

  const handleFit = () => {
    const cy = cyRef.current;
    if (!cy || cy.destroyed()) return;
    cy.fit(undefined, 48);
  };

  const handleResetLayout = () => {
    const cy = cyRef.current;
    if (!cy || cy.destroyed()) return;
    if (layoutName !== "preset") {
      onLayoutChange("preset");
      return;
    }
    cy.batch(() => {
      for (const n of nodes) {
        const ele = cy.getElementById(n.id);
        if (ele.length > 0) ele.position({ x: n.x, y: n.y });
      }
    });
    cy.fit(undefined, 48);
    scheduleBadgeSync();
  };

  return (
    <div className="flex flex-col">
      {/* Stage Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-alt)] px-3.5 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 font-semibold text-[var(--text)]">
          {stageHeaderLeft}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {stageHeaderRight}
          <label className="inline-flex items-center gap-1 text-[var(--text-muted)]">
            <span className="sr-only">Bố cục đồ thị</span>
            <select
              aria-label="Chọn bố cục đồ thị"
              value={layoutName}
              onChange={(e) => onLayoutChange(e.target.value as GraphLayoutName)}
              className="h-7 rounded border border-[var(--border-strong)] bg-[var(--surface)] px-2 text-xs text-[var(--text)]"
            >
              {LAYOUT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  Bố cục: {opt.label}
                </option>
              ))}
            </select>
          </label>
          <div className="inline-flex items-center rounded border border-[var(--border-strong)] bg-[var(--surface)]">
            <button
              type="button"
              onClick={() => handleZoom(1.18)}
              className="inline-flex h-7 w-7 items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
              title="Phóng to"
              aria-label="Phóng to"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(0.84)}
              className="inline-flex h-7 w-7 items-center justify-center border-l border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
              title="Thu nhỏ"
              aria-label="Thu nhỏ"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleFit}
              className="inline-flex h-7 w-7 items-center justify-center border-l border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
              title="Vừa khung"
              aria-label="Vừa khung"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetLayout}
              className="inline-flex h-7 w-7 items-center justify-center border-l border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]"
              title="Đặt lại vị trí đỉnh"
              aria-label="Đặt lại vị trí đỉnh"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Cytoscape Canvas + Synced Badges */}
      <div className="relative h-[360px] w-full overflow-hidden bg-[var(--surface)] sm:h-[400px]">
        <div
          ref={containerRef}
          className={`h-full w-full ${interactive ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`}
          aria-label="Khung vẽ đồ thị tương tác Cytoscape"
        />

        {/* Min-Cut (S, T) Overlay Chip Bar */}
        {cutOverlay && (
          <div className="pointer-events-none absolute inset-x-3 top-2.5 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[color-mix(in_srgb,var(--err)_40%,var(--border))] bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] px-3 py-1.5 text-xs shadow-sm backdrop-blur-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[var(--brand)]">
                S = {"{"}
                {cutOverlay.sNodes.join(", ")}
                {"}"}
              </span>
              <span className="text-[var(--border-strong)]">|</span>
              <span className="font-semibold text-[var(--err)]">
                T = {"{"}
                {cutOverlay.tNodes.join(", ")}
                {"}"}
              </span>
            </div>
            <div className="font-mono font-semibold text-[var(--err)]">
              Min-Cut C(S, T) = {cutOverlay.cutCapacity}
              {cutOverlay.cutEdges.length > 0 ? ` · ${cutOverlay.cutEdges.join(" ")}` : ""}
            </div>
          </div>
        )}

        {/* Synced Monospace Node Badges */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {badges.map((b) => (
            <div key={b.id}>
              {b.topBadge && (
                <div
                  className={`absolute -translate-x-1/2 -translate-y-full rounded border bg-[color-mix(in_srgb,var(--surface)_94%,transparent)] px-1.5 py-0.5 font-mono text-[11px] font-semibold leading-none whitespace-nowrap shadow-xs ${badgeToneClasses(b.topTone)}`}
                  style={{ left: b.x, top: b.y - b.halfH - 5 }}
                >
                  {b.topBadge}
                </div>
              )}
              {b.botBadge && (
                <div
                  className={`absolute -translate-x-1/2 rounded border bg-[color-mix(in_srgb,var(--surface)_94%,transparent)] px-1.5 py-0.5 font-mono text-[11px] font-semibold leading-none whitespace-nowrap shadow-xs ${badgeToneClasses(b.botTone)}`}
                  style={{ left: b.x, top: b.y + b.halfH + 5 }}
                >
                  {b.botBadge}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import cytoscape, {
  type Core,
  type ElementDefinition,
  type LayoutOptions,
  type StylesheetCSS,
  type StylesheetStyle,
} from "cytoscape";
import { Expand, Focus, Minimize2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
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
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

interface NodeStyleColors {
  bg: string;
  border: string;
  text: string;
}

interface EdgeStyleColors {
  line: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
}

interface Palette {
  isDark: boolean;
  idle: NodeStyleColors;
  brand: NodeStyleColors;
  brandSolid: NodeStyleColors & { glow: string };
  current: NodeStyleColors & { glow: string };
  warn: NodeStyleColors;
  ok: NodeStyleColors;
  okSolid: NodeStyleColors;
  err: NodeStyleColors;
  errSolid: NodeStyleColors;
  black: NodeStyleColors;
  edgeIdle: EdgeStyleColors;
  edgeActive: EdgeStyleColors;
  edgeOk: EdgeStyleColors;
  edgeBrand: EdgeStyleColors;
  edgeErr: EdgeStyleColors;
  edgeDimLine: string;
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

const LIGHT_CY_PALETTE: Palette = {
  isDark: false,
  idle: { bg: "#ffffff", border: "#64748b", text: "#0f172a" },
  brand: { bg: "#ddd6fe", border: "#6d28d9", text: "#4c1d95" },
  brandSolid: { bg: "#6d28d9", border: "#4c1d95", text: "#ffffff", glow: "#6d28d9" },
  current: { bg: "#f59e0b", border: "#b45309", text: "#0f172a", glow: "#f59e0b" },
  warn: { bg: "#fde68a", border: "#d97706", text: "#78350f" },
  ok: { bg: "#bbf7d0", border: "#16a34a", text: "#14532d" },
  okSolid: { bg: "#16a34a", border: "#14532d", text: "#ffffff" },
  err: { bg: "#fecaca", border: "#dc2626", text: "#7f1d1d" },
  errSolid: { bg: "#dc2626", border: "#991b1b", text: "#ffffff" },
  black: { bg: "#cbd5e1", border: "#334155", text: "#0f172a" },
  edgeIdle: {
    line: "#64748b",
    pillBg: "#ffffff",
    pillBorder: "#64748b",
    pillText: "#0f172a",
  },
  edgeActive: {
    line: "#d97706",
    pillBg: "#fef3c7",
    pillBorder: "#d97706",
    pillText: "#78350f",
  },
  edgeOk: {
    line: "#16a34a",
    pillBg: "#dcfce7",
    pillBorder: "#16a34a",
    pillText: "#14532d",
  },
  edgeBrand: {
    line: "#6d28d9",
    pillBg: "#ede9fe",
    pillBorder: "#6d28d9",
    pillText: "#4c1d95",
  },
  edgeErr: {
    line: "#dc2626",
    pillBg: "#fee2e2",
    pillBorder: "#dc2626",
    pillText: "#7f1d1d",
  },
  edgeDimLine: "#94a3b8",
};

const DARK_CY_PALETTE: Palette = {
  isDark: true,
  idle: { bg: "#1e2636", border: "#64748b", text: "#f1f5f9" },
  brand: { bg: "#3b2273", border: "#a78bfa", text: "#ede9fe" },
  brandSolid: { bg: "#8b5cf6", border: "#c4b5fd", text: "#ffffff", glow: "#8b5cf6" },
  current: { bg: "#f59e0b", border: "#b45309", text: "#0f172a", glow: "#f59e0b" },
  warn: { bg: "#78350f", border: "#fbbf24", text: "#fef3c7" },
  ok: { bg: "#14532d", border: "#4ade80", text: "#dcfce7" },
  okSolid: { bg: "#16a34a", border: "#4ade80", text: "#ffffff" },
  err: { bg: "#7f1d1d", border: "#f87171", text: "#fee2e2" },
  errSolid: { bg: "#dc2626", border: "#f87171", text: "#ffffff" },
  black: { bg: "#334155", border: "#94a3b8", text: "#e2e8f0" },
  edgeIdle: {
    line: "#64748b",
    pillBg: "#141923",
    pillBorder: "#64748b",
    pillText: "#f1f5f9",
  },
  edgeActive: {
    line: "#f59e0b",
    pillBg: "#451a03",
    pillBorder: "#fbbf24",
    pillText: "#fef3c7",
  },
  edgeOk: {
    line: "#22c55e",
    pillBg: "#052e16",
    pillBorder: "#4ade80",
    pillText: "#dcfce7",
  },
  edgeBrand: {
    line: "#8b5cf6",
    pillBg: "#2e1d5c",
    pillBorder: "#a78bfa",
    pillText: "#ede9fe",
  },
  edgeErr: {
    line: "#ef4444",
    pillBg: "#450a0a",
    pillBorder: "#f87171",
    pillText: "#fee2e2",
  },
  edgeDimLine: "#475569",
};

function resolvePalette(resolvedTheme: ResolvedTheme): Palette {
  return resolvedTheme === "dark" ? DARK_CY_PALETTE : LIGHT_CY_PALETTE;
}

const AUTO_FIT_PADDING = 76;
const AUTO_FIT_MAX_ZOOM = 1.65;

function fitGraphToViewport(cy: Core) {
  if (cy.elements().length === 0) return;
  cy.fit(undefined, AUTO_FIT_PADDING);
  if (cy.zoom() > AUTO_FIT_MAX_ZOOM) {
    cy.zoom({
      level: AUTO_FIT_MAX_ZOOM,
      renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 },
    });
    cy.center();
  }
}

function buildCytoscapeStyle(p: Palette): (StylesheetStyle | StylesheetCSS)[] {
  return [
    {
      selector: "node",
      style: {
        width: 48,
        height: 48,
        shape: "ellipse",
        "background-color": p.idle.bg,
        "border-width": 2.5,
        "border-color": p.idle.border,
        label: "data(label)",
        color: p.idle.text,
        "font-family": '"Inter", "Be Vietnam Pro", system-ui, sans-serif',
        "font-size": 16,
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
        "background-color": p.current.bg,
        "border-color": p.current.border,
        "border-width": 3.5,
        color: p.current.text,
        "font-weight": 800,
        "overlay-color": p.current.glow,
        "overlay-padding": 9,
        "overlay-opacity": 0.32,
        "z-index": 30,
      },
    },
    {
      selector: 'node[state = "selected"]',
      style: {
        "background-color": p.brandSolid.bg,
        "border-color": p.brandSolid.border,
        "border-width": 3.4,
        color: p.brandSolid.text,
        "font-weight": 800,
        "overlay-color": p.brandSolid.glow,
        "overlay-padding": 10,
        "overlay-opacity": 0.34,
        "z-index": 30,
      },
    },
    {
      selector: 'node[state = "queued"], node[state = "brand"]',
      style: {
        "background-color": p.brand.bg,
        "border-color": p.brand.border,
        "border-width": 3.2,
        color: p.brand.text,
      },
    },
    {
      selector: 'node[state = "brand-solid"]',
      style: {
        "background-color": p.brandSolid.bg,
        "border-color": p.brandSolid.border,
        "border-width": 3.2,
        color: p.brandSolid.text,
        "overlay-color": p.brandSolid.glow,
        "overlay-padding": 6,
        "overlay-opacity": 0.22,
        "z-index": 15,
      },
    },
    {
      selector: 'node[state = "ok"], node[state = "visited"], node[state = "blue"]',
      style: {
        "background-color": p.ok.bg,
        "border-color": p.ok.border,
        "border-width": 3.2,
        color: p.ok.text,
      },
    },
    {
      selector: 'node[state = "ok-solid"]',
      style: {
        "background-color": p.okSolid.bg,
        "border-color": p.okSolid.border,
        "border-width": 3.2,
        color: p.okSolid.text,
      },
    },
    {
      selector: 'node[state = "warn"], node[state = "gray"]',
      style: {
        "background-color": p.warn.bg,
        "border-color": p.warn.border,
        "border-width": 3.2,
        color: p.warn.text,
      },
    },
    {
      selector: 'node[state = "err"], node[state = "red"]',
      style: {
        "background-color": p.err.bg,
        "border-color": p.err.border,
        "border-width": 3.2,
        color: p.err.text,
      },
    },
    {
      selector: 'node[state = "err-solid"]',
      style: {
        "background-color": p.errSolid.bg,
        "border-color": p.errSolid.border,
        "border-width": 3.2,
        color: p.errSolid.text,
      },
    },
    {
      selector: 'node[state = "black"]',
      style: {
        "background-color": p.black.bg,
        "border-color": p.black.border,
        "border-width": 3,
        color: p.black.text,
      },
    },
    {
      selector: "edge",
      style: {
        width: 2.6,
        "line-color": p.edgeIdle.line,
        "target-arrow-color": p.edgeIdle.line,
        "target-arrow-shape": "none",
        "arrow-scale": 1.3,
        "curve-style": "bezier",
        "control-point-step-size": 44,
        "loop-direction": "0deg",
        "loop-sweep": "-58deg",
        "font-family": '"JetBrains Mono", ui-monospace, monospace',
        "font-size": 13.5,
        "font-weight": 700,
        color: p.edgeIdle.pillText,
        "text-background-color": p.edgeIdle.pillBg,
        "text-background-opacity": 1,
        "text-background-shape": "roundrectangle",
        "text-background-padding": "5px",
        "text-border-width": 1.6,
        "text-border-opacity": 1,
        "text-border-color": p.edgeIdle.pillBorder,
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
        width: 4.2,
        "line-color": p.edgeActive.line,
        "target-arrow-color": p.edgeActive.line,
        color: p.edgeActive.pillText,
        "text-background-color": p.edgeActive.pillBg,
        "text-border-color": p.edgeActive.pillBorder,
        "z-index": 20,
      },
    },
    {
      selector: 'edge[state = "tree"], edge[state = "ok"]',
      style: {
        width: 3.8,
        "line-color": p.edgeOk.line,
        "target-arrow-color": p.edgeOk.line,
        color: p.edgeOk.pillText,
        "text-background-color": p.edgeOk.pillBg,
        "text-border-color": p.edgeOk.pillBorder,
        "z-index": 15,
      },
    },
    {
      selector: 'edge[state = "brand"]',
      style: {
        width: 3.6,
        "line-color": p.edgeBrand.line,
        "target-arrow-color": p.edgeBrand.line,
        color: p.edgeBrand.pillText,
        "text-background-color": p.edgeBrand.pillBg,
        "text-border-color": p.edgeBrand.pillBorder,
        "z-index": 10,
      },
    },
    {
      selector: 'edge[state = "err"]',
      style: {
        width: 3.8,
        "line-color": p.edgeErr.line,
        "target-arrow-color": p.edgeErr.line,
        color: p.edgeErr.pillText,
        "text-background-color": p.edgeErr.pillBg,
        "text-border-color": p.edgeErr.pillBorder,
        "z-index": 25,
      },
    },
    {
      selector: 'edge[state = "dim"]',
      style: {
        width: 2,
        "line-color": p.edgeDimLine,
        "target-arrow-color": p.edgeDimLine,
        "line-style": "dashed",
        opacity: 0.48,
      },
    },
  ];
}

function buildLayoutOptions(layoutName: GraphLayoutName, directed: boolean): LayoutOptions {
  if (layoutName === "circle") {
    return {
      name: "circle",
      padding: 68,
      animate: true,
      animationDuration: 260,
      avoidOverlap: true,
    };
  }
  if (layoutName === "breadthfirst") {
    return {
      name: "breadthfirst",
      directed,
      padding: 68,
      spacingFactor: 1.2,
      animate: true,
      animationDuration: 260,
      avoidOverlap: true,
    };
  }
  if (layoutName === "cose") {
    return {
      name: "cose",
      padding: 68,
      animate: false,
      nodeOverlap: 32,
      idealEdgeLength: () => 125,
      nodeRepulsion: () => 6800,
    };
  }
  return {
    name: "preset",
    padding: AUTO_FIT_PADDING,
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
      return "bg-[var(--brand-soft)] text-[var(--brand)] border-[var(--brand)]";
    case "ok":
      return "bg-[var(--ok-soft)] text-[var(--ok)] border-[var(--ok)]";
    case "warn":
      return "bg-[var(--warn-soft)] text-[var(--warn)] border-[var(--warn)]";
    case "err":
      return "bg-[var(--err-soft)] text-[var(--err)] border-[var(--err)]";
    default:
      return "bg-[var(--surface)] text-[var(--text)] border-[var(--border-strong)]";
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
  isFullscreen = false,
  onToggleFullscreen,
}: CytoscapeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cyRef = useRef<Core | null>(null);
  const nodesRef = useRef<GraphNodeSnapshot[]>(nodes);
  const onNodeTapRef = useRef(onNodeTap);
  const prevGraphKeyRef = useRef<string | null>(null);
  const prevLayoutRef = useRef<GraphLayoutName>(layoutName);
  const prevFullscreenRef = useRef<boolean>(isFullscreen);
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

    const palette = resolvePalette(resolvedTheme);
    const cy = cytoscape({
      container,
      elements: [],
      style: buildCytoscapeStyle(palette),
      minZoom: 0.4,
      maxZoom: 2.6,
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
            fitGraphToViewport(cy);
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
    if (!cy || cy.destroyed()) return;
    const palette = resolvePalette(resolvedTheme);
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
        fitGraphToViewport(cy);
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
        fitGraphToViewport(cy);
      } else {
        cy.layout(buildLayoutOptions(layoutName, directed)).run();
      }
    }

    scheduleBadgeSync();
  }, [nodes, edges, directed, graphKey, layoutName, scheduleBadgeSync]);

  // 4. Re-resize and re-fit smoothly when toggling fullscreen
  useEffect(() => {
    if (prevFullscreenRef.current === isFullscreen) return;
    prevFullscreenRef.current = isFullscreen;
    const cy = cyRef.current;
    if (!cy || cy.destroyed()) return;
    const id = window.requestAnimationFrame(() => {
      if (!cy.destroyed()) {
        cy.resize();
        fitGraphToViewport(cy);
        scheduleBadgeSync();
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [isFullscreen, scheduleBadgeSync]);

  const handleZoom = (factor: number) => {
    const cy = cyRef.current;
    if (!cy || cy.destroyed()) return;
    const nextZoom = Math.min(2.6, Math.max(0.4, cy.zoom() * factor));
    cy.zoom({
      level: nextZoom,
      renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 },
    });
  };

  const handleFit = () => {
    const cy = cyRef.current;
    if (!cy || cy.destroyed()) return;
    fitGraphToViewport(cy);
    scheduleBadgeSync();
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
    fitGraphToViewport(cy);
    scheduleBadgeSync();
  };

  return (
    <div className="flex flex-col">
      {/* Stage Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border)] bg-[var(--surface-alt)] px-4 py-2.5 text-[13px]">
        <div className="flex flex-wrap items-center gap-2 font-semibold text-[var(--text)]">
          {stageHeaderLeft}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {stageHeaderRight}
          <label className="inline-flex items-center gap-1 text-[var(--text)]">
            <span className="sr-only">Bố cục đồ thị</span>
            <select
              aria-label="Chọn bố cục đồ thị"
              value={layoutName}
              onChange={(e) => onLayoutChange(e.target.value as GraphLayoutName)}
              className="h-8 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-[13px] font-medium text-[var(--text)] shadow-2xs"
            >
              {LAYOUT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  Bố cục: {opt.label}
                </option>
              ))}
            </select>
          </label>
          <div className="inline-flex items-center overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xs">
            <button
              type="button"
              onClick={() => handleZoom(1.18)}
              className="inline-flex h-8 w-8 items-center justify-center text-[var(--text)] transition-colors hover:bg-[var(--brand-soft)] hover:text-[var(--brand)] cursor-pointer"
              title="Phóng to"
              aria-label="Phóng to"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(0.84)}
              className="inline-flex h-8 w-8 items-center justify-center border-l border-[var(--border)] text-[var(--text)] transition-colors hover:bg-[var(--brand-soft)] hover:text-[var(--brand)] cursor-pointer"
              title="Thu nhỏ"
              aria-label="Thu nhỏ"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleFit}
              className="inline-flex h-8 w-8 items-center justify-center border-l border-[var(--border)] text-[var(--text)] transition-colors hover:bg-[var(--brand-soft)] hover:text-[var(--brand)] cursor-pointer"
              title="Vừa khung"
              aria-label="Vừa khung"
            >
              <Focus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleResetLayout}
              className="inline-flex h-8 w-8 items-center justify-center border-l border-[var(--border)] text-[var(--text)] transition-colors hover:bg-[var(--brand-soft)] hover:text-[var(--brand)] cursor-pointer"
              title="Đặt lại vị trí đỉnh"
              aria-label="Đặt lại vị trí đỉnh"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-pressed={isFullscreen}
              className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                isFullscreen
                  ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-on)] shadow-sm"
                  : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] shadow-2xs hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
              }`}
              title={isFullscreen ? "Thu gọn khỏi toàn màn hình (Esc)" : "Mở rộng toàn màn hình"}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>Thu gọn</span>
                </>
              ) : (
                <>
                  <Expand className="h-3.5 w-3.5" />
                  <span>Mở rộng toàn màn hình</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Interactive Cytoscape Canvas + Synced Badges */}
      <div
        className={`relative w-full overflow-hidden bg-[var(--surface)] ${
          isFullscreen ? "h-[calc(100vh-250px)] min-h-[560px]" : "h-[520px] xl:h-[600px]"
        }`}
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in srgb, var(--border-strong) 45%, transparent) 1.1px, transparent 1.1px)",
          backgroundSize: "22px 22px",
        }}
      >
        <div
          ref={containerRef}
          className={`h-full w-full ${interactive ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`}
          aria-label="Khung vẽ đồ thị tương tác Cytoscape"
        />

        {/* Min-Cut (S, T) Overlay Chip Bar */}
        {cutOverlay && (
          <div className="pointer-events-none absolute inset-x-3.5 top-3 flex flex-wrap items-center justify-between gap-2 rounded-md border-[1.5px] border-[var(--err)] bg-[var(--surface)] px-3.5 py-2 text-[13px] shadow-md">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[var(--brand)]">
                S = {"{"}
                {cutOverlay.sNodes.join(", ")}
                {"}"}
              </span>
              <span className="text-[var(--border-strong)]">|</span>
              <span className="font-bold text-[var(--err)]">
                T = {"{"}
                {cutOverlay.tNodes.join(", ")}
                {"}"}
              </span>
            </div>
            <div className="font-mono font-bold text-[var(--err)]">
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
                  className={`absolute -translate-x-1/2 -translate-y-full rounded-md border-[1.5px] px-2 py-0.5 font-mono text-[12px] font-bold leading-tight tracking-tight whitespace-nowrap shadow-sm ${badgeToneClasses(b.topTone)}`}
                  style={{ left: b.x, top: b.y - b.halfH - 8 }}
                >
                  {b.topBadge}
                </div>
              )}
              {b.botBadge && (
                <div
                  className={`absolute -translate-x-1/2 rounded-md border-[1.5px] px-2 py-0.5 font-mono text-[12px] font-bold leading-tight tracking-tight whitespace-nowrap shadow-sm ${badgeToneClasses(b.botTone)}`}
                  style={{ left: b.x, top: b.y + b.halfH + 8 }}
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

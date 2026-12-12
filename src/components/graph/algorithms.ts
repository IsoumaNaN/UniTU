/**
 * UniTU v2 — CT175 Graph Algorithm Step Generators & Moodle Input Parser
 * Pure TypeScript (zero DOM/Cytoscape dependencies) for clean UI rendering & Vitest testing.
 *
 * Covers all 10 algorithm modes + Live Representation Lab metadata:
 *  - bfs, dfs (rec | stack), color (cycle | bipartite), tarjan,
 *    dijkstra, bellman (neg | negcycle), topo, cpm, mst (kruskal | prim), maxflow
 */

export type GraphVizMode =
  | "repr"
  | "bfs"
  | "dfs"
  | "color"
  | "tarjan"
  | "dijkstra"
  | "bellman"
  | "topo"
  | "cpm"
  | "mst"
  | "maxflow";

export type AlgoVizMode = Exclude<GraphVizMode, "repr">;

export type DfsVariant = "rec" | "stack";
export type ColorVariant = "cycle" | "bipartite";
export type BellmanVariant = "neg" | "negcycle";
export type MstVariant = "kruskal" | "prim";
export type AlgoVariant = DfsVariant | ColorVariant | BellmanVariant | MstVariant;

export type NodeVisualState =
  | "idle"
  | "current"
  | "queued"
  | "brand"
  | "brand-solid"
  | "ok"
  | "ok-solid"
  | "warn"
  | "err"
  | "err-solid"
  | "black"
  | "selected";

export type EdgeVisualState = "idle" | "active" | "tree" | "ok" | "brand" | "err" | "dim";
export type ToneKind = "idle" | "muted" | "brand" | "ok" | "warn" | "err";

export interface GraphNodeSnapshot {
  id: string;
  label: string;
  x: number;
  y: number;
  state: NodeVisualState;
  topBadge?: string;
  botBadge?: string;
  topTone?: ToneKind;
  botTone?: ToneKind;
}

export interface GraphEdgeSnapshot {
  id: string;
  u: string;
  v: string;
  label?: string;
  state: EdgeVisualState;
  directed?: boolean;
  dashed?: boolean;
  bend?: number;
}

export interface LegendItem {
  tone: ToneKind;
  text: string;
}

export interface VarItem {
  name: string;
  val: string;
}

export interface CutOverlayInfo {
  sNodes: string[];
  tNodes: string[];
  cutEdges: string[];
  cutCapacity: number;
}

export interface AlgoStep {
  nodes: GraphNodeSnapshot[];
  edges: GraphEdgeSnapshot[];
  directed: boolean;
  msg: string;
  line: number;
  vars: VarItem[];
  legend: LegendItem[];
  cutOverlay?: CutOverlayInfo;
}

export interface AlgoResultMeta {
  order?: number[];
  parent?: number[];
  hasCycle?: boolean;
  isBipartite?: boolean;
  sccs?: number[][];
  pi?: number[];
  shortestPath?: number[];
  hasNegativeCycle?: boolean;
  topoOrder?: number[];
  rank?: number[];
  candySum?: number;
  cpmT?: Record<string, number>;
  cpmLateT?: Record<string, number>;
  criticalNodes?: string[];
  mstWeight?: number;
  mstEdges?: [number, number, number][];
  maxFlow?: number;
  minCutS?: number[];
  minCutT?: number[];
  minCutCapacity?: number;
}

export interface AlgoRunResult {
  mode: AlgoVizMode;
  variant?: string;
  title: string;
  directed: boolean;
  weighted: boolean;
  code: string[];
  steps: AlgoStep[];
  meta: AlgoResultMeta;
}

export interface CustomGraphNodePos {
  id: number;
  x: number;
  y: number;
}

export interface CustomGraphEdge {
  u: number;
  v: number;
  w: number;
}

export interface CustomGraphInput {
  n: number;
  m: number;
  directed: boolean;
  weighted: boolean;
  edges: CustomGraphEdge[];
  nodes: CustomGraphNodePos[];
}

export interface ParseCustomGraphOptions {
  directed?: boolean;
  weighted?: boolean;
  maxNodes?: number;
  maxEdges?: number;
}

export type ParseCustomGraphResult =
  | { ok: true; graph: CustomGraphInput; warnings: string[] }
  | { ok: false; error: string };

export interface ModeVariantMeta {
  id: string;
  label: string;
}

export interface GraphVizModeMeta {
  id: GraphVizMode;
  label: string;
  shortLabel: string;
  sub?: ModeVariantMeta[];
  supportsCustom: boolean;
}

export const GRAPH_VIZ_MODES: GraphVizModeMeta[] = [
  { id: "repr", label: "1. Biểu diễn sống", shortLabel: "Biểu diễn", supportsCustom: false },
  { id: "bfs", label: "2. BFS (Queue)", shortLabel: "BFS", supportsCustom: true },
  {
    id: "dfs",
    label: "3. DFS (Đệ quy / Stack)",
    shortLabel: "DFS",
    sub: [
      { id: "rec", label: "Đệ quy (1→n)" },
      { id: "stack", label: "Stack (đẩy 1→n)" },
    ],
    supportsCustom: true,
  },
  {
    id: "color",
    label: "4. Chu trình & Phân đôi",
    shortLabel: "Tô màu",
    sub: [
      { id: "cycle", label: "3 màu Chu trình" },
      { id: "bipartite", label: "2 màu Phân đôi" },
    ],
    supportsCustom: true,
  },
  { id: "tarjan", label: "5. Tarjan (SCC)", shortLabel: "Tarjan", supportsCustom: true },
  { id: "dijkstra", label: "6. Moore–Dijkstra", shortLabel: "Dijkstra", supportsCustom: true },
  {
    id: "bellman",
    label: "7. Bellman–Ford",
    shortLabel: "Bellman–Ford",
    sub: [
      { id: "neg", label: "Cạnh âm hợp lệ" },
      { id: "negcycle", label: "Bắt Chu trình âm" },
    ],
    supportsCustom: true,
  },
  { id: "topo", label: "8. Topo & Xếp hạng", shortLabel: "Topo / Rank", supportsCustom: true },
  { id: "cpm", label: "9. Quản lý dự án CPM", shortLabel: "CPM", supportsCustom: false },
  {
    id: "mst",
    label: "10. Kruskal & Prim",
    shortLabel: "MST",
    sub: [
      { id: "kruskal", label: "Kruskal (DSU)" },
      { id: "prim", label: "Prim (pi/p)" },
    ],
    supportsCustom: true,
  },
  { id: "maxflow", label: "11. Ford–Fulkerson", shortLabel: "Max Flow", supportsCustom: true },
];

export const INF = 999999;

/* ============================================================================
   MODE 1: LIVE GRAPH REPRESENTATION LAB PRESETS
   ============================================================================ */

export type LabPreset = "simple" | "loop" | "directed" | "k4" | "clear";

export interface LabNodeDef {
  id: number;
  x: number;
  y: number;
}

export const LAB_NODES: LabNodeDef[] = [
  { id: 1, x: 140, y: 78 },
  { id: 2, x: 350, y: 58 },
  { id: 3, x: 540, y: 120 },
  { id: 4, x: 430, y: 248 },
  { id: 5, x: 195, y: 238 },
];

export function createEmptyMatrix(n = 5): number[][] {
  return Array.from({ length: n + 1 }, () => Array<number>(n + 1).fill(0));
}

export function createLabMatrixFromPreset(preset: LabPreset): {
  directed: boolean;
  adj: number[][];
} {
  const n = LAB_NODES.length;
  const adj = createEmptyMatrix(n);
  let directed = false;
  const add = (u: number, v: number) => {
    adj[u][v] = 1;
    if (!directed && u !== v) adj[v][u] = 1;
  };

  if (preset === "simple") {
    directed = false;
    [
      [1, 2],
      [1, 5],
      [2, 3],
      [2, 5],
      [3, 4],
      [4, 5],
    ].forEach(([u, v]) => add(u, v));
  } else if (preset === "loop") {
    directed = false;
    [
      [1, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 1],
    ].forEach(([u, v]) => add(u, v));
  } else if (preset === "directed") {
    directed = true;
    [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 2],
      [1, 5],
      [5, 4],
    ].forEach(([u, v]) => add(u, v));
  } else if (preset === "k4") {
    directed = false;
    for (let i = 1; i <= 4; i++) {
      for (let j = i + 1; j <= 4; j++) add(i, j);
    }
  }
  return { directed, adj };
}

/* ============================================================================
   CUSTOM GRAPH PARSER (MOODLE CT175 FORMAT: `n m` + m lines of `u v [w]`)
   ============================================================================ */

export function computeCircularPositions(n: number): CustomGraphNodePos[] {
  const cx = 340;
  const cy = 165;
  if (n <= 1) return [{ id: 1, x: cx, y: cy }];
  const rx = n <= 6 ? 225 : Math.min(285, 185 + n * 10);
  const ry = n <= 6 ? 112 : Math.min(165, 92 + n * 6);
  const nodes: CustomGraphNodePos[] = [];
  for (let i = 0; i < n; i++) {
    // Start at left (PI) and sweep clockwise so vertex 1 sits naturally on the left
    const angle = Math.PI + (2 * Math.PI * i) / n;
    nodes.push({
      id: i + 1,
      x: Math.round(cx + rx * Math.cos(angle)),
      y: Math.round(cy + ry * Math.sin(angle)),
    });
  }
  return nodes;
}

export function parseCustomGraphInput(
  text: string,
  options: ParseCustomGraphOptions = {},
): ParseCustomGraphResult {
  const directed = options.directed ?? false;
  const weighted = options.weighted ?? false;
  const maxNodes = options.maxNodes ?? 24;
  const maxEdges = options.maxEdges ?? 200;

  const rawLines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/(\/\/|#).*$/, "").trim())
    .filter((line) => line.length > 0);

  if (rawLines.length === 0) {
    return {
      ok: false,
      error: "Ô nhập đang trống. Hãy nhập dòng đầu 'n m', theo sau là m dòng cung 'u v" + (weighted ? " w" : "") + "'.",
    };
  }

  const headerParts = rawLines[0].split(/\s+/);
  if (headerParts.length < 2) {
    return {
      ok: false,
      error: `Dòng 1 không hợp lệ ("${rawLines[0]}"): cần 2 số nguyên n (số đỉnh) và m (số cung).`,
    };
  }

  const n = Number(headerParts[0]);
  const m = Number(headerParts[1]);

  if (!Number.isInteger(n) || !Number.isInteger(m)) {
    return {
      ok: false,
      error: `Dòng 1: n="${headerParts[0]}", m="${headerParts[1]}" phải là số nguyên.`,
    };
  }
  if (n < 1 || n > maxNodes) {
    return {
      ok: false,
      error: `Số đỉnh n = ${n} nằm ngoài phạm vi hỗ trợ (1..${maxNodes}).`,
    };
  }
  if (m < 0 || m > maxEdges) {
    return {
      ok: false,
      error: `Số cung m = ${m} nằm ngoài phạm vi hỗ trợ (0..${maxEdges}).`,
    };
  }

  const edgeLines = rawLines.slice(1);
  if (edgeLines.length < m) {
    return {
      ok: false,
      error: `Thiếu dòng cung: khai báo m = ${m} nhưng chỉ có ${edgeLines.length} dòng dữ liệu.`,
    };
  }

  const warnings: string[] = [];
  if (edgeLines.length > m) {
    warnings.push(
      `Đã đọc đúng ${m} cung đầu tiên (bỏ qua ${edgeLines.length - m} dòng dư phía sau).`,
    );
  }

  const edges: CustomGraphEdge[] = [];
  let ignoredExtraWeight = false;

  for (let i = 0; i < m; i++) {
    const lineNum = i + 2;
    const parts = edgeLines[i].split(/\s+/);
    if (weighted && parts.length < 3) {
      return {
        ok: false,
        error: `Dòng ${lineNum} ("${edgeLines[i]}"): chế độ có trọng số cần đủ 3 số 'u v w'.`,
      };
    }
    if (!weighted && parts.length < 2) {
      return {
        ok: false,
        error: `Dòng ${lineNum} ("${edgeLines[i]}"): cần ít nhất 2 số nguyên 'u v'.`,
      };
    }

    const u = Number(parts[0]);
    const v = Number(parts[1]);
    if (!Number.isInteger(u) || !Number.isInteger(v)) {
      return {
        ok: false,
        error: `Dòng ${lineNum}: đỉnh u="${parts[0]}", v="${parts[1]}" phải là số nguyên.`,
      };
    }
    if (u < 1 || u > n || v < 1 || v > n) {
      return {
        ok: false,
        error: `Dòng ${lineNum}: đỉnh (${u}, ${v}) nằm ngoài phạm vi 1..${n}.`,
      };
    }

    let w = 1;
    if (weighted) {
      const parsedW = Number(parts[2]);
      if (!Number.isFinite(parsedW)) {
        return {
          ok: false,
          error: `Dòng ${lineNum}: trọng số w="${parts[2]}" không phải số hợp lệ.`,
        };
      }
      w = parsedW;
    } else if (parts.length >= 3) {
      ignoredExtraWeight = true;
    }

    edges.push({ u, v, w });
  }

  if (ignoredExtraWeight) {
    warnings.push("Chế độ không trọng số: cột trọng số thứ 3 đã được tự động bỏ qua.");
  }

  return {
    ok: true,
    graph: {
      n,
      m,
      directed,
      weighted,
      edges,
      nodes: computeCircularPositions(n),
    },
    warnings,
  };
}

export function getModeGraphConfig(
  mode: AlgoVizMode,
  variant?: string,
): { directed: boolean; weighted: boolean; hasStart: boolean; hasTarget: boolean } {
  switch (mode) {
    case "bfs":
    case "dfs":
      return { directed: false, weighted: false, hasStart: true, hasTarget: false };
    case "color":
      return {
        directed: (variant ?? "cycle") === "cycle",
        weighted: false,
        hasStart: false,
        hasTarget: false,
      };
    case "tarjan":
      return { directed: true, weighted: false, hasStart: false, hasTarget: false };
    case "dijkstra":
      return { directed: true, weighted: true, hasStart: true, hasTarget: true };
    case "bellman":
      return { directed: true, weighted: true, hasStart: true, hasTarget: false };
    case "topo":
      return { directed: true, weighted: false, hasStart: false, hasTarget: false };
    case "cpm":
      return { directed: true, weighted: false, hasStart: false, hasTarget: false };
    case "mst":
      return {
        directed: false,
        weighted: true,
        hasStart: (variant ?? "kruskal") === "prim",
        hasTarget: false,
      };
    case "maxflow":
      return { directed: true, weighted: true, hasStart: true, hasTarget: true };
  }
}

export function getDefaultCustomInputText(mode: AlgoVizMode, variant?: string): string {
  switch (mode) {
    case "bfs":
    case "dfs":
      return "7 9\n1 2\n1 3\n2 3\n2 4\n2 5\n3 6\n4 7\n5 7\n6 7";
    case "color":
      return (variant ?? "cycle") === "cycle"
        ? "5 6\n1 2\n1 5\n2 3\n3 4\n5 4\n4 2"
        : "6 6\n1 2\n1 3\n2 4\n3 5\n4 5\n4 6";
    case "tarjan":
      return "6 7\n1 2\n2 3\n3 1\n2 4\n4 5\n5 4\n5 6";
    case "dijkstra":
      return "6 8\n1 2 2\n1 3 5\n2 3 1\n2 4 7\n3 5 3\n5 4 1\n4 6 2\n5 6 6";
    case "bellman":
      return (variant ?? "neg") === "negcycle"
        ? "4 4\n1 2 2\n2 3 1\n3 4 -4\n4 2 2"
        : "4 5\n1 2 4\n1 3 5\n3 2 -4\n2 4 2\n3 4 6";
    case "topo":
      return "6 6\n1 3\n2 3\n2 4\n3 5\n4 5\n5 6";
    case "mst":
      return "6 8\n2 3 1\n1 2 2\n4 5 2\n3 5 3\n4 6 4\n1 3 6\n2 4 7\n5 6 8";
    case "maxflow":
      return "6 8\n1 2 10\n1 3 8\n2 3 4\n2 4 7\n3 5 8\n5 4 5\n4 6 10\n5 6 9";
    case "cpm":
      return "";
  }
}

export function supportsCustomGraph(mode: GraphVizMode): boolean {
  return GRAPH_VIZ_MODES.find((m) => m.id === mode)?.supportsCustom ?? false;
}

/* ============================================================================
   INTERNAL HELPERS
   ============================================================================ */

function clampVertex(v: number | undefined, n: number, fallback: number): number {
  if (v == null || !Number.isInteger(v)) return fallback;
  if (v < 1) return 1;
  if (v > n) return n;
  return v;
}

function fmtInf(x: number): string {
  return x >= INF ? "∞" : String(x);
}

function formatRangeArray(n: number, fn: (i: number) => string): string {
  return Array.from({ length: n }, (_, idx) => `${idx + 1}:${fn(idx + 1)}`).join(" · ");
}

function uniqueSortedAdj(
  n: number,
  edges: { u: number; v: number }[],
  directed: boolean,
): number[][] {
  const sets = Array.from({ length: n + 1 }, () => new Set<number>());
  for (const { u, v } of edges) {
    sets[u].add(v);
    if (!directed) sets[v].add(u);
  }
  return sets.map((s) => Array.from(s).sort((a, b) => a - b));
}

function edgeMatchesUndirected(
  active: [number, number] | null,
  u: number,
  v: number,
  directed: boolean,
): boolean {
  if (!active) return false;
  if (active[0] === u && active[1] === v) return true;
  if (!directed && active[0] === v && active[1] === u) return true;
  return false;
}

/* ============================================================================
   SHARED DEFAULT TRAVERSAL GRAPH (BFS & DFS)
   ============================================================================ */

const TRAV_NODES: CustomGraphNodePos[] = [
  { id: 1, x: 110, y: 155 },
  { id: 2, x: 250, y: 74 },
  { id: 3, x: 250, y: 236 },
  { id: 4, x: 420, y: 58 },
  { id: 5, x: 420, y: 155 },
  { id: 6, x: 420, y: 252 },
  { id: 7, x: 585, y: 155 },
];

const TRAV_EDGES: CustomGraphEdge[] = [
  { u: 1, v: 2, w: 1 },
  { u: 1, v: 3, w: 1 },
  { u: 2, v: 3, w: 1 },
  { u: 2, v: 4, w: 1 },
  { u: 2, v: 5, w: 1 },
  { u: 3, v: 6, w: 1 },
  { u: 4, v: 7, w: 1 },
  { u: 5, v: 7, w: 1 },
  { u: 6, v: 7, w: 1 },
];

/* ============================================================================
   2. BFS (QUEUE FIFO + TREE EDGES parent[])
   ============================================================================ */

export function buildBfsSteps(custom?: CustomGraphInput, startVertex?: number): AlgoRunResult {
  const n = custom ? custom.n : 7;
  const directed = custom ? custom.directed : false;
  const nodesPos = custom ? custom.nodes : TRAV_NODES;
  const edgesRaw = custom ? custom.edges : TRAV_EDGES;
  const s = clampVertex(startVertex, n, 1);

  const adj = uniqueSortedAdj(n, edgesRaw, directed);
  const mark = Array<number>(n + 1).fill(0);
  const parent = Array<number>(n + 1).fill(-1);
  const q: number[] = [];
  const order: number[] = [];
  const treeSet = new Set<string>();
  const steps: AlgoStep[] = [];

  const legend: LegendItem[] = [
    { tone: "warn", text: "Đang xử lý u" },
    { tone: "brand", text: "Đang chờ trong Queue" },
    { tone: "ok", text: "Đã duyệt xong & Cạnh cây duyệt" },
  ];

  const snap = (cur: number | null, activeEdge: [number, number] | null, msg: string, line: number) => {
    const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => {
      let state: NodeVisualState = "idle";
      if (nd.id === cur) state = "current";
      else if (order.includes(nd.id)) state = "ok";
      else if (q.includes(nd.id)) state = "queued";
      return {
        id: String(nd.id),
        label: String(nd.id),
        x: nd.x,
        y: nd.y,
        state,
        botBadge: parent[nd.id] !== -1 ? (nd.id === s ? "gốc (p=0)" : `p=${parent[nd.id]}`) : undefined,
        botTone: nd.id === s ? "brand" : "muted",
      };
    });

    const edges: GraphEdgeSnapshot[] = edgesRaw.map(({ u, v }, idx) => {
      const k1 = `${u}-${v}`;
      const k2 = `${v}-${u}`;
      let state: EdgeVisualState = "idle";
      if (edgeMatchesUndirected(activeEdge, u, v, directed)) state = "active";
      else if (treeSet.has(k1) || (!directed && treeSet.has(k2))) state = "tree";
      return { id: `e-${idx}`, u: String(u), v: String(v), state, directed };
    });

    steps.push({
      nodes,
      edges,
      directed,
      msg,
      line,
      legend,
      vars: [
        { name: "Queue (FIFO)", val: q.length ? `[ ${q.join(", ")} ]` : "[ rỗng ]" },
        { name: "Thứ tự duyệt", val: order.length ? order.join(" → ") : "—" },
        { name: "Mảng parent[]", val: formatRangeArray(n, (i) => String(parent[i])) },
      ],
    });
  };

  q.push(s);
  mark[s] = 1;
  parent[s] = 0;
  snap(null, null, `Khởi tạo BFS từ đỉnh ${s}: đánh dấu mark[${s}] = 1, parent[${s}] = 0 và đưa ${s} vào Queue.`, 1);

  while (q.length > 0) {
    const u = q.shift()!;
    order.push(u);
    snap(u, null, `Lấy đỉnh đầu hàng đợi u = ${u} ra duyệt (FIFO). In ra ${u}.`, 3);
    for (const v of adj[u]) {
      if (!mark[v]) {
        mark[v] = 1;
        parent[v] = u;
        q.push(v);
        treeSet.add(`${u}-${v}`);
        snap(
          u,
          [u, v],
          `Đỉnh kề v = ${v} chưa duyệt → đánh dấu mark[${v}] = 1, gán parent[${v}] = ${u} và đẩy ${v} vào cuối Queue.`,
          5,
        );
      } else {
        snap(
          u,
          [u, v],
          `Xét đỉnh kề v = ${v}: mark[${v}] == 1 (đã thăm hoặc đã trong Queue) → bỏ qua.`,
          4,
        );
      }
    }
  }

  const unvisited = Array.from({ length: n }, (_, i) => i + 1).filter((i) => !mark[i]);
  const extraNote = unvisited.length
    ? ` (Còn ${unvisited.length} đỉnh không tới được từ ${s}: ${unvisited.join(", ")}.)`
    : "";
  snap(null, null, `Queue rỗng → kết thúc BFS! Thứ tự duyệt: ${order.join(" → ")}.${extraNote}`, 7);

  return {
    mode: "bfs",
    title: `BFS — Duyệt theo chiều rộng từ đỉnh ${s} (Hàng đợi Queue)`,
    directed,
    weighted: false,
    code: [
      "1: enqueue(&Q, s); mark[s] = 1; parent[s] = 0;",
      "2: while (!empty(&Q)) {",
      '3:     int u = front(&Q); dequeue(&Q); printf("%d\\n", u);',
      "4:     for (int v = 1; v <= G->n; v++) if (G->A[u][v] > 0 && !mark[v]) {",
      "5:         mark[v] = 1; parent[v] = u; enqueue(&Q, v);",
      "6:     }",
      "7: }",
    ],
    steps,
    meta: {
      order,
      parent,
    },
  };
}

/* ============================================================================
   3. DFS (VARIANT rec: Đệ quy 1→n vs VARIANT stack: Stack đẩy 1→n)
   ============================================================================ */

export function buildDfsSteps(
  variant: DfsVariant = "rec",
  custom?: CustomGraphInput,
  startVertex?: number,
): AlgoRunResult {
  const n = custom ? custom.n : 7;
  const directed = custom ? custom.directed : false;
  const nodesPos = custom ? custom.nodes : TRAV_NODES;
  const edgesRaw = custom ? custom.edges : TRAV_EDGES;
  const s = clampVertex(startVertex, n, 1);

  const adj = uniqueSortedAdj(n, edgesRaw, directed);
  const mark = Array<number>(n + 1).fill(0);
  const parent = Array<number>(n + 1).fill(-1);
  const order: number[] = [];
  const treeSet = new Set<string>();
  const steps: AlgoStep[] = [];

  if (variant === "rec") {
    const callStack: number[] = [];
    const legend: LegendItem[] = [
      { tone: "warn", text: "Đỉnh u đang chạy" },
      { tone: "brand", text: "Đang mở trên Call Stack" },
      { tone: "ok", text: "Đã xong nhánh" },
    ];

    const snap = (cur: number | null, activeEdge: [number, number] | null, msg: string, line: number) => {
      const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => {
        let state: NodeVisualState = "idle";
        if (nd.id === cur) state = "current";
        else if (callStack.includes(nd.id)) state = "queued";
        else if (mark[nd.id]) state = "ok";
        return {
          id: String(nd.id),
          label: String(nd.id),
          x: nd.x,
          y: nd.y,
          state,
          botBadge: parent[nd.id] !== -1 ? `p=${parent[nd.id]}` : undefined,
        };
      });

      const edges: GraphEdgeSnapshot[] = edgesRaw.map(({ u, v }, idx) => {
        const k1 = `${u}-${v}`;
        const k2 = `${v}-${u}`;
        let state: EdgeVisualState = "idle";
        if (edgeMatchesUndirected(activeEdge, u, v, directed)) state = "active";
        else if (treeSet.has(k1) || (!directed && treeSet.has(k2))) state = "tree";
        return { id: `e-${idx}`, u: String(u), v: String(v), state, directed };
      });

      steps.push({
        nodes,
        edges,
        directed,
        msg,
        line,
        legend,
        vars: [
          { name: "Call Stack đệ quy", val: callStack.length ? callStack.join(" → ") : "[ trống ]" },
          { name: "Thứ tự DFS Đệ quy", val: order.length ? order.join(" → ") : "—" },
          { name: "Mảng parent[]", val: formatRangeArray(n, (i) => String(parent[i])) },
        ],
      });
    };

    const dfs = (u: number, p: number) => {
      mark[u] = 1;
      parent[u] = p;
      order.push(u);
      callStack.push(u);
      snap(
        u,
        p > 0 ? [p, u] : null,
        `Gọi DFS(${u}, p=${p}): đánh dấu mark[${u}] = 1, in ${u}, xét đỉnh kề từ nhỏ tới lớn.`,
        2,
      );
      for (const v of adj[u]) {
        if (!mark[v]) {
          treeSet.add(`${u}-${v}`);
          snap(u, [u, v], `Từ ${u} gặp đỉnh kề v = ${v} chưa duyệt → đi sâu ngay vào DFS(${v}, ${u})!`, 4);
          dfs(v, u);
        }
      }
      callStack.pop();
      snap(
        callStack[callStack.length - 1] ?? null,
        null,
        `Hết đỉnh kề chưa thăm từ ${u} → quay lui (backtrack).`,
        6,
      );
    };

    dfs(s, 0);
    return {
      mode: "dfs",
      variant: "rec",
      title: `DFS Đệ quy từ đỉnh ${s} (đi sâu nhánh nhỏ nhất trước: ${order.join(" → ")})`,
      directed,
      weighted: false,
      code: [
        "1: void dfs(Graph *pG, int u, int p) {",
        '2:     mark[u] = 1; parent[u] = p; printf("%d\\n", u);',
        "3:     for (int v = 1; v <= pG->n; v++)",
        "4:         if (pG->A[u][v] > 0 && !mark[v])",
        "5:             dfs(pG, v, u);",
        "6: }",
      ],
      steps,
      meta: { order, parent },
    };
  }

  // Stack LIFO pushing 1..n (classic CT175!)
  const stArr: { u: number; p: number }[] = [{ u: s, p: 0 }];
  const legend: LegendItem[] = [
    { tone: "warn", text: "Đỉnh u vừa pop" },
    { tone: "brand", text: "Đang nằm trên Stack" },
    { tone: "ok", text: "Đã duyệt (mark=1)" },
  ];

  const snap = (cur: number | null, activeEdge: [number, number] | null, msg: string, line: number) => {
    const inS = new Set(stArr.map((x) => x.u));
    const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => {
      let state: NodeVisualState = "idle";
      if (nd.id === cur) state = "current";
      else if (mark[nd.id]) state = "ok";
      else if (inS.has(nd.id)) state = "queued";
      return {
        id: String(nd.id),
        label: String(nd.id),
        x: nd.x,
        y: nd.y,
        state,
        botBadge: parent[nd.id] !== -1 ? `p=${parent[nd.id]}` : undefined,
      };
    });

    const edges: GraphEdgeSnapshot[] = edgesRaw.map(({ u, v }, idx) => {
      const k1 = `${u}-${v}`;
      const k2 = `${v}-${u}`;
      let state: EdgeVisualState = "idle";
      if (edgeMatchesUndirected(activeEdge, u, v, directed)) state = "active";
      else if (treeSet.has(k1) || (!directed && treeSet.has(k2))) state = "tree";
      return { id: `e-${idx}`, u: String(u), v: String(v), state, directed };
    });

    steps.push({
      nodes,
      edges,
      directed,
      msg,
      line,
      legend,
      vars: [
        {
          name: "Stack (đỉnh ở bên PHẢI)",
          val: stArr.length ? `[ ${stArr.map((x) => `${x.u}(p=${x.p})`).join(", ")} ]` : "[ rỗng ]",
        },
        { name: "Thứ tự DFS Stack", val: order.length ? order.join(" → ") : "—" },
        { name: "Chú ý thầy Thức", val: "Đẩy 1→n vào Stack nên đỉnh LỚN nhất bị pop trước!" },
      ],
    });
  };

  snap(null, null, `Khởi tạo Stack chứa (u=${s}, p=0). Chú ý: CHƯA đánh dấu mark[${s}]=1 cho tới lúc pop!`, 1);
  while (stArr.length > 0) {
    const { u, p } = stArr.pop()!;
    if (mark[u]) {
      snap(u, null, `Pop (${u}, p=${p}) nhưng mark[${u}] == 1 (đã duyệt trước đó rồi) → bỏ qua!`, 3);
      continue;
    }
    mark[u] = 1;
    parent[u] = p;
    order.push(u);
    if (p > 0) treeSet.add(`${p}-${u}`);
    snap(u, p > 0 ? [p, u] : null, `Pop (${u}, p=${p}): chưa duyệt → chốt mark[${u}]=1, parent[${u}]=${p}, in ${u}.`, 4);
    const pushed: number[] = [];
    for (const v of adj[u]) {
      if (!mark[v]) {
        stArr.push({ u: v, p: u });
        pushed.push(v);
      }
    }
    if (pushed.length > 0) {
      snap(
        u,
        null,
        `Đẩy các đỉnh kề chưa duyệt của ${u} theo thứ tự 1→n vào Stack: [${pushed.join(", ")}] ⇒ đỉnh ${pushed[pushed.length - 1]} nằm trên cùng!`,
        6,
      );
    }
  }
  snap(
    null,
    null,
    `Stack rỗng → kết thúc! Thứ tự DFS Stack là ${order.join(" → ")} (đảo nhánh so với DFS Đệ quy!).`,
    7,
  );

  return {
    mode: "dfs",
    variant: "stack",
    title: "DFS dùng Ngăn xếp (Stack — đẩy kề 1→n theo bài tập lý thuyết Tuần 2)",
    directed,
    weighted: false,
    code: [
      "1: push(&S, (Pair){s, 0});",
      "2: while (!empty(&S)) {",
      "3:     Pair cur = pop(&S); if (mark[cur.u]) continue;",
      '4:     mark[cur.u] = 1; parent[cur.u] = cur.p; printf("%d\\n", cur.u);',
      "5:     for (int v = 1; v <= G->n; v++)",
      "6:         if (G->A[cur.u][v] > 0 && !mark[v]) push(&S, (Pair){v, cur.u});",
      "7: }",
    ],
    steps,
    meta: { order, parent },
  };
}

/* ============================================================================
   4. COLORING: 3-COLOR CYCLE DETECTION (DIRECTED) & 2-COLOR BIPARTITE (UNDIRECTED)
   ============================================================================ */

export function buildColorSteps(
  variant: ColorVariant = "cycle",
  custom?: CustomGraphInput,
): AlgoRunResult {
  if (variant === "cycle") {
    const n = custom ? custom.n : 5;
    const nodesPos: CustomGraphNodePos[] = custom
      ? custom.nodes
      : [
          { id: 1, x: 100, y: 155 },
          { id: 2, x: 255, y: 78 },
          { id: 3, x: 430, y: 78 },
          { id: 4, x: 575, y: 155 },
          { id: 5, x: 345, y: 235 },
        ];
    const edgesRaw: CustomGraphEdge[] = custom
      ? custom.edges
      : [
          { u: 1, v: 2, w: 1 },
          { u: 1, v: 5, w: 1 },
          { u: 2, v: 3, w: 1 },
          { u: 3, v: 4, w: 1 },
          { u: 5, v: 4, w: 1 },
          { u: 4, v: 2, w: 1 },
        ];

    const adj = uniqueSortedAdj(n, edgesRaw, true);
    const col: ("WHITE" | "GRAY" | "BLACK")[] = Array(n + 1).fill("WHITE");
    const steps: AlgoStep[] = [];
    let found = false;
    let firstCycleDesc = "";

    const legend: LegendItem[] = [
      { tone: "idle", text: "WHITE (chưa duyệt)" },
      { tone: "warn", text: "GRAY (đang trên đường đi)" },
      { tone: "muted", text: "BLACK (đã đóng xong)" },
      { tone: "err", text: "Cung ngược gặp GRAY → Chu trình!" },
    ];

    const snap = (
      cur: number | null,
      activeEdge: [number, number] | null,
      backEdge: [number, number] | null,
      msg: string,
      line: number,
    ) => {
      const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => {
        let state: NodeVisualState = "idle";
        if (nd.id === cur && !backEdge) state = "current";
        else if (col[nd.id] === "GRAY") state = "warn";
        else if (col[nd.id] === "BLACK") state = "black";
        return {
          id: String(nd.id),
          label: String(nd.id),
          x: nd.x,
          y: nd.y,
          state,
          botBadge: col[nd.id],
          botTone: col[nd.id] === "GRAY" ? "warn" : "muted",
        };
      });

      const edges: GraphEdgeSnapshot[] = edgesRaw.map(({ u, v }, idx) => {
        let state: EdgeVisualState = "idle";
        if (backEdge && backEdge[0] === u && backEdge[1] === v) state = "err";
        else if (activeEdge && activeEdge[0] === u && activeEdge[1] === v) state = "active";
        return {
          id: `e-${idx}`,
          u: String(u),
          v: String(v),
          state,
          directed: true,
          bend: !custom && u === 4 && v === 2 ? -55 : 0,
        };
      });

      steps.push({
        nodes,
        edges,
        directed: true,
        msg,
        line,
        legend,
        vars: [
          { name: "Trạng thái màu", val: formatRangeArray(n, (i) => col[i]) },
          {
            name: "has_cycle",
            val: found ? `1 (CÓ CHU TRÌNH${firstCycleDesc ? ` qua cung ${firstCycleDesc}` : ""})` : "0",
          },
        ],
      });
    };

    snap(null, null, null, `Khởi tạo tất cả ${n} đỉnh màu WHITE (chưa duyệt). Bắt đầu duyệt DFS 3 màu.`, 1);
    const dfs = (u: number) => {
      col[u] = "GRAY";
      snap(u, null, null, `Vào đỉnh ${u}: tô color[${u}] = GRAY (đánh dấu đang nằm trên nhánh đệ quy).`, 2);
      for (const v of adj[u]) {
        if (col[v] === "WHITE") {
          snap(u, [u, v], null, `Từ ${u} xét cung (${u} → ${v}): v=${v} đang WHITE → đệ quy vào ${v}.`, 4);
          dfs(v);
        } else if (col[v] === "GRAY") {
          found = true;
          if (!firstCycleDesc) firstCycleDesc = `${u} → ${v}`;
          snap(
            u,
            null,
            [u, v],
            `BẮT ĐƯỢC CHU TRÌNH! Từ ${u} đi tới ${v} đang màu GRAY (tổ tiên chưa đóng) ⇒ has_cycle = 1!`,
            5,
          );
        } else {
          snap(
            u,
            [u, v],
            null,
            `Từ ${u} gặp ${v} đang màu BLACK (đã duyệt xong nhánh trước đó) → KHÔNG phải chu trình!`,
            6,
          );
        }
      }
      col[u] = "BLACK";
      snap(null, null, null, `Thoát đỉnh ${u}: tô color[${u}] = BLACK (không còn trên nhánh đang mở).`, 7);
    };

    for (let u = 1; u <= n; u++) {
      if (col[u] === "WHITE") dfs(u);
    }

    if (!found) {
      snap(
        null,
        null,
        null,
        "Hoàn tất DFS 3 màu: không gặp cung ngược nào tới đỉnh GRAY ⇒ KHÔNG có chu trình (Đồ thị là DAG)!",
        7,
      );
    }

    return {
      mode: "color",
      variant: "cycle",
      title: "Kiểm tra Chu trình Đồ thị Có hướng (Tô 3 màu WHITE / GRAY / BLACK)",
      directed: true,
      weighted: false,
      code: [
        "1: // Khởi tạo color[1..n] = WHITE; has_cycle = 0;",
        "2: void dfs(Graph *pG, int u) { color[u] = GRAY;",
        "3:     for (int v = 1; v <= pG->n; v++) if (pG->A[u][v] > 0) {",
        "4:         if (color[v] == WHITE) dfs(pG, v);",
        "5:         else if (color[v] == GRAY) has_cycle = 1; // Chu trình!",
        "6:         // Nếu color[v] == BLACK: bỏ qua, không phải chu trình",
        "7:     } color[u] = BLACK; }",
      ],
      steps,
      meta: { hasCycle: found },
    };
  }

  // Bipartite 2-color (undirected)
  const n = custom ? custom.n : 6;
  const nodesPos: CustomGraphNodePos[] = custom
    ? custom.nodes
    : [
        { id: 1, x: 115, y: 155 },
        { id: 2, x: 265, y: 80 },
        { id: 3, x: 265, y: 230 },
        { id: 4, x: 455, y: 80 },
        { id: 5, x: 455, y: 230 },
        { id: 6, x: 590, y: 155 },
      ];
  const edgesRaw: CustomGraphEdge[] = custom
    ? custom.edges
    : [
        { u: 1, v: 2, w: 1 },
        { u: 1, v: 3, w: 1 },
        { u: 2, v: 4, w: 1 },
        { u: 3, v: 5, w: 1 },
        { u: 4, v: 5, w: 1 },
        { u: 4, v: 6, w: 1 },
      ];

  const adj = uniqueSortedAdj(n, edgesRaw, false);
  const col = Array<number>(n + 1).fill(0);
  const cName = (c: number) => (c === 1 ? "BLUE" : c === 2 ? "RED" : "NO_COLOR");
  const steps: AlgoStep[] = [];
  let conflict = false;
  let conflictPair: [number, number] | null = null;

  const legend: LegendItem[] = [
    { tone: "brand", text: "Nhóm 1 (BLUE)" },
    { tone: "ok", text: "Nhóm 2 (RED)" },
    { tone: "err", text: "Xung đột: 2 đỉnh kề cùng màu!" },
  ];

  const snap = (
    cur: number | null,
    activeEdge: [number, number] | null,
    errEdge: [number, number] | null,
    msg: string,
    line: number,
  ) => {
    const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => {
      let state: NodeVisualState = "idle";
      if (col[nd.id] === 1) state = "brand-solid";
      else if (col[nd.id] === 2) state = "ok-solid";
      if (errEdge && (nd.id === errEdge[0] || nd.id === errEdge[1])) state = "err-solid";
      else if (nd.id === cur && col[nd.id] === 0) state = "current";
      return {
        id: String(nd.id),
        label: String(nd.id),
        x: nd.x,
        y: nd.y,
        state,
        botBadge: cName(col[nd.id]),
        botTone: col[nd.id] === 1 ? "brand" : col[nd.id] === 2 ? "ok" : "muted",
      };
    });

    const edges: GraphEdgeSnapshot[] = edgesRaw.map(({ u, v }, idx) => {
      let state: EdgeVisualState = "idle";
      if (edgeMatchesUndirected(errEdge, u, v, false)) state = "err";
      else if (edgeMatchesUndirected(activeEdge, u, v, false)) state = "active";
      return { id: `e-${idx}`, u: String(u), v: String(v), state, directed: false };
    });

    steps.push({
      nodes,
      edges,
      directed: false,
      msg,
      line,
      legend,
      vars: [
        { name: "Màu các đỉnh", val: formatRangeArray(n, (i) => cName(col[i])) },
        {
          name: "Kết luận",
          val: conflict
            ? `KHÔNG PHÂN ĐÔI (xung đột trên cạnh ${conflictPair?.[0]}–${conflictPair?.[1]} do có chu trình lẻ!)`
            : "Đang tô hợp lệ...",
        },
      ],
    });
  };

  const colorize = (u: number, c: number) => {
    col[u] = c;
    snap(u, null, null, `Tô đỉnh ${u} bằng màu ${cName(c)}. Xét các đỉnh kề để tô màu ngược (${cName(3 - c)}).`, 2);
    for (const v of adj[u]) {
      if (col[v] === 0) {
        snap(u, [u, v], null, `Đỉnh kề ${v} chưa có màu → gọi đệ quy tô ${v} màu ${cName(3 - c)}.`, 4);
        colorize(v, 3 - c);
      } else if (col[v] === col[u]) {
        conflict = true;
        if (!conflictPair) conflictPair = [u, v];
        snap(
          u,
          null,
          [u, v],
          `XUNG ĐỘT! Đỉnh ${u} (${cName(col[u])}) kề trực tiếp đỉnh ${v} CÙNG MÀU ${cName(col[v])} ⇒ Không phải đồ thị phân đôi!`,
          5,
        );
      }
    }
  };

  for (let u = 1; u <= n; u++) {
    if (col[u] === 0) colorize(u, 1);
  }

  if (!conflict) {
    const blue = Array.from({ length: n }, (_, i) => i + 1).filter((i) => col[i] === 1);
    const red = Array.from({ length: n }, (_, i) => i + 1).filter((i) => col[i] === 2);
    snap(
      null,
      null,
      null,
      `Hoàn tất! Không có xung đột màu ⇒ ĐỒ THỊ PHÂN ĐÔI! Nhóm BLUE = {${blue.join(", ")}}, Nhóm RED = {${red.join(", ")}}.`,
      6,
    );
  }

  return {
    mode: "color",
    variant: "bipartite",
    title: "Kiểm tra Đồ thị Phân đôi (Tô 2 màu BLUE / RED — phát hiện chu trình lẻ)",
    directed: false,
    weighted: false,
    code: [
      "1: // BLUE = 1, RED = 2, NO_COLOR = 0; conflict = 0;",
      "2: void colorize(Graph *pG, int u, int c) { color[u] = c;",
      "3:     for (int v = 1; v <= pG->n; v++) if (pG->A[u][v] > 0) {",
      "4:         if (color[v] == 0) colorize(pG, v, 3 - c);",
      "5:         else if (color[v] == color[u]) conflict = 1; // Xung đột!",
      "6:     } }",
    ],
    steps,
    meta: { isBipartite: !conflict },
  };
}

/* ============================================================================
   5. TARJAN (STRONGLY CONNECTED COMPONENTS — SCC)
   ============================================================================ */

export function buildTarjanSteps(custom?: CustomGraphInput): AlgoRunResult {
  const n = custom ? custom.n : 6;
  const nodesPos: CustomGraphNodePos[] = custom
    ? custom.nodes
    : [
        { id: 1, x: 95, y: 100 },
        { id: 2, x: 235, y: 80 },
        { id: 3, x: 170, y: 225 },
        { id: 4, x: 390, y: 95 },
        { id: 5, x: 475, y: 215 },
        { id: 6, x: 605, y: 145 },
      ];
  const edgesRaw: CustomGraphEdge[] = custom
    ? custom.edges
    : [
        { u: 1, v: 2, w: 1 },
        { u: 2, v: 3, w: 1 },
        { u: 3, v: 1, w: 1 },
        { u: 2, v: 4, w: 1 },
        { u: 4, v: 5, w: 1 },
        { u: 5, v: 4, w: 1 },
        { u: 5, v: 6, w: 1 },
      ];

  const adj = uniqueSortedAdj(n, edgesRaw, true);
  const num = Array<number>(n + 1).fill(-1);
  const low = Array<number>(n + 1).fill(-1);
  const onS = Array<number>(n + 1).fill(0);
  const sccOf = Array<number>(n + 1).fill(0);
  const S: number[] = [];
  const sccs: number[][] = [];
  let k = 1;
  const steps: AlgoStep[] = [];

  const sccPalette: NodeVisualState[] = ["brand-solid", "ok-solid", "warn", "brand", "ok", "err"];
  const legend: LegendItem[] = [
    { tone: "warn", text: "Đỉnh u đang xét" },
    { tone: "brand", text: "Đang trên Stack (on_stack=1)" },
    { tone: "ok", text: "Đã tách thành SCC" },
  ];

  const snap = (cur: number | null, activeEdge: [number, number] | null, msg: string, line: number) => {
    const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => {
      let state: NodeVisualState = "idle";
      if (sccOf[nd.id]) state = sccPalette[(sccOf[nd.id] - 1) % sccPalette.length];
      else if (nd.id === cur) state = "current";
      else if (onS[nd.id]) state = "queued";
      return {
        id: String(nd.id),
        label: String(nd.id),
        x: nd.x,
        y: nd.y,
        state,
        topBadge: num[nd.id] > 0 ? `(${num[nd.id]}, ${low[nd.id]})` : undefined,
        topTone: sccOf[nd.id] ? "ok" : "brand",
        botBadge: sccOf[nd.id] ? `SCC#${sccOf[nd.id]}` : undefined,
        botTone: "ok",
      };
    });

    const edges: GraphEdgeSnapshot[] = edgesRaw.map(({ u, v }, idx) => ({
      id: `e-${idx}`,
      u: String(u),
      v: String(v),
      state: activeEdge && activeEdge[0] === u && activeEdge[1] === v ? "active" : "idle",
      directed: true,
    }));

    steps.push({
      nodes,
      edges,
      directed: true,
      msg,
      line,
      legend,
      vars: [
        { name: "Stack S", val: S.length ? `[ ${S.join(", ")} ]` : "[ rỗng ]" },
        { name: "(num, min_num)", val: formatRangeArray(n, (i) => `(${num[i]},${low[i]})`) },
        {
          name: "Các SCC đã tách",
          val: sccs.length ? sccs.map((g, i) => `SCC${i + 1}={${g.join(",")}}`).join("  ") : "Chưa tách",
        },
      ],
    });
  };

  const sc = (u: number) => {
    num[u] = low[u] = k++;
    S.push(u);
    onS[u] = 1;
    snap(
      u,
      null,
      `Thăm u=${u}: gán num[${u}] = min_num[${u}] = ${num[u]}, đẩy ${u} vào Stack (on_stack[${u}]=1).`,
      2,
    );
    for (const v of adj[u]) {
      if (num[v] < 0) {
        snap(u, [u, v], `Từ ${u} sang ${v} (chưa thăm) → đệ quy strong_connect(${v}).`, 4);
        sc(v);
        const before = low[u];
        low[u] = Math.min(low[u], low[v]);
        snap(
          u,
          [u, v],
          `Quay về ${u} từ ${v}: cập nhật min_num[${u}] = min(${before}, min_num[${v}]=${low[v]}) = ${low[u]}.`,
          5,
        );
      } else if (onS[v]) {
        const before = low[u];
        low[u] = Math.min(low[u], num[v]);
        snap(
          u,
          [u, v],
          `Cung ngược (${u}→${v}) với ${v} ĐANG TRÊN STACK → kéo min_num[${u}] = min(${before}, num[${v}]=${num[v]}) = ${low[u]}!`,
          6,
        );
      } else {
        snap(u, [u, v], `Cung (${u}→${v}) nhưng on_stack[${v}] == 0 (đã thuộc SCC cũ) → BỎ QUA!`, 6);
      }
    }
    if (num[u] === low[u]) {
      const grp: number[] = [];
      let w: number;
      do {
        w = S.pop()!;
        onS[w] = 0;
        grp.push(w);
      } while (w !== u);
      sccs.push(grp);
      grp.forEach((x) => {
        sccOf[x] = sccs.length;
      });
      snap(
        u,
        null,
        `CHỐT SCC! num[${u}] == min_num[${u}] == ${num[u]} → Pop Stack tới ${u} được SCC #${sccs.length} = {${grp.join(", ")}}!`,
        8,
      );
    }
  };

  for (let u = 1; u <= n; u++) {
    if (num[u] < 0) sc(u);
  }

  return {
    mode: "tarjan",
    title: "Thuật toán Tarjan — Nhãn (num, min_num) & Tách Bộ phận Liên thông Mạnh",
    directed: true,
    weighted: false,
    code: [
      "1: void strong_connect(Graph *pG, int u) {",
      "2:     num[u] = min_num[u] = k++; push(&S, u); on_stack[u] = 1;",
      "3:     for (int v = 1; v <= pG->n; v++) if (pG->A[u][v] > 0) {",
      "4:         if (num[v] < 0) { strong_connect(pG, v);",
      "5:             min_num[u] = min(min_num[u], min_num[v]); }",
      "6:         else if (on_stack[v]) min_num[u] = min(min_num[u], num[v]);",
      "7:     }",
      "8:     if (num[u] == min_num[u]) { scc++; do { w=pop(&S); on_stack[w]=0; } while(w!=u); }",
      "9: }",
    ],
    steps,
    meta: { sccs },
  };
}

/* ============================================================================
   6. MOORE–DIJKSTRA (SHORTEST PATH WITH w >= 0)
   ============================================================================ */

export function buildDijkstraSteps(
  custom?: CustomGraphInput,
  startVertex?: number,
  targetVertex?: number,
): AlgoRunResult {
  const n = custom ? custom.n : 6;
  const directed = custom ? custom.directed : true;
  const nodesPos: CustomGraphNodePos[] = custom
    ? custom.nodes
    : [
        { id: 1, x: 80, y: 155 },
        { id: 2, x: 225, y: 74 },
        { id: 3, x: 225, y: 236 },
        { id: 4, x: 415, y: 74 },
        { id: 5, x: 415, y: 236 },
        { id: 6, x: 585, y: 155 },
      ];
  const edgesRaw: CustomGraphEdge[] = custom
    ? custom.edges
    : [
        { u: 1, v: 2, w: 2 },
        { u: 1, v: 3, w: 5 },
        { u: 2, v: 3, w: 1 },
        { u: 2, v: 4, w: 7 },
        { u: 3, v: 5, w: 3 },
        { u: 5, v: 4, w: 1 },
        { u: 4, v: 6, w: 2 },
        { u: 5, v: 6, w: 6 },
      ];

  const s = clampVertex(startVertex, n, 1);
  const t = clampVertex(targetVertex, n, n);
  const hasNegEdge = edgesRaw.some((e) => e.w < 0);

  const pi = Array<number>(n + 1).fill(INF);
  const p = Array<number>(n + 1).fill(-1);
  const mark = Array<number>(n + 1).fill(0);
  const steps: AlgoStep[] = [];

  const legend: LegendItem[] = [
    { tone: "warn", text: "Đỉnh u vừa chọn min" },
    { tone: "brand", text: "Đã ước lượng pi < ∞" },
    { tone: "ok", text: "Đã chốt mark=1 / Đường ngắn nhất" },
  ];

  const snap = (
    cur: number | null,
    activeEdge: [number, number] | null,
    edgeState: EdgeVisualState | null,
    finalPath: number[] | null,
    msg: string,
    line: number,
  ) => {
    const pathSet = new Set<string>();
    if (finalPath) {
      for (let i = 0; i < finalPath.length - 1; i++) {
        pathSet.add(`${finalPath[i]}-${finalPath[i + 1]}`);
        if (!directed) pathSet.add(`${finalPath[i + 1]}-${finalPath[i]}`);
      }
    }

    const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => {
      let state: NodeVisualState = "idle";
      if (finalPath && finalPath.includes(nd.id)) state = "ok-solid";
      else if (nd.id === cur) state = "current";
      else if (mark[nd.id]) state = "ok";
      else if (pi[nd.id] < INF) state = "queued";
      return {
        id: String(nd.id),
        label: String(nd.id),
        x: nd.x,
        y: nd.y,
        state,
        botBadge: `pi=${fmtInf(pi[nd.id])}${p[nd.id] > 0 ? ` p=${p[nd.id]}` : ""}`,
        botTone: finalPath && finalPath.includes(nd.id) ? "ok" : "brand",
      };
    });

    const edges: GraphEdgeSnapshot[] = edgesRaw.map(({ u, v, w }, idx) => {
      let state: EdgeVisualState = "idle";
      if (pathSet.has(`${u}-${v}`)) state = "ok";
      else if (edgeMatchesUndirected(activeEdge, u, v, directed)) state = edgeState ?? "active";
      else if ((p[v] === u && mark[v]) || (!directed && p[u] === v && mark[u])) state = "brand";
      return { id: `e-${idx}`, u: String(u), v: String(v), label: String(w), state, directed };
    });

    steps.push({
      nodes,
      edges,
      directed,
      msg,
      line,
      legend,
      vars: [
        { name: `pi[1..${n}]`, val: formatRangeArray(n, (i) => fmtInf(pi[i])) },
        { name: `p[1..${n}]`, val: formatRangeArray(n, (i) => String(p[i])) },
        { name: `mark[1..${n}]`, val: formatRangeArray(n, (i) => String(mark[i])) },
      ],
    });
  };

  pi[s] = 0;
  snap(
    null,
    null,
    null,
    null,
    `Khởi tạo: pi[${s}] = 0, các đỉnh khác = ∞, mark[] = 0, p[] = -1.${
      hasNegEdge ? " ⚠ Lưu ý: đồ thị có cạnh âm, Dijkstra có thể cho kết quả sai (hãy thử Bellman–Ford)!" : ""
    }`,
    1,
  );

  for (let it = 1; it <= n; it++) {
    let u = -1;
    let minPi = INF;
    for (let i = 1; i <= n; i++) {
      if (!mark[i] && pi[i] < minPi) {
        minPi = pi[i];
        u = i;
      }
    }
    if (u === -1) break;
    mark[u] = 1;
    snap(
      u,
      null,
      null,
      null,
      `Vòng ${it}: chọn đỉnh chưa chốt có pi nhỏ nhất là u = ${u} (pi[${u}] = ${pi[u]}) → chốt mark[${u}] = 1.`,
      3,
    );

    for (const { u: eu, v: ev, w } of edgesRaw) {
      let target = -1;
      if (eu === u) target = ev;
      else if (!directed && ev === u) target = eu;
      if (target === -1 || mark[target]) continue;

      if (pi[u] + w < pi[target]) {
        const old = fmtInf(pi[target]);
        pi[target] = pi[u] + w;
        p[target] = u;
        snap(
          u,
          [u, target],
          "ok",
          null,
          `Thư giãn (${u}→${target}, w=${w}): ${pi[u]} + ${w} = ${pi[target]} < ${old} → CẬP NHẬT pi[${target}] = ${pi[target]}, p[${target}] = ${u}!`,
          5,
        );
      } else {
        snap(
          u,
          [u, target],
          "active",
          null,
          `Thử (${u}→${target}, w=${w}): ${pi[u]} + ${w} = ${pi[u] + w} ≥ pi[${target}] (${fmtInf(pi[target])}) → giữ nguyên.`,
          4,
        );
      }
    }
  }

  const path: number[] = [];
  if (pi[t] < INF) {
    const seen = new Set<number>();
    for (let cur = t; cur !== -1 && !seen.has(cur); cur = p[cur]) {
      seen.add(cur);
      path.push(cur);
      if (cur === s) break;
    }
    path.reverse();
  }

  if (path.length > 0 && path[0] === s) {
    snap(
      null,
      null,
      null,
      path,
      `Hoàn tất! Truy vết p[] từ ${t} về ${s} được đường đi ngắn nhất: ${path.join(" → ")} (chiều dài = ${pi[t]}).`,
      6,
    );
  } else {
    snap(
      null,
      null,
      null,
      null,
      `Hoàn tất! Không có đường đi từ đỉnh ${s} đến đỉnh ${t} (pi[${t}] = ∞).`,
      6,
    );
  }

  return {
    mode: "dijkstra",
    title: "Moore–Dijkstra — Chọn đỉnh min chưa đánh dấu & Thư giãn cung (w ≥ 0)",
    directed,
    weighted: true,
    code: [
      "1: pi[s] = 0; // các đỉnh khác pi[i] = oo, mark[i] = 0, p[i] = -1",
      "2: for (int it = 1; it < n; it++) {",
      "3:     // tìm u có mark[u] == 0 và pi[u] nhỏ nhất; mark[u] = 1;",
      "4:     for (int v = 1; v <= n; v++) if (W[u][v] != NO_EDGE && !mark[v])",
      "5:         if (pi[u] + W[u][v] < pi[v]) { pi[v] = pi[u] + W[u][v]; p[v] = u; }",
      "6: } // Truy vết đường đi ngược từ t theo mảng p[]",
    ],
    steps,
    meta: {
      pi,
      parent: p,
      shortestPath: path.length > 0 && path[0] === s ? path : [],
    },
  };
}

/* ============================================================================
   7. BELLMAN–FORD (VARIANT neg vs VARIANT negcycle)
   ============================================================================ */

export function buildBellmanSteps(
  variant: BellmanVariant = "neg",
  custom?: CustomGraphInput,
  startVertex?: number,
): AlgoRunResult {
  const isNegCycle = variant === "negcycle";
  const n = custom ? custom.n : 4;
  const nodesPos: CustomGraphNodePos[] = custom
    ? custom.nodes
    : [
        { id: 1, x: 95, y: 155 },
        { id: 2, x: 265, y: 78 },
        { id: 3, x: 465, y: 78 },
        { id: 4, x: 365, y: 235 },
      ];
  const edgesRaw: CustomGraphEdge[] = custom
    ? custom.directed
      ? custom.edges
      : custom.edges.flatMap(({ u, v, w }) =>
          u === v ? [{ u, v, w }] : [{ u, v, w }, { u: v, v: u, w }],
        )
    : isNegCycle
      ? [
          { u: 1, v: 2, w: 2 },
          { u: 2, v: 3, w: 1 },
          { u: 3, v: 4, w: -4 },
          { u: 4, v: 2, w: 2 },
        ]
      : [
          { u: 1, v: 2, w: 4 },
          { u: 1, v: 3, w: 5 },
          { u: 3, v: 2, w: -4 },
          { u: 2, v: 4, w: 2 },
          { u: 3, v: 4, w: 6 },
        ];

  const s = clampVertex(startVertex, n, 1);
  const pi = Array<number>(n + 1).fill(INF);
  const p = Array<number>(n + 1).fill(-1);
  const steps: AlgoStep[] = [];

  const legend: LegendItem[] = [
    { tone: "warn", text: "Cung có trọng số âm" },
    { tone: "ok", text: "Thư giãn giảm được pi[v]" },
    { tone: "err", text: "Phát hiện Chu trình âm ở vòng thứ n!" },
  ];

  const snap = (
    passLabel: string,
    activeEdge: [number, number] | null,
    edgeState: EdgeVisualState | null,
    negNodes: Set<number> | null,
    negEdges: Set<string> | null,
    msg: string,
    line: number,
  ) => {
    const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => ({
      id: String(nd.id),
      label: String(nd.id),
      x: nd.x,
      y: nd.y,
      state:
        negNodes && negNodes.has(nd.id)
          ? "err-solid"
          : pi[nd.id] < INF
            ? "brand"
            : "idle",
      botBadge: `pi=${fmtInf(pi[nd.id])}`,
      botTone: negNodes && negNodes.has(nd.id) ? "err" : "brand",
    }));

    const edges: GraphEdgeSnapshot[] = edgesRaw.map(({ u, v, w }, idx) => {
      let state: EdgeVisualState = "idle";
      if (negEdges && negEdges.has(`${u}-${v}`)) state = "err";
      else if (activeEdge && activeEdge[0] === u && activeEdge[1] === v) state = edgeState ?? "active";
      else if (w < 0) state = "active";
      return {
        id: `e-${idx}`,
        u: String(u),
        v: String(v),
        label: String(w),
        state,
        directed: true,
      };
    });

    steps.push({
      nodes,
      edges,
      directed: true,
      msg,
      line,
      legend,
      vars: [
        { name: "Vòng lặp hiện tại", val: passLabel },
        { name: `pi[1..${n}]`, val: formatRangeArray(n, (i) => fmtInf(pi[i])) },
        { name: `p[1..${n}]`, val: formatRangeArray(n, (i) => String(p[i])) },
      ],
    });
  };

  pi[s] = 0;
  snap(
    "Khởi tạo",
    null,
    null,
    null,
    null,
    `Khởi tạo pi[${s}] = 0, các đỉnh khác = ∞. Bellman–Ford sẽ lặp n - 1 = ${Math.max(0, n - 1)} vòng trên toàn bộ danh sách cung.`,
    1,
  );

  for (let it = 1; it <= n - 1; it++) {
    let changed = false;
    for (const { u, v, w } of edgesRaw) {
      if (pi[u] === INF) continue;
      if (pi[u] + w < pi[v]) {
        const old = fmtInf(pi[v]);
        pi[v] = pi[u] + w;
        p[v] = u;
        changed = true;
        snap(
          `Vòng ${it}/${n - 1}`,
          [u, v],
          "ok",
          null,
          null,
          `Vòng ${it}: cung (${u}→${v}, w=${w}) giảm pi[${v}] từ ${old} xuống ${pi[v]}!`,
          4,
        );
      }
    }
    if (!changed) {
      snap(
        `Vòng ${it}/${n - 1}`,
        null,
        null,
        null,
        null,
        `Vòng ${it}: không còn cung nào giảm thêm pi[] → đã hội tụ.`,
        3,
      );
    }
  }

  // Pass n check
  let hasNeg = false;
  for (const { u, v, w } of edgesRaw) {
    if (pi[u] !== INF && pi[u] + w < pi[v]) {
      hasNeg = true;
      // Walk back via p[] to isolate the negative cycle nodes & edges
      const negNodes = new Set<number>([u, v]);
      const negEdges = new Set<string>([`${u}-${v}`]);
      let cur = u;
      for (let step = 0; step < n && p[cur] > 0; step++) cur = p[cur];
      const cycleStart = cur;
      let walker = cycleStart;
      for (let step = 0; step <= n && p[walker] > 0; step++) {
        const prev = p[walker];
        negNodes.add(walker);
        negNodes.add(prev);
        negEdges.add(`${prev}-${walker}`);
        walker = prev;
        if (walker === cycleStart) break;
      }
      snap(
        `Vòng kiểm tra n = ${n}`,
        [u, v],
        "err",
        negNodes,
        negEdges,
        `CẢNH BÁO CHU TRÌNH ÂM! Ở vòng thứ ${n}, cung (${u}→${v}, w=${w}) vẫn giảm được pi[${v}] (${pi[u] + w} < ${pi[v]}) → kết luận YES (NEGATIVE CYCLE)!`,
        6,
      );
      break;
    }
  }

  if (!hasNeg) {
    snap(
      `Vòng kiểm tra n = ${n}`,
      null,
      null,
      null,
      null,
      !custom && !isNegCycle
        ? `Vòng thứ ${n}: không cung nào giảm được nữa → KHÔNG có chu trình âm! Kết quả pi[1..4] đã tối ưu (chú ý pi[2]=1 qua đường 1→3→2 có cạnh -4).`
        : `Vòng thứ ${n}: không cung nào giảm được nữa → KHÔNG có chu trình âm! Mảng pi[1..${n}] đã tối ưu.`,
      6,
    );
  }

  return {
    mode: "bellman",
    variant,
    title:
      hasNeg || isNegCycle
        ? "Bellman–Ford: Bắt Chu trình âm ở vòng thứ n"
        : "Bellman–Ford: Xử lý đúng cạnh trọng số âm (nơi Dijkstra bị sai)",
    directed: true,
    weighted: true,
    code: [
      "1: pi[s] = 0; // các đỉnh khác pi[i] = oo",
      "2: for (int it = 1; it < n; it++)",
      "3:     for (int k = 0; k < m; k++) { // duyệt toàn bộ DSC",
      "4:         if (pi[u] != oo && pi[u] + w < pi[v]) { pi[v] = pi[u] + w; p[v] = u; }",
      "5:     }",
      "6: // Vòng thứ n: nếu vẫn tồn tại (pi[u]!=oo && pi[u]+w < pi[v]) => CHU TRÌNH ÂM!",
    ],
    steps,
    meta: {
      pi,
      parent: p,
      hasNegativeCycle: hasNeg,
    },
  };
}

/* ============================================================================
   8. TOPO (KAHN BFS + RANKING S1/S2 + CHIA KẸO SUM)
   ============================================================================ */

export function buildTopoSteps(custom?: CustomGraphInput): AlgoRunResult {
  const n = custom ? custom.n : 6;
  const nodesPos: CustomGraphNodePos[] = custom
    ? custom.nodes
    : [
        { id: 1, x: 95, y: 95 },
        { id: 2, x: 95, y: 215 },
        { id: 3, x: 280, y: 95 },
        { id: 4, x: 280, y: 215 },
        { id: 5, x: 465, y: 155 },
        { id: 6, x: 605, y: 155 },
      ];
  const edgesRaw: CustomGraphEdge[] = custom
    ? custom.edges
    : [
        { u: 1, v: 3, w: 1 },
        { u: 2, v: 3, w: 1 },
        { u: 2, v: 4, w: 1 },
        { u: 3, v: 5, w: 1 },
        { u: 4, v: 5, w: 1 },
        { u: 5, v: 6, w: 1 },
      ];

  const d = Array<number>(n + 1).fill(0);
  const adj: number[][] = Array.from({ length: n + 1 }, () => []);
  for (const { u, v } of edgesRaw) {
    adj[u].push(v);
    d[v]++;
  }
  adj.forEach((a) => a.sort((x, y) => x - y));

  const rank = Array<number>(n + 1).fill(-1);
  const topo: number[] = [];
  const removed = new Set<number>();
  const steps: AlgoStep[] = [];

  const legend: LegendItem[] = [
    { tone: "brand", text: "Đợt hiện tại S1 (d=0)" },
    { tone: "warn", text: "Đang gỡ đỉnh u" },
    { tone: "ok", text: "Đã xếp hạng & vào Topo" },
  ];

  const snap = (
    s1: number[],
    s2: number[],
    cur: number | null,
    k: number,
    msg: string,
    line: number,
  ) => {
    const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => {
      let state: NodeVisualState = "idle";
      if (nd.id === cur) state = "current";
      else if (removed.has(nd.id)) state = "ok";
      else if (s1.includes(nd.id)) state = "brand-solid";
      else if (s2.includes(nd.id)) state = "queued";
      return {
        id: String(nd.id),
        label: String(nd.id),
        x: nd.x,
        y: nd.y,
        state,
        topBadge: `d=${d[nd.id]}`,
        topTone: d[nd.id] === 0 ? "ok" : "muted",
        botBadge: rank[nd.id] >= 0 ? `rank=${rank[nd.id]}` : undefined,
        botTone: "brand",
      };
    });

    const edges: GraphEdgeSnapshot[] = edgesRaw.map(({ u, v }, idx) => ({
      id: `e-${idx}`,
      u: String(u),
      v: String(v),
      state: removed.has(u) ? "dim" : u === cur ? "active" : "idle",
      directed: true,
      dashed: removed.has(u),
    }));

    steps.push({
      nodes,
      edges,
      directed: true,
      msg,
      line,
      legend,
      vars: [
        { name: "Tầng k / S1 / S2", val: `k=${k} · S1=[${s1.join(",")}] · S2=[${s2.join(",")}]` },
        { name: "Thứ tự Topo", val: topo.length ? topo.join(" → ") : "—" },
        {
          name: "Hạng rank[] (Kẹo = rank+1)",
          val: formatRangeArray(n, (i) => (rank[i] >= 0 ? String(rank[i]) : "?")),
        },
      ],
    });
  };

  let s1: number[] = [];
  for (let u = 1; u <= n; u++) if (d[u] === 0) s1.push(u);
  let k = 0;
  snap(
    s1,
    [],
    null,
    k,
    `Bước 1: Tính bán bậc vào d[]. Các đỉnh có d[u] == 0 là [${s1.join(", ")}] → đưa vào S1 (hạng 0).`,
    1,
  );

  while (s1.length > 0) {
    const s2: number[] = [];
    for (const u of s1) {
      rank[u] = k;
      topo.push(u);
      snap(
        s1,
        s2,
        u,
        k,
        `Đợt k=${k}: gán rank[${u}] = ${k}, thêm ${u} vào Topo, giảm d[v]-- cho các đỉnh sau ${u}.`,
        4,
      );
      for (const v of adj[u]) {
        d[v]--;
        if (d[v] === 0) s2.push(v);
      }
      removed.add(u);
    }
    s2.sort((a, b) => a - b);
    snap(
      s1,
      s2,
      null,
      k,
      `Kết thúc đợt k=${k}: các đỉnh mới về d=0 là S2 = [${s2.join(", ")}]. Chép S2 → S1 và tăng k++.`,
      6,
    );
    s1 = s2;
    k++;
  }

  const hasCycle = topo.length < n;
  const candySum = hasCycle
    ? undefined
    : rank.slice(1).reduce((acc, r) => acc + r + 1, 0);

  if (hasCycle) {
    snap(
      [],
      [],
      null,
      k,
      `Phát hiện CHU TRÌNH! Chỉ xếp được ${topo.length}/${n} đỉnh (${topo.join(" → ") || "∅"}) — đồ thị KHÔNG phải DAG nên không có thứ tự Topo.`,
      7,
    );
  } else {
    snap(
      [],
      [],
      null,
      k,
      `Hoàn tất! Thứ tự Topo: ${topo.join(" → ")}. Tổng kẹo tối thiểu (bài Chia kẹo) = Σ(rank+1) = ${candySum}.`,
      7,
    );
  }

  return {
    mode: "topo",
    title: "Thứ tự Topo (Kahn) & Xếp hạng đồ thị theo từng đợt S1 / S2",
    directed: true,
    weighted: false,
    code: [
      "1: // Tính bán bậc vào d[1..n]; đưa các u có d[u]==0 vào S1; k = 0;",
      "2: while (S1.size > 0) {",
      "3:     make_null(&S2);",
      "4:     for (u trong S1) { rank[u] = k; push(&topo, u);",
      "5:         for (v kề ra của u) if (--d[v] == 0) push(&S2, v); }",
      "6:     S1 = S2; k++;",
      "7: }",
    ],
    steps,
    meta: {
      topoOrder: topo,
      rank,
      candySum,
      hasCycle,
    },
  };
}

/* ============================================================================
   9. CPM (PROJECT MANAGEMENT — VIRTUAL α/β, FORWARD t[], BACKWARD T[], CRITICAL PATH)
   ============================================================================ */

export function buildCpmSteps(): AlgoRunResult {
  const nodesPos = [
    { id: "α", x: 65, y: 155, dur: 0 },
    { id: "1", x: 185, y: 82, dur: 3 },
    { id: "2", x: 185, y: 228, dur: 2 },
    { id: "3", x: 345, y: 82, dur: 4 },
    { id: "4", x: 345, y: 228, dur: 2 },
    { id: "5", x: 490, y: 155, dur: 3 },
    { id: "β", x: 615, y: 155, dur: 0 },
  ];
  const edgesRaw: [string, string][] = [
    ["α", "1"],
    ["α", "2"],
    ["1", "3"],
    ["2", "4"],
    ["3", "5"],
    ["4", "5"],
    ["5", "β"],
  ];
  const dur: Record<string, number> = { α: 0, "1": 3, "2": 2, "3": 4, "4": 2, "5": 3, β: 0 };
  const preds: Record<string, string[]> = {
    α: [],
    "1": ["α"],
    "2": ["α"],
    "3": ["1"],
    "4": ["2"],
    "5": ["3", "4"],
    β: ["5"],
  };
  const succs: Record<string, string[]> = {
    α: ["1", "2"],
    "1": ["3"],
    "2": ["4"],
    "3": ["5"],
    "4": ["5"],
    "5": ["β"],
    β: [],
  };
  const topo = ["α", "1", "2", "3", "4", "5", "β"];

  const t: Record<string, number | null> = {};
  const T: Record<string, number | null> = {};
  topo.forEach((u) => {
    t[u] = null;
    T[u] = null;
  });
  const steps: AlgoStep[] = [];

  const legend: LegendItem[] = [
    { tone: "brand", text: "Đã tính t[u] (xuôi)" },
    { tone: "ok", text: "Đã tính T[u] (ngược)" },
    { tone: "err", text: "Đường găng (t[u] == T[u])" },
  ];

  const snap = (cur: string | null, showCrit: boolean, msg: string, line: number) => {
    const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => {
      const isCrit = showCrit && t[nd.id] != null && t[nd.id] === T[nd.id];
      let state: NodeVisualState = "idle";
      if (isCrit) state = "err-solid";
      else if (nd.id === cur) state = "current";
      else if (T[nd.id] != null) state = "ok";
      else if (t[nd.id] != null) state = "brand";
      const bt = `${t[nd.id] == null ? "?" : t[nd.id]} | ${T[nd.id] == null ? "?" : T[nd.id]}`;
      return {
        id: nd.id,
        label: nd.id,
        x: nd.x,
        y: nd.y,
        state,
        topBadge: `d=${nd.dur}`,
        topTone: "muted",
        botBadge: bt,
        botTone: isCrit ? "err" : "brand",
      };
    });

    const edges: GraphEdgeSnapshot[] = edgesRaw.map(([u, v], idx) => {
      const isCritEdge =
        showCrit &&
        t[u] != null &&
        t[v] != null &&
        t[u] === T[u] &&
        t[v] === T[v] &&
        t[u]! + dur[u] === t[v]!;
      return {
        id: `e-${idx}`,
        u,
        v,
        state: isCritEdge ? "err" : u === cur || v === cur ? "active" : "idle",
        directed: true,
      };
    });

    steps.push({
      nodes,
      edges,
      directed: true,
      msg,
      line,
      legend,
      vars: [
        { name: "t[u] (sớm nhất)", val: topo.map((u) => `${u}:${t[u] ?? "?"}`).join(" · ") },
        { name: "T[u] (trễ nhất)", val: topo.map((u) => `${u}:${T[u] ?? "?"}`).join(" · ") },
        { name: "Định dạng dưới đỉnh", val: "t[u] | T[u]  (dự trữ = T[u] - t[u])" },
      ],
    });
  };

  t["α"] = 0;
  snap("α", false, "Thêm 2 đỉnh ảo α (d=0) và β (d=0). Gán t[α] = 0 và duyệt XUÔI theo thứ tự Topo.", 1);
  for (const u of topo.slice(1)) {
    const vals = preds[u].map((x) => `${t[x]}+${dur[x]}`);
    t[u] = Math.max(...preds[u].map((x) => t[x]! + dur[x]));
    snap(u, false, `Tính xuôi t[${u}] = max(${vals.join(", ")}) = ${t[u]}.`, 2);
  }
  T["β"] = t["β"];
  snap(
    "β",
    false,
    `Thời gian tối thiểu hoàn thành dự án là t[β] = ${t["β"]}. Bắt đầu tính NGƯỢC từ T[β] = ${T["β"]}.`,
    4,
  );
  for (const u of [...topo.slice(0, -1)].reverse()) {
    const vals = succs[u].map((v) => `${T[v]}-${dur[u]}`);
    T[u] = Math.min(...succs[u].map((v) => T[v]! - dur[u]));
    snap(u, false, `Tính ngược T[${u}] = min(${vals.join(", ")}) = ${T[u]} (nhớ trừ d[${u}]=${dur[u]}!).`, 5);
  }
  snap(
    null,
    true,
    "XONG! Các công việc găng (t[u] == T[u]) là 1, 3, 5 (đường găng đỏ α→1→3→5→β). Việc 2 (0..3) và 4 (2..5) được phép trễ tối đa 3 ngày!",
    6,
  );

  const cpmT: Record<string, number> = {};
  const cpmLateT: Record<string, number> = {};
  const criticalNodes: string[] = [];
  for (const u of topo) {
    cpmT[u] = t[u]!;
    cpmLateT[u] = T[u]!;
    if (cpmT[u] === cpmLateT[u]) criticalNodes.push(u);
  }

  return {
    mode: "cpm",
    title: "Quản lý dự án (CPM) — Tính xuôi t[u] (MAX), ngược T[u] (MIN) & Đường găng",
    directed: true,
    weighted: false,
    code: [
      "1: t[alpha] = 0; // duyệt xuôi danh sách Topo L[1..n+1]:",
      "2: for (int u : Topo) t[u] = max(t[x] + d[x]); // mọi cung x -> u",
      "3: // Thời gian hoàn thành dự án = t[beta]",
      "4: T[beta] = t[beta]; // duyệt ngược danh sách Topo:",
      "5: for (int u : ReverseTopo) T[u] = min(T[v] - d[u]); // mọi cung u -> v",
      "6: // Công việc găng <=> t[u] == T[u]; An toàn tại x <=> t[u] <= x <= T[u]",
    ],
    steps,
    meta: {
      cpmT,
      cpmLateT,
      criticalNodes,
    },
  };
}

/* ============================================================================
   10. MST (VARIANT kruskal: DSU findRoot vs VARIANT prim: W[u][v] < pi[v])
   ============================================================================ */

export function buildMstSteps(
  variant: MstVariant = "kruskal",
  custom?: CustomGraphInput,
  startVertex?: number,
): AlgoRunResult {
  const n = custom ? custom.n : 6;
  const nodesPos: CustomGraphNodePos[] = custom
    ? custom.nodes
    : [
        { id: 1, x: 90, y: 155 },
        { id: 2, x: 235, y: 74 },
        { id: 3, x: 235, y: 236 },
        { id: 4, x: 435, y: 74 },
        { id: 5, x: 435, y: 236 },
        { id: 6, x: 585, y: 155 },
      ];
  const baseEdges: CustomGraphEdge[] = custom
    ? custom.edges
    : [
        { u: 2, v: 3, w: 1 },
        { u: 1, v: 2, w: 2 },
        { u: 4, v: 5, w: 2 },
        { u: 3, v: 5, w: 3 },
        { u: 4, v: 6, w: 4 },
        { u: 1, v: 3, w: 6 },
        { u: 2, v: 4, w: 7 },
        { u: 5, v: 6, w: 8 },
      ];

  const steps: AlgoStep[] = [];

  if (variant === "kruskal") {
    const edgesSorted = [...baseEdges].sort((a, b) => a.w - b.w || a.u - b.u || a.v - b.v);
    const parent = Array.from({ length: n + 1 }, (_, i) => i);
    const findRoot = (u: number): number => {
      let cur = u;
      while (parent[cur] !== cur) cur = parent[cur];
      return cur;
    };
    const chosenIdx = new Set<number>();
    const rejectedIdx = new Set<number>();
    const mstEdges: [number, number, number][] = [];
    let sumW = 0;

    const legend: LegendItem[] = [
      { tone: "ok", text: "Cạnh chọn vào MST" },
      { tone: "err", text: "Bị loại vì tạo chu trình (cùng root)" },
    ];

    const snap = (curIdx: number | null, curState: EdgeVisualState | null, msg: string, line: number) => {
      const inMstNode = new Set<number>();
      for (const idx of chosenIdx) {
        inMstNode.add(edgesSorted[idx].u);
        inMstNode.add(edgesSorted[idx].v);
      }

      const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => ({
        id: String(nd.id),
        label: String(nd.id),
        x: nd.x,
        y: nd.y,
        state: inMstNode.has(nd.id) ? "ok" : "idle",
        botBadge: `root=${findRoot(nd.id)}`,
        botTone: inMstNode.has(nd.id) ? "ok" : "muted",
      }));

      const edges: GraphEdgeSnapshot[] = edgesSorted.map(({ u, v, w }, idx) => {
        let state: EdgeVisualState = "idle";
        if (curIdx === idx && curState) state = curState;
        else if (chosenIdx.has(idx)) state = "ok";
        else if (rejectedIdx.has(idx)) state = "dim";
        return {
          id: `e-${idx}`,
          u: String(u),
          v: String(v),
          label: String(w),
          state,
          directed: false,
          dashed: state === "dim",
        };
      });

      steps.push({
        nodes,
        edges,
        directed: false,
        msg,
        line,
        legend,
        vars: [
          { name: "Số cạnh đã chọn", val: `${chosenIdx.size} / ${Math.max(0, n - 1)} · Tổng trọng số = ${sumW}` },
          { name: `parent[1..${n}]`, val: formatRangeArray(n, (i) => String(parent[i])) },
        ],
      });
    };

    const preview = edgesSorted
      .slice(0, 6)
      .map((e) => `(${e.u},${e.v},${e.w})`)
      .join(", ");
    snap(
      null,
      null,
      `Bước 1: Sắp xếp tất cả ${edgesSorted.length} cạnh theo trọng số w tăng dần: ${preview}${edgesSorted.length > 6 ? "..." : "."}`,
      1,
    );

    edgesSorted.forEach(({ u, v, w }, idx) => {
      const ru = findRoot(u);
      const rv = findRoot(v);
      if (ru !== rv) {
        parent[rv] = ru;
        chosenIdx.add(idx);
        mstEdges.push([u, v, w]);
        sumW += w;
        snap(
          idx,
          "ok",
          `Xét (${u}, ${v}, w=${w}): findRoot(${u})=${ru} ≠ findRoot(${v})=${rv} → CHỌN vào MST và gộp parent[${rv}] = ${ru}!`,
          4,
        );
      } else {
        rejectedIdx.add(idx);
        snap(
          idx,
          "err",
          `Xét (${u}, ${v}, w=${w}): cùng gốc ${ru} → BỎ QUA vì sẽ tạo chu trình!`,
          3,
        );
      }
    });

    const disconnectedNote =
      chosenIdx.size < n - 1
        ? ` (Đồ thị không liên thông: chỉ chọn được ${chosenIdx.size}/${n - 1} cạnh tạo rừng khung!)`
        : "";
    snap(
      null,
      null,
      `Hoàn tất Kruskal! Đã chọn ${chosenIdx.size} cạnh, tổng trọng số MST = ${sumW}.${disconnectedNote}`,
      5,
    );

    return {
      mode: "mst",
      variant: "kruskal",
      title: "Kruskal — Sắp xếp cung tăng dần + Union-Find (findRoot) tránh chu trình",
      directed: false,
      weighted: true,
      code: [
        "1: // Sắp xếp mảng edges[0..m-1] tăng dần theo w; khởi tạo parent[u] = u;",
        "2: for (int e = 0; e < m; e++) {",
        "3:     int ru = findRoot(u), rv = findRoot(v);",
        "4:     if (ru != rv) { parent[rv] = ru; sum_w += w; /* thêm (u,v) vào T */ }",
        "5: }",
      ],
      steps,
      meta: {
        mstWeight: sumW,
        mstEdges,
      },
    };
  }

  // Prim
  const s = clampVertex(startVertex, n, 1);
  const pi = Array<number>(n + 1).fill(INF);
  const p = Array<number>(n + 1).fill(-1);
  const mark = Array<number>(n + 1).fill(0);
  const mstEdges: [number, number, number][] = [];
  let sumW = 0;

  const legend: LegendItem[] = [
    { tone: "warn", text: "Đỉnh u vừa đưa vào cây" },
    { tone: "brand", text: "Đỉnh biên (pi < ∞)" },
    { tone: "ok", text: "Đã thuộc cây khung MST" },
  ];

  const snap = (
    cur: number | null,
    activeEdge: [number, number] | null,
    edgeState: EdgeVisualState | null,
    msg: string,
    line: number,
  ) => {
    const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => ({
      id: String(nd.id),
      label: String(nd.id),
      x: nd.x,
      y: nd.y,
      state:
        nd.id === cur
          ? "current"
          : mark[nd.id]
            ? "ok"
            : pi[nd.id] < INF
              ? "queued"
              : "idle",
      botBadge: `pi=${fmtInf(pi[nd.id])}${p[nd.id] > 0 ? ` p=${p[nd.id]}` : ""}`,
      botTone: mark[nd.id] ? "ok" : "brand",
    }));

    const edges: GraphEdgeSnapshot[] = baseEdges.map(({ u, v, w }, idx) => {
      let state: EdgeVisualState = "idle";
      if (edgeMatchesUndirected(activeEdge, u, v, false)) state = edgeState ?? "active";
      else if ((mark[u] && p[u] === v) || (mark[v] && p[v] === u)) state = "ok";
      return { id: `e-${idx}`, u: String(u), v: String(v), label: String(w), state, directed: false };
    });

    steps.push({
      nodes,
      edges,
      directed: false,
      msg,
      line,
      legend,
      vars: [
        { name: `pi[1..${n}] (cạnh đơn min)`, val: formatRangeArray(n, (i) => fmtInf(pi[i])) },
        { name: "Tổng trọng số MST hiện tại", val: String(sumW) },
      ],
    });
  };

  pi[s] = 0;
  snap(
    null,
    null,
    null,
    `Khởi tạo Prim từ đỉnh ${s}: pi[${s}] = 0, các đỉnh khác = ∞. Nhớ: Prim chỉ so sánh W[u][v] < pi[v] (KHÔNG cộng pi[u]!).`,
    1,
  );

  for (let it = 1; it <= n; it++) {
    let u = -1;
    let minPi = INF;
    for (let i = 1; i <= n; i++) {
      if (!mark[i] && pi[i] < minPi) {
        minPi = pi[i];
        u = i;
      }
    }
    if (u === -1) break;
    mark[u] = 1;
    sumW += pi[u];
    if (p[u] > 0) mstEdges.push([p[u], u, pi[u]]);
    snap(
      u,
      p[u] > 0 ? [p[u], u] : null,
      "ok",
      `Chọn đỉnh u = ${u} gần cây nhất (pi[${u}] = ${pi[u]}). Chốt mark[${u}] = 1${
        p[u] > 0 ? `, thêm cạnh (${p[u]}, ${u})` : ""
      }.`,
      3,
    );
    for (const { u: a, v: b, w } of baseEdges) {
      if (a === b) continue;
      const v = a === u ? b : b === u ? a : -1;
      if (v === -1 || mark[v]) continue;
      if (w < pi[v]) {
        pi[v] = w;
        p[v] = u;
        snap(
          u,
          [u, v],
          "brand",
          `Cập nhật kề ${v}: W[${u}][${v}] = ${w} < pi[${v}] cũ → gán pi[${v}] = ${w}, p[${v}] = ${u}.`,
          5,
        );
      }
    }
  }

  const reachedCount = mark.reduce((acc, x) => acc + x, 0);
  snap(
    null,
    null,
    null,
    reachedCount < n
      ? `Hoàn tất Prim (thành phần chứa ${s}): phủ ${reachedCount}/${n} đỉnh, tổng trọng số = ${sumW}.`
      : `Hoàn tất Prim! Tổng trọng số MST = ${sumW} (bằng hệt Kruskal!).`,
    6,
  );

  return {
    mode: "mst",
    variant: "prim",
    title: `Prim — Mở rộng cây khung từ đỉnh ${s} (chú ý W[u][v] < pi[v])`,
    directed: false,
    weighted: true,
    code: [
      "1: pi[1] = 0; // các đỉnh khác pi[i] = oo, mark[i] = 0, p[i] = -1",
      "2: for (int it = 1; it <= n; it++) {",
      "3:     // tìm u có mark[u]==0 và pi[u] nhỏ nhất; mark[u] = 1; sum_w += pi[u];",
      "4:     for (int v = 1; v <= n; v++) if (W[u][v] != NO_EDGE && !mark[v])",
      "5:         if (W[u][v] < pi[v]) { pi[v] = W[u][v]; p[v] = u; } // KHÁC Dijkstra!",
      "6: }",
    ],
    steps,
    meta: {
      mstWeight: sumW,
      mstEdges,
    },
  };
}

/* ============================================================================
   11. MAX FLOW (FORD–FULKERSON / EDMONDS–KARP + MIN-CUT (S, T))
   ============================================================================ */

interface FlowLabel {
  dir: number;
  p: number;
  sigma: number;
}

export function buildMaxFlowSteps(
  custom?: CustomGraphInput,
  sourceVertex?: number,
  sinkVertex?: number,
): AlgoRunResult {
  const n = custom ? custom.n : 6;
  const s = clampVertex(sourceVertex, n, 1);
  const t = clampVertex(sinkVertex, n, n);

  const nodesPos: { id: number; label: string; x: number; y: number }[] = custom
    ? custom.nodes.map((nd) => ({
        ...nd,
        label: nd.id === s ? `${nd.id} (s)` : nd.id === t ? `${nd.id} (t)` : String(nd.id),
      }))
    : [
        { id: 1, label: "s", x: 75, y: 155 },
        { id: 2, label: "2", x: 245, y: 78 },
        { id: 3, label: "3", x: 245, y: 232 },
        { id: 4, label: "4", x: 445, y: 78 },
        { id: 5, label: "5", x: 445, y: 232 },
        { id: 6, label: "t", x: 605, y: 155 },
      ];

  const rawEdges: CustomGraphEdge[] = custom
    ? custom.edges
    : [
        { u: 1, v: 2, w: 10 },
        { u: 1, v: 3, w: 8 },
        { u: 2, v: 3, w: 4 },
        { u: 2, v: 4, w: 7 },
        { u: 3, v: 5, w: 8 },
        { u: 5, v: 4, w: 5 },
        { u: 4, v: 6, w: 10 },
        { u: 5, v: 6, w: 9 },
      ];

  const cap = Array.from({ length: n + 1 }, () => Array<number>(n + 1).fill(0));
  const fl = Array.from({ length: n + 1 }, () => Array<number>(n + 1).fill(0));
  const mergedOrder: [number, number][] = [];
  const seenPairs = new Set<string>();

  for (const { u, v, w } of rawEdges) {
    if (u === v || w <= 0) continue;
    const key = `${u}-${v}`;
    if (!seenPairs.has(key)) {
      seenPairs.add(key);
      mergedOrder.push([u, v]);
    }
    cap[u][v] += w;
  }

  const nodeDisplay = (id: number) => {
    if (!custom) return id === 1 ? "s" : id === 6 ? "t" : String(id);
    if (id === s) return `s(${s})`;
    if (id === t) return `t(${t})`;
    return String(id);
  };

  let maxFlow = 0;
  let finalS: number[] = [s];
  let finalT: number[] = Array.from({ length: n }, (_, i) => i + 1).filter((i) => i !== s);
  let finalCutCap = 0;
  const steps: AlgoStep[] = [];

  const legend: LegendItem[] = [
    { tone: "brand", text: "Đỉnh đã gán nhãn / Cung có luồng" },
    { tone: "ok", text: "Đường tăng luồng tìm thấy" },
    { tone: "warn", text: "Cung bão hòa (f == c)" },
    { tone: "err", text: "Cung cắt bão hòa (S → T)" },
  ];

  const snap = (
    labels: FlowLabel[],
    augPath: number[] | null,
    showCut: boolean,
    msg: string,
    line: number,
  ) => {
    const pathEdges = new Set<string>();
    if (augPath) {
      for (let i = 0; i < augPath.length - 1; i++) {
        pathEdges.add(`${augPath[i]}-${augPath[i + 1]}`);
      }
    }

    const nodes: GraphNodeSnapshot[] = nodesPos.map((nd) => {
      const lb = labels[nd.id];
      let state: NodeVisualState = "idle";
      if (showCut) state = lb && lb.dir !== 0 ? "brand-solid" : "err";
      else if (augPath && augPath.includes(nd.id)) state = "ok-solid";
      else if (lb && lb.dir !== 0) state = "brand";

      const btxt =
        lb && lb.dir !== 0
          ? `(${lb.dir > 0 ? "+" : "-"}${lb.p}, ${lb.sigma >= INF ? "∞" : lb.sigma})`
          : undefined;
      return {
        id: String(nd.id),
        label: nd.label,
        x: nd.x,
        y: nd.y,
        state,
        botBadge: btxt,
        botTone: showCut ? (lb && lb.dir !== 0 ? "brand" : "err") : "brand",
      };
    });

    const cutEdgeLabels: string[] = [];
    let cutCap = 0;

    const edges: GraphEdgeSnapshot[] = mergedOrder.map(([u, v], idx) => {
      const c = cap[u][v];
      const f = fl[u][v];
      let state: EdgeVisualState = "idle";
      const isCutEdge = showCut && labels[u].dir !== 0 && labels[v].dir === 0;
      if (isCutEdge) {
        cutEdgeLabels.push(`(${nodeDisplay(u)}→${nodeDisplay(v)}:${c})`);
        cutCap += c;
      }
      if (pathEdges.has(`${u}-${v}`) || pathEdges.has(`${v}-${u}`)) state = "ok";
      else if (isCutEdge) state = "err";
      else if (f === c && c > 0) state = "active";
      else if (f > 0) state = "brand";
      return {
        id: `e-${idx}`,
        u: String(u),
        v: String(v),
        label: `${f}/${c}`,
        state,
        directed: true,
        dashed: isCutEdge,
      };
    });

    const Sids = Array.from({ length: n }, (_, i) => i + 1).filter(
      (i) => labels[i] && labels[i].dir !== 0,
    );
    const Tids = Array.from({ length: n }, (_, i) => i + 1).filter(
      (i) => !labels[i] || labels[i].dir === 0,
    );
    const Sdisp = Sids.map(nodeDisplay);
    const Tdisp = Tids.map(nodeDisplay);

    steps.push({
      nodes,
      edges,
      directed: true,
      msg,
      line,
      legend,
      cutOverlay: showCut
        ? {
            sNodes: Sdisp,
            tNodes: Tdisp,
            cutEdges: cutEdgeLabels,
            cutCapacity: cutCap,
          }
        : undefined,
      vars: [
        { name: "Tổng luồng cực đại |f|", val: String(maxFlow) },
        { name: "Tập nhãn S / T", val: `S = {${Sdisp.join(", ")}} · T = {${Tdisp.join(", ")}}` },
      ],
    });
  };

  const emptyLabels = (): FlowLabel[] =>
    Array.from({ length: n + 1 }, () => ({ dir: 0, p: 0, sigma: 0 }));

  snap(
    emptyLabels(),
    null,
    false,
    `Khởi tạo luồng F[u][v] = 0 trên mọi cung. Bắt đầu lặp BFS gán nhãn tìm đường tăng luồng từ ${nodeDisplay(s)} đến ${nodeDisplay(t)}.`,
    1,
  );

  if (s === t) {
    snap(
      emptyLabels(),
      null,
      false,
      "Nguồn s trùng với đích t → không có đường tăng luồng (Max Flow = 0).",
      7,
    );
  } else {
    let round = 1;
    while (round <= 200) {
      const labels = emptyLabels();
      labels[s] = { dir: 1, p: 0, sigma: INF };
      const q: number[] = [s];
      let found = false;

      while (q.length > 0) {
        const u = q.shift()!;
        for (let v = 1; v <= n; v++) {
          if (cap[u][v] > 0 && labels[v].dir === 0 && fl[u][v] < cap[u][v]) {
            labels[v] = {
              dir: 1,
              p: u,
              sigma: Math.min(labels[u].sigma, cap[u][v] - fl[u][v]),
            };
            q.push(v);
          }
        }
        for (let v = 1; v <= n; v++) {
          if (cap[v][u] > 0 && labels[v].dir === 0 && fl[v][u] > 0) {
            labels[v] = {
              dir: -1,
              p: u,
              sigma: Math.min(labels[u].sigma, fl[v][u]),
            };
            q.push(v);
          }
        }
        if (labels[t].dir !== 0) {
          found = true;
          break;
        }
      }

      if (!found) {
        finalS = Array.from({ length: n }, (_, i) => i + 1).filter((i) => labels[i].dir !== 0);
        finalT = Array.from({ length: n }, (_, i) => i + 1).filter((i) => labels[i].dir === 0);
        const cutCaps: number[] = [];
        for (const [u, v] of mergedOrder) {
          if (labels[u].dir !== 0 && labels[v].dir === 0) {
            cutCaps.push(cap[u][v]);
          }
        }
        finalCutCap = cutCaps.reduce((a, b) => a + b, 0);
        const sumExpr = cutCaps.length > 1 ? `${cutCaps.join(" + ")} = ` : "";
        snap(
          labels,
          null,
          true,
          `Đợt ${round}: Không thể gán nhãn tới ${nodeDisplay(t)} nữa → DỪNG! Lát cắt cực tiểu (S, T) có C(S, T) = ${sumExpr}${finalCutCap} = Max Flow!`,
          7,
        );
        break;
      }

      const delta = labels[t].sigma;
      const path: number[] = [];
      for (let v = t; v !== 0; v = labels[v].p) path.push(v);
      path.reverse();

      const hasBackward = path.some((v) => v !== s && labels[v].dir < 0);
      snap(
        labels,
        path,
        false,
        `Đợt ${round}: Gán nhãn tới được ${nodeDisplay(t)}! Tìm thấy đường tăng luồng ${path.map(nodeDisplay).join(" → ")} với lượng tăng σ = ${delta}${
          hasBackward ? " (có sử dụng cung nghịch −!)" : ""
        }.`,
        4,
      );

      for (let v = t; v !== s; v = labels[v].p) {
        const pr = labels[v].p;
        if (labels[v].dir > 0) fl[pr][v] += delta;
        else fl[v][pr] -= delta;
      }
      maxFlow += delta;
      snap(
        labels,
        path,
        false,
        `Đợt ${round}: Đã tăng thêm +${delta} dọc đường đi ⇒ Tổng luồng |f| tăng lên ${maxFlow}! Xóa nhãn để chạy đợt tiếp.`,
        6,
      );
      round++;
    }
  }

  return {
    mode: "maxflow",
    title: "Ford–Fulkerson / Edmonds–Karp — Gán nhãn (+ / −), Tăng luồng & Lát cắt (S, T)",
    directed: true,
    weighted: true,
    code: [
      "1: // Khởi tạo F[u][v] = 0; max_flow = 0;",
      "2: do { // Xóa nhãn; gán nhãn s (+1, 0, oo); enqueue(&Q, s);",
      "3:     // BFS: cung thuận F[u][v] < C[u][v] => dir=+1; cung nghịch F[v][u] > 0 => dir=-1;",
      "4:     if (labels[t].dir != 0) { int sigma = labels[t].sigma;",
      "5:         // Đi ngược từ t về s: dir>0 => F[p][v]+=sigma; dir<0 => F[v][p]-=sigma;",
      "6:         max_flow += sigma;",
      "7:     } else break; // S = {dir != 0}, T = {dir == 0} là Lát cắt cực tiểu",
      "8: } while (1);",
    ],
    steps,
    meta: {
      maxFlow,
      minCutS: finalS,
      minCutT: finalT,
      minCutCapacity: finalCutCap,
    },
  };
}

/* ============================================================================
   UNIFIED DISPATCHER
   ============================================================================ */

export interface BuildAlgoOptions {
  variant?: string;
  customGraph?: CustomGraphInput;
  startVertex?: number;
  targetVertex?: number;
}

export function buildAlgoRun(mode: AlgoVizMode, options: BuildAlgoOptions = {}): AlgoRunResult {
  const { variant, customGraph, startVertex, targetVertex } = options;
  switch (mode) {
    case "bfs":
      return buildBfsSteps(customGraph, startVertex);
    case "dfs":
      return buildDfsSteps((variant === "stack" ? "stack" : "rec"), customGraph, startVertex);
    case "color":
      return buildColorSteps((variant === "bipartite" ? "bipartite" : "cycle"), customGraph);
    case "tarjan":
      return buildTarjanSteps(customGraph);
    case "dijkstra":
      return buildDijkstraSteps(customGraph, startVertex, targetVertex);
    case "bellman":
      return buildBellmanSteps((variant === "negcycle" ? "negcycle" : "neg"), customGraph, startVertex);
    case "topo":
      return buildTopoSteps(customGraph);
    case "cpm":
      return buildCpmSteps();
    case "mst":
      return buildMstSteps((variant === "prim" ? "prim" : "kruskal"), customGraph, startVertex);
    case "maxflow":
      return buildMaxFlowSteps(customGraph, startVertex, targetVertex);
  }
}

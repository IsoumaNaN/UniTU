import { describe, expect, it } from "vitest";
import {
  buildAlgoRun,
  buildBellmanSteps,
  buildBfsSteps,
  buildColorSteps,
  buildCpmSteps,
  buildDfsSteps,
  buildDijkstraSteps,
  buildMaxFlowSteps,
  buildMstSteps,
  buildTarjanSteps,
  buildTopoSteps,
  createLabMatrixFromPreset,
  formatCustomGraphText,
  getTraversalPreset,
  parseCustomGraphInput,
  TRAVERSAL_PRESETS,
  type AlgoRunResult,
} from "../algorithms";

function assertValidRun(run: AlgoRunResult) {
  expect(run.steps.length).toBeGreaterThan(0);
  expect(run.code.length).toBeGreaterThan(0);
  for (const step of run.steps) {
    expect(step.msg.length).toBeGreaterThan(0);
    expect(step.line).toBeGreaterThanOrEqual(1);
    expect(step.line).toBeLessThanOrEqual(run.code.length);
    expect(step.nodes.length).toBeGreaterThan(0);
    expect(step.vars.length).toBeGreaterThan(0);
    const nodeIds = new Set(step.nodes.map((n) => n.id));
    for (const e of step.edges) {
      expect(nodeIds.has(e.u)).toBe(true);
      expect(nodeIds.has(e.v)).toBe(true);
    }
  }
}

describe("parseCustomGraphInput (Moodle CT175 format)", () => {
  it("parses unweighted undirected graph with blank lines and comments", () => {
    const raw = `
      // CT175 Moodle sample
      4 4
      1 2
      2 3
      3 4
      4 1
    `;
    const res = parseCustomGraphInput(raw, { directed: false, weighted: false });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.graph.n).toBe(4);
    expect(res.graph.m).toBe(4);
    expect(res.graph.directed).toBe(false);
    expect(res.graph.weighted).toBe(false);
    expect(res.graph.nodes).toHaveLength(4);
    expect(res.graph.edges).toEqual([
      { u: 1, v: 2, w: 1 },
      { u: 2, v: 3, w: 1 },
      { u: 3, v: 4, w: 1 },
      { u: 4, v: 1, w: 1 },
    ]);
    expect(res.warnings).toEqual([]);
  });

  it("parses weighted directed graph including negative edge weights", () => {
    const raw = "4 4\r\n1 2 4\r\n1 3 5\r\n3 2 -4\r\n2 4 2\r\n";
    const res = parseCustomGraphInput(raw, { directed: true, weighted: true });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.graph.directed).toBe(true);
    expect(res.graph.weighted).toBe(true);
    expect(res.graph.edges[2]).toEqual({ u: 3, v: 2, w: -4 });
  });

  it("warns and ignores extra lines beyond m or extra weight column in unweighted mode", () => {
    const raw = `
      3 2
      1 2 99
      2 3 42
      1 3
    `;
    const res = parseCustomGraphInput(raw, { directed: false, weighted: false });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.graph.edges).toHaveLength(2);
    expect(res.warnings.length).toBeGreaterThanOrEqual(2);
  });

  it("rejects malformed inputs with clear Vietnamese error messages", () => {
    expect(parseCustomGraphInput("   ").ok).toBe(false);
    expect(parseCustomGraphInput("5").ok).toBe(false);
    expect(parseCustomGraphInput("0 2\n1 2\n2 1").ok).toBe(false);
    expect(parseCustomGraphInput("4 3\n1 2\n2 3").ok).toBe(false); // missing edge
    expect(parseCustomGraphInput("3 1\n1 4").ok).toBe(false); // vertex out of range
    expect(parseCustomGraphInput("3 1\n1 2", { weighted: true }).ok).toBe(false); // missing weight
    expect(parseCustomGraphInput("3 1\n1 2 abc", { weighted: true }).ok).toBe(false); // NaN weight
  });
});

describe("CT175 10 Graph Algorithm Step Generators (default canonical graphs)", () => {
  it("1. BFS produces FIFO traversal order 1→2→3→4→5→6→7 and parent tree", () => {
    const run = buildBfsSteps();
    assertValidRun(run);
    expect(run.meta.order).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(run.meta.parent?.slice(1)).toEqual([0, 1, 1, 2, 2, 3, 4]);
    expect(run.steps[run.steps.length - 1].msg).toContain("1 → 2 → 3 → 4 → 5 → 6 → 7");
  });

  it("2. DFS recursive (1→n) vs Stack (pushing 1→n) produce distinct traversal orders", () => {
    const rec = buildDfsSteps("rec");
    const stack = buildDfsSteps("stack");
    assertValidRun(rec);
    assertValidRun(stack);

    expect(rec.meta.order).toEqual([1, 2, 3, 6, 7, 4, 5]);
    expect(stack.meta.order).toEqual([1, 3, 6, 7, 5, 2, 4]);
    expect(rec.meta.order).not.toEqual(stack.meta.order);
  });

  it("3a. 3-color DFS detects directed cycle (WHITE/GRAY/BLACK)", () => {
    const run = buildColorSteps("cycle");
    assertValidRun(run);
    expect(run.meta.hasCycle).toBe(true);
    expect(run.steps.some((s) => s.msg.includes("BẮT ĐƯỢC CHU TRÌNH"))).toBe(true);
    expect(run.steps.some((s) => s.edges.some((e) => e.state === "err"))).toBe(true);
  });

  it("3b. 2-color DFS detects bipartite conflict on odd cycle (BLUE/RED)", () => {
    const run = buildColorSteps("bipartite");
    assertValidRun(run);
    expect(run.meta.isBipartite).toBe(false);
    expect(run.steps.some((s) => s.msg.includes("XUNG ĐỘT"))).toBe(true);
    expect(run.steps.some((s) => s.edges.some((e) => e.state === "err"))).toBe(true);
  });

  it("4. Tarjan finds exactly 3 SCCs: {6}, {5,4}, {3,2,1}", () => {
    const run = buildTarjanSteps();
    assertValidRun(run);
    expect(run.meta.sccs).toHaveLength(3);
    expect(run.meta.sccs).toEqual([[6], [5, 4], [3, 2, 1]]);
    const lastStep = run.steps[run.steps.length - 1];
    expect(lastStep.nodes.every((n) => n.topBadge && n.topBadge.startsWith("("))).toBe(true);
  });

  it("5. Moore–Dijkstra computes pi[6] === 9 and shortest path 1→2→3→5→4→6", () => {
    const run = buildDijkstraSteps();
    assertValidRun(run);
    expect(run.meta.pi?.[6]).toBe(9);
    expect(run.meta.shortestPath).toEqual([1, 2, 3, 5, 4, 6]);
    const finalStep = run.steps[run.steps.length - 1];
    expect(finalStep.nodes.filter((n) => n.state === "ok-solid")).toHaveLength(6);
  });

  it("6a. Bellman–Ford handles valid negative edge without negative cycle (pi[2]=1, pi[4]=3)", () => {
    const run = buildBellmanSteps("neg");
    assertValidRun(run);
    expect(run.meta.hasNegativeCycle).toBe(false);
    expect(run.meta.pi?.slice(1)).toEqual([0, 1, 5, 3]);
  });

  it("6b. Bellman–Ford detects negative cycle on pass n", () => {
    const run = buildBellmanSteps("negcycle");
    assertValidRun(run);
    expect(run.meta.hasNegativeCycle).toBe(true);
    const lastStep = run.steps[run.steps.length - 1];
    expect(lastStep.msg).toContain("CHU TRÌNH ÂM");
    expect(lastStep.vars[0].val).toContain("n = 4");
    expect(lastStep.edges.some((e) => e.state === "err")).toBe(true);
  });

  it("7. Topo Kahn + Ranking S1/S2 yields order [1,2,3,4,5,6] and Chia kẹo sum = 13", () => {
    const run = buildTopoSteps();
    assertValidRun(run);
    expect(run.meta.hasCycle).toBe(false);
    expect(run.meta.topoOrder).toEqual([1, 2, 3, 4, 5, 6]);
    expect(run.meta.rank?.slice(1)).toEqual([0, 0, 1, 1, 2, 3]);
    expect(run.meta.candySum).toBe(13);
  });

  it("8. CPM computes t[β] === 10 and identifies critical path nodes α, 1, 3, 5, β", () => {
    const run = buildCpmSteps();
    assertValidRun(run);
    expect(run.meta.cpmT?.["β"]).toBe(10);
    expect(run.meta.cpmLateT?.["β"]).toBe(10);
    expect(run.meta.cpmT?.["2"]).toBe(0);
    expect(run.meta.cpmLateT?.["2"]).toBe(3);
    expect(run.meta.criticalNodes).toEqual(["α", "1", "3", "5", "β"]);
    const lastStep = run.steps[run.steps.length - 1];
    expect(lastStep.nodes.filter((n) => n.state === "err-solid").map((n) => n.id)).toEqual([
      "α",
      "1",
      "3",
      "5",
      "β",
    ]);
  });

  it("9. Kruskal and Prim both produce MST weight 12 with 5 edges", () => {
    const kruskal = buildMstSteps("kruskal");
    const prim = buildMstSteps("prim");
    assertValidRun(kruskal);
    assertValidRun(prim);

    expect(kruskal.meta.mstWeight).toBe(12);
    expect(kruskal.meta.mstEdges).toHaveLength(5);
    expect(prim.meta.mstWeight).toBe(12);
    expect(prim.meta.mstEdges).toHaveLength(5);
  });

  it("10. Ford–Fulkerson / Edmonds–Karp reaches Max Flow 15 and Min-Cut (S={1,2,3}, T={4,5,6})", () => {
    const run = buildMaxFlowSteps();
    assertValidRun(run);
    expect(run.meta.maxFlow).toBe(15);
    expect(run.meta.minCutS).toEqual([1, 2, 3]);
    expect(run.meta.minCutT).toEqual([4, 5, 6]);
    expect(run.meta.minCutCapacity).toBe(15);
    const lastStep = run.steps[run.steps.length - 1];
    expect(lastStep.cutOverlay).toBeDefined();
    expect(lastStep.cutOverlay?.cutCapacity).toBe(15);
  });
});

describe("Running algorithms on custom Moodle CT175 graphs", () => {
  it("runs custom bipartite graph with NO conflict (isBipartite === true)", () => {
    const parsed = parseCustomGraphInput("4 4\n1 2\n2 3\n3 4\n4 1", {
      directed: false,
      weighted: false,
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const run = buildAlgoRun("color", { variant: "bipartite", customGraph: parsed.graph });
    assertValidRun(run);
    expect(run.meta.isBipartite).toBe(true);
  });

  it("runs custom DAG on 3-color cycle check (hasCycle === false) and Topo", () => {
    const parsed = parseCustomGraphInput("4 4\n1 2\n1 3\n2 4\n3 4", {
      directed: true,
      weighted: false,
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const cyc = buildAlgoRun("color", { variant: "cycle", customGraph: parsed.graph });
    assertValidRun(cyc);
    expect(cyc.meta.hasCycle).toBe(false);

    const topo = buildAlgoRun("topo", { customGraph: parsed.graph });
    assertValidRun(topo);
    expect(topo.meta.hasCycle).toBe(false);
    expect(topo.meta.topoOrder).toEqual([1, 2, 3, 4]);
    expect(topo.meta.candySum).toBe(1 + 2 + 2 + 3);
  });

  it("detects cycle cleanly when cyclic custom graph is passed to Topo", () => {
    const parsed = parseCustomGraphInput("3 3\n1 2\n2 3\n3 1", {
      directed: true,
      weighted: false,
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const topo = buildTopoSteps(parsed.graph);
    assertValidRun(topo);
    expect(topo.meta.hasCycle).toBe(true);
    expect(topo.meta.candySum).toBeUndefined();
  });

  it("runs custom BFS, DFS, Tarjan, Dijkstra, Bellman, MST, and MaxFlow cleanly", () => {
    const gWeighted = parseCustomGraphInput(
      "4 5\n1 2 10\n1 3 10\n2 3 1\n2 4 10\n3 4 10",
      { directed: true, weighted: true },
    );
    expect(gWeighted.ok).toBe(true);
    if (!gWeighted.ok) return;

    const bfs = buildAlgoRun("bfs", { customGraph: gWeighted.graph, startVertex: 1 });
    assertValidRun(bfs);
    expect(bfs.meta.order).toEqual([1, 2, 3, 4]);

    const dfs = buildAlgoRun("dfs", { variant: "stack", customGraph: gWeighted.graph, startVertex: 1 });
    assertValidRun(dfs);
    expect(dfs.meta.order).toEqual([1, 3, 4, 2]);

    const tarjan = buildAlgoRun("tarjan", { customGraph: gWeighted.graph });
    assertValidRun(tarjan);
    expect(tarjan.meta.sccs).toHaveLength(4);

    const dijkstra = buildAlgoRun("dijkstra", {
      customGraph: gWeighted.graph,
      startVertex: 1,
      targetVertex: 4,
    });
    assertValidRun(dijkstra);
    expect(dijkstra.meta.pi?.[4]).toBe(20);

    const bellman = buildAlgoRun("bellman", {
      variant: "neg",
      customGraph: gWeighted.graph,
      startVertex: 1,
    });
    assertValidRun(bellman);
    expect(bellman.meta.hasNegativeCycle).toBe(false);
    expect(bellman.meta.pi?.[4]).toBe(20);

    const kruskal = buildAlgoRun("mst", { variant: "kruskal", customGraph: gWeighted.graph });
    const prim = buildAlgoRun("mst", { variant: "prim", customGraph: gWeighted.graph });
    assertValidRun(kruskal);
    assertValidRun(prim);
    expect(kruskal.meta.mstWeight).toBe(21);
    expect(prim.meta.mstWeight).toBe(21);

    const flow = buildAlgoRun("maxflow", {
      customGraph: gWeighted.graph,
      startVertex: 1,
      targetVertex: 4,
    });
    assertValidRun(flow);
    expect(flow.meta.maxFlow).toBe(20);
    expect(flow.meta.minCutCapacity).toBe(20);
  });

  it("handles Ford–Fulkerson backward residual edge (-, p, σ) on custom network", () => {
    // Shortest path 1->2->3->6 (len 3) saturates (2,3) first under Edmonds-Karp BFS.
    // Round 2 MUST traverse backward edge 3->2 (dir=-1) via 1->7->8->3->2->4->5->6!
    const parsed = parseCustomGraphInput(
      "8 9\n1 2 1\n2 3 1\n3 6 1\n2 4 1\n4 5 1\n5 6 1\n1 7 1\n7 8 1\n8 3 1",
      { directed: true, weighted: true },
    );
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const flow = buildMaxFlowSteps(parsed.graph, 1, 6);
    assertValidRun(flow);
    expect(flow.meta.maxFlow).toBe(2);
    expect(flow.meta.minCutCapacity).toBe(2);
    expect(flow.steps.some((s) => s.msg.includes("cung nghịch"))).toBe(true);
  });

  it("builds valid Mode 1 Live Lab presets including self-loop +2 degree case", () => {
    const loopPreset = createLabMatrixFromPreset("loop");
    expect(loopPreset.directed).toBe(false);
    expect(loopPreset.adj[1][1]).toBe(1);

    const k4Preset = createLabMatrixFromPreset("k4");
    expect(k4Preset.directed).toBe(false);
    let edgeCount = 0;
    for (let i = 1; i <= 5; i++) {
      for (let j = i; j <= 5; j++) edgeCount += k4Preset.adj[i][j];
    }
    expect(edgeCount).toBe(6);
  });
});

describe("Thầy Thức CTU Playlist: Presets, BFS/DFS Variants & Full-Graph BPLT Traversal", () => {
  it("provides 4 traversal presets with crisp non-overlapping coordinates and Moodle text", () => {
    expect(TRAVERSAL_PRESETS.map((p) => p.id)).toEqual([
      "default",
      "thay-thuc-2",
      "thay-thuc-2-disc",
      "thay-thuc-3",
    ]);

    const expectedSizes: Record<string, [number, number]> = {
      default: [7, 9],
      "thay-thuc-2": [7, 10],
      "thay-thuc-2-disc": [9, 11],
      "thay-thuc-3": [7, 7],
    };

    for (const preset of TRAVERSAL_PRESETS) {
      const [expN, expM] = expectedSizes[preset.id];
      expect(preset.graph.n).toBe(expN);
      expect(preset.graph.m).toBe(expM);
      expect(preset.graph.edges).toHaveLength(expM);
      expect(preset.graph.nodes).toHaveLength(expN);

      // Pairwise node separation ensures no overlapping circles or badges
      for (let i = 0; i < preset.graph.nodes.length; i++) {
        for (let j = i + 1; j < preset.graph.nodes.length; j++) {
          const a = preset.graph.nodes[i];
          const b = preset.graph.nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          expect(dist).toBeGreaterThanOrEqual(90);
        }
      }

      // Formatted Moodle text round-trips cleanly through parser
      const reparsed = parseCustomGraphInput(formatCustomGraphText(preset.graph), {
        directed: false,
        weighted: false,
      });
      expect(reparsed.ok).toBe(true);
    }

    expect(getTraversalPreset("thay-thuc-2-disc").autoFullGraph).toBe(true);
  });

  it("Thầy Thức #2 (7 10): DFS Stack (plain int, overwrite parent) yields 1→5→7→6→4→2→3 and exact parent tree", () => {
    const g2 = getTraversalPreset("thay-thuc-2").graph;
    const run = buildAlgoRun("dfs", { variant: "stack", customGraph: g2, startVertex: 1 });
    assertValidRun(run);

    expect(run.meta.order).toEqual([1, 5, 7, 6, 4, 2, 3]);
    expect(run.meta.parent?.slice(1)).toEqual([0, 4, 2, 6, 1, 5, 5]);
    expect(run.meta.duplicateSkips).toBe(4);
    expect(run.meta.components).toBe(1);

    // Plain int Stack (no Pair struct!) + overwrites parent[v] = u + skips duplicates
    expect(run.code.join("\n")).not.toContain("(Pair)");
    expect(run.code.join("\n")).toContain("int u = top(&S);");
    expect(run.code.join("\n")).toContain("push_stack(&S, v); parent[v] = u;");
    expect(run.code.join("\n")).toContain("if (mark[u]) continue;");
    expect(run.steps.some((s) => s.vars.some((v) => v.val.includes("(trùng)")))).toBe(true);
    expect(run.steps.some((s) => s.msg.includes("ghi đè LIFO"))).toBe(true);
  });

  it("Thầy Thức #3 (7 7): compares DFS Stack vs DFS Đệ quy (distinct orders & parent trees)", () => {
    const g3 = getTraversalPreset("thay-thuc-3").graph;

    const stack = buildAlgoRun("dfs", { variant: "stack", customGraph: g3, startVertex: 1 });
    const rec = buildAlgoRun("dfs", { variant: "rec", customGraph: g3, startVertex: 1 });
    const recOuter = buildAlgoRun("dfs", { variant: "rec-outer", customGraph: g3, startVertex: 1 });

    assertValidRun(stack);
    assertValidRun(rec);
    assertValidRun(recOuter);

    // DFS Stack on Đồ thị #3
    expect(stack.meta.order).toEqual([1, 5, 6, 2, 4, 3, 7]);
    expect(stack.meta.parent?.slice(1)).toEqual([0, 6, 1, 2, 1, 5, 3]);
    expect(stack.meta.duplicateSkips).toBe(1);

    // DFS Đệ quy Bản 2 (rec) on Đồ thị #3
    expect(rec.meta.order).toEqual([1, 2, 4, 6, 5, 3, 7]);
    expect(rec.meta.parent?.slice(1)).toEqual([0, 1, 1, 2, 6, 2, 3]);

    // DFS Đệ quy Bản 1 (rec-outer) produces identical traversal & parent tree to Bản 2
    expect(recOuter.meta.order).toEqual([1, 2, 4, 6, 5, 3, 7]);
    expect(recOuter.meta.parent?.slice(1)).toEqual([0, 1, 1, 2, 6, 2, 3]);

    // Stack and Recursive differ in BOTH traversal order and parent tree on Đồ thị #3
    expect(stack.meta.order).not.toEqual(rec.meta.order);
    expect(stack.meta.parent?.slice(1)).not.toEqual(rec.meta.parent?.slice(1));
  });

  it("Thầy Thức #3 (7 7): DFS Đệ quy call counts match 1+2m = 15 (rec-outer) vs n = 7 (rec)", () => {
    const g3 = getTraversalPreset("thay-thuc-3").graph;

    const rec = buildDfsSteps("rec", g3, 1);
    const recOuter = buildDfsSteps("rec-outer", g3, 1);
    assertValidRun(rec);
    assertValidRun(recOuter);

    expect(rec.meta.recursiveCalls).toBe(7); // n = 7
    expect(rec.meta.earlyReturns).toBe(0);
    expect(recOuter.meta.recursiveCalls).toBe(15); // 1 + 2*7 = 15
    expect(recOuter.meta.earlyReturns).toBe(8); // 15 - 7 = 8 early returns

    // Both variants expose live "Số lời gọi đệ quy" in C vars
    const recLastVars = rec.steps[rec.steps.length - 1].vars;
    const recOuterLastVars = recOuter.steps[recOuter.steps.length - 1].vars;
    expect(recLastVars.find((v) => v.name === "Số lời gọi đệ quy")?.val).toContain("7 lần");
    expect(recOuterLastVars.find((v) => v.name === "Số lời gọi đệ quy")?.val).toContain("15 lần");
    expect(recOuter.code.join("\n")).toContain("if (mark[u] == 1) return;");
  });

  it("Thầy Thức #2 (7 10): BFS enqueue & dequeue both produce 1→2→4→5→3→6→7 and identical parent tree", () => {
    const g2 = getTraversalPreset("thay-thuc-2").graph;

    const bfsEnq = buildAlgoRun("bfs", { variant: "enqueue", customGraph: g2, startVertex: 1 });
    const bfsDeq = buildAlgoRun("bfs", { variant: "dequeue", customGraph: g2, startVertex: 1 });

    assertValidRun(bfsEnq);
    assertValidRun(bfsDeq);

    // Same traversal order and parent tree
    expect(bfsEnq.meta.order).toEqual([1, 2, 4, 5, 3, 6, 7]);
    expect(bfsEnq.meta.parent?.slice(1)).toEqual([0, 1, 2, 1, 1, 2, 5]);
    expect(bfsDeq.meta.order).toEqual([1, 2, 4, 5, 3, 6, 7]);
    expect(bfsDeq.meta.parent?.slice(1)).toEqual([0, 1, 2, 1, 1, 2, 5]);

    // Enqueue: 7 pops, 0 duplicates; Dequeue (Video Thầy Thức): 11 loop iterations, 4 duplicate skips!
    expect(bfsEnq.meta.queueIterations).toBe(7);
    expect(bfsEnq.meta.duplicateSkips).toBe(0);
    expect(bfsDeq.meta.queueIterations).toBe(11);
    expect(bfsDeq.meta.duplicateSkips).toBe(4);

    // Harmonized Queue API + explicit parent[] = -1 + first-parent guard in dequeue
    for (const run of [bfsEnq, bfsDeq]) {
      const codeStr = run.code.join("\n");
      expect(codeStr).toContain("push_queue(&Q,");
      expect(codeStr).toContain("top(&Q)");
      expect(codeStr).toContain("pop(&Q)");
      expect(codeStr).toContain("parent[i] = -1;");
    }
    expect(bfsDeq.code.join("\n")).toContain("if (parent[v] == -1) parent[v] = u;");
    expect(bfsDeq.steps.some((s) => s.vars.some((v) => v.val.includes("(trùng)")))).toBe(true);
    expect(bfsDeq.steps.some((s) => s.msg.includes("GIỮ NGUYÊN cha đầu tiên"))).toBe(true);
  });

  it("Thầy Thức #2 Không liên thông (9 11): fullGraph traverses all 9 vertices and counts 2 BPLT across all BFS/DFS variants", () => {
    const gDisc = getTraversalPreset("thay-thuc-2-disc").graph;

    // Single-component default leaves {8, 9} unvisited
    const singleBfs = buildAlgoRun("bfs", { variant: "enqueue", customGraph: gDisc, fullGraph: false });
    const singleDfs = buildAlgoRun("dfs", { variant: "stack", customGraph: gDisc, fullGraph: false });
    assertValidRun(singleBfs);
    assertValidRun(singleDfs);
    expect(singleBfs.meta.order).toHaveLength(7);
    expect(singleBfs.meta.parent?.[8]).toBe(-1);
    expect(singleBfs.meta.components).toBe(1);
    expect(singleDfs.meta.order).toHaveLength(7);
    expect(singleDfs.meta.parent?.[8]).toBe(-1);
    expect(singleDfs.meta.components).toBe(1);

    // Full-graph traversal visits all 9 vertices across 2 BPLT with parent[1]=0, parent[8]=0, parent[9]=8
    const cases: { mode: "bfs" | "dfs"; variant: string; expectedOrder: number[]; expectedParent: number[] }[] = [
      {
        mode: "bfs",
        variant: "enqueue",
        expectedOrder: [1, 2, 4, 5, 3, 6, 7, 8, 9],
        expectedParent: [0, 1, 2, 1, 1, 2, 5, 0, 8],
      },
      {
        mode: "bfs",
        variant: "dequeue",
        expectedOrder: [1, 2, 4, 5, 3, 6, 7, 8, 9],
        expectedParent: [0, 1, 2, 1, 1, 2, 5, 0, 8],
      },
      {
        mode: "dfs",
        variant: "stack",
        expectedOrder: [1, 5, 7, 6, 4, 2, 3, 8, 9],
        expectedParent: [0, 4, 2, 6, 1, 5, 5, 0, 8],
      },
      {
        mode: "dfs",
        variant: "rec",
        expectedOrder: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        expectedParent: [0, 1, 2, 2, 4, 5, 5, 0, 8],
      },
      {
        mode: "dfs",
        variant: "rec-outer",
        expectedOrder: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        expectedParent: [0, 1, 2, 2, 4, 5, 5, 0, 8],
      },
    ];

    for (const c of cases) {
      const run = buildAlgoRun(c.mode, {
        variant: c.variant,
        customGraph: gDisc,
        startVertex: 1,
        fullGraph: true,
      });
      assertValidRun(run);
      expect(run.meta.order).toEqual(c.expectedOrder);
      expect(run.meta.parent?.slice(1)).toEqual(c.expectedParent);
      expect(run.meta.components).toBe(2);
      const lastVars = run.steps[run.steps.length - 1].vars;
      expect(lastVars.find((v) => v.name === "Số BPLT")?.val).toContain("2");
    }

    // Verify recursive call formula on 2-component graph: rec = 9 (n), rec-outer = 2 + 2*11 = 24
    const recDisc = buildDfsSteps("rec", gDisc, 1, true);
    const recOuterDisc = buildDfsSteps("rec-outer", gDisc, 1, true);
    expect(recDisc.meta.recursiveCalls).toBe(9);
    expect(recOuterDisc.meta.recursiveCalls).toBe(24);
  });
});

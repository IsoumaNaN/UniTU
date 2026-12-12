/* ==========================================================================
   UniTU — CT175 Interactive Step-by-Step Graph Visualizer Engine
   11 visual modes: Live Graph Lab, BFS, DFS (Rec/Stack), 3-Color/2-Color,
   Tarjan SCC, Moore-Dijkstra, Bellman-Ford, Topo & Rank, CPM, MST (Kruskal/Prim),
   and Ford-Fulkerson / Edmonds-Karp Max Flow + Min Cut.
   Pure vanilla SVG + JS, 100% offline, Light/Dark adaptive.
   ========================================================================== */
(function () {
  "use strict";

  const C = {
    surface: "var(--surface)",
    surfaceAlt: "var(--surface-alt)",
    text: "var(--text)",
    muted: "var(--text-muted)",
    border: "var(--border)",
    borderStrong: "var(--border-strong)",
    brand: "var(--brand)",
    brandSoft: "var(--brand-soft)",
    brandOn: "var(--brand-on)",
    ok: "var(--ok)",
    okSoft: "var(--ok-soft)",
    err: "var(--err)",
    errSoft: "var(--err-soft)",
    warn: "var(--warn)",
    warnSoft: "var(--warn-soft)",
    font: "var(--font-sans)",
    mono: "var(--font-mono)"
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ==================== SHARED SVG GRAPH RENDERER ==================== */
  function renderGraphSVG({
    viewBox = "0 0 680 310",
    directed = false,
    nodes = [],
    edges = [],
    cutLine = false,
    legend = []
  }) {
    const defs =
      `<defs>` +
      `<marker id="vz-arr-def" viewBox="0 0 10 10" refX="8.8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M 0 1.4 L 9.5 5 L 0 8.6 z" fill="${C.borderStrong}"/></marker>` +
      `<marker id="vz-arr-brand" viewBox="0 0 10 10" refX="8.8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M 0 1.4 L 9.5 5 L 0 8.6 z" fill="${C.brand}"/></marker>` +
      `<marker id="vz-arr-ok" viewBox="0 0 10 10" refX="8.8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M 0 1.4 L 9.5 5 L 0 8.6 z" fill="${C.ok}"/></marker>` +
      `<marker id="vz-arr-warn" viewBox="0 0 10 10" refX="8.8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M 0 1.4 L 9.5 5 L 0 8.6 z" fill="${C.warn}"/></marker>` +
      `<marker id="vz-arr-err" viewBox="0 0 10 10" refX="8.8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M 0 1.4 L 9.5 5 L 0 8.6 z" fill="${C.err}"/></marker>` +
      `</defs>`;

    const nodeMap = {};
    nodes.forEach((n) => { nodeMap[n.id] = n; });

    let body = "";

    if (cutLine) {
      body += `<path d="M 355 24 Q 325 155 365 286" fill="none" stroke="${C.err}" stroke-width="2.4" stroke-dasharray="7 5"/>`;
      body += `<text x="315" y="34" text-anchor="end" font-family="${C.font}" font-size="11.5" font-weight="700" fill="${C.brand}">Tập S (có nhãn)</text>`;
      body += `<text x="372" y="34" text-anchor="start" font-family="${C.font}" font-size="11.5" font-weight="700" fill="${C.err}">Tập T (chưa nhãn)</text>`;
    }

    // Draw edges
    edges.forEach((e) => {
      const n1 = nodeMap[e.u];
      const n2 = nodeMap[e.v];
      if (!n1 || !n2) return;
      const state = e.state || "idle";
      let stroke = C.borderStrong;
      let sw = 2;
      let dash = e.dash || "";
      let mk = "vz-arr-def";
      if (state === "active") { stroke = C.warn; sw = 3.2; mk = "vz-arr-warn"; }
      else if (state === "tree" || state === "ok") { stroke = C.ok; sw = 3; mk = "vz-arr-ok"; }
      else if (state === "brand") { stroke = C.brand; sw = 2.8; mk = "vz-arr-brand"; }
      else if (state === "err") { stroke = C.err; sw = 3; mk = "vz-arr-err"; }
      else if (state === "dim") { stroke = C.border; sw = 1.4; dash = "4 4"; mk = "vz-arr-def"; }

      const isDir = e.directed != null ? e.directed : directed;
      const markerAttr = isDir ? ` marker-end="url(#${mk})"` : "";
      const dashAttr = dash ? ` stroke-dasharray="${dash}"` : "";

      if (e.u === e.v) {
        // Self-loop above vertex
        const r = n1.r || 20;
        const lx = n1.x, ly = n1.y - r;
        body += `<path d="M ${lx - 11} ${ly + 2} C ${lx - 36} ${ly - 42}, ${lx + 36} ${ly - 42}, ${lx + 11} ${ly + 2}" fill="none" stroke="${stroke}" stroke-width="${sw}"${dashAttr}${markerAttr}/>`;
        if (e.label != null) {
          body += edgePill(lx, ly - 38, e.label, stroke, state);
        }
        return;
      }

      const r1 = n1.r || 20;
      const r2 = n2.r || 20;
      const bend = e.bend || 0;
      if (bend !== 0) {
        const dx = n2.x - n1.x, dy = n2.y - n1.y, len = Math.hypot(dx, dy) || 1;
        const cx = (n1.x + n2.x) / 2 + (-dy / len) * bend;
        const cy = (n1.y + n2.y) / 2 + (dx / len) * bend;
        const d1x = cx - n1.x, d1y = cy - n1.y, l1 = Math.hypot(d1x, d1y) || 1;
        const d2x = n2.x - cx, d2y = n2.y - cy, l2 = Math.hypot(d2x, d2y) || 1;
        const x1 = n1.x + (d1x / l1) * r1;
        const y1 = n1.y + (d1y / l1) * r1;
        const x2 = n2.x - (d2x / l2) * (r2 + (isDir ? 3 : 0));
        const y2 = n2.y - (d2y / l2) * (r2 + (isDir ? 3 : 0));
        body += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${dashAttr}${markerAttr}/>`;
        if (e.label != null) {
          const lx = (x1 + 2 * cx + x2) / 4 + (e.lx || 0);
          const ly = (y1 + 2 * cy + y2) / 4 + (e.ly || 0);
          body += edgePill(lx, ly, e.label, stroke, state);
        }
      } else {
        const dx = n2.x - n1.x, dy = n2.y - n1.y, len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len;
        const x1 = n1.x + ux * r1;
        const y1 = n1.y + uy * r1;
        const x2 = n2.x - ux * (r2 + (isDir ? 3 : 0));
        const y2 = n2.y - uy * (r2 + (isDir ? 3 : 0));
        body += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${dashAttr}${markerAttr}/>`;
        if (e.label != null) {
          const mx = (x1 + x2) / 2 + (e.lx || 0);
          const my = (y1 + y2) / 2 + (e.ly || 0);
          body += edgePill(mx, my, e.label, stroke, state);
        }
      }
    });

    // Draw nodes
    nodes.forEach((n) => {
      const r = n.r || 20;
      const st = n.state || "idle";
      let fill = C.surface, stroke = C.borderStrong, fg = C.text, sw = 2.1;
      if (st === "current") { fill = C.warn; stroke = C.warn; fg = "#140f04"; sw = 2.8; }
      else if (st === "queued" || st === "gray" || st === "brand") { fill = C.brandSoft; stroke = C.brand; fg = C.brand; sw = 2.5; }
      else if (st === "brand-solid") { fill = C.brand; stroke = C.brand; fg = C.brandOn; sw = 2.6; }
      else if (st === "visited" || st === "ok" || st === "blue") { fill = C.okSoft; stroke = C.ok; fg = C.ok; sw = 2.4; }
      else if (st === "ok-solid") { fill = C.ok; stroke = C.ok; fg = "#ffffff"; sw = 2.6; }
      else if (st === "err" || st === "red") { fill = C.errSoft; stroke = C.err; fg = C.err; sw = 2.5; }
      else if (st === "err-solid") { fill = C.err; stroke = C.err; fg = "#ffffff"; sw = 2.6; }
      else if (st === "warn") { fill = C.warnSoft; stroke = C.warn; fg = C.warn; sw = 2.4; }
      else if (st === "black") { fill = C.surfaceAlt; stroke = C.muted; fg = C.muted; sw = 2; }
      else if (st === "selected") { fill = C.brand; stroke = C.brand; fg = C.brandOn; sw = 3; }

      const clickAttr = n.interactive ? ` class="vz-node-hit" data-lab-node="${n.id}" style="cursor:pointer"` : "";
      body += `<g${clickAttr}>`;
      if (st === "current" || st === "selected") {
        body += `<circle cx="${n.x}" cy="${n.y}" r="${r + 5}" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
      }
      body += `<circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
      body += `<text x="${n.x}" y="${n.y}" text-anchor="middle" dominant-baseline="central" font-family="${C.font}" font-size="14.5" font-weight="700" fill="${fg}">${esc(n.label != null ? n.label : n.id)}</text>`;
      body += `</g>`;

      if (n.topBadge) {
        body += badgeTag(n.x, n.y - r - 12, n.topBadge, n.badgeColor || C.muted);
      }
      if (n.botBadge) {
        body += badgeTag(n.x, n.y + r + 13, n.botBadge, n.botColor || C.brand);
      }
    });

    const legendHtml = legend.length
      ? `<div class="vz-legend">${legend.map((l) => `<span><i class="vz-dot vz-dot-${l.cls}"></i>${esc(l.text)}</span>`).join("")}</div>`
      : "";

    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="vz-svg" role="img">` +
      defs + body + `</svg>` + legendHtml
    );
  }

  function edgePill(x, y, text, color, state) {
    const s = String(text);
    const w = Math.max(22, s.length * 7.6 + 10);
    let bg = C.surface, fg = color, bd = C.borderStrong;
    if (state === "active") { bg = C.warnSoft; fg = C.warn; bd = C.warn; }
    else if (state === "ok" || state === "tree") { bg = C.okSoft; fg = C.ok; bd = C.ok; }
    else if (state === "err") { bg = C.errSoft; fg = C.err; bd = C.err; }
    else if (state === "brand") { bg = C.brandSoft; fg = C.brand; bd = C.brand; }
    else { fg = C.text; }
    return (
      `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - 10).toFixed(1)}" width="${w.toFixed(1)}" height="20" rx="5" fill="${bg}" stroke="${bd}" stroke-width="1"/>` +
      `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${C.mono}" font-size="11.5" font-weight="700" fill="${fg}">${esc(s)}</text>`
    );
  }

  function badgeTag(x, y, text, color) {
    const s = String(text);
    const w = Math.max(30, s.length * 6.8 + 10);
    return (
      `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - 9).toFixed(1)}" width="${w.toFixed(1)}" height="18" rx="4" fill="${C.surface}" stroke="${C.border}" stroke-width="1"/>` +
      `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${C.mono}" font-size="11" font-weight="600" fill="${color}">${esc(s)}</text>`
    );
  }

  /* ========================================================================
     MODE 1: INTERACTIVE GRAPH REPRESENTATION LAB (BUỔI 1)
     ======================================================================== */
  const LAB_NODES = [
    { id: 1, x: 140, y: 74 },
    { id: 2, x: 350, y: 60 },
    { id: 3, x: 540, y: 120 },
    { id: 4, x: 430, y: 245 },
    { id: 5, x: 195, y: 235 }
  ];

  const labState = {
    directed: false,
    selectedNode: null,
    // 1..5 x 1..5 matrix
    adj: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 1, 0, 0, 1],
      [0, 1, 0, 1, 0, 1],
      [0, 0, 1, 0, 1, 0],
      [0, 0, 0, 1, 0, 1],
      [0, 1, 1, 0, 1, 0]
    ]
  };

  function labResetPreset(preset) {
    labState.selectedNode = null;
    for (let i = 1; i <= 5; i++) for (let j = 1; j <= 5; j++) labState.adj[i][j] = 0;
    const add = (u, v) => {
      labState.adj[u][v] = 1;
      if (!labState.directed && u !== v) labState.adj[v][u] = 1;
    };
    if (preset === "simple") {
      labState.directed = false;
      [[1, 2], [1, 5], [2, 3], [2, 5], [3, 4], [4, 5]].forEach(([u, v]) => add(u, v));
    } else if (preset === "loop") {
      labState.directed = false;
      [[1, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1]].forEach(([u, v]) => add(u, v));
    } else if (preset === "directed") {
      labState.directed = true;
      [[1, 2], [2, 3], [3, 4], [4, 2], [1, 5], [5, 4]].forEach(([u, v]) => add(u, v));
    } else if (preset === "k4") {
      labState.directed = false;
      for (let i = 1; i <= 4; i++) for (let j = i + 1; j <= 4; j++) add(i, j);
    }
  }

  function labToggleEdge(u, v) {
    const next = labState.adj[u][v] ? 0 : 1;
    labState.adj[u][v] = next;
    if (!labState.directed && u !== v) labState.adj[v][u] = next;
  }

  function renderLabMode(container) {
    const n = 5;
    const edges = [];
    const edgeList = [];
    for (let u = 1; u <= n; u++) {
      for (let v = labState.directed ? 1 : u; v <= n; v++) {
        if (labState.adj[u][v] > 0) {
          edgeList.push([u, v]);
          const hasReverse = labState.directed && u !== v && labState.adj[v][u] > 0;
          edges.push({
            u,
            v,
            directed: labState.directed,
            bend: hasReverse ? 24 : 0,
            state: u === v ? "err" : "brand"
          });
        }
      }
    }

    const nodes = LAB_NODES.map((nd) => {
      let badge = "";
      if (labState.directed) {
        let ind = 0, outd = 0;
        for (let k = 1; k <= n; k++) { outd += labState.adj[nd.id][k]; ind += labState.adj[k][nd.id]; }
        badge = `in=${ind} out=${outd}`;
      } else {
        let d = 0;
        for (let k = 1; k <= n; k++) d += labState.adj[nd.id][k];
        d += labState.adj[nd.id][nd.id]; // loop +2
        badge = `deg=${d}${labState.adj[nd.id][nd.id] ? " (+2 khuyên)" : ""}`;
      }
      return {
        ...nd,
        interactive: true,
        state: labState.selectedNode === nd.id ? "selected" : (labState.adj[nd.id][nd.id] ? "err" : "brand"),
        botBadge: badge,
        botColor: labState.adj[nd.id][nd.id] ? C.err : C.brand
      };
    });

    const svgHtml = renderGraphSVG({
      viewBox: "0 0 680 300",
      directed: labState.directed,
      nodes,
      edges,
      legend: [
        { cls: "brand", text: "Bấm 2 đỉnh bất kỳ trên hình (hoặc bấm cùng 1 đỉnh 2 lần để tạo khuyên!) để thêm/xóa cung" },
        { cls: "err", text: "Khuyên (u,u) tính +2 bậc vô hướng" }
      ]
    });

    // Matrix interactive HTML
    let matHtml = `<table class="vz-mat"><thead><tr><th>A</th>${[1, 2, 3, 4, 5].map((i) => `<th>${i}</th>`).join("")}</tr></thead><tbody>`;
    for (let u = 1; u <= n; u++) {
      matHtml += `<tr><th>${u}</th>`;
      for (let v = 1; v <= n; v++) {
        const val = labState.adj[u][v];
        const isLoop = u === v && val > 0;
        matHtml += `<td><button type="button" class="vz-mat-cell${val ? " is-on" : ""}${isLoop ? " is-loop" : ""}" data-mat-u="${u}" data-mat-v="${v}" aria-label="Bật tắt cung (${u},${v})">${val}</button></td>`;
      }
      matHtml += `</tr>`;
    }
    matHtml += `</tbody></table>`;

    const dscHtml = edgeList.length
      ? edgeList.map(([u, v], idx) => `<span class="vz-chip">e[${idx}]: (${u}, ${v})</span>`).join("")
      : `<span class="muted-text">Chưa có cung nào (m = 0)</span>`;

    let adjListHtml = "";
    for (let u = 1; u <= n; u++) {
      const nb = [];
      for (let v = 1; v <= n; v++) if (labState.adj[u][v] > 0) nb.push(v);
      adjListHtml += `<div class="vz-adj-row"><strong>${u}</strong> → ${nb.length ? nb.join(", ") : "<span class='muted-text'>∅</span>"}</div>`;
    }

    container.innerHTML = `
      <div class="vz-subbar">
        <div class="segmented" role="group" aria-label="Loại đồ thị">
          <button type="button" class="seg-btn" data-lab-dir="0" aria-pressed="${!labState.directed}">Vô hướng</button>
          <button type="button" class="seg-btn" data-lab-dir="1" aria-pressed="${labState.directed}">Có hướng</button>
        </div>
        <div class="vz-preset-btns">
          <button type="button" class="btn btn-secondary btn-sm" data-lab-preset="simple">Mẫu đơn đồ thị</button>
          <button type="button" class="btn btn-secondary btn-sm" data-lab-preset="loop">Mẫu có khuyên</button>
          <button type="button" class="btn btn-secondary btn-sm" data-lab-preset="directed">Mẫu có hướng</button>
          <button type="button" class="btn btn-secondary btn-sm" data-lab-preset="k4">Đồ thị đầy đủ K4</button>
        </div>
      </div>

      <div class="vz-lab-grid">
        <div class="vz-stage-card">
          <div class="vz-stage-head">
            <span>Hình vẽ trực quan · ${labState.directed ? "Có hướng" : "Vô hướng"} (n = 5, m = ${edgeList.length})</span>
            <span class="mono-stat">${labState.selectedNode ? `Đang chọn đỉnh ${labState.selectedNode} — bấm đỉnh đích` : "Bấm đỉnh trên hình hoặc bấm ô ma trận"}</span>
          </div>
          ${svgHtml}
        </div>

        <div class="vz-lab-panels">
          <div class="vz-mini-card">
            <h3>1. Ma trận kề <code>A[u][v]</code> (bấm ô để bật/tắt)</h3>
            ${matHtml}
          </div>
          <div class="vz-mini-card">
            <h3>2. Danh sách cung <code>edges[0..${Math.max(0, edgeList.length - 1)}]</code></h3>
            <div class="vz-chip-wrap">${dscHtml}</div>
          </div>
          <div class="vz-mini-card">
            <h3>3. Danh sách đỉnh kề <code>neighbours(u)</code></h3>
            <div class="vz-adj-list">${adjListHtml}</div>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     STEP GENERATORS FOR 10 ALGORITHMS
     ======================================================================== */
  const TRAV_NODES = [
    { id: 1, x: 110, y: 155 },
    { id: 2, x: 250, y: 74 },
    { id: 3, x: 250, y: 236 },
    { id: 4, x: 420, y: 58 },
    { id: 5, x: 420, y: 155 },
    { id: 6, x: 420, y: 252 },
    { id: 7, x: 585, y: 155 }
  ];
  const TRAV_EDGES = [[1, 2], [1, 3], [2, 3], [2, 4], [2, 5], [3, 6], [4, 7], [5, 7], [6, 7]];

  function buildBfsSteps() {
    const n = 7;
    const adj = Array.from({ length: n + 1 }, () => []);
    TRAV_EDGES.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });
    adj.forEach((a) => a.sort((x, y) => x - y));

    const mark = Array(n + 1).fill(0);
    const parent = Array(n + 1).fill(-1);
    const q = [];
    const order = [];
    const treeSet = new Set();
    const steps = [];

    const snap = (cur, activeEdge, msg, line) => {
      const nodes = TRAV_NODES.map((nd) => {
        let st = "idle";
        if (nd.id === cur) st = "current";
        else if (order.includes(nd.id)) st = "ok";
        else if (q.includes(nd.id)) st = "queued";
        return { ...nd, state: st, botBadge: parent[nd.id] !== -1 ? `p=${parent[nd.id]}` : (nd.id === 1 ? "gốc" : "") };
      });
      const edges = TRAV_EDGES.map(([u, v]) => {
        const k1 = `${u}-${v}`, k2 = `${v}-${u}`;
        let st = "idle";
        if (activeEdge && ((activeEdge[0] === u && activeEdge[1] === v) || (activeEdge[0] === v && activeEdge[1] === u))) st = "active";
        else if (treeSet.has(k1) || treeSet.has(k2)) st = "tree";
        return { u, v, state: st };
      });
      steps.push({
        svg: renderGraphSVG({
          directed: false, nodes, edges,
          legend: [
            { cls: "warn", text: "Đang xử lý u" },
            { cls: "brand", text: "Đang chờ trong Queue" },
            { cls: "ok", text: "Đã duyệt xong & Cạnh cây duyệt" }
          ]
        }),
        msg, line,
        vars: [
          { name: "Queue (FIFO)", val: q.length ? `[ ${q.join(", ")} ]` : "[ rỗng ]" },
          { name: "Thứ tự duyệt", val: order.length ? order.join(" → ") : "—" },
          { name: "Mảng parent[]", val: Array.from({ length: n }, (_, i) => `${i + 1}:${parent[i + 1]}`).join(" · ") }
        ]
      });
    };

    q.push(1); mark[1] = 1; parent[1] = 0;
    snap(null, null, "Khởi tạo BFS từ đỉnh 1: đánh dấu mark[1] = 1, parent[1] = 0 và đưa 1 vào Queue.", 1);

    while (q.length) {
      const u = q.shift();
      order.push(u);
      snap(u, null, `Lấy đỉnh đầu hàng đợi u = ${u} ra duyệt (FIFO). In ra ${u}.`, 3);
      for (const v of adj[u]) {
        if (!mark[v]) {
          mark[v] = 1;
          parent[v] = u;
          q.push(v);
          treeSet.add(`${u}-${v}`);
          snap(u, [u, v], `Đỉnh kề v = ${v} chưa duyệt → đánh dấu mark[${v}] = 1, gán parent[${v}] = ${u} và đẩy ${v} vào cuối Queue.`, 5);
        } else {
          snap(u, [u, v], `Xét đỉnh kề v = ${v}: mark[${v}] == 1 (đã thăm hoặc đã trong Queue) → bỏ qua.`, 4);
        }
      }
    }
    snap(null, null, `Queue rỗng → kết thúc BFS! Thứ tự duyệt: ${order.join(" → ")}.`, 7);
    return {
      title: "BFS — Duyệt theo chiều rộng (Hàng đợi Queue)",
      code: [
        "1: enqueue(&Q, s); mark[s] = 1; parent[s] = 0;",
        "2: while (!empty(&Q)) {",
        "3:     int u = front(&Q); dequeue(&Q); printf(\"%d\\n\", u);",
        "4:     for (int v = 1; v <= G->n; v++) if (G->A[u][v] > 0 && !mark[v]) {",
        "5:         mark[v] = 1; parent[v] = u; enqueue(&Q, v);",
        "6:     }",
        "7: }"
      ],
      steps
    };
  }

  function buildDfsSteps(variant) {
    const n = 7;
    const adj = Array.from({ length: n + 1 }, () => []);
    TRAV_EDGES.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });
    adj.forEach((a) => a.sort((x, y) => x - y));

    const mark = Array(n + 1).fill(0);
    const parent = Array(n + 1).fill(-1);
    const order = [];
    const treeSet = new Set();
    const steps = [];

    if (variant === "rec") {
      const callStack = [];
      const snap = (cur, activeEdge, msg, line) => {
        const nodes = TRAV_NODES.map((nd) => {
          let st = "idle";
          if (nd.id === cur) st = "current";
          else if (callStack.includes(nd.id)) st = "queued";
          else if (mark[nd.id]) st = "ok";
          return { ...nd, state: st, botBadge: parent[nd.id] !== -1 ? `p=${parent[nd.id]}` : "" };
        });
        const edges = TRAV_EDGES.map(([u, v]) => {
          const k1 = `${u}-${v}`, k2 = `${v}-${u}`;
          let st = "idle";
          if (activeEdge && ((activeEdge[0] === u && activeEdge[1] === v) || (activeEdge[0] === v && activeEdge[1] === u))) st = "active";
          else if (treeSet.has(k1) || treeSet.has(k2)) st = "tree";
          return { u, v, state: st };
        });
        steps.push({
          svg: renderGraphSVG({
            directed: false, nodes, edges,
            legend: [
              { cls: "warn", text: "Đỉnh u đang chạy" },
              { cls: "brand", text: "Đang mở trên Call Stack" },
              { cls: "ok", text: "Đã xong nhánh" }
            ]
          }),
          msg, line,
          vars: [
            { name: "Call Stack đệ quy", val: callStack.length ? callStack.join(" → ") : "[ trống ]" },
            { name: "Thứ tự DFS Đệ quy", val: order.length ? order.join(" → ") : "—" },
            { name: "Mảng parent[]", val: Array.from({ length: n }, (_, i) => `${i + 1}:${parent[i + 1]}`).join(" · ") }
          ]
        });
      };

      function dfs(u, p) {
        mark[u] = 1; parent[u] = p; order.push(u); callStack.push(u);
        snap(u, p > 0 ? [p, u] : null, `Gọi DFS(${u}, p=${p}): đánh dấu mark[${u}] = 1, in ${u}, xét đỉnh kề từ nhỏ tới lớn.`, 2);
        for (const v of adj[u]) {
          if (!mark[v]) {
            treeSet.add(`${u}-${v}`);
            snap(u, [u, v], `Từ ${u} gặp đỉnh kề v = ${v} chưa duyệt → đi sâu ngay vào DFS(${v}, ${u})!`, 4);
            dfs(v, u);
          }
        }
        callStack.pop();
        snap(callStack[callStack.length - 1] || null, null, `Hết đỉnh kề chưa thăm từ ${u} → quay lui (backtrack).`, 6);
      }
      dfs(1, 0);
      return {
        title: "DFS Đệ quy (đi sâu nhánh nhỏ nhất trước: 1 → 2 → 3 → 6 → 7 → 4 → 5)",
        code: [
          "1: void dfs(Graph *pG, int u, int p) {",
          "2:     mark[u] = 1; parent[u] = p; printf(\"%d\\n\", u);",
          "3:     for (int v = 1; v <= pG->n; v++)",
          "4:         if (pG->A[u][v] > 0 && !mark[v])",
          "5:             dfs(pG, v, u);",
          "6: }"
        ],
        steps
      };
    }

    // Stack LIFO pushing 1..n (CT175 classic!)
    const stArr = [{ u: 1, p: 0 }];
    const snap = (cur, activeEdge, msg, line) => {
      const inS = new Set(stArr.map((x) => x.u));
      const nodes = TRAV_NODES.map((nd) => {
        let st = "idle";
        if (nd.id === cur) st = "current";
        else if (mark[nd.id]) st = "ok";
        else if (inS.has(nd.id)) st = "queued";
        return { ...nd, state: st, botBadge: parent[nd.id] !== -1 ? `p=${parent[nd.id]}` : "" };
      });
      const edges = TRAV_EDGES.map(([u, v]) => {
        const k1 = `${u}-${v}`, k2 = `${v}-${u}`;
        let st = "idle";
        if (activeEdge && ((activeEdge[0] === u && activeEdge[1] === v) || (activeEdge[0] === v && activeEdge[1] === u))) st = "active";
        else if (treeSet.has(k1) || treeSet.has(k2)) st = "tree";
        return { u, v, state: st };
      });
      steps.push({
        svg: renderGraphSVG({
          directed: false, nodes, edges,
          legend: [
            { cls: "warn", text: "Đỉnh u vừa pop" },
            { cls: "brand", text: "Đang nằm trên Stack" },
            { cls: "ok", text: "Đã duyệt (mark=1)" }
          ]
        }),
        msg, line,
        vars: [
          { name: "Stack (đỉnh ở bên PHẢI)", val: stArr.length ? `[ ${stArr.map((x) => `${x.u}(p=${x.p})`).join(", ")} ]` : "[ rỗng ]" },
          { name: "Thứ tự DFS Stack", val: order.length ? order.join(" → ") : "—" },
          { name: "Chú ý thầy Thức", val: "Đẩy 1→n vào Stack nên đỉnh LỚN nhất bị pop trước!" }
        ]
      });
    };

    snap(null, null, "Khởi tạo Stack chứa (u=1, p=0). Chú ý: CHƯA đánh dấu mark[1]=1 cho tới lúc pop!", 1);
    while (stArr.length) {
      const { u, p } = stArr.pop();
      if (mark[u]) {
        snap(u, null, `Pop (${u}, p=${p}) nhưng mark[${u}] == 1 (đã duyệt trước đó rồi) → bỏ qua!`, 3);
        continue;
      }
      mark[u] = 1; parent[u] = p; order.push(u);
      if (p > 0) treeSet.add(`${p}-${u}`);
      snap(u, p > 0 ? [p, u] : null, `Pop (${u}, p=${p}): chưa duyệt → chốt mark[${u}]=1, parent[${u}]=${p}, in ${u}.`, 4);
      const pushed = [];
      for (const v of adj[u]) {
        if (!mark[v]) {
          stArr.push({ u: v, p: u });
          pushed.push(v);
        }
      }
      if (pushed.length) {
        snap(u, null, `Đẩy các đỉnh kề chưa duyệt của ${u} theo thứ tự 1→n vào Stack: [${pushed.join(", ")}] ⇒ đỉnh ${pushed[pushed.length - 1]} nằm trên cùng!`, 6);
      }
    }
    snap(null, null, `Stack rỗng → kết thúc! Thứ tự DFS Stack là ${order.join(" → ")} (khác DFS Đệ quy!).`, 7);
    return {
      title: "DFS dùng Ngăn xếp (Stack — đẩy kề 1→n theo bài tập lý thuyết Tuần 2)",
      code: [
        "1: push(&S, (Pair){s, 0});",
        "2: while (!empty(&S)) {",
        "3:     Pair cur = pop(&S); if (mark[cur.u]) continue;",
        "4:     mark[cur.u] = 1; parent[cur.u] = cur.p; printf(\"%d\\n\", cur.u);",
        "5:     for (int v = 1; v <= G->n; v++)",
        "6:         if (G->A[cur.u][v] > 0 && !mark[v]) push(&S, (Pair){v, cur.u});",
        "7: }"
      ],
      steps
    };
  }

  function buildColorSteps(variant) {
    if (variant === "cycle") {
      const nodesPos = [
        { id: 1, x: 100, y: 155 },
        { id: 2, x: 255, y: 78 },
        { id: 3, x: 430, y: 78 },
        { id: 4, x: 575, y: 155 },
        { id: 5, x: 345, y: 235 }
      ];
      const edgesRaw = [[1, 2], [1, 5], [2, 3], [3, 4], [5, 4], [4, 2]];
      const adj = { 1: [2, 5], 2: [3], 3: [4], 4: [2], 5: [4] };
      const col = { 1: "WHITE", 2: "WHITE", 3: "WHITE", 4: "WHITE", 5: "WHITE" };
      const steps = [];
      let found = false;

      const snap = (cur, activeEdge, backEdge, msg, line) => {
        const nodes = nodesPos.map((nd) => {
          let st = "idle";
          if (nd.id === cur && !backEdge) st = "current";
          else if (col[nd.id] === "GRAY") st = "warn";
          else if (col[nd.id] === "BLACK") st = "black";
          return { ...nd, state: st, botBadge: col[nd.id], botColor: col[nd.id] === "GRAY" ? C.warn : C.muted };
        });
        const edges = edgesRaw.map(([u, v]) => {
          let st = "idle";
          if (backEdge && backEdge[0] === u && backEdge[1] === v) st = "err";
          else if (activeEdge && activeEdge[0] === u && activeEdge[1] === v) st = "active";
          return { u, v, state: st, bend: (u === 4 && v === 2) ? -38 : 0 };
        });
        steps.push({
          svg: renderGraphSVG({
            directed: true, nodes, edges,
            legend: [
              { cls: "idle", text: "WHITE (chưa duyệt)" },
              { cls: "warn", text: "GRAY (đang trên đường đi)" },
              { cls: "muted", text: "BLACK (đã đóng xong)" },
              { cls: "err", text: "Cung ngược gặp GRAY → Chu trình!" }
            ]
          }),
          msg, line,
          vars: [
            { name: "Trạng thái màu", val: [1, 2, 3, 4, 5].map((i) => `${i}:${col[i]}`).join(" · ") },
            { name: "has_cycle", val: found ? "1 (CÓ CHU TRÌNH 2 → 3 → 4 → 2)" : "0" }
          ]
        });
      };

      snap(null, null, null, "Khởi tạo tất cả 5 đỉnh màu WHITE (chưa duyệt). Bắt đầu DFS(1).", 1);
      function dfs(u) {
        col[u] = "GRAY";
        snap(u, null, null, `Vào đỉnh ${u}: tô color[${u}] = GRAY (đánh dấu đang nằm trên nhánh đệ quy).`, 2);
        for (const v of adj[u]) {
          if (col[v] === "WHITE") {
            snap(u, [u, v], null, `Từ ${u} xét cung (${u} → ${v}): v=${v} đang WHITE → đệ quy vào ${v}.`, 4);
            dfs(v);
          } else if (col[v] === "GRAY") {
            found = true;
            snap(u, null, [u, v], `BẮT ĐƯỢC CHU TRÌNH! Từ ${u} đi tới ${v} đang màu GRAY (tổ tiên chưa đóng) ⇒ has_cycle = 1!`, 5);
          } else {
            snap(u, [u, v], null, `Từ ${u} gặp ${v} đang màu BLACK (đã duyệt xong nhánh trước đó) → KHÔNG phải chu trình!`, 6);
          }
        }
        col[u] = "BLACK";
        snap(null, null, null, `Thoát đỉnh ${u}: tô color[${u}] = BLACK (không còn trên nhánh đang mở).`, 7);
      }
      dfs(1);
      return {
        title: "Kiểm tra Chu trình Đồ thị Có hướng (Tô 3 màu WHITE / GRAY / BLACK)",
        code: [
          "1: // Khởi tạo color[1..n] = WHITE; has_cycle = 0;",
          "2: void dfs(Graph *pG, int u) { color[u] = GRAY;",
          "3:     for (int v = 1; v <= pG->n; v++) if (pG->A[u][v] > 0) {",
          "4:         if (color[v] == WHITE) dfs(pG, v);",
          "5:         else if (color[v] == GRAY) has_cycle = 1; // Chu trình!",
          "6:         // Nếu color[v] == BLACK: bỏ qua, không phải chu trình",
          "7:     } color[u] = BLACK; }"
        ],
        steps
      };
    }

    // Bipartite 2-color demo (with odd cycle conflict on 3-4-5)
    const nodesPos = [
      { id: 1, x: 115, y: 155 },
      { id: 2, x: 265, y: 80 },
      { id: 3, x: 265, y: 230 },
      { id: 4, x: 455, y: 80 },
      { id: 5, x: 455, y: 230 },
      { id: 6, x: 590, y: 155 }
    ];
    const edgesRaw = [[1, 2], [1, 3], [2, 4], [3, 5], [4, 5], [4, 6]];
    const adj = { 1: [2, 3], 2: [1, 4], 3: [1, 5], 4: [2, 5, 6], 5: [3, 4], 6: [4] };
    const col = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    const cName = (c) => c === 1 ? "BLUE" : c === 2 ? "RED" : "NO_COLOR";
    const steps = [];
    let conflict = false;

    const snap = (cur, activeEdge, errEdge, msg, line) => {
      const nodes = nodesPos.map((nd) => {
        let st = "idle";
        if (col[nd.id] === 1) st = "brand-solid";
        else if (col[nd.id] === 2) st = "ok-solid";
        if (errEdge && (nd.id === errEdge[0] || nd.id === errEdge[1])) st = "err-solid";
        else if (nd.id === cur && col[nd.id] === 0) st = "current";
        return { ...nd, state: st, botBadge: cName(col[nd.id]) };
      });
      const edges = edgesRaw.map(([u, v]) => {
        let st = "idle";
        if (errEdge && ((errEdge[0] === u && errEdge[1] === v) || (errEdge[0] === v && errEdge[1] === u))) st = "err";
        else if (activeEdge && ((activeEdge[0] === u && activeEdge[1] === v) || (activeEdge[0] === v && activeEdge[1] === u))) st = "active";
        return { u, v, state: st };
      });
      steps.push({
        svg: renderGraphSVG({
          directed: false, nodes, edges,
          legend: [
            { cls: "brand", text: "Nhóm 1 (BLUE)" },
            { cls: "ok", text: "Nhóm 2 (RED)" },
            { cls: "err", text: "Xung đột: 2 đỉnh kề cùng màu!" }
          ]
        }),
        msg, line,
        vars: [
          { name: "Màu các đỉnh", val: [1, 2, 3, 4, 5, 6].map((i) => `${i}:${cName(col[i])}`).join(" · ") },
          { name: "Kết luận", val: conflict ? "KHÔNG PHÂN ĐÔI (chu trình lẻ 1-2-4-5-3-1 độ dài 5!)" : "Đang tô hợp lệ..." }
        ]
      });
    };

    function colorize(u, c) {
      col[u] = c;
      snap(u, null, null, `Tô đỉnh ${u} bằng màu ${cName(c)}. Xét các đỉnh kề để tô màu ngược (${cName(3 - c)}).`, 2);
      for (const v of adj[u]) {
        if (col[v] === 0) {
          snap(u, [u, v], null, `Đỉnh kề ${v} chưa có màu → gọi đệ quy tô ${v} màu ${cName(3 - c)}.`, 4);
          colorize(v, 3 - c);
        } else if (col[v] === col[u]) {
          conflict = true;
          snap(u, null, [u, v], `XUNG ĐỘT! Đỉnh ${u} (${cName(col[u])}) kề trực tiếp đỉnh ${v} CÙNG MÀU ${cName(col[v])} ⇒ Không phải đồ thị phân đôi!`, 5);
        }
      }
    }
    colorize(1, 1);
    return {
      title: "Kiểm tra Đồ thị Phân đôi (Tô 2 màu BLUE / RED — phát hiện chu trình lẻ)",
      code: [
        "1: // BLUE = 1, RED = 2, NO_COLOR = 0; conflict = 0;",
        "2: void colorize(Graph *pG, int u, int c) { color[u] = c;",
        "3:     for (int v = 1; v <= pG->n; v++) if (pG->A[u][v] > 0) {",
        "4:         if (color[v] == 0) colorize(pG, v, 3 - c);",
        "5:         else if (color[v] == color[u]) conflict = 1; // Xung đột!",
        "6:     } }"
      ],
      steps
    };
  }

  function buildTarjanSteps() {
    const nodesPos = [
      { id: 1, x: 95, y: 100 },
      { id: 2, x: 235, y: 80 },
      { id: 3, x: 170, y: 225 },
      { id: 4, x: 390, y: 95 },
      { id: 5, x: 475, y: 215 },
      { id: 6, x: 605, y: 145 }
    ];
    const edgesRaw = [[1, 2], [2, 3], [3, 1], [2, 4], [4, 5], [5, 4], [5, 6]];
    const adj = { 1: [2], 2: [3, 4], 3: [1], 4: [5], 5: [4, 6], 6: [] };
    const num = Array(7).fill(-1);
    const low = Array(7).fill(-1);
    const onS = Array(7).fill(0);
    const sccOf = Array(7).fill(0);
    const S = [];
    const sccs = [];
    let k = 1;
    const steps = [];

    const sccStyle = ["", "brand-solid", "ok-solid", "warn"];
    const snap = (cur, activeEdge, msg, line) => {
      const nodes = nodesPos.map((nd) => {
        let st = "idle";
        if (sccOf[nd.id]) st = sccStyle[sccOf[nd.id]] || "ok";
        else if (nd.id === cur) st = "current";
        else if (onS[nd.id]) st = "queued";
        return {
          ...nd,
          state: st,
          topBadge: num[nd.id] > 0 ? `(${num[nd.id]}, ${low[nd.id]})` : "",
          badgeColor: sccOf[nd.id] ? C.ok : C.brand
        };
      });
      const edges = edgesRaw.map(([u, v]) => {
        let st = "idle";
        if (activeEdge && activeEdge[0] === u && activeEdge[1] === v) st = "active";
        return { u, v, state: st, bend: (u === 4 && v === 5) || (u === 5 && v === 4) ? -18 : 0 };
      });
      steps.push({
        svg: renderGraphSVG({
          directed: true, nodes, edges,
          legend: [
            { cls: "warn", text: "Đỉnh u đang xét" },
            { cls: "brand", text: "Đang trên Stack (on_stack=1)" },
            { cls: "ok", text: "Đã tách thành SCC" }
          ]
        }),
        msg, line,
        vars: [
          { name: "Stack S", val: S.length ? `[ ${S.join(", ")} ]` : "[ rỗng ]" },
          { name: "(num, min_num)", val: [1, 2, 3, 4, 5, 6].map((i) => `${i}:(${num[i]},${low[i]})`).join(" · ") },
          { name: "Các SCC đã tách", val: sccs.length ? sccs.map((g, i) => `SCC${i + 1}={${g.join(",")}}`).join("  ") : "Chưa tách" }
        ]
      });
    };

    function sc(u) {
      num[u] = low[u] = k++;
      S.push(u); onS[u] = 1;
      snap(u, null, `Thăm u=${u}: gán num[${u}] = min_num[${u}] = ${num[u]}, đẩy ${u} vào Stack (on_stack[${u}]=1).`, 2);
      for (const v of adj[u]) {
        if (num[v] < 0) {
          snap(u, [u, v], `Từ ${u} sang ${v} (chưa thăm) → đệ quy strong_connect(${v}).`, 4);
          sc(v);
          const before = low[u];
          low[u] = Math.min(low[u], low[v]);
          snap(u, [u, v], `Quay về ${u} từ ${v}: cập nhật min_num[${u}] = min(${before}, min_num[${v}]=${low[v]}) = ${low[u]}.`, 5);
        } else if (onS[v]) {
          const before = low[u];
          low[u] = Math.min(low[u], num[v]);
          snap(u, [u, v], `Cung ngược (${u}→${v}) với ${v} ĐANG TRÊN STACK → kéo min_num[${u}] = min(${before}, num[${v}]=${num[v]}) = ${low[u]}!`, 6);
        } else {
          snap(u, [u, v], `Cung (${u}→${v}) nhưng on_stack[${v}] == 0 (đã thuộc SCC cũ) → BỎ QUA!`, 6);
        }
      }
      if (num[u] === low[u]) {
        const grp = [];
        let w;
        do {
          w = S.pop(); onS[w] = 0; grp.push(w);
        } while (w !== u);
        sccs.push(grp);
        grp.forEach((x) => { sccOf[x] = sccs.length; });
        snap(u, null, `CHỐT SCC! num[${u}] == min_num[${u}] == ${num[u]} → Pop Stack tới ${u} được SCC #${sccs.length} = {${grp.join(", ")}}!`, 8);
      }
    }
    sc(1);
    return {
      title: "Thuật toán Tarjan — Nhãn (num, min_num) & Tách Bộ phận Liên thông Mạnh",
      code: [
        "1: void strong_connect(Graph *pG, int u) {",
        "2:     num[u] = min_num[u] = k++; push(&S, u); on_stack[u] = 1;",
        "3:     for (int v = 1; v <= pG->n; v++) if (pG->A[u][v] > 0) {",
        "4:         if (num[v] < 0) { strong_connect(pG, v);",
        "5:             min_num[u] = min(min_num[u], min_num[v]); }",
        "6:         else if (on_stack[v]) min_num[u] = min(min_num[u], num[v]);",
        "7:     }",
        "8:     if (num[u] == min_num[u]) { scc++; do { w=pop(&S); on_stack[w]=0; } while(w!=u); }",
        "9: }"
      ],
      steps
    };
  }

  function buildDijkstraSteps() {
    const nodesPos = [
      { id: 1, x: 80, y: 155 },
      { id: 2, x: 225, y: 74 },
      { id: 3, x: 225, y: 236 },
      { id: 4, x: 415, y: 74 },
      { id: 5, x: 415, y: 236 },
      { id: 6, x: 585, y: 155 }
    ];
    const edgesRaw = [
      [1, 2, 2], [1, 3, 5], [2, 3, 1], [2, 4, 7],
      [3, 5, 3], [5, 4, 1], [4, 6, 2], [5, 6, 6]
    ];
    const n = 6, INF = 999999;
    const pi = Array(n + 1).fill(INF);
    const p = Array(n + 1).fill(-1);
    const mark = Array(n + 1).fill(0);
    const steps = [];
    const fmt = (x) => x >= INF ? "∞" : String(x);

    const snap = (cur, activeEdge, edgeState, finalPath, msg, line) => {
      const pathSet = new Set();
      if (finalPath) for (let i = 0; i < finalPath.length - 1; i++) pathSet.add(`${finalPath[i]}-${finalPath[i + 1]}`);
      const nodes = nodesPos.map((nd) => {
        let st = "idle";
        if (finalPath && finalPath.includes(nd.id)) st = "ok-solid";
        else if (nd.id === cur) st = "current";
        else if (mark[nd.id]) st = "ok";
        else if (pi[nd.id] < INF) st = "queued";
        return { ...nd, state: st, botBadge: `pi=${fmt(pi[nd.id])}${p[nd.id] > 0 ? ` p=${p[nd.id]}` : ""}` };
      });
      const edges = edgesRaw.map(([u, v, w]) => {
        let st = "idle";
        if (pathSet.has(`${u}-${v}`)) st = "ok";
        else if (activeEdge && activeEdge[0] === u && activeEdge[1] === v) st = edgeState || "active";
        else if (p[v] === u && mark[v]) st = "brand";
        return { u, v, label: w, state: st };
      });
      steps.push({
        svg: renderGraphSVG({
          directed: true, nodes, edges,
          legend: [
            { cls: "warn", text: "Đỉnh u vừa chọn min" },
            { cls: "brand", text: "Đã ước lượng pi < ∞" },
            { cls: "ok", text: "Đã chốt mark=1 / Đường ngắn nhất" }
          ]
        }),
        msg, line,
        vars: [
          { name: "pi[1..6]", val: [1, 2, 3, 4, 5, 6].map((i) => `${i}:${fmt(pi[i])}`).join(" · ") },
          { name: "p[1..6]", val: [1, 2, 3, 4, 5, 6].map((i) => `${i}:${p[i]}`).join(" · ") },
          { name: "mark[1..6]", val: [1, 2, 3, 4, 5, 6].map((i) => `${i}:${mark[i]}`).join(" · ") }
        ]
      });
    };

    pi[1] = 0;
    snap(null, null, null, null, "Khởi tạo: pi[1] = 0, các đỉnh khác = ∞, mark[] = 0, p[] = -1.", 1);

    for (let it = 1; it <= n; it++) {
      let u = -1, minPi = INF;
      for (let i = 1; i <= n; i++) if (!mark[i] && pi[i] < minPi) { minPi = pi[i]; u = i; }
      if (u === -1) break;
      mark[u] = 1;
      snap(u, null, null, null, `Vòng ${it}: chọn đỉnh chưa chốt có pi nhỏ nhất là u = ${u} (pi[${u}] = ${pi[u]}) → chốt mark[${u}] = 1.`, 3);
      for (const [eu, ev, w] of edgesRaw) {
        if (eu !== u || mark[ev]) continue;
        if (pi[u] + w < pi[ev]) {
          const old = fmt(pi[ev]);
          pi[ev] = pi[u] + w; p[ev] = u;
          snap(u, [eu, ev], "ok", null, `Thư giãn (${u}→${ev}, w=${w}): ${pi[u]} + ${w} = ${pi[ev]} < ${old} → CẬP NHẬT pi[${ev}] = ${pi[ev]}, p[${ev}] = ${u}!`, 5);
        } else {
          snap(u, [eu, ev], "active", null, `Thử (${u}→${ev}, w=${w}): ${pi[u]} + ${w} = ${pi[u] + w} ≥ pi[${ev}] (${pi[ev]}) → giữ nguyên.`, 4);
        }
      }
    }
    const path = [];
    for (let cur = 6; cur !== -1; cur = p[cur]) path.push(cur);
    path.reverse();
    snap(null, null, null, path, `Hoàn tất! Truy vết p[] từ 6 về 1 được đường đi ngắn nhất: ${path.join(" → ")} (chiều dài = ${pi[6]}).`, 6);

    return {
      title: "Moore–Dijkstra — Chọn đỉnh min chưa đánh dấu & Thư giãn cung (w ≥ 0)",
      code: [
        "1: pi[s] = 0; // các đỉnh khác pi[i] = oo, mark[i] = 0, p[i] = -1",
        "2: for (int it = 1; it < n; it++) {",
        "3:     // tìm u có mark[u] == 0 và pi[u] nhỏ nhất; mark[u] = 1;",
        "4:     for (int v = 1; v <= n; v++) if (W[u][v] != NO_EDGE && !mark[v])",
        "5:         if (pi[u] + W[u][v] < pi[v]) { pi[v] = pi[u] + W[u][v]; p[v] = u; }",
        "6: } // Truy vết đường đi ngược từ t theo mảng p[]"
      ],
      steps
    };
  }

  function buildBellmanSteps(variant) {
    const isNegCycle = variant === "negcycle";
    const nodesPos = [
      { id: 1, x: 95, y: 155 },
      { id: 2, x: 265, y: 78 },
      { id: 3, x: 465, y: 78 },
      { id: 4, x: 365, y: 235 }
    ];
    const edgesRaw = isNegCycle
      ? [[1, 2, 2], [2, 3, 1], [3, 4, -4], [4, 2, 2]]
      : [[1, 2, 4], [1, 3, 5], [3, 2, -4], [2, 4, 2], [3, 4, 6]];
    const n = 4, INF = 999999;
    const pi = Array(n + 1).fill(INF);
    const p = Array(n + 1).fill(-1);
    const steps = [];
    const fmt = (x) => x >= INF ? "∞" : String(x);

    const snap = (passLabel, activeEdge, edgeState, negHit, msg, line) => {
      const nodes = nodesPos.map((nd) => ({
        ...nd,
        state: negHit && nd.id > 1 ? "err-solid" : (pi[nd.id] < INF ? "brand" : "idle"),
        botBadge: `pi=${fmt(pi[nd.id])}`
      }));
      const edges = edgesRaw.map(([u, v, w]) => {
        let st = "idle";
        if (negHit && u > 1 && v > 1) st = "err";
        else if (activeEdge && activeEdge[0] === u && activeEdge[1] === v) st = edgeState;
        else if (w < 0) st = "warn";
        return { u, v, label: w, state: st };
      });
      steps.push({
        svg: renderGraphSVG({
          directed: true, nodes, edges,
          legend: [
            { cls: "warn", text: "Cung có trọng số âm" },
            { cls: "ok", text: "Thư giãn giảm được pi[v]" },
            { cls: "err", text: "Phát hiện Chu trình âm ở vòng thứ n!" }
          ]
        }),
        msg, line,
        vars: [
          { name: "Vòng lặp hiện tại", val: passLabel },
          { name: "pi[1..4]", val: [1, 2, 3, 4].map((i) => `${i}:${fmt(pi[i])}`).join(" · ") },
          { name: "p[1..4]", val: [1, 2, 3, 4].map((i) => `${i}:${p[i]}`).join(" · ") }
        ]
      });
    };

    pi[1] = 0;
    snap("Khởi tạo", null, null, false, "Khởi tạo pi[1] = 0, các đỉnh khác = ∞. Bellman–Ford sẽ lặp n - 1 = 3 vòng trên toàn bộ danh sách cung.", 1);

    for (let it = 1; it <= n - 1; it++) {
      let changed = false;
      for (const [u, v, w] of edgesRaw) {
        if (pi[u] === INF) continue;
        if (pi[u] + w < pi[v]) {
          const old = fmt(pi[v]);
          pi[v] = pi[u] + w; p[v] = u; changed = true;
          snap(`Vòng ${it}/${n - 1}`, [u, v], "ok", false, `Vòng ${it}: cung (${u}→${v}, w=${w}) giảm pi[${v}] từ ${old} xuống ${pi[v]}!`, 4);
        }
      }
      if (!changed) {
        snap(`Vòng ${it}/${n - 1}`, null, null, false, `Vòng ${it}: không còn cung nào giảm thêm pi[] → đã hội tụ.`, 3);
      }
    }

    // Pass n check
    let hasNeg = false;
    for (const [u, v, w] of edgesRaw) {
      if (pi[u] !== INF && pi[u] + w < pi[v]) {
        hasNeg = true;
        snap(`Vòng kiểm tra n = ${n}`, [u, v], "err", true, `CẢNH BÁO CHU TRÌNH ÂM! Ở vòng thứ ${n}, cung (${u}→${v}, w=${w}) vẫn giảm được pi[${v}] (${pi[u] + w} < ${pi[v]}) → kết luận YES (NEGATIVE CYCLE)!`, 6);
        break;
      }
    }
    if (!hasNeg) {
      snap(`Vòng kiểm tra n = ${n}`, null, null, false, `Vòng thứ ${n}: không cung nào giảm được nữa → KHÔNG có chu trình âm! Kết quả pi[1..4] đã tối ưu (chú ý pi[2]=1 qua đường 1→3→2 có cạnh -4).`, 6);
    }

    return {
      title: isNegCycle ? "Bellman–Ford: Bắt Chu trình âm ở vòng thứ n" : "Bellman–Ford: Xử lý đúng cạnh trọng số âm (nơi Dijkstra bị sai)",
      code: [
        "1: pi[s] = 0; // các đỉnh khác pi[i] = oo",
        "2: for (int it = 1; it < n; it++)",
        "3:     for (int k = 0; k < m; k++) { // duyệt toàn bộ DSC",
        "4:         if (pi[u] != oo && pi[u] + w < pi[v]) { pi[v] = pi[u] + w; p[v] = u; }",
        "5:     }",
        "6: // Vòng thứ n: nếu vẫn tồn tại (pi[u]!=oo && pi[u]+w < pi[v]) => CHU TRÌNH ÂM!"
      ],
      steps
    };
  }

  function buildTopoSteps() {
    const nodesPos = [
      { id: 1, x: 95, y: 95 },
      { id: 2, x: 95, y: 215 },
      { id: 3, x: 280, y: 95 },
      { id: 4, x: 280, y: 215 },
      { id: 5, x: 465, y: 155 },
      { id: 6, x: 605, y: 155 }
    ];
    const edgesRaw = [[1, 3], [2, 3], [2, 4], [3, 5], [4, 5], [5, 6]];
    const n = 6;
    const d = Array(n + 1).fill(0);
    const adj = Array.from({ length: n + 1 }, () => []);
    edgesRaw.forEach(([u, v]) => { adj[u].push(v); d[v]++; });

    const rank = Array(n + 1).fill(-1);
    const topo = [];
    const removed = new Set();
    const steps = [];

    const snap = (s1, s2, cur, k, msg, line) => {
      const nodes = nodesPos.map((nd) => {
        let st = "idle";
        if (nd.id === cur) st = "current";
        else if (removed.has(nd.id)) st = "ok";
        else if (s1.includes(nd.id)) st = "brand-solid";
        else if (s2.includes(nd.id)) st = "queued";
        return {
          ...nd,
          state: st,
          topBadge: `d=${d[nd.id]}`,
          botBadge: rank[nd.id] >= 0 ? `rank=${rank[nd.id]}` : ""
        };
      });
      const edges = edgesRaw.map(([u, v]) => ({
        u, v, state: removed.has(u) ? "dim" : (u === cur ? "active" : "idle")
      }));
      steps.push({
        svg: renderGraphSVG({
          directed: true, nodes, edges,
          legend: [
            { cls: "brand", text: "Đợt hiện tại S1 (d=0)" },
            { cls: "warn", text: "Đang gỡ đỉnh u" },
            { cls: "ok", text: "Đã xếp hạng & vào Topo" }
          ]
        }),
        msg, line,
        vars: [
          { name: "Tầng k / S1 / S2", val: `k=${k} · S1=[${s1.join(",")}] · S2=[${s2.join(",")}]` },
          { name: "Thứ tự Topo", val: topo.length ? topo.join(" → ") : "—" },
          { name: "Hạng rank[] (Kẹo = rank+1)", val: [1, 2, 3, 4, 5, 6].map((i) => `${i}:${rank[i] >= 0 ? rank[i] : "?"}`).join(" · ") }
        ]
      });
    };

    let s1 = [];
    for (let u = 1; u <= n; u++) if (d[u] === 0) s1.push(u);
    let k = 0;
    snap(s1, [], null, k, `Bước 1: Tính bán bậc vào d[]. Các đỉnh có d[u] == 0 là [${s1.join(", ")}] → đưa vào S1 (hạng 0).`, 1);

    while (s1.length) {
      const s2 = [];
      for (const u of s1) {
        rank[u] = k; topo.push(u);
        snap(s1, s2, u, k, `Đợt k=${k}: gán rank[${u}] = ${k}, thêm ${u} vào Topo, giảm d[v]-- cho các đỉnh sau ${u}.`, 4);
        for (const v of adj[u]) {
          d[v]--;
          if (d[v] === 0) s2.push(v);
        }
        removed.add(u);
      }
      snap(s1, s2, null, k, `Kết thúc đợt k=${k}: các đỉnh mới về d=0 là S2 = [${s2.join(", ")}]. Chép S2 → S1 và tăng k++.`, 6);
      s1 = s2;
      k++;
    }
    snap([], [], null, k, `Hoàn tất! Thứ tự Topo: ${topo.join(" → ")}. Tổng kẹo tối thiểu (bài Chia kẹo) = Σ(rank+1) = ${rank.slice(1).reduce((a, x) => a + x + 1, 0)}.`, 7);

    return {
      title: "Thứ tự Topo (Kahn) & Xếp hạng đồ thị theo từng đợt S1 / S2",
      code: [
        "1: // Tính bán bậc vào d[1..n]; đưa các u có d[u]==0 vào S1; k = 0;",
        "2: while (S1.size > 0) {",
        "3:     make_null(&S2);",
        "4:     for (u trong S1) { rank[u] = k; push(&topo, u);",
        "5:         for (v kề ra của u) if (--d[v] == 0) push(&S2, v); }",
        "6:     S1 = S2; k++;",
        "7: }"
      ],
      steps
    };
  }

  function buildCpmSteps() {
    const nodesPos = [
      { id: "α", x: 65, y: 155, dur: 0 },
      { id: "1", x: 185, y: 82, dur: 3 },
      { id: "2", x: 185, y: 228, dur: 2 },
      { id: "3", x: 345, y: 82, dur: 4 },
      { id: "4", x: 345, y: 228, dur: 2 },
      { id: "5", x: 490, y: 155, dur: 3 },
      { id: "β", x: 615, y: 155, dur: 0 }
    ];
    const edgesRaw = [["α", "1"], ["α", "2"], ["1", "3"], ["2", "4"], ["3", "5"], ["4", "5"], ["5", "β"]];
    const dur = { "α": 0, "1": 3, "2": 2, "3": 4, "4": 2, "5": 3, "β": 0 };
    const preds = { "α": [], "1": ["α"], "2": ["α"], "3": ["1"], "4": ["2"], "5": ["3", "4"], "β": ["5"] };
    const succs = { "α": ["1", "2"], "1": ["3"], "2": ["4"], "3": ["5"], "4": ["5"], "5": ["β"], "β": [] };
    const topo = ["α", "1", "2", "3", "4", "5", "β"];

    const t = {}, T = {};
    topo.forEach((u) => { t[u] = null; T[u] = null; });
    const steps = [];

    const snap = (cur, showCrit, msg, line) => {
      const nodes = nodesPos.map((nd) => {
        const isCrit = showCrit && t[nd.id] != null && t[nd.id] === T[nd.id];
        let st = "idle";
        if (isCrit) st = "err-solid";
        else if (nd.id === cur) st = "current";
        else if (T[nd.id] != null) st = "ok";
        else if (t[nd.id] != null) st = "brand";
        const bt = `${t[nd.id] == null ? "?" : t[nd.id]} | ${T[nd.id] == null ? "?" : T[nd.id]}`;
        return { ...nd, state: st, topBadge: `d=${nd.dur}`, botBadge: bt, botColor: isCrit ? C.err : C.brand };
      });
      const edges = edgesRaw.map(([u, v]) => {
        const isCritEdge = showCrit && t[u] === T[u] && t[v] === T[v] && (t[u] + dur[u] === t[v]);
        return { u, v, state: isCritEdge ? "err" : (u === cur || v === cur ? "active" : "idle") };
      });
      steps.push({
        svg: renderGraphSVG({
          directed: true, nodes, edges,
          legend: [
            { cls: "brand", text: "Đã tính t[u] (xuôi)" },
            { cls: "ok", text: "Đã tính T[u] (ngược)" },
            { cls: "err", text: "Đường găng (t[u] == T[u])" }
          ]
        }),
        msg, line,
        vars: [
          { name: "t[u] (sớm nhất)", val: topo.map((u) => `${u}:${t[u] ?? "?"}`).join(" · ") },
          { name: "T[u] (trễ nhất)", val: topo.map((u) => `${u}:${T[u] ?? "?"}`).join(" · ") },
          { name: "Định dạng dưới đỉnh", val: "t[u] | T[u]  (dự trữ = T[u] - t[u])" }
        ]
      });
    };

    t["α"] = 0;
    snap("α", false, "Thêm 2 đỉnh ảo α (d=0) và β (d=0). Gán t[α] = 0 và duyệt XUÔI theo thứ tự Topo.", 1);
    for (const u of topo.slice(1)) {
      const vals = preds[u].map((x) => `${t[x]}+${dur[x]}`);
      t[u] = Math.max(...preds[u].map((x) => t[x] + dur[x]));
      snap(u, false, `Tính xuôi t[${u}] = max(${vals.join(", ")}) = ${t[u]}.`, 2);
    }
    T["β"] = t["β"];
    snap("β", false, `Thời gian tối thiểu hoàn thành dự án là t[β] = ${t["β"]}. Bắt đầu tính NGƯỢC từ T[β] = ${T["β"]}.`, 4);
    for (const u of topo.slice(0, -1).reverse()) {
      const vals = succs[u].map((v) => `${T[v]}-${dur[u]}`);
      T[u] = Math.min(...succs[u].map((v) => T[v] - dur[u]));
      snap(u, false, `Tính ngược T[${u}] = min(${vals.join(", ")}) = ${T[u]} (nhớ trừ d[${u}]=${dur[u]}!).`, 5);
    }
    snap(null, true, `XONG! Các công việc găng (t[u] == T[u]) là 1, 3, 5 (đường găng đỏ α→1→3→5→β). Việc 2 (0..3) và 4 (2..5) được phép trễ tối đa 3 ngày!`, 6);

    return {
      title: "Quản lý dự án (CPM) — Tính xuôi t[u] (MAX), ngược T[u] (MIN) & Đường găng",
      code: [
        "1: t[alpha] = 0; // duyệt xuôi danh sách Topo L[1..n+1]:",
        "2: for (int u : Topo) t[u] = max(t[x] + d[x]); // mọi cung x -> u",
        "3: // Thời gian hoàn thành dự án = t[beta]",
        "4: T[beta] = t[beta]; // duyệt ngược danh sách Topo:",
        "5: for (int u : ReverseTopo) T[u] = min(T[v] - d[u]); // mọi cung u -> v",
        "6: // Công việc găng <=> t[u] == T[u]; An toàn tại x <=> t[u] <= x <= T[u]"
      ],
      steps
    };
  }

  function buildMstSteps(variant) {
    const nodesPos = [
      { id: 1, x: 90, y: 155 },
      { id: 2, x: 235, y: 74 },
      { id: 3, x: 235, y: 236 },
      { id: 4, x: 435, y: 74 },
      { id: 5, x: 435, y: 236 },
      { id: 6, x: 585, y: 155 }
    ];
    const edgesRaw = [
      [2, 3, 1], [1, 2, 2], [4, 5, 2], [3, 5, 3],
      [4, 6, 4], [1, 3, 6], [2, 4, 7], [5, 6, 8]
    ];
    const n = 6;
    const steps = [];

    if (variant === "kruskal") {
      const parent = [0, 1, 2, 3, 4, 5, 6];
      const findRoot = (u) => { while (parent[u] !== u) u = parent[u]; return u; };
      const chosen = new Set();
      const rejected = new Set();
      let sumW = 0;

      const snap = (curEdge, curState, msg, line) => {
        const nodes = nodesPos.map((nd) => ({
          ...nd,
          state: chosen.size > 0 && Array.from(chosen).some((k) => k.split("-").includes(String(nd.id))) ? "ok" : "idle",
          botBadge: `root=${findRoot(nd.id)}`
        }));
        const edges = edgesRaw.map(([u, v, w]) => {
          const key = `${u}-${v}`;
          let st = "idle";
          if (curEdge && curEdge[0] === u && curEdge[1] === v) st = curState;
          else if (chosen.has(key)) st = "ok";
          else if (rejected.has(key)) st = "dim";
          return { u, v, label: w, state: st };
        });
        steps.push({
          svg: renderGraphSVG({
            directed: false, nodes, edges,
            legend: [
              { cls: "ok", text: "Cạnh chọn vào MST" },
              { cls: "err", text: "Bị loại vì tạo chu trình (cùng root)" }
            ]
          }),
          msg, line,
          vars: [
            { name: "Số cạnh đã chọn", val: `${chosen.size} / ${n - 1} · Tổng trọng số = ${sumW}` },
            { name: "parent[1..6]", val: [1, 2, 3, 4, 5, 6].map((i) => `${i}:${parent[i]}`).join(" · ") }
          ]
        });
      };

      snap(null, null, "Bước 1: Sắp xếp tất cả 8 cạnh theo trọng số w tăng dần: (2,3,1), (1,2,2), (4,5,2), (3,5,3), (4,6,4), (1,3,6)...", 1);
      for (const [u, v, w] of edgesRaw) {
        const ru = findRoot(u), rv = findRoot(v);
        if (ru !== rv) {
          parent[rv] = ru; chosen.add(`${u}-${v}`); sumW += w;
          snap([u, v], "ok", `Xét (${u}, ${v}, w=${w}): findRoot(${u})=${ru} ≠ findRoot(${v})=${rv} → CHỌN vào MST và gộp parent[${rv}] = ${ru}!`, 4);
        } else {
          rejected.add(`${u}-${v}`);
          snap([u, v], "err", `Xét (${u}, ${v}, w=${w}): cùng gốc ${ru} → BỎ QUA vì sẽ tạo chu trình!`, 3);
        }
      }
      snap(null, null, `Hoàn tất Kruskal! Đã chọn đủ n - 1 = 5 cạnh, tổng trọng số MST = ${sumW}.`, 5);
      return {
        title: "Kruskal — Sắp xếp cung tăng dần + Union-Find (findRoot) tránh chu trình",
        code: [
          "1: // Sắp xếp mảng edges[0..m-1] tăng dần theo w; khởi tạo parent[u] = u;",
          "2: for (int e = 0; e < m; e++) {",
          "3:     int ru = findRoot(u), rv = findRoot(v);",
          "4:     if (ru != rv) { parent[rv] = ru; sum_w += w; /* thêm (u,v) vào T */ }",
          "5: }"
        ],
        steps
      };
    }

    // Prim
    const INF = 999999;
    const pi = Array(n + 1).fill(INF);
    const p = Array(n + 1).fill(-1);
    const mark = Array(n + 1).fill(0);
    const fmt = (x) => x >= INF ? "∞" : String(x);
    let sumW = 0;
    const snap = (cur, activeEdge, edgeState, msg, line) => {
      const nodes = nodesPos.map((nd) => ({
        ...nd,
        state: nd.id === cur ? "current" : (mark[nd.id] ? "ok" : (pi[nd.id] < INF ? "queued" : "idle")),
        botBadge: `pi=${fmt(pi[nd.id])}${p[nd.id] > 0 ? ` p=${p[nd.id]}` : ""}`
      }));
      const edges = edgesRaw.map(([u, v, w]) => {
        let st = "idle";
        if (activeEdge && ((activeEdge[0] === u && activeEdge[1] === v) || (activeEdge[0] === v && activeEdge[1] === u))) st = edgeState;
        else if ((mark[u] && p[u] === v) || (mark[v] && p[v] === u)) st = "ok";
        return { u, v, label: w, state: st };
      });
      steps.push({
        svg: renderGraphSVG({
          directed: false, nodes, edges,
          legend: [
            { cls: "warn", text: "Đỉnh u vừa đưa vào cây" },
            { cls: "brand", text: "Đỉnh biên (pi < ∞)" },
            { cls: "ok", text: "Đã thuộc cây khung MST" }
          ]
        }),
        msg, line,
        vars: [
          { name: "pi[1..6] (cạnh đơn min)", val: [1, 2, 3, 4, 5, 6].map((i) => `${i}:${fmt(pi[i])}`).join(" · ") },
          { name: "Tổng trọng số MST hiện tại", val: String(sumW) }
        ]
      });
    };

    pi[1] = 0;
    snap(null, null, null, "Khởi tạo Prim từ đỉnh 1: pi[1] = 0, các đỉnh khác = ∞. Nhớ: Prim chỉ so sánh W[u][v] < pi[v] (KHÔNG cộng pi[u]!).", 1);
    for (let it = 1; it <= n; it++) {
      let u = -1, minPi = INF;
      for (let i = 1; i <= n; i++) if (!mark[i] && pi[i] < minPi) { minPi = pi[i]; u = i; }
      if (u === -1) break;
      mark[u] = 1; sumW += pi[u];
      snap(u, p[u] > 0 ? [p[u], u] : null, "ok", `Chọn đỉnh u = ${u} gần cây nhất (pi[${u}] = ${pi[u]}). Chốt mark[${u}] = 1${p[u] > 0 ? `, thêm cạnh (${p[u]}, ${u})` : ""}.`, 3);
      for (const [a, b, w] of edgesRaw) {
        const v = a === u ? b : (b === u ? a : -1);
        if (v === -1 || mark[v]) continue;
        if (w < pi[v]) {
          pi[v] = w; p[v] = u;
          snap(u, [u, v], "brand", `Cập nhật kề ${v}: W[${u}][${v}] = ${w} < pi[${v}] cũ → gán pi[${v}] = ${w}, p[${v}] = ${u}.`, 5);
        }
      }
    }
    snap(null, null, null, `Hoàn tất Prim! Tổng trọng số MST = ${sumW} (bằng hệt Kruskal!).`, 6);
    return {
      title: "Prim — Mở rộng cây khung từ đỉnh 1 (chú ý W[u][v] < pi[v])",
      code: [
        "1: pi[1] = 0; // các đỉnh khác pi[i] = oo, mark[i] = 0, p[i] = -1",
        "2: for (int it = 1; it <= n; it++) {",
        "3:     // tìm u có mark[u]==0 và pi[u] nhỏ nhất; mark[u] = 1; sum_w += pi[u];",
        "4:     for (int v = 1; v <= n; v++) if (W[u][v] != NO_EDGE && !mark[v])",
        "5:         if (W[u][v] < pi[v]) { pi[v] = W[u][v]; p[v] = u; } // KHÁC Dijkstra!",
        "6: }"
      ],
      steps
    };
  }

  function buildMaxFlowSteps() {
    const nodesPos = [
      { id: 1, label: "s", x: 75, y: 155 },
      { id: 2, label: "2", x: 245, y: 78 },
      { id: 3, label: "3", x: 245, y: 232 },
      { id: 4, label: "4", x: 445, y: 78 },
      { id: 5, label: "5", x: 445, y: 232 },
      { id: 6, label: "t", x: 605, y: 155 }
    ];
    // Includes classic augmenting path + backward edge opportunity!
    const edgesDef = [
      [1, 2, 10], [1, 3, 8], [2, 3, 4], [2, 4, 7],
      [3, 5, 8], [5, 4, 5], [4, 6, 10], [5, 6, 9]
    ];
    const n = 6, INF = 999999;
    const cap = Array.from({ length: n + 1 }, () => Array(n + 1).fill(0));
    const fl = Array.from({ length: n + 1 }, () => Array(n + 1).fill(0));
    edgesDef.forEach(([u, v, c]) => { cap[u][v] = c; });

    let maxFlow = 0;
    const steps = [];

    const snap = (labels, augPath, showCut, msg, line) => {
      const pathEdges = new Set();
      if (augPath) for (let i = 0; i < augPath.length - 1; i++) pathEdges.add(`${augPath[i]}-${augPath[i + 1]}`);
      const nodes = nodesPos.map((nd) => {
        const lb = labels[nd.id];
        let st = "idle";
        if (showCut) st = lb && lb.dir !== 0 ? "brand-solid" : "err";
        else if (augPath && augPath.includes(nd.id)) st = "ok-solid";
        else if (lb && lb.dir !== 0) st = "brand";
        const btxt = lb && lb.dir !== 0 ? `(${lb.dir > 0 ? "+" : "-"}${lb.p}, ${lb.sigma >= INF ? "∞" : lb.sigma})` : "";
        return { ...nd, state: st, botBadge: btxt };
      });
      const edges = edgesDef.map(([u, v, c]) => {
        const f = fl[u][v];
        let st = "idle";
        if (pathEdges.has(`${u}-${v}`) || pathEdges.has(`${v}-${u}`)) st = "ok";
        else if (showCut && labels[u].dir !== 0 && labels[v].dir === 0) st = "err";
        else if (f === c) st = "warn";
        else if (f > 0) st = "brand";
        return { u, v, label: `${f}/${c}`, state: st };
      });
      const Sset = [1, 2, 3, 4, 5, 6].filter((i) => labels[i] && labels[i].dir !== 0).map((i) => i === 1 ? "s" : i === 6 ? "t" : i);
      const Tset = [1, 2, 3, 4, 5, 6].filter((i) => !labels[i] || labels[i].dir === 0).map((i) => i === 1 ? "s" : i === 6 ? "t" : i);
      steps.push({
        svg: renderGraphSVG({
          directed: true, nodes, edges, cutLine: showCut,
          legend: [
            { cls: "brand", text: "Đỉnh đã gán nhãn / Cung có luồng" },
            { cls: "ok", text: "Đường tăng luồng tìm thấy" },
            { cls: "warn", text: "Cung bão hòa (f == c)" },
            { cls: "err", text: "Cung cắt bão hòa (S → T)" }
          ]
        }),
        msg, line,
        vars: [
          { name: "Tổng luồng cực đại |f|", val: String(maxFlow) },
          { name: "Tập nhãn S / T", val: `S = {${Sset.join(", ")}} · T = {${Tset.join(", ")}}` }
        ]
      });
    };

    const emptyLabels = () => Array.from({ length: n + 1 }, () => ({ dir: 0, p: 0, sigma: 0 }));
    snap(emptyLabels(), null, false, "Khởi tạo luồng F[u][v] = 0 trên mọi cung. Bắt đầu lặp BFS gán nhãn tìm đường tăng luồng từ s (1) đến t (6).", 1);

    let round = 1;
    while (true) {
      const labels = emptyLabels();
      labels[1] = { dir: 1, p: 0, sigma: INF };
      const q = [1];
      let found = false;

      while (q.length) {
        const u = q.shift();
        for (let v = 1; v <= n; v++) {
          if (cap[u][v] > 0 && labels[v].dir === 0 && fl[u][v] < cap[u][v]) {
            labels[v] = { dir: 1, p: u, sigma: Math.min(labels[u].sigma, cap[u][v] - fl[u][v]) };
            q.push(v);
          }
        }
        for (let v = 1; v <= n; v++) {
          if (cap[v][u] > 0 && labels[v].dir === 0 && fl[v][u] > 0) {
            labels[v] = { dir: -1, p: u, sigma: Math.min(labels[u].sigma, fl[v][u]) };
            q.push(v);
          }
        }
        if (labels[6].dir !== 0) { found = true; break; }
      }

      if (!found) {
        snap(labels, null, true, `Đợt ${round}: Không thể gán nhãn tới t nữa → DỪNG! Lát cắt cực tiểu (S, T) có C(S, T) = 7 + 8 = ${maxFlow} = Max Flow!`, 7);
        break;
      }

      const delta = labels[6].sigma;
      const path = [];
      for (let v = 6; v !== 0; v = labels[v].p) path.push(v);
      path.reverse();
      snap(labels, path, false, `Đợt ${round}: Gán nhãn tới được t! Tìm thấy đường tăng luồng ${path.map((x) => x === 1 ? "s" : x === 6 ? "t" : x).join(" → ")} với lượng tăng σ = ${delta}.`, 4);

      for (let v = 6; v !== 1; v = labels[v].p) {
        const pr = labels[v].p;
        if (labels[v].dir > 0) fl[pr][v] += delta;
        else fl[v][pr] -= delta;
      }
      maxFlow += delta;
      snap(labels, path, false, `Đợt ${round}: Đã tăng thêm +${delta} dọc đường đi ⇒ Tổng luồng |f| tăng lên ${maxFlow}! Xóa nhãn để chạy đợt tiếp.`, 6);
      round++;
    }

    return {
      title: "Ford–Fulkerson / Edmonds–Karp — Gán nhãn (+ / −), Tăng luồng & Lát cắt (S, T)",
      code: [
        "1: // Khởi tạo F[u][v] = 0; max_flow = 0;",
        "2: do { // Xóa nhãn; gán nhãn s (+1, 0, oo); enqueue(&Q, s);",
        "3:     // BFS: cung thuận F[u][v] < C[u][v] => dir=+1; cung nghịch F[v][u] > 0 => dir=-1;",
        "4:     if (labels[t].dir != 0) { int sigma = labels[t].sigma;",
        "5:         // Đi ngược từ t về s: dir>0 => F[p][v]+=sigma; dir<0 => F[v][p]-=sigma;",
        "6:         max_flow += sigma;",
        "7:     } else break; // S = {dir != 0}, T = {dir == 0} là Lát cắt cực tiểu",
        "8: } while (1);"
      ],
      steps
    };
  }

  /* ========================================================================
     PUBLIC CONTROLLER
     ======================================================================== */
  const MODES = [
    { id: "repr", label: "1. Biểu diễn sống", sub: null },
    { id: "bfs", label: "2. BFS (Queue)", sub: null },
    { id: "dfs", label: "3. DFS (Đệ quy / Stack)", sub: [{ id: "rec", label: "Đệ quy" }, { id: "stack", label: "Stack (1→n)" }] },
    { id: "color", label: "4. Chu trình & Phân đôi", sub: [{ id: "cycle", label: "3 màu Chu trình" }, { id: "bipartite", label: "2 màu Phân đôi" }] },
    { id: "tarjan", label: "5. Tarjan (SCC)", sub: null },
    { id: "dijkstra", label: "6. Moore–Dijkstra", sub: null },
    { id: "bellman", label: "7. Bellman–Ford", sub: [{ id: "neg", label: "Cạnh âm hợp lệ" }, { id: "negcycle", label: "Bắt Chu trình âm" }] },
    { id: "topo", label: "8. Topo & Xếp hạng", sub: null },
    { id: "cpm", label: "9. Quản lý dự án CPM", sub: null },
    { id: "mst", label: "10. Kruskal & Prim", sub: [{ id: "kruskal", label: "Kruskal (DSU)" }, { id: "prim", label: "Prim (pi/p)" }] },
    { id: "maxflow", label: "11. Ford–Fulkerson", sub: null }
  ];

  let activeMode = "repr";
  let activeSub = {};
  let currentData = null;
  let stepIdx = 0;
  let playTimer = null;
  let rootEl = null;

  function stopAutoPlay() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    const btn = rootEl?.querySelector("#vz-play-btn");
    if (btn) btn.textContent = "▶ Tự chạy";
  }

  function buildDataFor(mode) {
    const sub = activeSub[mode];
    switch (mode) {
      case "bfs": return buildBfsSteps();
      case "dfs": return buildDfsSteps(sub || "rec");
      case "color": return buildColorSteps(sub || "cycle");
      case "tarjan": return buildTarjanSteps();
      case "dijkstra": return buildDijkstraSteps();
      case "bellman": return buildBellmanSteps(sub || "neg");
      case "topo": return buildTopoSteps();
      case "cpm": return buildCpmSteps();
      case "mst": return buildMstSteps(sub || "kruskal");
      case "maxflow": return buildMaxFlowSteps();
      default: return null;
    }
  }

  function renderAlgorithmStep() {
    if (!rootEl || !currentData) return;
    const st = currentData.steps[stepIdx];
    const total = currentData.steps.length;

    const svgBox = rootEl.querySelector("#vz-svg-box");
    const msgBox = rootEl.querySelector("#vz-step-msg");
    const varsBox = rootEl.querySelector("#vz-vars-box");
    const codeBox = rootEl.querySelector("#vz-code-box");
    const counter = rootEl.querySelector("#vz-step-counter");
    const prevBtn = rootEl.querySelector("#vz-prev-btn");
    const nextBtn = rootEl.querySelector("#vz-next-btn");

    if (svgBox) svgBox.innerHTML = st.svg;
    if (msgBox) msgBox.textContent = st.msg;
    if (counter) counter.textContent = `Bước ${stepIdx + 1} / ${total}`;
    if (prevBtn) prevBtn.disabled = stepIdx === 0;
    if (nextBtn) nextBtn.disabled = stepIdx >= total - 1;

    if (varsBox) {
      varsBox.innerHTML = st.vars
        .map((v) => `<div class="vz-var-row"><span class="vz-var-name">${esc(v.name)}</span><code class="vz-var-val">${esc(v.val)}</code></div>`)
        .join("");
    }
    if (codeBox) {
      codeBox.innerHTML = currentData.code
        .map((line, idx) => `<div class="vz-code-line${idx + 1 === st.line ? " is-hl" : ""}">${esc(line)}</div>`)
        .join("");
    }
  }

  function renderBody() {
    if (!rootEl) return;
    stopAutoPlay();

    // Update mode bar
    rootEl.querySelectorAll("[data-vz-mode]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.vzMode === activeMode));
    });

    const body = rootEl.querySelector("#vz-body");
    if (!body) return;

    if (activeMode === "repr") {
      currentData = null;
      renderLabMode(body);
      return;
    }

    const modeMeta = MODES.find((m) => m.id === activeMode);
    if (modeMeta?.sub && !activeSub[activeMode]) {
      activeSub[activeMode] = modeMeta.sub[0].id;
    }
    currentData = buildDataFor(activeMode);
    stepIdx = 0;

    const subHtml = modeMeta?.sub
      ? `<div class="segmented" role="group" aria-label="Biến thể thuật toán">${modeMeta.sub
          .map((s) => `<button type="button" class="seg-btn" data-vz-sub="${s.id}" aria-pressed="${activeSub[activeMode] === s.id}">${esc(s.label)}</button>`)
          .join("")}</div>`
      : "";

    body.innerHTML = `
      <div class="vz-subbar">
        <div class="vz-subbar-left">
          <h3 class="vz-algo-title">${esc(currentData.title)}</h3>
          ${subHtml}
        </div>
        <div class="vz-controls">
          <button type="button" class="btn btn-secondary btn-sm" id="vz-prev-btn">← Lùi</button>
          <button type="button" class="btn btn-primary btn-sm" id="vz-play-btn">▶ Tự chạy</button>
          <button type="button" class="btn btn-secondary btn-sm" id="vz-next-btn">Tiếp →</button>
          <button type="button" class="btn btn-ghost btn-sm" id="vz-reset-btn">↻ Đầu</button>
          <span class="mono-stat" id="vz-step-counter">Bước 1 / ${currentData.steps.length}</span>
        </div>
      </div>

      <div class="vz-algo-grid">
        <div class="vz-stage-card">
          <div id="vz-svg-box"></div>
          <div class="vz-step-banner" id="vz-step-msg"></div>
        </div>
        <div class="vz-side-stack">
          <div class="vz-mini-card">
            <h3>Trạng thái biến C tại bước hiện tại</h3>
            <div id="vz-vars-box" class="vz-vars-list"></div>
          </div>
          <div class="vz-mini-card">
            <h3>Khung lệnh C đang thực thi</h3>
            <div id="vz-code-box" class="vz-code-box"></div>
          </div>
        </div>
      </div>
    `;

    renderAlgorithmStep();
  }

  function initVisualizer(el) {
    rootEl = el;
    if (!rootEl) return;

    const navHtml = MODES.map(
      (m) => `<button type="button" class="vz-mode-btn" data-vz-mode="${m.id}" aria-pressed="${m.id === activeMode}">${esc(m.label)}</button>`
    ).join("");

    rootEl.innerHTML = `
      <div class="vz-mode-strip" role="group" aria-label="Chọn thuật toán mô phỏng trực quan">${navHtml}</div>
      <div id="vz-body"></div>
    `;

    rootEl.addEventListener("click", (e) => {
      const modeBtn = e.target.closest("[data-vz-mode]");
      if (modeBtn) {
        activeMode = modeBtn.dataset.vzMode;
        renderBody();
        return;
      }

      const subBtn = e.target.closest("[data-vz-sub]");
      if (subBtn) {
        activeSub[activeMode] = subBtn.dataset.vzSub;
        renderBody();
        return;
      }

      // Lab interactions
      const dirBtn = e.target.closest("[data-lab-dir]");
      if (dirBtn) {
        const wantDir = dirBtn.dataset.labDir === "1";
        if (wantDir !== labState.directed) {
          labState.directed = wantDir;
          if (!wantDir) {
            for (let i = 1; i <= 5; i++) for (let j = i + 1; j <= 5; j++) {
              const v = labState.adj[i][j] || labState.adj[j][i] ? 1 : 0;
              labState.adj[i][j] = labState.adj[j][i] = v;
            }
          }
          renderBody();
        }
        return;
      }

      const presetBtn = e.target.closest("[data-lab-preset]");
      if (presetBtn) {
        labResetPreset(presetBtn.dataset.labPreset);
        renderBody();
        return;
      }

      const matCell = e.target.closest("[data-mat-u]");
      if (matCell) {
        labToggleEdge(Number(matCell.dataset.matU), Number(matCell.dataset.matV));
        renderBody();
        return;
      }

      const nodeHit = e.target.closest("[data-lab-node]");
      if (nodeHit) {
        const id = Number(nodeHit.dataset.labNode);
        if (labState.selectedNode == null) {
          labState.selectedNode = id;
        } else {
          labToggleEdge(labState.selectedNode, id);
          labState.selectedNode = null;
        }
        renderBody();
        return;
      }

      // Stepper buttons
      if (e.target.closest("#vz-prev-btn") && currentData) {
        stopAutoPlay();
        if (stepIdx > 0) { stepIdx--; renderAlgorithmStep(); }
        return;
      }
      if (e.target.closest("#vz-next-btn") && currentData) {
        stopAutoPlay();
        if (stepIdx < currentData.steps.length - 1) { stepIdx++; renderAlgorithmStep(); }
        return;
      }
      if (e.target.closest("#vz-reset-btn") && currentData) {
        stopAutoPlay();
        stepIdx = 0; renderAlgorithmStep();
        return;
      }
      if (e.target.closest("#vz-play-btn") && currentData) {
        if (playTimer) {
          stopAutoPlay();
        } else {
          if (stepIdx >= currentData.steps.length - 1) stepIdx = 0;
          const btn = rootEl.querySelector("#vz-play-btn");
          if (btn) btn.textContent = "⏸ Tạm dừng";
          playTimer = setInterval(() => {
            if (stepIdx < currentData.steps.length - 1) {
              stepIdx++;
              renderAlgorithmStep();
            } else {
              stopAutoPlay();
            }
          }, 1250);
        }
      }
    });

    renderBody();
  }

  window.GraphVisualizer = {
    init: initVisualizer,
    selectMode(modeId) {
      if (MODES.some((m) => m.id === modeId)) {
        activeMode = modeId;
        renderBody();
      }
    },
    stop: stopAutoPlay,
    stepBy(delta) {
      if (!currentData) return;
      stopAutoPlay();
      const next = stepIdx + delta;
      if (next >= 0 && next < currentData.steps.length) {
        stepIdx = next;
        renderAlgorithmStep();
      }
    }
  };
})();

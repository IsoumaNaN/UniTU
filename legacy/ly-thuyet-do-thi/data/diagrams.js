/* ==========================================================================
   UniTU — CT175 (Lý thuyết đồ thị · C) Visual SVG Diagram Library
   14 theme-adaptive, high-contrast academic diagrams (offline, zero deps).
   ========================================================================== */
(function () {
  "use strict";

  const C = {
    surface: "var(--svg-surface, var(--surface))",
    surfaceAlt: "var(--svg-surface-alt, var(--surface-alt))",
    stroke: "var(--svg-stroke, var(--text))",
    muted: "var(--svg-muted, var(--text-muted))",
    text: "var(--svg-text, var(--text))",
    border: "var(--border)",
    borderStrong: "var(--border-strong)",
    brand: "var(--brand)",
    brandSoft: "var(--brand-soft)",
    ok: "var(--ok)",
    okSoft: "var(--ok-soft)",
    err: "var(--err)",
    errSoft: "var(--err-soft)",
    warn: "var(--warn)",
    warnSoft: "var(--warn-soft)",
    font: "var(--font-sans)",
    mono: "var(--font-mono)"
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function svgWrap(viewBox, title, defs, body) {
    const d = defs ? `<defs>${defs}</defs>` : "";
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="graph-svg" role="img">` +
      `<title>${esc(title)}</title>` +
      d +
      body +
      `</svg>`
    );
  }

  function arrowDef(id, color) {
    return (
      `<marker id="${id}" viewBox="0 0 10 10" refX="8.8" refY="5" ` +
      `markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">` +
      `<path d="M 0 1.3 L 9.5 5 L 0 8.7 z" fill="${color}"/>` +
      `</marker>`
    );
  }

  function panel(x, y, w, h, title, accent) {
    const color = accent || C.textMuted || C.muted;
    return (
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${C.surface}" stroke="${C.borderStrong}" stroke-width="1.2"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="28" rx="8" fill="${C.surfaceAlt}"/>` +
      `<rect x="${x}" y="${y + 20}" width="${w}" height="8" fill="${C.surfaceAlt}"/>` +
      `<line x1="${x}" y1="${y + 28}" x2="${x + w}" y2="${y + 28}" stroke="${C.border}" stroke-width="1"/>` +
      `<text x="${x + 12}" y="${y + 18}" font-family="${C.font}" font-size="12.5" font-weight="700" fill="${color}">${esc(title)}</text>`
    );
  }

  function edgeLine(n1, n2, opts) {
    const o = opts || {};
    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const r1 = o.r1 || n1.r || 19;
    const r2 = o.r2 || n2.r || 19;
    const x1 = n1.x + ux * (r1 + (o.directed ? 1 : 0));
    const y1 = n1.y + uy * (r1 + (o.directed ? 1 : 0));
    const x2 = n2.x - ux * (r2 + (o.directed ? 3 : 0));
    const y2 = n2.y - uy * (r2 + (o.directed ? 3 : 0));
    const stroke = o.stroke || C.stroke;
    const sw = o.sw || 2;
    const dash = o.dash ? ` stroke-dasharray="${o.dash}"` : "";
    const mk = o.marker ? ` marker-end="url(#${o.marker})"` : "";
    let out = `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${dash}${mk}/>`;
    if (o.label != null) {
      const t = o.t != null ? o.t : 0.5;
      const mx = x1 + (x2 - x1) * t + (o.lx || 0);
      const my = y1 + (y2 - y1) * t + (o.ly || 0);
      out += pill(mx, my, o.label, { bg: o.labelBg || C.surface, fg: o.labelFg || stroke, border: o.labelBorder || C.borderStrong });
    }
    return out;
  }

  function curvedEdge(n1, n2, bend, opts) {
    const o = opts || {};
    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const cx = (n1.x + n2.x) / 2 + nx * bend;
    const cy = (n1.y + n2.y) / 2 + ny * bend;

    const r1 = n1.r || 19;
    const r2 = n2.r || 19;
    const d1x = cx - n1.x, d1y = cy - n1.y, l1 = Math.hypot(d1x, d1y) || 1;
    const d2x = n2.x - cx, d2y = n2.y - cy, l2 = Math.hypot(d2x, d2y) || 1;
    const x1 = n1.x + (d1x / l1) * r1;
    const y1 = n1.y + (d1y / l1) * r1;
    const x2 = n2.x - (d2x / l2) * (r2 + (o.directed ? 3 : 0));
    const y2 = n2.y - (d2y / l2) * (r2 + (o.directed ? 3 : 0));
    const stroke = o.stroke || C.stroke;
    const sw = o.sw || 2;
    const dash = o.dash ? ` stroke-dasharray="${o.dash}"` : "";
    const mk = o.marker ? ` marker-end="url(#${o.marker})"` : "";
    let out = `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${dash}${mk}/>`;
    if (o.label != null) {
      const lx = (x1 + 2 * cx + x2) / 4 + (o.lx || 0);
      const ly = (y1 + 2 * cy + y2) / 4 + (o.ly || 0);
      out += pill(lx, ly, o.label, { bg: o.labelBg || C.surface, fg: o.labelFg || stroke, border: o.labelBorder || C.borderStrong });
    }
    return out;
  }

  function pill(x, y, text, opts) {
    const o = opts || {};
    const str = String(text);
    const fs = o.fs || 12;
    const w = Math.max(22, str.length * (fs * 0.62) + 10);
    const h = o.h || 20;
    const bg = o.bg || C.surface;
    const fg = o.fg || C.text;
    const border = o.border ? ` stroke="${o.border}" stroke-width="1"` : "";
    return (
      `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="5" fill="${bg}"${border}/>` +
      `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" ` +
      `font-family="${C.mono}" font-size="${fs}" font-weight="700" fill="${fg}">${esc(str)}</text>`
    );
  }

  function nodeCircle(n, opts) {
    const o = opts || {};
    const r = o.r || n.r || 19;
    const fill = o.fill || C.surface;
    const stroke = o.stroke || C.stroke;
    const fg = o.fg || C.text;
    const sw = o.sw || 2.1;
    let out = `<circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    if (o.doubleRing) {
      out += `<circle cx="${n.x}" cy="${n.y}" r="${r + 4}" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="3 2"/>`;
    }
    out += `<text x="${n.x}" y="${n.y}" text-anchor="middle" dominant-baseline="central" font-family="${C.font}" font-size="${o.fs || 14}" font-weight="700" fill="${fg}">${esc(n.label)}</text>`;
    if (o.sub) {
      out += `<text x="${n.x + (o.subX || 0)}" y="${n.y + (o.subY || (r + 14))}" text-anchor="middle" font-family="${C.mono}" font-size="11.5" font-weight="600" fill="${o.subFg || C.muted}">${esc(o.sub)}</text>`;
    }
    return out;
  }

  /* ========================================================================
     1. BASIC TYPES — 4 loại đồ thị cốt lõi & Quy tắc tính bậc
     ======================================================================== */
  function dBasicTypes() {
    const defs = arrowDef("bt-arr", C.brand) + arrowDef("bt-err", C.err);
    let b = "";

    // Panel 1: Đơn đồ thị vô hướng
    b += panel(10, 10, 180, 195, "1. Đơn đồ thị vô hướng", C.brand);
    const p1 = [{ x: 60, y: 80, label: "1" }, { x: 140, y: 80, label: "2" }, { x: 100, y: 145, label: "3" }];
    b += edgeLine(p1[0], p1[1], { sw: 2 }) + edgeLine(p1[1], p1[2], { sw: 2 }) + edgeLine(p1[0], p1[2], { sw: 2 });
    p1.forEach((n) => (b += nodeCircle(n, { r: 16, fill: C.brandSoft, stroke: C.brand, fg: C.brand })));
    b += `<text x="100" y="185" text-anchor="middle" font-family="${C.font}" font-size="11.5" fill="${C.muted}">deg(1) = deg(2) = deg(3) = 2</text>`;

    // Panel 2: Đồ thị có hướng
    b += panel(200, 10, 180, 195, "2. Đồ thị có hướng", C.brand);
    const p2 = [{ x: 248, y: 80, label: "1" }, { x: 332, y: 80, label: "2" }, { x: 290, y: 145, label: "3" }];
    b += edgeLine(p2[0], p2[1], { directed: true, marker: "bt-arr", stroke: C.brand });
    b += edgeLine(p2[1], p2[2], { directed: true, marker: "bt-arr", stroke: C.brand });
    b += edgeLine(p2[0], p2[2], { directed: true, marker: "bt-arr", stroke: C.brand });
    p2.forEach((n) => (b += nodeCircle(n, { r: 16 })));
    b += `<text x="290" y="185" text-anchor="middle" font-family="${C.mono}" font-size="11" fill="${C.muted}">deg+(1)=2, deg-(3)=2</text>`;

    // Panel 3: Đa đồ thị (cung song song)
    b += panel(390, 10, 180, 195, "3. Đa đồ thị (song song)", C.warn);
    const p3 = [{ x: 440, y: 105, label: "1" }, { x: 525, y: 105, label: "2" }];
    b += curvedEdge(p3[0], p3[1], -28, { stroke: C.warn, sw: 2.2 });
    b += curvedEdge(p3[0], p3[1], 28, { stroke: C.warn, sw: 2.2 });
    b += edgeLine(p3[0], p3[1], { stroke: C.muted, sw: 1.8 });
    p3.forEach((n) => (b += nodeCircle(n, { r: 16, fill: C.warnSoft, stroke: C.warn, fg: C.warn })));
    b += `<text x="480" y="172" text-anchor="middle" font-family="${C.mono}" font-size="11.5" fill="${C.warn}">A[1][2] = 3</text>`;
    b += `<text x="480" y="190" text-anchor="middle" font-family="${C.font}" font-size="11" fill="${C.muted}">Nhiều cung nối cùng 2 đỉnh</text>`;

    // Panel 4: Khuyên (Self-loop)
    b += panel(580, 10, 180, 195, "4. Khuyên (u, u) — BẪY!", C.err);
    const p4 = [{ x: 650, y: 120, label: "1" }, { x: 720, y: 120, label: "2" }];
    b += `<path d="M 638 106 C 612 62, 688 62, 662 106" fill="none" stroke="${C.err}" stroke-width="2.4"/>`;
    b += edgeLine(p4[0], p4[1], { sw: 2 });
    b += nodeCircle(p4[0], { r: 16, fill: C.errSoft, stroke: C.err, fg: C.err });
    b += nodeCircle(p4[1], { r: 16 });
    b += `<text x="670" y="170" text-anchor="middle" font-family="${C.mono}" font-size="11.5" font-weight="700" fill="${C.err}">deg(1) = 1 + 2 = 3</text>`;
    b += `<text x="670" y="190" text-anchor="middle" font-family="${C.font}" font-size="11" fill="${C.muted}">1 khuyên đóng góp +2 bậc!</text>`;

    return {
      title: "4 loại đồ thị cơ bản & Quy tắc tính bậc CT175",
      caption: "Lưu ý quan trọng: trong đồ thị vô hướng, mỗi cung khuyên (u, u) đóng góp 2 vào bậc của đỉnh u; tổng bậc mọi đỉnh luôn bằng 2m (Định lý bắt tay).",
      svg: svgWrap("0 0 770 216", "4 loại đồ thị cơ bản", defs, b)
    };
  }

  /* ========================================================================
     2. REPRESENTATIONS — 1 Đồ thị -> 4 Cách biểu diễn trên C
     ======================================================================== */
  function dRepresentations() {
    let b = "";
    // Panel Left: Graph
    b += panel(10, 10, 210, 250, "Đồ thị vô hướng (n=4, m=4)", C.brand);
    const nodes = [
      { x: 65, y: 85, label: "1" },
      { x: 165, y: 85, label: "2" },
      { x: 165, y: 185, label: "3" },
      { x: 65, y: 185, label: "4" }
    ];
    b += edgeLine(nodes[0], nodes[1], { label: "e1", ly: -12, labelFg: C.brand });
    b += edgeLine(nodes[1], nodes[2], { label: "e2", lx: 16, labelFg: C.brand });
    b += edgeLine(nodes[2], nodes[3], { label: "e3", ly: 13, labelFg: C.brand });
    b += edgeLine(nodes[0], nodes[2], { label: "e4", lx: -10, ly: -8, labelFg: C.brand });
    nodes.forEach((n) => (b += nodeCircle(n, { r: 17, fill: C.brandSoft, stroke: C.brand, fg: C.brand })));
    b += `<text x="115" y="242" text-anchor="middle" font-family="${C.mono}" font-size="11.5" fill="${C.muted}">Đỉnh 1..4 · Cung e1..e4</text>`;

    // Panel 2: Danh sách cung (DSC)
    b += panel(232, 10, 165, 120, "1. Danh sách cung", C.ok);
    const edgesTxt = ["e[0]: (1, 2)", "e[1]: (2, 3)", "e[2]: (3, 4)", "e[3]: (1, 3)"];
    edgesTxt.forEach((t, i) => {
      b += `<text x="248" y="${56 + i * 18}" font-family="${C.mono}" font-size="12" fill="${C.text}">${t}</text>`;
    });

    // Panel 3: Danh sách đỉnh kề
    b += panel(232, 140, 165, 120, "2. Danh sách kề", C.warn);
    const adjTxt = ["1 → 2, 3", "2 → 1, 3", "3 → 1, 2, 4", "4 → 3"];
    adjTxt.forEach((t, i) => {
      b += `<text x="248" y="${186 + i * 18}" font-family="${C.mono}" font-size="12" fill="${C.text}">${t}</text>`;
    });

    // Panel 4: Ma trận kề (MTK)
    b += panel(409, 10, 175, 250, "3. Ma trận kề A[n][n]", C.brand);
    const mat = [
      [0, 1, 1, 0],
      [1, 0, 1, 0],
      [1, 1, 0, 1],
      [0, 0, 1, 0]
    ];
    for (let j = 0; j < 4; j++) {
      b += `<text x="${462 + j * 28}" y="58" text-anchor="middle" font-family="${C.mono}" font-size="11.5" font-weight="700" fill="${C.muted}">${j + 1}</text>`;
    }
    for (let i = 0; i < 4; i++) {
      b += `<text x="432" y="${84 + i * 32}" text-anchor="middle" font-family="${C.mono}" font-size="11.5" font-weight="700" fill="${C.muted}">${i + 1}</text>`;
      for (let j = 0; j < 4; j++) {
        const val = mat[i][j];
        const x = 449 + j * 28, y = 68 + i * 32;
        b += `<rect x="${x}" y="${y}" width="24" height="24" rx="4" fill="${val ? C.brandSoft : C.surfaceAlt}" stroke="${val ? C.brand : C.border}" stroke-width="1"/>`;
        b += `<text x="${x + 12}" y="${y + 12}" text-anchor="middle" dominant-baseline="central" font-family="${C.mono}" font-size="12.5" font-weight="${val ? "700" : "400"}" fill="${val ? C.brand : C.muted}">${val}</text>`;
      }
    }
    b += `<text x="496" y="216" text-anchor="middle" font-family="${C.font}" font-size="11.5" fill="${C.muted}">Đối xứng qua đường chéo</text>`;
    b += `<text x="496" y="236" text-anchor="middle" font-family="${C.mono}" font-size="11" fill="${C.brand}">A[u][v] == A[v][u]</text>`;

    // Panel 5: Ma trận đỉnh-cung (MTĐ-C)
    b += panel(596, 10, 168, 250, "4. Đỉnh–Cung A[n][m]", C.ok);
    const inc = [
      [1, 0, 0, 1],
      [1, 1, 0, 0],
      [0, 1, 1, 1],
      [0, 0, 1, 0]
    ];
    for (let j = 0; j < 4; j++) {
      b += `<text x="${647 + j * 28}" y="58" text-anchor="middle" font-family="${C.mono}" font-size="11" font-weight="700" fill="${C.muted}">e${j + 1}</text>`;
    }
    for (let i = 0; i < 4; i++) {
      b += `<text x="618" y="${84 + i * 32}" text-anchor="middle" font-family="${C.mono}" font-size="11.5" font-weight="700" fill="${C.muted}">${i + 1}</text>`;
      for (let j = 0; j < 4; j++) {
        const val = inc[i][j];
        const x = 634 + j * 28, y = 68 + i * 32;
        b += `<rect x="${x}" y="${y}" width="24" height="24" rx="4" fill="${val ? C.okSoft : C.surfaceAlt}" stroke="${val ? C.ok : C.border}" stroke-width="1"/>`;
        b += `<text x="${x + 12}" y="${y + 12}" text-anchor="middle" dominant-baseline="central" font-family="${C.mono}" font-size="12.5" font-weight="${val ? "700" : "400"}" fill="${val ? C.ok : C.muted}">${val}</text>`;
      }
    }
    b += `<text x="680" y="216" text-anchor="middle" font-family="${C.font}" font-size="11.5" fill="${C.muted}">Mỗi cột có đúng 2 số 1</text>`;
    b += `<text x="680" y="236" text-anchor="middle" font-family="${C.mono}" font-size="11" fill="${C.ok}">(2 đầu mút của cung e)</text>`;

    return {
      title: "Cùng 1 đồ thị dưới 4 cách biểu diễn trong C",
      caption: "CT175 Buổi 1 xoay quanh 4 cấu trúc này: DSC dùng cho Kruskal/Bellman-Ford, MTK dùng cho Dijkstra/Prim/Floyd/BFS/DFS, Danh sách kề tối ưu đồ thị thưa, MTĐ-C cho bài tập bổ sung.",
      svg: svgWrap("0 0 774 270", "4 cách biểu diễn đồ thị", "", b)
    };
  }

  /* ========================================================================
     3. ISOMORPHISM — 2 Đồ thị đẳng cấu
     ======================================================================== */
  function dIsomorphism() {
    let b = "";
    b += panel(10, 10, 320, 210, "Đồ thị G1 (hình vuông + chéo)", C.brand);
    const g1 = [
      { x: 95, y: 78, label: "1" },
      { x: 245, y: 78, label: "2" },
      { x: 245, y: 176, label: "3" },
      { x: 95, y: 176, label: "4" }
    ];
    b += edgeLine(g1[0], g1[1]) + edgeLine(g1[1], g1[2]) + edgeLine(g1[2], g1[3]) + edgeLine(g1[3], g1[0]) + edgeLine(g1[0], g1[2], { stroke: C.brand, sw: 2.5 });
    b += nodeCircle(g1[0], { fill: C.brandSoft, stroke: C.brand, fg: C.brand, sub: "deg=3", subX: -36, subY: 4 });
    b += nodeCircle(g1[1], { fill: C.okSoft, stroke: C.ok, fg: C.ok, sub: "deg=2", subX: 36, subY: 4 });
    b += nodeCircle(g1[2], { fill: C.brandSoft, stroke: C.brand, fg: C.brand, sub: "deg=3", subX: 36, subY: 4 });
    b += nodeCircle(g1[3], { fill: C.okSoft, stroke: C.ok, fg: C.ok, sub: "deg=2", subX: -36, subY: 4 });

    // Mapping badge in middle
    b += `<text x="380" y="102" text-anchor="middle" font-family="${C.font}" font-size="26" font-weight="700" fill="${C.brand}">≅</text>`;
    b += `<text x="380" y="128" text-anchor="middle" font-family="${C.mono}" font-size="11.5" fill="${C.muted}">f(1)=A, f(3)=C</text>`;
    b += `<text x="380" y="146" text-anchor="middle" font-family="${C.mono}" font-size="11.5" fill="${C.muted}">f(2)=B, f(4)=D</text>`;

    b += panel(430, 10, 320, 210, "Đồ thị G2 (2 tam giác chung cạnh)", C.ok);
    const g2 = [
      { x: 590, y: 74, label: "A" },
      { x: 500, y: 132, label: "B" },
      { x: 590, y: 184, label: "C" },
      { x: 680, y: 132, label: "D" }
    ];
    b += edgeLine(g2[0], g2[1]) + edgeLine(g2[1], g2[2]) + edgeLine(g2[2], g2[3]) + edgeLine(g2[3], g2[0]) + edgeLine(g2[0], g2[2], { stroke: C.brand, sw: 2.5 });
    b += nodeCircle(g2[0], { fill: C.brandSoft, stroke: C.brand, fg: C.brand, sub: "deg=3", subX: 40, subY: 4 });
    b += nodeCircle(g2[1], { fill: C.okSoft, stroke: C.ok, fg: C.ok, sub: "deg=2", subX: 0, subY: 32 });
    b += nodeCircle(g2[2], { fill: C.brandSoft, stroke: C.brand, fg: C.brand, sub: "deg=3", subX: 40, subY: 4 });
    b += nodeCircle(g2[3], { fill: C.okSoft, stroke: C.ok, fg: C.ok, sub: "deg=2", subX: 0, subY: 32 });

    return {
      title: "Kiểm tra 2 đồ thị đẳng cấu (cùng cấu trúc, chỉ khác cách vẽ)",
      caption: "Điều kiện cần nhanh để loại: số đỉnh n, số cung m, dãy bậc (3,3,2,2), số chu trình độ dài 3 phải giống nhau. Sau đó tìm song ánh f bảo toàn quan hệ kề.",
      svg: svgWrap("0 0 760 230", "Hai đồ thị đẳng cấu", "", b)
    };
  }

  /* ========================================================================
     4. BFS vs DFS — Cây duyệt & So sánh thứ tự
     ======================================================================== */
  function dBfsDfsTree() {
    const defs = arrowDef("bd-b", C.brand) + arrowDef("bd-ok", C.ok);
    let b = "";

    // Left: BFS layers
    b += panel(10, 10, 365, 250, "BFS — Loang theo từng tầng (Queue FIFO)", C.brand);
    const L = [
      { x: 192, y: 70, label: "1" },
      { x: 112, y: 135, label: "2" },
      { x: 272, y: 135, label: "3" },
      { x: 64, y: 205, label: "4" },
      { x: 158, y: 205, label: "5" },
      { x: 272, y: 205, label: "6" }
    ];
    // Layer guides
    b += `<line x1="25" y1="70" x2="355" y2="70" stroke="${C.border}" stroke-dasharray="4 4"/>`;
    b += `<line x1="25" y1="135" x2="355" y2="135" stroke="${C.border}" stroke-dasharray="4 4"/>`;
    b += `<line x1="25" y1="205" x2="355" y2="205" stroke="${C.border}" stroke-dasharray="4 4"/>`;
    b += `<text x="348" y="64" text-anchor="end" font-family="${C.mono}" font-size="10.5" fill="${C.muted}">Tầng 0</text>`;
    b += `<text x="348" y="129" text-anchor="end" font-family="${C.mono}" font-size="10.5" fill="${C.muted}">Tầng 1</text>`;
    b += `<text x="348" y="199" text-anchor="end" font-family="${C.mono}" font-size="10.5" fill="${C.muted}">Tầng 2</text>`;

    // Non-tree edge
    b += edgeLine(L[1], L[2], { stroke: C.borderStrong, dash: "4 4", sw: 1.5 });
    // Tree edges
    b += edgeLine(L[0], L[1], { stroke: C.brand, sw: 2.5, directed: true, marker: "bd-b" });
    b += edgeLine(L[0], L[2], { stroke: C.brand, sw: 2.5, directed: true, marker: "bd-b" });
    b += edgeLine(L[1], L[3], { stroke: C.brand, sw: 2.5, directed: true, marker: "bd-b" });
    b += edgeLine(L[1], L[4], { stroke: C.brand, sw: 2.5, directed: true, marker: "bd-b" });
    b += edgeLine(L[2], L[5], { stroke: C.brand, sw: 2.5, directed: true, marker: "bd-b" });
    L.forEach((n, i) => (b += nodeCircle(n, { r: 17, fill: i === 0 ? C.brand : C.brandSoft, stroke: C.brand, fg: i === 0 ? "var(--brand-on)" : C.brand })));
    b += `<text x="192" y="246" text-anchor="middle" font-family="${C.mono}" font-size="12" font-weight="700" fill="${C.brand}">Thứ tự BFS: 1 → 2 → 3 → 4 → 5 → 6</text>`;

    // Right: DFS depth
    b += panel(385, 10, 365, 250, "DFS Đệ quy — Đi sâu hết nhánh mới quay lui", C.ok);
    const R = [
      { x: 567, y: 70, label: "1" },
      { x: 487, y: 135, label: "2" },
      { x: 647, y: 135, label: "3" },
      { x: 439, y: 205, label: "4" },
      { x: 533, y: 205, label: "5" },
      { x: 647, y: 205, label: "6" }
    ];
    b += edgeLine(R[0], R[2], { stroke: C.borderStrong, dash: "4 4", sw: 1.5 });
    b += edgeLine(R[0], R[1], { stroke: C.ok, sw: 2.5, directed: true, marker: "bd-ok" });
    b += edgeLine(R[1], R[2], { stroke: C.ok, sw: 2.5, directed: true, marker: "bd-ok" });
    b += edgeLine(R[2], R[5], { stroke: C.ok, sw: 2.5, directed: true, marker: "bd-ok" });
    b += edgeLine(R[1], R[3], { stroke: C.ok, sw: 2.5, directed: true, marker: "bd-ok" });
    b += edgeLine(R[1], R[4], { stroke: C.ok, sw: 2.5, directed: true, marker: "bd-ok" });
    R.forEach((n, i) => (b += nodeCircle(n, { r: 17, fill: i === 0 ? C.ok : C.okSoft, stroke: C.ok, fg: i === 0 ? "#ffffff" : C.ok })));
    b += `<text x="567" y="246" text-anchor="middle" font-family="${C.mono}" font-size="12" font-weight="700" fill="${C.ok}">Thứ tự DFS đệ quy: 1 → 2 → 3 → 6 → 4 → 5</text>`;

    return {
      title: "So sánh Cây duyệt BFS (theo tầng) vs DFS Đệ quy (theo chiều sâu)",
      caption: "Cạnh nét liền đậm là cạnh thuộc cây duyệt (ghi lại bởi mảng parent[v] = u). Cạnh nét đứt là cung đã gặp đỉnh được duyệt từ trước.",
      svg: svgWrap("0 0 760 270", "So sánh BFS và DFS", defs, b)
    };
  }

  /* ========================================================================
     5. CYCLE (3 COLORS) & BIPARTITE (2 COLORS)
     ======================================================================== */
  function dCycleBipartite() {
    const defs = arrowDef("cb-a", C.stroke) + arrowDef("cb-e", C.err);
    let b = "";

    // Left: 3-color Cycle Detection
    b += panel(10, 10, 365, 250, "Tô 3 màu kiểm tra Chu trình (Có hướng)", C.err);
    const cN = [
      { x: 75, y: 120, label: "1" },
      { x: 175, y: 80, label: "2" },
      { x: 280, y: 120, label: "3" },
      { x: 175, y: 175, label: "4" }
    ];
    b += edgeLine(cN[0], cN[1], { directed: true, marker: "cb-a" });
    b += edgeLine(cN[1], cN[2], { directed: true, marker: "cb-a" });
    b += edgeLine(cN[2], cN[3], { directed: true, marker: "cb-a" });
    b += curvedEdge(cN[3], cN[1], -32, { directed: true, marker: "cb-e", stroke: C.err, sw: 2.6, label: "Gặp GRAY → CHU TRÌNH!", ly: -2, labelFg: C.err, labelBg: C.errSoft, labelBorder: C.err });

    b += nodeCircle(cN[0], { fill: C.surfaceAlt, stroke: C.muted, fg: C.muted, sub: "BLACK", subY: 32 });
    b += nodeCircle(cN[1], { fill: C.warnSoft, stroke: C.warn, fg: C.warn, sub: "GRAY", subY: -26, subFg: C.warn });
    b += nodeCircle(cN[2], { fill: C.warnSoft, stroke: C.warn, fg: C.warn, sub: "GRAY", subX: 36, subY: 4, subFg: C.warn });
    b += nodeCircle(cN[3], { fill: C.warnSoft, stroke: C.warn, fg: C.warn, sub: "GRAY (đang xét)", subY: 32, subFg: C.warn });

    b += `<text x="192" y="242" text-anchor="middle" font-family="${C.font}" font-size="11.5" fill="${C.muted}">WHITE (chưa duyệt) · GRAY (đang trên đường đi) · BLACK (xong)</text>`;

    // Right: Bipartite 2-coloring
    b += panel(385, 10, 365, 250, "Tô 2 màu kiểm tra Đồ thị Phân đôi", C.ok);
    const bN = [
      { x: 455, y: 82, label: "1" },
      { x: 455, y: 172, label: "3" },
      { x: 565, y: 82, label: "2" },
      { x: 565, y: 172, label: "4" },
      // conflict triangle on right
      { x: 660, y: 92, label: "5" },
      { x: 718, y: 132, label: "6" },
      { x: 660, y: 172, label: "7" }
    ];
    b += edgeLine(bN[0], bN[2]) + edgeLine(bN[0], bN[3]) + edgeLine(bN[1], bN[2]) + edgeLine(bN[1], bN[3]);
    b += nodeCircle(bN[0], { r: 16, fill: C.brandSoft, stroke: C.brand, fg: C.brand });
    b += nodeCircle(bN[1], { r: 16, fill: C.brandSoft, stroke: C.brand, fg: C.brand });
    b += nodeCircle(bN[2], { r: 16, fill: C.okSoft, stroke: C.ok, fg: C.ok });
    b += nodeCircle(bN[3], { r: 16, fill: C.okSoft, stroke: C.ok, fg: C.ok });
    b += `<text x="510" y="216" text-anchor="middle" font-family="${C.font}" font-size="11.5" font-weight="700" fill="${C.ok}">✓ Phân đôi được</text>`;

    b += `<line x1="615" y1="54" x2="615" y2="230" stroke="${C.border}" stroke-dasharray="3 3"/>`;
    b += edgeLine(bN[4], bN[5]) + edgeLine(bN[5], bN[6]) + edgeLine(bN[4], bN[6], { stroke: C.err, sw: 2.6 });
    b += nodeCircle(bN[4], { r: 16, fill: C.brandSoft, stroke: C.brand, fg: C.brand });
    b += nodeCircle(bN[5], { r: 16, fill: C.okSoft, stroke: C.ok, fg: C.ok });
    b += nodeCircle(bN[6], { r: 16, fill: C.brandSoft, stroke: C.err, fg: C.err });
    b += `<text x="684" y="216" text-anchor="middle" font-family="${C.font}" font-size="11.5" font-weight="700" fill="${C.err}">✗ Xung đột màu!</text>`;
    b += `<text x="567" y="242" text-anchor="middle" font-family="${C.font}" font-size="11.5" fill="${C.muted}">Đồ thị phân đôi ⇔ KHÔNG chứa chu trình độ dài lẻ</text>`;

    return {
      title: "Tô màu đồ thị: 3 màu bắt Chu trình & 2 màu kiểm tra Phân đôi",
      caption: "Bẫy kinh điển CT175: với đồ thị có hướng, gặp lại đỉnh BLACK KHÔNG phải chu trình (chỉ nhánh hội tụ). Chỉ khi gặp đỉnh GRAY (đang nằm trên ngăn xếp đệ quy hiện tại) mới là chu trình!",
      svg: svgWrap("0 0 760 270", "Tô 3 màu và 2 màu", defs, b)
    };
  }

  /* ========================================================================
     6. TARJAN SCC
     ======================================================================== */
  function dTarjanScc() {
    const defs = arrowDef("tj-a", C.stroke) + arrowDef("tj-b", C.brand) + arrowDef("tj-ok", C.ok) + arrowDef("tj-w", C.warn);
    let b = "";
    b += panel(10, 10, 740, 252, "Thuật toán Tarjan — Tìm các Bộ phận Liên thông Mạnh (SCC)", C.brand);

    // SCC group boxes
    b += `<rect x="42" y="54" width="232" height="156" rx="14" fill="${C.brandSoft}" fill-opacity="0.55" stroke="${C.brand}" stroke-width="1.6" stroke-dasharray="6 4"/>`;
    b += `<text x="158" y="228" text-anchor="middle" font-family="${C.font}" font-size="12" font-weight="700" fill="${C.brand}">SCC 1: {1, 2, 3} · gốc u=1 (num=min=1)</text>`;

    b += `<rect x="315" y="54" width="205" height="156" rx="14" fill="${C.okSoft}" fill-opacity="0.55" stroke="${C.ok}" stroke-width="1.6" stroke-dasharray="6 4"/>`;
    b += `<text x="417" y="228" text-anchor="middle" font-family="${C.font}" font-size="12" font-weight="700" fill="${C.ok}">SCC 2: {4, 5} · gốc u=4 (num=min=4)</text>`;

    b += `<rect x="562" y="75" width="150" height="114" rx="14" fill="${C.warnSoft}" fill-opacity="0.55" stroke="${C.warn}" stroke-width="1.6" stroke-dasharray="6 4"/>`;
    b += `<text x="637" y="228" text-anchor="middle" font-family="${C.font}" font-size="12" font-weight="700" fill="${C.warn}">SCC 3: {6} · gốc u=6</text>`;

    const n = [
      { x: 95, y: 100, label: "1" },
      { x: 220, y: 92, label: "2" },
      { x: 162, y: 175, label: "3" },
      { x: 370, y: 100, label: "4" },
      { x: 465, y: 165, label: "5" },
      { x: 637, y: 132, label: "6" }
    ];
    b += edgeLine(n[0], n[1], { directed: true, marker: "tj-b", stroke: C.brand });
    b += edgeLine(n[1], n[2], { directed: true, marker: "tj-b", stroke: C.brand });
    b += edgeLine(n[2], n[0], { directed: true, marker: "tj-b", stroke: C.brand });
    b += edgeLine(n[1], n[3], { directed: true, marker: "tj-a", stroke: C.muted, dash: "4 3" });
    b += curvedEdge(n[3], n[4], -18, { directed: true, marker: "tj-ok", stroke: C.ok });
    b += curvedEdge(n[4], n[3], -18, { directed: true, marker: "tj-ok", stroke: C.ok });
    b += edgeLine(n[4], n[5], { directed: true, marker: "tj-a", stroke: C.muted, dash: "4 3" });

    b += nodeCircle(n[0], { fill: C.brand, stroke: C.brand, fg: "var(--brand-on)", sub: "(1, 1)", subY: -26, subFg: C.brand });
    b += nodeCircle(n[1], { fill: C.surface, stroke: C.brand, fg: C.brand, sub: "(2, 1)", subY: -26, subFg: C.brand });
    b += nodeCircle(n[2], { fill: C.surface, stroke: C.brand, fg: C.brand, sub: "(3, 1)", subX: 40, subY: 4, subFg: C.brand });
    b += nodeCircle(n[3], { fill: C.ok, stroke: C.ok, fg: "#ffffff", sub: "(4, 4)", subY: -26, subFg: C.ok });
    b += nodeCircle(n[4], { fill: C.surface, stroke: C.ok, fg: C.ok, sub: "(5, 4)", subX: 0, subY: 32, subFg: C.ok });
    b += nodeCircle(n[5], { fill: C.warn, stroke: C.warn, fg: "#ffffff", sub: "(6, 6)", subY: -26, subFg: C.warn });

    b += `<text x="380" y="252" text-anchor="middle" font-family="${C.mono}" font-size="11.5" fill="${C.muted}">Khi num[u] == min_num[u] → pop Stack cho tới khi gặp u để tách trọn 1 SCC</text>`;

    return {
      title: "Thuật toán Tarjan — Nhãn (num, min_num) và tách SCC",
      caption: "Mỗi đỉnh có cặp (num[u], min_num[u]). Đỉnh gốc của mỗi SCC (tô đậm) luôn thỏa mãn num[u] == min_num[u]. Đồ thị liên thông mạnh ⇔ đếm được đúng 1 SCC (bài Come and Go).",
      svg: svgWrap("0 0 760 272", "Thuật toán Tarjan tìm SCC", defs, b)
    };
  }

  /* ========================================================================
     7. EULER vs HAMILTON
     ======================================================================== */
  function dEulerHamilton() {
    let b = "";
    b += panel(10, 10, 365, 220, "Đồ thị Euler — Qua MỌI CUNG đúng 1 lần", C.brand);
    const e = [
      { x: 192, y: 68, label: "1" },
      { x: 105, y: 122, label: "2" },
      { x: 279, y: 122, label: "3" },
      { x: 145, y: 185, label: "4" },
      { x: 239, y: 185, label: "5" }
    ];
    b += edgeLine(e[0], e[1], { stroke: C.brand }) + edgeLine(e[0], e[2], { stroke: C.brand });
    b += edgeLine(e[1], e[2], { stroke: C.brand }) + edgeLine(e[1], e[3], { stroke: C.brand });
    b += edgeLine(e[2], e[4], { stroke: C.brand }) + edgeLine(e[3], e[4], { stroke: C.brand });
    e.forEach((n, idx) => b += nodeCircle(n, { r: 16, fill: C.brandSoft, stroke: C.brand, fg: C.brand, sub: idx === 1 || idx === 2 ? "deg=3 (lẻ)" : "deg=2", subX: idx === 1 ? -46 : idx === 2 ? 46 : 0, subY: idx === 0 ? -22 : idx >= 3 ? 28 : 4, subFg: idx === 1 || idx === 2 ? C.warn : C.muted }));
    b += `<text x="192" y="218" text-anchor="middle" font-family="${C.font}" font-size="11.5" fill="${C.brand}">2 đỉnh bậc lẻ (2, 3) → có ĐƯỜNG ĐI Euler (2→...→3)</text>`;

    b += panel(385, 10, 365, 220, "Đồ thị Hamilton — Qua MỌI ĐỈNH đúng 1 lần", C.ok);
    const h = [
      { x: 567, y: 68, label: "1" },
      { x: 482, y: 118, label: "2" },
      { x: 652, y: 118, label: "3" },
      { x: 515, y: 182, label: "4" },
      { x: 619, y: 182, label: "5" }
    ];
    // Extra diagonal edges (dashed)
    b += edgeLine(h[1], h[2], { stroke: C.borderStrong, dash: "4 4" });
    b += edgeLine(h[0], h[3], { stroke: C.borderStrong, dash: "4 4" });
    // Hamilton cycle
    b += edgeLine(h[0], h[1], { stroke: C.ok, sw: 2.8 }) + edgeLine(h[1], h[3], { stroke: C.ok, sw: 2.8 });
    b += edgeLine(h[3], h[4], { stroke: C.ok, sw: 2.8 }) + edgeLine(h[4], h[2], { stroke: C.ok, sw: 2.8 });
    b += edgeLine(h[2], h[0], { stroke: C.ok, sw: 2.8 });
    h.forEach((n) => b += nodeCircle(n, { r: 16, fill: C.okSoft, stroke: C.ok, fg: C.ok }));
    b += `<text x="567" y="218" text-anchor="middle" font-family="${C.font}" font-size="11.5" fill="${C.ok}">Chu trình Hamilton: 1→2→4→5→3→1 (bỏ qua cạnh đứt)</text>`;

    return {
      title: "Phân biệt đồ thị Euler (duyệt cung) và đồ thị Hamilton (duyệt đỉnh)",
      caption: "Định lý Euler (vô hướng liên thông): có Chu trình Euler ⇔ mọi đỉnh bậc chẵn; có Đường đi Euler ⇔ đúng 0 hoặc 2 đỉnh bậc lẻ. Thuật toán Fleury: chỉ đi qua cầu khi hết lựa chọn khác.",
      svg: svgWrap("0 0 760 240", "Euler và Hamilton", "", b)
    };
  }

  /* ========================================================================
     8. MOORE - DIJKSTRA
     ======================================================================== */
  function dDijkstra() {
    const defs = arrowDef("dj-a", C.muted) + arrowDef("dj-ok", C.ok);
    let b = "";
    b += panel(10, 10, 740, 245, "Moore–Dijkstra — Đường đi ngắn nhất từ đỉnh 1 (trọng số không âm w ≥ 0)", C.ok);
    const n = [
      { x: 90, y: 132, label: "1" },
      { x: 245, y: 78, label: "2" },
      { x: 245, y: 188, label: "3" },
      { x: 435, y: 78, label: "4" },
      { x: 435, y: 188, label: "5" },
      { x: 635, y: 132, label: "6" }
    ];
    b += edgeLine(n[0], n[1], { directed: true, marker: "dj-ok", stroke: C.ok, sw: 2.8, label: "2", ly: -12, labelFg: C.ok });
    b += edgeLine(n[0], n[2], { directed: true, marker: "dj-a", stroke: C.muted, label: "5", ly: 14 });
    b += edgeLine(n[1], n[2], { directed: true, marker: "dj-ok", stroke: C.ok, sw: 2.8, label: "1", lx: 14, labelFg: C.ok });
    b += edgeLine(n[1], n[3], { directed: true, marker: "dj-a", stroke: C.muted, label: "7", ly: -12 });
    b += edgeLine(n[2], n[4], { directed: true, marker: "dj-ok", stroke: C.ok, sw: 2.8, label: "3", ly: 14, labelFg: C.ok });
    b += edgeLine(n[4], n[3], { directed: true, marker: "dj-ok", stroke: C.ok, sw: 2.8, label: "1", lx: -14, labelFg: C.ok });
    b += edgeLine(n[3], n[5], { directed: true, marker: "dj-ok", stroke: C.ok, sw: 2.8, label: "2", ly: -12, labelFg: C.ok });
    b += edgeLine(n[4], n[5], { directed: true, marker: "dj-a", stroke: C.muted, label: "6", ly: 14 });

    const pi = ["pi=0", "pi=2 (p=1)", "pi=3 (p=2)", "pi=7 (p=5)", "pi=6 (p=3)", "pi=9 (p=4)"];
    const subY = [32, -26, 32, -26, 32, 32];
    n.forEach((nd, i) => {
      b += nodeCircle(nd, {
        fill: i === 0 ? C.ok : C.okSoft,
        stroke: C.ok,
        fg: i === 0 ? "#ffffff" : C.ok,
        sub: pi[i],
        subY: subY[i],
        subFg: C.ok
      });
    });

    b += `<text x="380" y="242" text-anchor="middle" font-family="${C.mono}" font-size="12" font-weight="700" fill="${C.ok}">Đường đi ngắn nhất 1 → 6: 1 → 2 → 3 → 5 → 4 → 6 (chiều dài = 9)</text>`;
    return {
      title: "Thuật toán Moore–Dijkstra: mảng pi[u] (khoảng cách) & p[u] (đỉnh cha)",
      caption: "Mỗi bước chọn đỉnh u CHƯA ĐÁNH DẤU có pi[u] nhỏ nhất, chốt mark[u] = 1, rồi thư giãn mọi đỉnh kề v: nếu pi[u] + W[u][v] < pi[v] thì cập nhật pi[v] và p[v] = u.",
      svg: svgWrap("0 0 760 265", "Moore Dijkstra", defs, b)
    };
  }

  /* ========================================================================
     9. BELLMAN-FORD & NEGATIVE CYCLE
     ======================================================================== */
  function dBellmanNegCycle() {
    const defs = arrowDef("bf-a", C.stroke) + arrowDef("bf-e", C.err) + arrowDef("bf-w", C.warn);
    let b = "";
    b += panel(10, 10, 355, 232, "Vì sao Dijkstra SAI khi có cạnh âm?", C.warn);
    const l = [
      { x: 68, y: 132, label: "1" },
      { x: 185, y: 78, label: "2" },
      { x: 185, y: 184, label: "3" },
      { x: 305, y: 132, label: "4" }
    ];
    b += edgeLine(l[0], l[1], { directed: true, marker: "bf-a", label: "3", ly: -12 });
    b += edgeLine(l[0], l[2], { directed: true, marker: "bf-a", label: "5", ly: 12 });
    b += edgeLine(l[2], l[1], { directed: true, marker: "bf-w", stroke: C.warn, sw: 2.6, label: "-4", lx: 16, labelFg: C.warn, labelBg: C.warnSoft, labelBorder: C.warn });
    b += edgeLine(l[1], l[3], { directed: true, marker: "bf-a", label: "2", ly: -12 });
    l.forEach((nd, i) => b += nodeCircle(nd, { r: 17, fill: i === 1 ? C.warnSoft : C.surface, stroke: i === 1 ? C.warn : C.stroke, fg: i === 1 ? C.warn : C.text }));
    b += `<text x="187" y="216" text-anchor="middle" font-family="${C.font}" font-size="11.5" fill="${C.warn}">Dijkstra chốt sớm 2 (pi=3) nên bỏ lỡ đường 1→3→2 (5-4=1)!</text>`;

    b += panel(380, 10, 370, 232, "Chu trình âm (Bellman–Ford & Floyd phát hiện)", C.err);
    const r = [
      { x: 438, y: 128, label: "1" },
      { x: 540, y: 82, label: "2" },
      { x: 668, y: 128, label: "3" },
      { x: 540, y: 178, label: "4" }
    ];
    b += edgeLine(r[0], r[1], { directed: true, marker: "bf-a", label: "2", ly: -12 });
    b += edgeLine(r[1], r[2], { directed: true, marker: "bf-e", stroke: C.err, sw: 2.5, label: "1", ly: -12, labelFg: C.err });
    b += edgeLine(r[2], r[3], { directed: true, marker: "bf-e", stroke: C.err, sw: 2.5, label: "-4", ly: 14, labelFg: C.err, labelBg: C.errSoft, labelBorder: C.err });
    b += edgeLine(r[3], r[1], { directed: true, marker: "bf-e", stroke: C.err, sw: 2.5, label: "2", lx: -16, labelFg: C.err });
    r.forEach((nd, i) => b += nodeCircle(nd, { r: 17, fill: i > 0 ? C.errSoft : C.surface, stroke: i > 0 ? C.err : C.stroke, fg: i > 0 ? C.err : C.text }));
    b += `<text x="565" y="216" text-anchor="middle" font-family="${C.mono}" font-size="11.5" font-weight="700" fill="${C.err}">2→3→4→2 tổng = 1 + (-4) + 2 = -1 &lt; 0 (giảm vô tận!)</text>`;

    return {
      title: "Trọng số âm & Chu trình âm — Khi nào phải bỏ Dijkstra dùng Bellman–Ford",
      caption: "Bellman–Ford lặp n-1 lần trên toàn bộ danh sách cung (m cung). Nếu chạy thêm lần thứ n mà vẫn có cung (u,v) làm giảm pi[v] → kết luận có CHU TRÌNH ÂM (từ đỉnh nguồn tới được).",
      svg: svgWrap("0 0 760 252", "Trọng số âm và chu trình âm", defs, b)
    };
  }

  /* ========================================================================
     10. TOPO SORT & RANKING
     ======================================================================== */
  function dTopoRank() {
    const defs = arrowDef("tr-b", C.brand);
    let b = "";
    b += panel(10, 10, 740, 240, "Xếp hạng đồ thị (rank) & Thứ tự Topo (Kahn BFS)", C.brand);

    const cols = [
      { x: 105, title: "rank = 0", sub: "d[u] = 0 ban đầu", bg: C.brandSoft },
      { x: 285, title: "rank = 1", sub: "xóa rank 0 → d=0", bg: C.surfaceAlt },
      { x: 465, title: "rank = 2", sub: "xóa rank 1 → d=0", bg: C.brandSoft },
      { x: 645, title: "rank = 3", sub: "đích cuối cùng", bg: C.surfaceAlt }
    ];
    cols.forEach((col) => {
      b += `<rect x="${col.x - 66}" y="48" width="132" height="158" rx="8" fill="${col.bg}" fill-opacity="0.65" stroke="${C.border}" stroke-dasharray="4 3"/>`;
      b += `<text x="${col.x}" y="66" text-anchor="middle" font-family="${C.mono}" font-size="12" font-weight="700" fill="${C.brand}">${col.title}</text>`;
      b += `<text x="${col.x}" y="198" text-anchor="middle" font-family="${C.font}" font-size="10.5" fill="${C.muted}">${col.sub}</text>`;
    });

    const n = [
      { x: 105, y: 105, label: "1" },
      { x: 105, y: 162, label: "2" },
      { x: 285, y: 105, label: "3" },
      { x: 285, y: 162, label: "4" },
      { x: 465, y: 132, label: "5" },
      { x: 645, y: 132, label: "6" }
    ];
    b += edgeLine(n[0], n[2], { directed: true, marker: "tr-b", stroke: C.brand });
    b += edgeLine(n[1], n[2], { directed: true, marker: "tr-b", stroke: C.brand });
    b += edgeLine(n[1], n[3], { directed: true, marker: "tr-b", stroke: C.brand });
    b += edgeLine(n[2], n[4], { directed: true, marker: "tr-b", stroke: C.brand });
    b += edgeLine(n[3], n[4], { directed: true, marker: "tr-b", stroke: C.brand });
    b += edgeLine(n[4], n[5], { directed: true, marker: "tr-b", stroke: C.brand });

    n.forEach((nd) => b += nodeCircle(nd, { r: 17, fill: C.surface, stroke: C.brand, fg: C.brand }));
    b += `<text x="380" y="232" text-anchor="middle" font-family="${C.mono}" font-size="12" font-weight="700" fill="${C.brand}">Thứ tự Topo hợp lệ: 1 → 2 → 3 → 4 → 5 → 6 (mọi cung luôn chỉ từ trái sang phải!)</text>`;

    return {
      title: "Thứ tự Topo & Phân tầng Hạng đồ thị (DAG — không có chu trình)",
      caption: "Trong bài Chia kẹo: nếu bé v đòi nhiều hơn bé u, vẽ cung u → v. Số kẹo ít nhất của mỗi bé là rank[u] + 1!",
      svg: svgWrap("0 0 760 260", "Thứ tự Topo và Xếp hạng đồ thị", defs, b)
    };
  }

  /* ========================================================================
     11. CPM PROJECT MANAGEMENT
     ======================================================================== */
  function dCpmProject() {
    const defs = arrowDef("cpm-a", C.muted) + arrowDef("cpm-r", C.err);
    let b = "";
    b += panel(10, 10, 740, 252, "Quản lý dự án (CPM) — Đỉnh ảo α, β · Sớm nhất t[u] & Trễ nhất T[u]", C.err);

    const nodes = [
      { x: 70, y: 135, label: "α", dur: "d=0", t: 0, T: 0, crit: true },
      { x: 205, y: 82, label: "1", dur: "d=3", t: 0, T: 0, crit: true },
      { x: 205, y: 188, label: "2", dur: "d=2", t: 0, T: 3, crit: false },
      { x: 380, y: 82, label: "3", dur: "d=4", t: 3, T: 3, crit: true },
      { x: 380, y: 188, label: "4", dur: "d=2", t: 2, T: 5, crit: false },
      { x: 545, y: 135, label: "5", dur: "d=3", t: 7, T: 7, crit: true },
      { x: 685, y: 135, label: "β", dur: "d=0", t: 10, T: 10, crit: true }
    ];

    b += edgeLine(nodes[0], nodes[1], { directed: true, marker: "cpm-r", stroke: C.err, sw: 2.8 });
    b += edgeLine(nodes[0], nodes[2], { directed: true, marker: "cpm-a", stroke: C.muted });
    b += edgeLine(nodes[1], nodes[3], { directed: true, marker: "cpm-r", stroke: C.err, sw: 2.8 });
    b += edgeLine(nodes[2], nodes[4], { directed: true, marker: "cpm-a", stroke: C.muted });
    b += edgeLine(nodes[3], nodes[5], { directed: true, marker: "cpm-r", stroke: C.err, sw: 2.8 });
    b += edgeLine(nodes[4], nodes[5], { directed: true, marker: "cpm-a", stroke: C.muted });
    b += edgeLine(nodes[5], nodes[6], { directed: true, marker: "cpm-r", stroke: C.err, sw: 2.8 });

    nodes.forEach((nd) => {
      const fill = nd.crit ? C.errSoft : C.surface;
      const stroke = nd.crit ? C.err : C.borderStrong;
      const fg = nd.crit ? C.err : C.text;
      b += nodeCircle(nd, { r: 20, fill, stroke, fg, sw: nd.crit ? 2.5 : 1.8 });
      b += pill(nd.x, nd.y - 31, `${nd.dur}`, { fs: 11, h: 17, bg: C.surfaceAlt, fg: C.muted, border: C.border });
      b += pill(nd.x, nd.y + 32, `${nd.t} | ${nd.T}`, { fs: 11.5, h: 18, bg: nd.crit ? C.errSoft : C.surface, fg: nd.crit ? C.err : C.text, border: nd.crit ? C.err : C.borderStrong });
    });

    b += `<text x="380" y="248" text-anchor="middle" font-family="${C.mono}" font-size="11.5" font-weight="700" fill="${C.err}">Đường găng (t[u] == T[u]): α → 1 → 3 → 5 → β · Thời gian hoàn thành dự án = t[β] = 10</text>`;

    return {
      title: "Phương pháp đường găng (CPM): tính xuôi t[u] = max, tính ngược T[u] = min",
      caption: "Hộp dưới mỗi đỉnh ghi (t[u] | T[u]). Công việc 2 có thể bắt đầu từ 0 đến 3 (trễ tối đa 3 ngày) mà không chậm dự án; còn công việc găng (t[u] == T[u]) không được trễ 1 ngày nào!",
      svg: svgWrap("0 0 760 268", "Quản lý dự án CPM", defs, b)
    };
  }

  /* ========================================================================
     12. MST — KRUSKAL & PRIM
     ======================================================================== */
  function dMstKruskalPrim() {
    let b = "";
    b += panel(10, 10, 740, 240, "Cây khung nhỏ nhất (MST) — n = 6 đỉnh ⇒ chọn đúng n − 1 = 5 cạnh không chu trình", C.ok);
    const n = [
      { x: 105, y: 132, label: "1" },
      { x: 255, y: 74, label: "2" },
      { x: 255, y: 190, label: "3" },
      { x: 455, y: 74, label: "4" },
      { x: 455, y: 190, label: "5" },
      { x: 635, y: 132, label: "6" }
    ];
    // Rejected edges (dashed)
    b += edgeLine(n[0], n[2], { stroke: C.err, dash: "5 4", sw: 1.6, label: "6 (bỏ)", ly: 14, labelFg: C.err, labelBg: C.errSoft });
    b += edgeLine(n[1], n[3], { stroke: C.err, dash: "5 4", sw: 1.6, label: "7 (bỏ)", ly: -12, labelFg: C.err, labelBg: C.errSoft });
    b += edgeLine(n[4], n[5], { stroke: C.err, dash: "5 4", sw: 1.6, label: "8 (bỏ)", ly: 14, labelFg: C.err, labelBg: C.errSoft });
    // Chosen MST edges
    b += edgeLine(n[0], n[1], { stroke: C.ok, sw: 3.2, label: "2", ly: -12, labelFg: C.ok, labelBg: C.okSoft, labelBorder: C.ok });
    b += edgeLine(n[1], n[2], { stroke: C.ok, sw: 3.2, label: "1", lx: -16, labelFg: C.ok, labelBg: C.okSoft, labelBorder: C.ok });
    b += edgeLine(n[2], n[4], { stroke: C.ok, sw: 3.2, label: "3", ly: 14, labelFg: C.ok, labelBg: C.okSoft, labelBorder: C.ok });
    b += edgeLine(n[3], n[4], { stroke: C.ok, sw: 3.2, label: "2", lx: 16, labelFg: C.ok, labelBg: C.okSoft, labelBorder: C.ok });
    b += edgeLine(n[3], n[5], { stroke: C.ok, sw: 3.2, label: "4", ly: -12, labelFg: C.ok, labelBg: C.okSoft, labelBorder: C.ok });

    n.forEach((nd) => b += nodeCircle(nd, { r: 18, fill: C.okSoft, stroke: C.ok, fg: C.ok }));
    b += `<text x="380" y="236" text-anchor="middle" font-family="${C.mono}" font-size="12" font-weight="700" fill="${C.ok}">Tổng trọng số MST = 1 + 2 + 2 + 3 + 4 = 12 (Kruskal: sort cạnh + DSU · Prim: mở rộng từ đỉnh 1)</text>`;

    return {
      title: "Cây khung nhỏ nhất (Minimum Spanning Tree) — Kruskal & Prim",
      caption: "Kruskal duyệt cạnh từ nhỏ đến lớn và dùng findRoot(u) != findRoot(v) để tránh chu trình. Prim rất giống Dijkstra nhưng điều kiện cập nhật là W[u][v] < pi[v] (KHÔNG cộng pi[u]!).",
      svg: svgWrap("0 0 760 260", "Cây khung nhỏ nhất", "", b)
    };
  }

  /* ========================================================================
     13. CHU-LIU / EDMONDS
     ======================================================================== */
  function dChuLiuEdmonds() {
    const defs = arrowDef("cl-b", C.brand) + arrowDef("cl-e", C.err) + arrowDef("cl-ok", C.ok);
    let b = "";

    // Step 1: Min in-edges form cycle
    b += panel(10, 10, 236, 222, "B1. Chọn cung vào nhỏ nhất", C.err);
    const s1 = [
      { x: 64, y: 80, label: "r" },
      { x: 174, y: 80, label: "2" },
      { x: 120, y: 162, label: "3" }
    ];
    b += edgeLine(s1[0], s1[1], { directed: true, marker: "cl-b", stroke: C.muted, dash: "4 3", label: "9", ly: -12 });
    b += edgeLine(s1[0], s1[2], { directed: true, marker: "cl-b", stroke: C.muted, dash: "4 3", label: "7", lx: -14 });
    b += curvedEdge(s1[1], s1[2], 24, { directed: true, marker: "cl-e", stroke: C.err, sw: 2.4, label: "3", lx: 10, labelFg: C.err });
    b += curvedEdge(s1[2], s1[1], 24, { directed: true, marker: "cl-e", stroke: C.err, sw: 2.4, label: "4", lx: -10, labelFg: C.err });
    b += nodeCircle(s1[0], { r: 16, fill: C.brandSoft, stroke: C.brand, fg: C.brand });
    b += nodeCircle(s1[1], { r: 16, fill: C.errSoft, stroke: C.err, fg: C.err });
    b += nodeCircle(s1[2], { r: 16, fill: C.errSoft, stroke: C.err, fg: C.err });
    b += `<text x="128" y="212" text-anchor="middle" font-family="${C.font}" font-size="11.5" fill="${C.err}">Phát hiện chu trình {2, 3}!</text>`;

    // Step 2: Contract cycle
    b += panel(262, 10, 236, 222, "B2. Co chu trình → Siêu đỉnh C", C.brand);
    const s2 = [
      { x: 320, y: 120, label: "r" },
      { x: 432, y: 120, label: "C" }
    ];
    b += curvedEdge(s2[0], s2[1], -28, { directed: true, marker: "cl-b", stroke: C.brand, label: "9-4=5", ly: -6, labelFg: C.brand });
    b += curvedEdge(s2[0], s2[1], 28, { directed: true, marker: "cl-ok", stroke: C.ok, sw: 2.6, label: "7-3=4", ly: 8, labelFg: C.ok, labelBg: C.okSoft });
    b += nodeCircle(s2[0], { r: 16, fill: C.brandSoft, stroke: C.brand, fg: C.brand });
    b += nodeCircle(s2[1], { r: 21, fill: C.brandSoft, stroke: C.brand, fg: C.brand, doubleRing: true });
    b += `<text x="380" y="196" text-anchor="middle" font-family="${C.mono}" font-size="11" fill="${C.brand}">w' = w(u,v) - min_in(v)</text>`;
    b += `<text x="380" y="214" text-anchor="middle" font-family="${C.font}" font-size="11" fill="${C.ok}">Chọn cung (r→3) vì w'=4 nhỏ hơn</text>`;

    // Step 3: Expand
    b += panel(514, 10, 236, 222, "B3. Bung siêu đỉnh (xóa cung thừa)", C.ok);
    const s3 = [
      { x: 568, y: 80, label: "r" },
      { x: 678, y: 80, label: "2" },
      { x: 624, y: 162, label: "3" }
    ];
    b += edgeLine(s3[0], s3[2], { directed: true, marker: "cl-ok", stroke: C.ok, sw: 2.8, label: "7", lx: -14, labelFg: C.ok });
    b += edgeLine(s3[2], s3[1], { directed: true, marker: "cl-ok", stroke: C.ok, sw: 2.8, label: "4", lx: 14, labelFg: C.ok });
    b += curvedEdge(s3[1], s3[2], 32, { directed: true, stroke: C.borderStrong, dash: "4 4", label: "xóa (2→3)", lx: 18, labelFg: C.muted });
    b += nodeCircle(s3[0], { r: 16, fill: C.brandSoft, stroke: C.brand, fg: C.brand });
    b += nodeCircle(s3[1], { r: 16, fill: C.okSoft, stroke: C.ok, fg: C.ok });
    b += nodeCircle(s3[2], { r: 16, fill: C.okSoft, stroke: C.ok, fg: C.ok });
    b += `<text x="632" y="212" text-anchor="middle" font-family="${C.mono}" font-size="11.5" font-weight="700" fill="${C.ok}">Tổng cây khung có hướng = 7 + 4 = 11</text>`;

    return {
      title: "Thuật toán Chu-Liu / Edmonds — Cây khung có hướng nhỏ nhất (gốc r)",
      caption: "Công thức cốt lõi khi co chu trình C: mỗi cung (u, v) đi TỪ NGOÀI VÀO đỉnh v thuộc C được gán trọng số mới w' = w(u, v) - trọng số cung vào v trong chu trình.",
      svg: svgWrap("0 0 760 242", "Thuật toán Chu-Liu Edmonds", defs, b)
    };
  }

  /* ========================================================================
     14. MAX FLOW — FORD-FULKERSON & MIN CUT
     ======================================================================== */
  function dMaxFlowCut() {
    const defs = arrowDef("mf-ok", C.ok) + arrowDef("mf-b", C.brand) + arrowDef("mf-e", C.err);
    let b = "";
    b += panel(10, 10, 740, 256, "Mạng luồng cực đại (Ford–Fulkerson / Edmonds–Karp) & Lát cắt cực tiểu (S, T)", C.brand);

    // Cut line
    b += `<path d="M 412 46 Q 368 134 422 232" fill="none" stroke="${C.err}" stroke-width="2.4" stroke-dasharray="7 5"/>`;
    b += `<rect x="300" y="48" width="90" height="22" rx="5" fill="${C.brandSoft}" stroke="${C.brand}"/>`;
    b += `<text x="345" y="59" text-anchor="middle" dominant-baseline="central" font-family="${C.font}" font-size="11.5" font-weight="700" fill="${C.brand}">Tập S (có nhãn)</text>`;
    b += `<rect x="425" y="48" width="102" height="22" rx="5" fill="${C.errSoft}" stroke="${C.err}"/>`;
    b += `<text x="476" y="59" text-anchor="middle" dominant-baseline="central" font-family="${C.font}" font-size="11.5" font-weight="700" fill="${C.err}">Tập T (chưa nhãn)</text>`;

    const n = [
      { x: 88, y: 145, label: "s" },
      { x: 265, y: 92, label: "2" },
      { x: 265, y: 198, label: "3" },
      { x: 495, y: 92, label: "4" },
      { x: 495, y: 198, label: "5" },
      { x: 668, y: 145, label: "t" }
    ];
    b += edgeLine(n[0], n[1], { directed: true, marker: "mf-b", stroke: C.brand, sw: 2.4, label: "7/10", ly: -14, labelFg: C.brand });
    b += edgeLine(n[0], n[2], { directed: true, marker: "mf-b", stroke: C.brand, sw: 2.4, label: "8/8", ly: 16, labelFg: C.brand });
    b += edgeLine(n[1], n[2], { directed: true, marker: "mf-b", stroke: C.muted, label: "0/4", lx: -24 });
    // Saturated cut edges
    b += edgeLine(n[1], n[3], { directed: true, marker: "mf-e", stroke: C.err, sw: 2.8, label: "7/7", ly: -14, labelFg: C.err, labelBg: C.errSoft, labelBorder: C.err });
    b += edgeLine(n[2], n[4], { directed: true, marker: "mf-e", stroke: C.err, sw: 2.8, label: "8/8", ly: 16, labelFg: C.err, labelBg: C.errSoft, labelBorder: C.err });
    b += edgeLine(n[4], n[3], { directed: true, marker: "mf-ok", stroke: C.ok, sw: 2.2, label: "2/5", lx: 22, labelFg: C.ok });
    b += edgeLine(n[3], n[5], { directed: true, marker: "mf-ok", stroke: C.ok, sw: 2.4, label: "9/10", ly: -14, labelFg: C.ok });
    b += edgeLine(n[4], n[5], { directed: true, marker: "mf-ok", stroke: C.ok, sw: 2.4, label: "6/9", ly: 16, labelFg: C.ok });

    b += nodeCircle(n[0], { r: 20, fill: C.brand, stroke: C.brand, fg: "var(--brand-on)", sub: "(+,0,∞)", subY: 32, subFg: C.brand });
    b += nodeCircle(n[1], { r: 19, fill: C.brandSoft, stroke: C.brand, fg: C.brand, sub: "(+,s,3)", subY: -28, subFg: C.brand });
    b += nodeCircle(n[2], { r: 19, fill: C.brandSoft, stroke: C.brand, fg: C.brand, sub: "(+,2,3)", subY: 32, subFg: C.brand });
    b += nodeCircle(n[3], { r: 19, fill: C.surface, stroke: C.err, fg: C.err });
    b += nodeCircle(n[4], { r: 19, fill: C.surface, stroke: C.err, fg: C.err });
    b += nodeCircle(n[5], { r: 20, fill: C.ok, stroke: C.ok, fg: "#ffffff" });

    b += `<text x="380" y="252" text-anchor="middle" font-family="${C.mono}" font-size="11.5" font-weight="700" fill="${C.err}">Định lý Max-Flow Min-Cut: |f|_max = C(S, T) = 7 + 8 = 15 (tất cả cung từ S → T đều bão hòa!)</text>`;

    return {
      title: "Luồng cực đại (f/c), Gán nhãn (+ / −) & Định lý Max-Flow Min-Cut",
      caption: "Gán nhãn thuận (+u, min(σ[u], C[u][v]-F[u][v])) khi còn dư khả năng thông qua; gán nhãn nghịch (-u, min(σ[u], F[v][u])) để 'rút lại' luồng sai đã đẩy trước đó.",
      svg: svgWrap("0 0 760 276", "Luồng cực đại và lát cắt", defs, b)
    };
  }

  window.GRAPH_DIAGRAMS = {
    "basic-types": dBasicTypes(),
    "representations": dRepresentations(),
    "isomorphism": dIsomorphism(),
    "bfs-dfs-tree": dBfsDfsTree(),
    "cycle-bipartite": dCycleBipartite(),
    "tarjan-scc": dTarjanScc(),
    "euler-hamilton": dEulerHamilton(),
    "dijkstra-demo": dDijkstra(),
    "bellman-negcycle": dBellmanNegCycle(),
    "topo-rank": dTopoRank(),
    "cpm-project": dCpmProject(),
    "mst-kruskal-prim": dMstKruskalPrim(),
    "chuliu-edmonds": dChuLiuEdmonds(),
    "maxflow-cut": dMaxFlowCut()
  };
})();

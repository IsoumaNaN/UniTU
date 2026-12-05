/* ==========================================================================
   UniTU — CT190 (Nhập môn Trí tuệ nhân tạo) SVG Diagram Library
   Pure vanilla JS, zero external dependencies, offline & light/dark mode safe.
   ========================================================================== */
(function () {
  "use strict";

  const C = {
    surface: "var(--svg-surface, var(--surface))",
    surfaceAlt: "var(--svg-surface-alt, var(--surface-alt))",
    stroke: "var(--svg-stroke, var(--text))",
    muted: "var(--svg-muted, var(--text-muted))",
    text: "var(--svg-text, var(--text))",
    border: "var(--border, var(--svg-muted, var(--text-muted)))",
    brand: "var(--brand)",
    brandSoft: "var(--brand-soft)",
    ok: "var(--ok)",
    okSoft: "var(--ok-soft)",
    err: "var(--err)",
    errSoft: "var(--err-soft)",
    warn: "var(--warn)",
    warnSoft: "var(--warn-soft)",
    font: "var(--font-sans)",
    mono: 'ui-monospace, SFMono-Regular, Consolas, "Courier New", monospace'
  };

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function svgWrap(viewBox, title, body) {
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="ai-svg" role="img">` +
      `<title>${escapeHtml(title)}</title>` +
      body +
      `</svg>`
    );
  }

  function arrowDef(markerId, color) {
    return (
      `<defs>` +
      `<marker id="${markerId}" viewBox="0 0 10 10" refX="9" refY="5" ` +
      `markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto-start-reverse">` +
      `<path d="M 0 1.2 L 10 5 L 0 8.8 z" fill="${color}"/>` +
      `</marker>` +
      `</defs>`
    );
  }

  function weightPill(x, y, text, opts) {
    const o = opts || {};
    const str = String(text);
    const w = Math.max(22, str.length * 8.5 + 10);
    const h = 20;
    const bg = o.bg || C.surface;
    const fg = o.fg || C.text;
    const border = o.border ? ` stroke="${o.border}" stroke-width="1"` : "";
    return (
      `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" ` +
      `width="${w.toFixed(1)}" height="${h}" rx="5" fill="${bg}"${border}/>` +
      `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" ` +
      `font-family="${C.font}" font-size="13" font-weight="700" fill="${fg}">${escapeHtml(str)}</text>`
    );
  }

  function drawEdgeLine(n1, n2, opts) {
    const o = opts || {};
    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const r1 = n1.r || 20;
    const r2 = n2.r || 20;
    const startPad = o.directed ? r1 + 1 : r1;
    const endPad = o.directed ? r2 + (n2.goal ? 5 : 2) : r2;
    const x1 = n1.x + ux * startPad;
    const y1 = n1.y + uy * startPad;
    const x2 = n2.x - ux * endPad;
    const y2 = n2.y - uy * endPad;
    const stroke = o.stroke || C.stroke;
    const sw = o.strokeWidth || 1.9;
    const marker = o.markerId ? ` marker-end="url(#${o.markerId})"` : "";
    return (
      `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ` +
      `stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${marker}/>`
    );
  }

  function drawCircleNode(node) {
    const r = node.r || 21;
    let fill = node.fill || C.surface;
    let stroke = node.stroke || C.stroke;
    let textColor = node.textColor || C.text;
    let sw = node.strokeWidth || 2;
    if (node.start && !node.fill) {
      fill = C.brandSoft;
      stroke = C.brand;
      textColor = C.brand;
      sw = 2.2;
    }
    if (node.goal && !node.fill) {
      fill = C.okSoft;
      stroke = C.ok;
      textColor = C.ok;
      sw = 2.2;
    }
    let out = "";
    if (node.goal) {
      out += `<circle cx="${node.x}" cy="${node.y}" r="${r + 4}" fill="none" stroke="${stroke}" stroke-width="1.8"/>`;
    }
    out += `<circle cx="${node.x}" cy="${node.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    if (node.label !== undefined && node.label !== "") {
      const fs = node.fontSize || 15;
      out +=
        `<text x="${node.x}" y="${node.y}" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="${fs}" font-weight="700" fill="${textColor}">${escapeHtml(node.label)}</text>`;
    }
    return out;
  }

  function drawHeuristicBox(x, y, width, items) {
    const rowH = 26;
    const headerH = 34;
    const h = headerH + items.length * rowH + 10;
    let out =
      `<rect x="${x}" y="${y}" width="${width}" height="${h}" rx="10" ` +
      `fill="${C.surfaceAlt}" stroke="${C.border}" stroke-width="1.4"/>` +
      `<text x="${x + width / 2}" y="${y + 20}" text-anchor="middle" dominant-baseline="central" ` +
      `font-family="${C.font}" font-size="13.5" font-weight="700" fill="${C.brand}">Heuristic h(n)</text>` +
      `<line x1="${x + 12}" y1="${y + headerH}" x2="${x + width - 12}" y2="${y + headerH}" ` +
      `stroke="${C.border}" stroke-width="1"/>`;
    items.forEach(function (item, idx) {
      const ry = y + headerH + 16 + idx * rowH;
      const valColor = item.goal ? C.ok : C.text;
      out +=
        `<text x="${x + 16}" y="${ry}" text-anchor="start" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="14" font-weight="600" fill="${C.muted}">h(${escapeHtml(item.node)})</text>` +
        `<text x="${x + width - 16}" y="${ry}" text-anchor="end" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="14" font-weight="700" fill="${valColor}">= ${escapeHtml(item.h)}</text>`;
    });
    return out;
  }

  /* ------------------------------------------------------------------------
     1 & 2. q8-graph (DFS A->G) and q9-graph (UCS A->G)
     ------------------------------------------------------------------------ */
  function buildQ8Q9Graph(id, title, weights) {
    const markerId = "arrow-" + id;
    const nodes = {
      A: { x: 60, y: 50, r: 21, label: "A", start: true },
      B: { x: 65, y: 190, r: 21, label: "B" },
      C: { x: 245, y: 45, r: 21, label: "C" },
      D: { x: 245, y: 195, r: 21, label: "D" },
      E: { x: 390, y: 60, r: 21, label: "E" },
      G: { x: 455, y: 175, r: 21, label: "G", goal: true }
    };
    const edges = [
      { from: "A", to: "B", w: weights.AB, lx: 43, ly: 120 },
      { from: "A", to: "C", w: weights.AC, lx: 152, ly: 31 },
      { from: "A", to: "D", w: weights.AD, lx: 108, ly: 87 },
      { from: "B", to: "C", w: weights.BC, lx: 199, ly: 82 },
      { from: "B", to: "D", w: weights.BD, lx: 155, ly: 209 },
      { from: "B", to: "E", w: weights.BE, lx: 136, ly: 161 },
      { from: "D", to: "C", w: weights.DC, lx: 245, ly: 152 },
      { from: "D", to: "E", w: weights.DE, lx: 294, ly: 150 },
      { from: "D", to: "G", w: weights.DG, lx: 355, ly: 200 },
      { from: "C", to: "E", w: weights.CE, lx: 319, ly: 36 },
      { from: "C", to: "G", w: weights.CG, lx: 392, ly: 136 },
      { from: "E", to: "G", w: weights.EG, lx: 441, ly: 112 }
    ];

    let body = arrowDef(markerId, C.stroke);
    edges.forEach(function (e) {
      body += drawEdgeLine(nodes[e.from], nodes[e.to], { directed: true, markerId: markerId });
    });
    edges.forEach(function (e) {
      body += weightPill(e.lx, e.ly, e.w);
    });
    Object.keys(nodes).forEach(function (k) {
      body += drawCircleNode(nodes[k]);
    });
    return svgWrap("0 0 515 240", title, body);
  }

  /* ------------------------------------------------------------------------
     3. q15-graph (Undirected 10 nodes, 19 edges — Greedy & A* A -> J)
     ------------------------------------------------------------------------ */
  function buildQ15Graph() {
    const nodes = {
      A: { x: 85, y: 55, r: 19, label: "A", start: true, h: 10, hx: 42, hy: 30 },
      C: { x: 295, y: 40, r: 19, label: "C", h: 18, hx: 295, hy: 13 },
      E: { x: 455, y: 60, r: 19, label: "E", h: 14, hx: 492, hy: 32 },
      B: { x: 145, y: 145, r: 19, label: "B", h: 10, hx: 92, hy: 132 },
      D: { x: 245, y: 140, r: 19, label: "D", h: 5, hx: 246, hy: 171 },
      F: { x: 515, y: 155, r: 19, label: "F", h: 15, hx: 562, hy: 155 },
      H: { x: 70, y: 190, r: 19, label: "H", h: 15, hx: 27, hy: 190 },
      G: { x: 225, y: 240, r: 19, label: "G", h: 8, hx: 225, hy: 271 },
      I: { x: 340, y: 225, r: 19, label: "I", h: 20, hx: 340, hy: 259 },
      J: { x: 480, y: 225, r: 19, label: "J", goal: true, h: 0, hx: 530, hy: 230 }
    };

    const edges = [
      { a: "A", b: "C", w: 6, lx: 190, ly: 47 },
      { a: "A", b: "D", w: 10, lx: 152, ly: 91 },
      { a: "A", b: "B", w: 6, lx: 109, ly: 91 },
      { a: "B", b: "C", w: 7, lx: 242, ly: 77 },
      { a: "B", b: "D", w: 2, lx: 195, ly: 142 },
      { a: "B", b: "H", w: 6, lx: 107, ly: 168 },
      { a: "B", b: "G", w: 10, lx: 186, ly: 194 },
      { a: "C", b: "D", w: 9, lx: 267, ly: 96 },
      { a: "C", b: "E", w: 5, lx: 375, ly: 50 },
      { a: "C", b: "I", w: 8, lx: 305, ly: 80 },
      { a: "D", b: "E", w: 2, lx: 364, ly: 95 },
      { a: "D", b: "F", w: 5, lx: 440, ly: 151 },
      { a: "E", b: "F", w: 8, lx: 486, ly: 107 },
      { a: "E", b: "G", w: 5, lx: 279, ly: 198 },
      { a: "H", b: "G", w: 3, lx: 147, ly: 215 },
      { a: "G", b: "I", w: 1, lx: 282, ly: 233 },
      { a: "I", b: "F", w: 6, lx: 431, ly: 189 },
      { a: "I", b: "J", w: 8, lx: 410, ly: 225 },
      { a: "F", b: "J", w: 12, lx: 502, ly: 192 }
    ];

    let body = "";
    edges.forEach(function (e) {
      body += drawEdgeLine(nodes[e.a], nodes[e.b], { directed: false, strokeWidth: 1.7 });
    });
    edges.forEach(function (e) {
      body += weightPill(e.lx, e.ly, e.w);
    });
    Object.keys(nodes).forEach(function (k) {
      const n = nodes[k];
      const hText = "h=" + n.h;
      const pillW = Math.max(34, hText.length * 8.5 + 10);
      const pillH = 18;
      const hColor = n.goal ? C.ok : C.brand;
      body +=
        `<rect x="${(n.hx - pillW / 2).toFixed(1)}" y="${(n.hy - pillH / 2).toFixed(1)}" ` +
        `width="${pillW.toFixed(1)}" height="${pillH}" rx="5" fill="${C.surface}" fill-opacity="0.92"/>` +
        `<text x="${n.hx}" y="${n.hy}" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="13.5" font-weight="700" fill="${hColor}">${hText}</text>`;
    });
    Object.keys(nodes).forEach(function (k) {
      body += drawCircleNode(nodes[k]);
    });

    return svgWrap("0 0 600 288", "Đồ thị vô hướng 10 đỉnh A đến J kèm giá trị heuristic h(n)", body);
  }

  /* ------------------------------------------------------------------------
     4 & 20. Binary Value Trees (q17-tree and p1-tree-ap)
     ------------------------------------------------------------------------ */
  function buildBinaryValueTree(title, specs) {
    // specs: 15 nodes in heap order [root, L1x2, L2x4, L3x8], each { id, val }
    const coords = [
      { x: 320, y: 38, vx: 353, vy: 38, va: "start" },
      { x: 160, y: 106, vx: 128, vy: 106, va: "end" },
      { x: 480, y: 106, vx: 512, vy: 106, va: "start" },
      { x: 80, y: 174, vx: 48, vy: 174, va: "end" },
      { x: 240, y: 174, vx: 272, vy: 174, va: "start" },
      { x: 400, y: 174, vx: 368, vy: 174, va: "end" },
      { x: 560, y: 174, vx: 592, vy: 174, va: "start" },
      { x: 40, y: 242, vx: 40, vy: 274, va: "middle" },
      { x: 120, y: 242, vx: 120, vy: 274, va: "middle" },
      { x: 200, y: 242, vx: 200, vy: 274, va: "middle" },
      { x: 280, y: 242, vx: 280, vy: 274, va: "middle" },
      { x: 360, y: 242, vx: 360, vy: 274, va: "middle" },
      { x: 440, y: 242, vx: 440, vy: 274, va: "middle" },
      { x: 520, y: 242, vx: 520, vy: 274, va: "middle" },
      { x: 600, y: 242, vx: 600, vy: 274, va: "middle" }
    ];
    const r = 19;
    let body = "";
    for (let i = 0; i < 7; i++) {
      const p = coords[i];
      const left = coords[2 * i + 1];
      const right = coords[2 * i + 2];
      body += drawEdgeLine({ x: p.x, y: p.y, r: r }, { x: left.x, y: left.y, r: r });
      body += drawEdgeLine({ x: p.x, y: p.y, r: r }, { x: right.x, y: right.y, r: r });
    }
    specs.forEach(function (item, idx) {
      const c = coords[idx];
      body += drawCircleNode({
        x: c.x,
        y: c.y,
        r: r,
        label: item.id,
        start: idx === 0
      });
      body +=
        `<text x="${c.vx}" y="${c.vy}" text-anchor="${c.va}" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="14" font-weight="700" fill="${C.brand}">${escapeHtml(item.val)}</text>`;
    });
    return svgWrap("0 0 640 294", title, body);
  }

  /* ------------------------------------------------------------------------
     5, 13, 14, 15. Sliding Puzzles (3x3 8-puzzle and 2x2 3-puzzle)
     ------------------------------------------------------------------------ */
  function buildPuzzleDiagram(id, title, startGrid, goalGrid) {
    const n = startGrid.length;
    const cell = n === 3 ? 48 : 58;
    const gridW = n * cell;
    const padX = 28;
    const topY = 44;
    const gap = 82;
    const leftX = padX;
    const rightX = padX + gridW + gap;
    const totalW = rightX + gridW + padX;
    const totalH = topY + gridW + 24;
    const markerId = "arrow-" + id;

    function drawGrid(ox, oy, grid, label, labelColor) {
      let g =
        `<text x="${ox + gridW / 2}" y="22" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="15" font-weight="700" fill="${labelColor}">${escapeHtml(label)}</text>` +
        `<rect x="${ox}" y="${oy}" width="${gridW}" height="${gridW}" rx="8" ` +
        `fill="${C.surface}" stroke="${C.stroke}" stroke-width="2.2"/>`;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const val = grid[r][c];
          const cx = ox + c * cell;
          const cy = oy + r * cell;
          const isBlank = val === null || val === undefined || val === "";
          if (isBlank) {
            g +=
              `<rect x="${cx + 2}" y="${cy + 2}" width="${cell - 4}" height="${cell - 4}" rx="5" ` +
              `fill="${C.surfaceAlt}" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
          } else {
            g +=
              `<rect x="${cx + 2}" y="${cy + 2}" width="${cell - 4}" height="${cell - 4}" rx="5" ` +
              `fill="${C.surface}" stroke="${C.border}" stroke-width="1.2"/>` +
              `<text x="${cx + cell / 2}" y="${cy + cell / 2}" text-anchor="middle" dominant-baseline="central" ` +
              `font-family="${C.font}" font-size="18" font-weight="700" fill="${C.text}">${escapeHtml(val)}</text>`;
          }
        }
      }
      return g;
    }

    const midY = topY + gridW / 2;
    const ax1 = leftX + gridW + 18;
    const ax2 = rightX - 18;
    const body =
      arrowDef(markerId, C.brand) +
      drawGrid(leftX, topY, startGrid, "Start", C.brand) +
      `<line x1="${ax1}" y1="${midY}" x2="${ax2}" y2="${midY}" ` +
      `stroke="${C.brand}" stroke-width="2.6" stroke-linecap="round" marker-end="url(#${markerId})"/>` +
      drawGrid(rightX, topY, goalGrid, "Goal", C.ok);

    return svgWrap(`0 0 ${totalW} ${totalH}`, title, body);
  }

  /* ------------------------------------------------------------------------
     6 & 7. q19-map & q20-map (9-region CT190 map A..I with exact adjacencies)
     ------------------------------------------------------------------------ */
  function buildRegionMap(colored) {
    // Verified adjacencies (16 borders, all 8 interior junctions are valid triangles):
    // A:{B,C,H}, B:{A,C}, C:{A,B,H,G,F,D}, H:{A,C,G,I}, I:{H,G,F},
    // G:{C,H,I,F}, F:{C,G,I,D,E}, D:{C,F,E}, E:{D,F}
    const regions = [
      {
        id: "A",
        points: "45,55 110,28 175,28 182,92 118,128 45,138",
        lx: 112,
        ly: 80
      },
      {
        id: "B",
        points: "175,28 285,24 345,42 335,92 182,92",
        lx: 258,
        ly: 58
      },
      {
        id: "C",
        points: "118,128 182,92 335,92 465,86 492,128 398,146 292,150 182,152",
        lx: 312,
        ly: 121
      },
      {
        id: "H",
        points: "45,138 118,128 182,152 164,218 52,224",
        lx: 109,
        ly: 180
      },
      {
        id: "G",
        points: "182,152 292,150 286,232 164,218",
        lx: 232,
        ly: 189
      },
      {
        id: "I",
        points: "52,224 164,218 286,232 298,294 160,296 64,286",
        lx: 176,
        ly: 260
      },
      {
        id: "F",
        points: "292,150 398,146 390,224 388,294 298,294 286,232",
        lx: 341,
        ly: 220
      },
      {
        id: "D",
        points: "398,146 492,128 502,214 390,224",
        lx: 448,
        ly: 178
      },
      {
        id: "E",
        points: "390,224 502,214 486,288 388,294",
        lx: 442,
        ly: 258
      }
    ];

    let body = "";
    regions.forEach(function (reg) {
      let fill = C.surface;
      let textColor = C.text;
      let subLabel = "";
      if (colored && reg.id === "A") {
        fill = C.errSoft;
        textColor = C.err;
        subLabel = "(Red)";
      } else if (colored && reg.id === "B") {
        fill = "rgba(59, 130, 246, 0.22)";
        textColor = C.text;
        subLabel = "(Blue)";
      }
      body +=
        `<polygon points="${reg.points}" fill="${fill}" stroke="${C.stroke}" ` +
        `stroke-width="2" stroke-linejoin="round"/>`;
      if (subLabel) {
        body +=
          `<text x="${reg.lx}" y="${reg.ly - 6}" text-anchor="middle" dominant-baseline="central" ` +
          `font-family="${C.font}" font-size="16" font-weight="800" fill="${textColor}">${reg.id}</text>` +
          `<text x="${reg.lx}" y="${reg.ly + 12}" text-anchor="middle" dominant-baseline="central" ` +
          `font-family="${C.font}" font-size="13" font-weight="700" fill="${textColor}">${subLabel}</text>`;
      } else {
        body +=
          `<text x="${reg.lx}" y="${reg.ly}" text-anchor="middle" dominant-baseline="central" ` +
          `font-family="${C.font}" font-size="16" font-weight="700" fill="${textColor}">${reg.id}</text>`;
      }
    });

    const title = colored
      ? "Bản đồ 9 vùng A đến I với vùng A tô đỏ và vùng B tô xanh dương"
      : "Bản đồ 9 vùng A đến I cho bài toán tô màu CSP";
    return svgWrap("0 0 544 320", title, body);
  }

  /* ------------------------------------------------------------------------
     8, 23, 24, 25. Cryptarithmetic Layouts
     ------------------------------------------------------------------------ */
  function buildCryptoDiagram(title, config) {
    // config: { cols, carries?, rows: [{ op?, chars }], result: string }
    const cols = config.cols;
    const cellW = 46;
    const tileW = 38;
    const tileH = 38;
    const startX = 68;
    const hasCarries = Array.isArray(config.carries) && config.carries.length > 0;
    const carryY = 26;
    const firstRowY = hasCarries ? 68 : 34;
    const rowStep = 48;

    const totalW = startX + cols * cellW + 28;
    const barY = firstRowY + config.rows.length * rowStep - 10;
    const resultY = barY + 34;
    const totalH = resultY + 32;

    let body = "";

    if (hasCarries) {
      config.carries.forEach(function (c) {
        const cx = startX + c.col * cellW + cellW / 2;
        body +=
          `<rect x="${cx - 17}" y="${carryY - 12}" width="34" height="24" rx="12" ` +
          `fill="${C.brandSoft}" stroke="${C.brand}" stroke-width="1.2"/>` +
          `<text x="${cx}" y="${carryY}" text-anchor="middle" dominant-baseline="central" ` +
          `font-family="${C.font}" font-size="13" font-weight="700" fill="${C.brand}">${escapeHtml(c.label)}</text>`;
      });
    }

    function drawWordRow(chars, y, isResult) {
      const pad = cols - chars.length;
      let out = "";
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (ch === " ") continue;
        const cx = startX + (pad + i) * cellW + cellW / 2;
        const fill = isResult ? C.brandSoft : C.surface;
        const stroke = isResult ? C.brand : C.border;
        const fg = isResult ? C.brand : C.text;
        out +=
          `<rect x="${cx - tileW / 2}" y="${y - tileH / 2}" width="${tileW}" height="${tileH}" rx="7" ` +
          `fill="${fill}" stroke="${stroke}" stroke-width="${isResult ? 1.8 : 1.4}"/>` +
          `<text x="${cx}" y="${y}" text-anchor="middle" dominant-baseline="central" ` +
          `font-family="${C.mono}" font-size="20" font-weight="800" fill="${fg}">${escapeHtml(ch)}</text>`;
      }
      return out;
    }

    config.rows.forEach(function (row, idx) {
      const y = firstRowY + idx * rowStep;
      if (row.op) {
        body +=
          `<text x="${startX - 24}" y="${y}" text-anchor="middle" dominant-baseline="central" ` +
          `font-family="${C.font}" font-size="24" font-weight="800" fill="${C.muted}">${escapeHtml(row.op)}</text>`;
      }
      body += drawWordRow(row.chars, y, false);
    });

    body +=
      `<line x1="${startX - 34}" y1="${barY}" x2="${startX + cols * cellW + 6}" y2="${barY}" ` +
      `stroke="${C.stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
    body += drawWordRow(config.result, resultY, true);

    return svgWrap(`0 0 ${totalW} ${totalH}`, title, body);
  }

  /* ------------------------------------------------------------------------
     9 & 10. q25-minimax & q26-ab-cuts (13-leaf Minimax / Alpha-Beta tree)
     ------------------------------------------------------------------------ */
  function buildMinimax13(withCuts) {
    const r = 17;
    const root = { x: 380, y: 38, val: withCuts ? "5" : "" };
    const l1 = [
      { x: 163, y: 108, val: withCuts ? "5" : "" },
      { x: 380, y: 108, val: withCuts ? "-7" : "" },
      { x: 597, y: 108, val: "" }
    ];
    const l2 = [
      { x: 117, y: 180, p: 0, val: withCuts ? "5" : "" },
      { x: 209, y: 180, p: 0, val: withCuts ? "1" : "" },
      { x: 311, y: 180, p: 1, val: withCuts ? "-7" : "" },
      { x: 380, y: 180, p: 1, val: "" },
      { x: 449, y: 180, p: 1, val: "" },
      { x: 551, y: 180, p: 2, val: "" },
      { x: 643, y: 180, p: 2, val: "" }
    ];
    const leaves = [
      { x: 96, p: 0, v: "8" },
      { x: 138, p: 0, v: "5" },
      { x: 188, p: 1, v: "1" },
      { x: 230, p: 1, v: "-2" },
      { x: 290, p: 2, v: "-7" },
      { x: 332, p: 2, v: "2" },
      { x: 380, p: 3, v: "3" },
      { x: 428, p: 4, v: "4" },
      { x: 470, p: 4, v: "9" },
      { x: 530, p: 5, v: "0" },
      { x: 572, p: 5, v: "7" },
      { x: 622, p: 6, v: "5" },
      { x: 664, p: 6, v: "6" }
    ];
    const leafY = 254;
    const leafW = 34;
    const leafH = 26;

    let body = "";
    // Level margin labels
    const levels = [
      { y: 38, label: "MIN", color: C.muted },
      { y: 108, label: "MAX", color: C.warn },
      { y: 180, label: "MIN", color: C.muted }
    ];
    levels.forEach(function (lv) {
      body +=
        `<text x="34" y="${lv.y}" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="13.5" font-weight="800" fill="${lv.color}">${lv.label}</text>`;
    });

    // Edges Root -> L1
    l1.forEach(function (n) {
      body += drawEdgeLine({ x: root.x, y: root.y, r: r }, { x: n.x, y: n.y, r: r });
    });
    // Edges L1 -> L2
    l2.forEach(function (n) {
      const parent = l1[n.p];
      body += drawEdgeLine({ x: parent.x, y: parent.y, r: r }, { x: n.x, y: n.y, r: r });
    });
    // Edges L2 -> Leaves
    leaves.forEach(function (lf) {
      const parent = l2[lf.p];
      body +=
        `<line x1="${parent.x}" y1="${parent.y + r}" x2="${lf.x}" y2="${leafY - leafH / 2}" ` +
        `stroke="${C.stroke}" stroke-width="1.7" stroke-linecap="round"/>`;
    });

    // Red Alpha-Beta cut slashes for q26-ab-cuts
    if (withCuts) {
      // Cut (1): edge from MIN1b(209,180) to leaf -2(230,241) around midpoint (220,211)
      body +=
        `<line x1="205" y1="217" x2="233" y2="205" stroke="${C.err}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<line x1="207" y1="224" x2="235" y2="212" stroke="${C.err}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<circle cx="253" cy="212" r="12" fill="${C.errSoft}" stroke="${C.err}" stroke-width="1.6"/>` +
        `<text x="253" y="212" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="12.5" font-weight="800" fill="${C.err}">1</text>`;

      // Cut (2): edges from Mid MAX(380,108) to MIN2b(380,180) and MIN2c(449,180)
      body +=
        `<line x1="364" y1="150" x2="430" y2="132" stroke="${C.err}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<line x1="366" y1="158" x2="432" y2="140" stroke="${C.err}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<circle cx="450" cy="134" r="12" fill="${C.errSoft}" stroke="${C.err}" stroke-width="1.6"/>` +
        `<text x="450" y="134" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="12.5" font-weight="800" fill="${C.err}">2</text>`;
    }

    // Nodes
    body += drawCircleNode({ x: root.x, y: root.y, r: r, label: root.val, fontSize: 14 });
    l1.forEach(function (n) {
      body += drawCircleNode({
        x: n.x,
        y: n.y,
        r: r,
        label: n.val,
        fontSize: 14,
        fill: C.warnSoft,
        stroke: C.warn,
        textColor: C.warn,
        strokeWidth: 2.2
      });
    });
    l2.forEach(function (n) {
      body += drawCircleNode({ x: n.x, y: n.y, r: r, label: n.val, fontSize: 13.5 });
    });

    // Leaves
    leaves.forEach(function (lf) {
      body +=
        `<rect x="${lf.x - leafW / 2}" y="${leafY - leafH / 2}" width="${leafW}" height="${leafH}" rx="6" ` +
        `fill="${C.surfaceAlt}" stroke="${C.border}" stroke-width="1.4"/>` +
        `<text x="${lf.x}" y="${leafY}" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="14" font-weight="700" fill="${C.text}">${escapeHtml(lf.v)}</text>`;
    });

    const title = withCuts
      ? "Cây cắt tỉa Alpha-Beta 13 lá với hai vị trí cắt (1) và (2)"
      : "Cây trò chơi Minimax 3 mức (MIN-MAX-MIN) với 13 nút lá";
    return svgWrap("0 0 704 286", title, body);
  }

  /* ------------------------------------------------------------------------
     11 & 12. q27-ab-rl (MAX-MIN-MAX) & q28-ab-lr (MIN-MAX-MIN) — 15 leaves
     ------------------------------------------------------------------------ */
  function buildAlphaBeta15(rootIsMax) {
    const r = 16;
    const root = { x: 376, y: 38 };
    const l1 = [
      { x: 154, y: 108 },
      { x: 364, y: 108 },
      { x: 598, y: 108 }
    ];
    const l2 = [
      { x: 110, y: 180, p: 0 },
      { x: 198, y: 180, p: 0 },
      { x: 296, y: 180, p: 1 },
      { x: 364, y: 180, p: 1 },
      { x: 432, y: 180, p: 1 },
      { x: 530, y: 180, p: 2 },
      { x: 598, y: 180, p: 2 },
      { x: 666, y: 180, p: 2 }
    ];
    const leaves = [
      { x: 90, p: 0, v: "8" },
      { x: 130, p: 0, v: "5" },
      { x: 178, p: 1, v: "1" },
      { x: 218, p: 1, v: "-2" },
      { x: 276, p: 2, v: "-7" },
      { x: 316, p: 2, v: "2" },
      { x: 364, p: 3, v: "3" },
      { x: 412, p: 4, v: "4" },
      { x: 452, p: 4, v: "9" },
      { x: 510, p: 5, v: "0" },
      { x: 550, p: 5, v: "7" },
      { x: 598, p: 6, v: "8" },
      { x: 646, p: 7, v: "5" },
      { x: 686, p: 7, v: "6" }
    ];
    // Wait: verify leaf count!
    // Left: (8,5), (1,-2) = 4
    // Mid: (-7,2), (3), (4,9) = 5
    // Right: (0,7), (8), (5,6) = 5 -> total 14 leaves!
    // Let's check: 4 + 5 + 5 = 14 leaves across 8 Level-2 nodes (2+2+2+1+2+2+1+2 = 14).
    const leafY = 254;
    const leafW = 32;
    const leafH = 26;

    const lvNames = rootIsMax ? ["MAX", "MIN", "MAX"] : ["MIN", "MAX", "MIN"];
    const lvIsMax = [rootIsMax, !rootIsMax, rootIsMax];

    let body = "";
    [38, 108, 180].forEach(function (y, idx) {
      body +=
        `<text x="32" y="${y}" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="13.5" font-weight="800" ` +
        `fill="${lvIsMax[idx] ? C.warn : C.muted}">${lvNames[idx]}</text>`;
    });

    l1.forEach(function (n) {
      body += drawEdgeLine({ x: root.x, y: root.y, r: r }, { x: n.x, y: n.y, r: r });
    });
    l2.forEach(function (n) {
      const parent = l1[n.p];
      body += drawEdgeLine({ x: parent.x, y: parent.y, r: r }, { x: n.x, y: n.y, r: r });
    });
    leaves.forEach(function (lf) {
      const parent = l2[lf.p];
      body +=
        `<line x1="${parent.x}" y1="${parent.y + r}" x2="${lf.x}" y2="${leafY - leafH / 2}" ` +
        `stroke="${C.stroke}" stroke-width="1.65" stroke-linecap="round"/>`;
    });

    function drawTreeCircle(x, y, isMax) {
      return drawCircleNode({
        x: x,
        y: y,
        r: r,
        fill: isMax ? C.warnSoft : C.surface,
        stroke: isMax ? C.warn : C.stroke,
        strokeWidth: isMax ? 2.1 : 1.9
      });
    }

    body += drawTreeCircle(root.x, root.y, lvIsMax[0]);
    l1.forEach(function (n) {
      body += drawTreeCircle(n.x, n.y, lvIsMax[1]);
    });
    l2.forEach(function (n) {
      body += drawTreeCircle(n.x, n.y, lvIsMax[2]);
    });

    leaves.forEach(function (lf) {
      body +=
        `<rect x="${lf.x - leafW / 2}" y="${leafY - leafH / 2}" width="${leafW}" height="${leafH}" rx="6" ` +
        `fill="${C.surfaceAlt}" stroke="${C.border}" stroke-width="1.4"/>` +
        `<text x="${lf.x}" y="${leafY}" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="13.5" font-weight="700" fill="${C.text}">${escapeHtml(lf.v)}</text>`;
    });

    const title = rootIsMax
      ? "Cây Alpha-Beta 3 mức MAX-MIN-MAX duyệt từ phải sang trái"
      : "Cây Alpha-Beta 3 mức MIN-MAX-MIN duyệt từ trái sang phải";
    return svgWrap("0 0 724 286", title, body);
  }

  /* ------------------------------------------------------------------------
     16. p1-graph-abdef (Undirected graph + heuristic table)
     ------------------------------------------------------------------------ */
  function buildP1GraphABDEF() {
    const nodes = {
      A: { x: 70, y: 116, r: 21, label: "A", start: true },
      B: { x: 175, y: 48, r: 21, label: "B" },
      D: { x: 295, y: 56, r: 21, label: "D" },
      E: { x: 200, y: 184, r: 21, label: "E" },
      F: { x: 342, y: 158, r: 21, label: "F", goal: true }
    };
    const edges = [
      { a: "A", b: "B", w: 69, lx: 118, ly: 76 },
      { a: "A", b: "E", w: 135, lx: 130, ly: 156 },
      { a: "B", b: "D", w: 75, lx: 235, ly: 39 },
      { a: "D", b: "E", w: 165, lx: 248, ly: 120 },
      { a: "D", b: "F", w: 180, lx: 330, ly: 102 },
      { a: "E", b: "F", w: 80, lx: 274, ly: 179 }
    ];

    let body = "";
    edges.forEach(function (e) {
      body += drawEdgeLine(nodes[e.a], nodes[e.b]);
    });
    edges.forEach(function (e) {
      body += weightPill(e.lx, e.ly, e.w);
    });
    Object.keys(nodes).forEach(function (k) {
      body += drawCircleNode(nodes[k]);
    });
    body += drawHeuristicBox(398, 24, 130, [
      { node: "A", h: 205 },
      { node: "B", h: 270 },
      { node: "D", h: 175 },
      { node: "E", h: 82 },
      { node: "F", h: 0, goal: true }
    ]);

    return svgWrap("0 0 546 226", "Đồ thị vô hướng A-B-D-E-F cùng bảng heuristic h(n)", body);
  }

  /* ------------------------------------------------------------------------
     17. p1-graph-abcdg (Directed graph + heuristic table)
     ------------------------------------------------------------------------ */
  function buildP1GraphABCDG() {
    const markerId = "arrow-p1-graph-abcdg";
    const nodes = {
      A: { x: 66, y: 116, r: 21, label: "A", start: true },
      D: { x: 158, y: 48, r: 21, label: "D" },
      B: { x: 196, y: 122, r: 21, label: "B" },
      C: { x: 264, y: 184, r: 21, label: "C" },
      G: { x: 350, y: 116, r: 21, label: "G", goal: true }
    };
    const edges = [
      { from: "A", to: "D", w: 1, lx: 105, ly: 75 },
      { from: "A", to: "B", w: 3, lx: 131, ly: 119 },
      { from: "A", to: "C", w: 5, lx: 156, ly: 158 },
      { from: "D", to: "B", w: 1, lx: 188, ly: 82 },
      { from: "B", to: "C", w: 1, lx: 240, ly: 147 },
      { from: "C", to: "G", w: 2, lx: 317, ly: 157 }
    ];

    let body = arrowDef(markerId, C.stroke);
    edges.forEach(function (e) {
      body += drawEdgeLine(nodes[e.from], nodes[e.to], { directed: true, markerId: markerId });
    });
    edges.forEach(function (e) {
      body += weightPill(e.lx, e.ly, e.w);
    });
    Object.keys(nodes).forEach(function (k) {
      body += drawCircleNode(nodes[k]);
    });
    body += drawHeuristicBox(404, 24, 124, [
      { node: "A", h: 7 },
      { node: "B", h: 3 },
      { node: "C", h: 4 },
      { node: "D", h: 6 },
      { node: "G", h: 0, goal: true }
    ]);

    return svgWrap("0 0 546 226", "Đồ thị có hướng A-B-C-D-G cùng bảng heuristic h(n)", body);
  }

  /* ------------------------------------------------------------------------
     18. p1-graph-badgreedy (Directed graph A->B->F & A->D->E->F + heuristic)
     ------------------------------------------------------------------------ */
  function buildP1GraphBadGreedy() {
    const markerId = "arrow-p1-graph-badgreedy";
    const nodes = {
      A: { x: 64, y: 110, r: 21, label: "A", start: true },
      B: { x: 210, y: 50, r: 21, label: "B" },
      D: { x: 154, y: 168, r: 21, label: "D" },
      E: { x: 268, y: 168, r: 21, label: "E" },
      F: { x: 354, y: 110, r: 21, label: "F", goal: true }
    };
    const edges = [
      { from: "A", to: "B", w: 7, lx: 132, ly: 72 },
      { from: "B", to: "F", w: 6, lx: 286, ly: 72 },
      { from: "A", to: "D", w: 3, lx: 100, ly: 147 },
      { from: "D", to: "E", w: 4, lx: 211, ly: 185 },
      { from: "E", to: "F", w: 4, lx: 320, ly: 148 }
    ];

    let body = arrowDef(markerId, C.stroke);
    edges.forEach(function (e) {
      body += drawEdgeLine(nodes[e.from], nodes[e.to], { directed: true, markerId: markerId });
    });
    edges.forEach(function (e) {
      body += weightPill(e.lx, e.ly, e.w);
    });
    Object.keys(nodes).forEach(function (k) {
      body += drawCircleNode(nodes[k]);
    });
    body += drawHeuristicBox(406, 20, 122, [
      { node: "A", h: 9 },
      { node: "B", h: 5 },
      { node: "D", h: 6 },
      { node: "E", h: 3 },
      { node: "F", h: 0, goal: true }
    ]);

    return svgWrap("0 0 546 218", "Đồ thị có hướng minh họa Greedy không tối ưu cùng bảng heuristic h(n)", body);
  }

  /* ------------------------------------------------------------------------
     19. p1-4queens-h4 (4x4 chessboard with queens at (0,A),(0,B),(0,C),(3,D))
     ------------------------------------------------------------------------ */
  function buildFourQueensBoard() {
    const cell = 52;
    const ox = 46;
    const oy = 40;
    const cols = ["A", "B", "C", "D"];
    const queens = [
      { r: 0, c: 0 },
      { r: 0, c: 1 },
      { r: 0, c: 2 },
      { r: 3, c: 3 }
    ];

    function queenIcon(cx, cy) {
      return (
        `<g transform="translate(${cx},${cy})">` +
        `<path d="M -13 11 L -15 -6 L -7 2 L 0 -10 L 7 2 L 15 -6 L 13 11 Z" ` +
        `fill="${C.brand}" stroke="${C.stroke}" stroke-width="1.3" stroke-linejoin="round"/>` +
        `<rect x="-14" y="11" width="28" height="4" rx="2" fill="${C.brand}" stroke="${C.stroke}" stroke-width="1.2"/>` +
        `<circle cx="-15" cy="-8" r="2.2" fill="${C.warn}" stroke="${C.stroke}" stroke-width="0.9"/>` +
        `<circle cx="0" cy="-12" r="2.4" fill="${C.warn}" stroke="${C.stroke}" stroke-width="0.9"/>` +
        `<circle cx="15" cy="-8" r="2.2" fill="${C.warn}" stroke="${C.stroke}" stroke-width="0.9"/>` +
        `</g>`
      );
    }

    let body = "";
    // Column headers A..D
    cols.forEach(function (ch, c) {
      body +=
        `<text x="${ox + c * cell + cell / 2}" y="22" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="14.5" font-weight="700" fill="${C.muted}">${ch}</text>`;
    });
    // Row headers 0..3 & squares
    for (let r = 0; r < 4; r++) {
      body +=
        `<text x="26" y="${oy + r * cell + cell / 2}" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="14.5" font-weight="700" fill="${C.muted}">${r}</text>`;
      for (let c = 0; c < 4; c++) {
        const darkSq = (r + c) % 2 === 1;
        body +=
          `<rect x="${ox + c * cell}" y="${oy + r * cell}" width="${cell}" height="${cell}" ` +
          `fill="${darkSq ? C.surfaceAlt : C.surface}" stroke="${C.border}" stroke-width="1"/>`;
      }
    }
    // Outer frame
    body +=
      `<rect x="${ox}" y="${oy}" width="${cell * 4}" height="${cell * 4}" rx="4" ` +
      `fill="none" stroke="${C.stroke}" stroke-width="2.2"/>`;

    // Queens
    queens.forEach(function (q) {
      const cx = ox + q.c * cell + cell / 2;
      const cy = oy + q.r * cell + cell / 2;
      body += queenIcon(cx, cy);
    });

    return svgWrap("0 0 278 272", "Bàn cờ 4-Queens 4x4 với 4 quân hậu tại (0,A), (0,B), (0,C), (3,D)", body);
  }

  /* ------------------------------------------------------------------------
     21. p1-csp-4q (Complete graph K4: H1, H2, H3, H4)
     ------------------------------------------------------------------------ */
  function buildCspK4() {
    const nodes = [
      { id: "H1", x: 90, y: 54, r: 23 },
      { id: "H2", x: 230, y: 54, r: 23 },
      { id: "H3", x: 230, y: 186, r: 23 },
      { id: "H4", x: 90, y: 186, r: 23 }
    ];
    let body = "";
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        body += drawEdgeLine(nodes[i], nodes[j], { strokeWidth: 2 });
      }
    }
    nodes.forEach(function (n) {
      body += drawCircleNode({
        x: n.x,
        y: n.y,
        r: n.r,
        label: n.id,
        fill: C.brandSoft,
        stroke: C.brand,
        textColor: C.brand,
        strokeWidth: 2.2
      });
    });
    return svgWrap("0 0 320 240", "Đồ thị ràng buộc đầy đủ K4 cho bài toán 4-Queens (H1, H2, H3, H4)", body);
  }

  /* ------------------------------------------------------------------------
     22. p1-csp-ah (8-cell cross grid + its 17-edge constraint graph)
     ------------------------------------------------------------------------ */
  function buildCspAH() {
    const markerId = "arrow-p1-csp-ah";
    const cell = 50;
    const gx = 28;
    const gy = 54;
    const cells = [
      { id: "B", r: 0, c: 1 },
      { id: "E", r: 0, c: 2 },
      { id: "A", r: 1, c: 0 },
      { id: "C", r: 1, c: 1 },
      { id: "F", r: 1, c: 2 },
      { id: "H", r: 1, c: 3 },
      { id: "D", r: 2, c: 1 },
      { id: "G", r: 2, c: 2 }
    ];

    let body = arrowDef(markerId, C.brand);

    // Titles
    body +=
      `<text x="${gx + cell * 2}" y="26" text-anchor="middle" dominant-baseline="central" ` +
      `font-family="${C.font}" font-size="14.5" font-weight="700" fill="${C.text}">Lưới 8 ô</text>` +
      `<text x="466" y="26" text-anchor="middle" dominant-baseline="central" ` +
      `font-family="${C.font}" font-size="14.5" font-weight="700" fill="${C.brand}">Đồ thị ràng buộc</text>`;

    // Left cross grid
    cells.forEach(function (cl) {
      const x = gx + cl.c * cell;
      const y = gy + cl.r * cell;
      const isCenter = cl.id === "C" || cl.id === "F";
      body +=
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" ` +
        `fill="${isCenter ? C.brandSoft : C.surface}" stroke="${C.stroke}" stroke-width="2"/>` +
        `<text x="${x + cell / 2}" y="${y + cell / 2}" text-anchor="middle" dominant-baseline="central" ` +
        `font-family="${C.font}" font-size="16" font-weight="700" fill="${isCenter ? C.brand : C.text}">${cl.id}</text>`;
    });

    // Connecting arrow
    body +=
      `<line x1="252" y1="129" x2="294" y2="129" stroke="${C.brand}" stroke-width="2.4" ` +
      `stroke-linecap="round" marker-end="url(#${markerId})"/>`;

    // Right constraint graph (all orthogonal & diagonal neighbors -> 17 edges)
    const gNodes = {};
    cells.forEach(function (cl) {
      gNodes[cl.id] = {
        id: cl.id,
        r: 18,
        row: cl.r,
        col: cl.c,
        x: 334 + cl.c * 88,
        y: 62 + cl.r * 67
      };
    });
    const keys = Object.keys(gNodes);
    for (let i = 0; i < keys.length; i++) {
      for (let j = i + 1; j < keys.length; j++) {
        const u = gNodes[keys[i]];
        const v = gNodes[keys[j]];
        if (Math.abs(u.row - v.row) <= 1 && Math.abs(u.col - v.col) <= 1) {
          body += drawEdgeLine(u, v, { strokeWidth: 1.7 });
        }
      }
    }
    keys.forEach(function (k) {
      const n = gNodes[k];
      const isCenter = k === "C" || k === "F";
      body += drawCircleNode({
        x: n.x,
        y: n.y,
        r: n.r,
        label: n.id,
        fill: isCenter ? C.brandSoft : C.surface,
        stroke: isCenter ? C.brand : C.stroke,
        textColor: isCenter ? C.brand : C.text,
        strokeWidth: isCenter ? 2.2 : 1.9
      });
    });

    return svgWrap("0 0 636 232", "Lưới 8 ô chữ thập A đến H và đồ thị ràng buộc 17 cạnh tương ứng", body);
  }

  /* ------------------------------------------------------------------------
     Assemble all 25 diagrams
     ------------------------------------------------------------------------ */
  const DIAGRAMS = {
    "q8-graph": {
      title: "Đồ thị có hướng Câu 8 (DFS A → G)",
      caption: "Đồ thị có hướng tìm đường từ A đến G (DFS — Câu 8).",
      svg: buildQ8Q9Graph("q8-graph", "Đồ thị có hướng 6 đỉnh A đến G cho câu hỏi DFS", {
        AB: 15, AC: 6, AD: 12,
        BC: 7, BD: 2, BE: 13,
        DC: 8, DE: 2, DG: 5,
        CE: 5, CG: 10, EG: 8
      })
    },
    "q9-graph": {
      title: "Đồ thị có hướng Câu 9 (UCS A → G)",
      caption: "Đồ thị có hướng có trọng số tìm đường chi phí cực tiểu từ A đến G (UCS — Câu 9).",
      svg: buildQ8Q9Graph("q9-graph", "Đồ thị có hướng 6 đỉnh A đến G cho câu hỏi UCS", {
        AB: 6, AC: 6, AD: 10,
        BC: 7, BD: 2, BE: 5,
        DC: 8, DE: 2, DG: 5,
        CE: 5, CG: 9, EG: 8
      })
    },
    "q15-graph": {
      title: "Đồ thị vô hướng Greedy & A* (A → J)",
      caption: "Đồ thị vô hướng 10 đỉnh A đến J với trọng số cạnh và giá trị heuristic h(n) (Câu 15 & 16).",
      svg: buildQ15Graph()
    },
    "q17-tree": {
      title: "Cây tìm kiếm Simple Hill Climbing Max",
      caption: "Cây trạng thái A–O kèm giá trị hàm đánh giá cho giải thuật Leo đồi đơn giản (Câu 17).",
      svg: buildBinaryValueTree("Cây trạng thái A đến O cho Simple Hill Climbing Max", [
        { id: "A", val: 10 },
        { id: "B", val: 8 },
        { id: "C", val: 20 },
        { id: "D", val: 17 },
        { id: "E", val: 18 },
        { id: "F", val: 23 },
        { id: "G", val: 25 },
        { id: "H", val: 20 },
        { id: "I", val: 22 },
        { id: "J", val: 36 },
        { id: "K", val: 22 },
        { id: "L", val: 30 },
        { id: "M", val: 35 },
        { id: "N", val: 29 },
        { id: "O", val: 31 }
      ])
    },
    "q18-puzzle": {
      title: "Bài toán 8-Puzzle (Câu 18)",
      caption: "Trạng thái đầu (Start) và trạng thái đích (Goal) của bài toán 8-Puzzle (Câu 18).",
      svg: buildPuzzleDiagram(
        "q18-puzzle",
        "Trạng thái đầu và trạng thái đích 8-Puzzle Câu 18",
        [
          [5, 8, 2],
          [6, null, 1],
          [7, 4, 3]
        ],
        [
          [1, 2, 3],
          [4, 5, 6],
          [7, 8, null]
        ]
      )
    },
    "q19-map": {
      title: "Bản đồ 9 vùng CSP (Câu 19)",
      caption: "Bản đồ gồm 9 vùng A–I cần tô màu sao cho hai vùng kề nhau khác màu (Câu 19).",
      svg: buildRegionMap(false)
    },
    "q20-map": {
      title: "Bản đồ 9 vùng đã gán A=Red, B=Blue (Câu 20)",
      caption: "Bản đồ 9 vùng sau khi gán màu A = Red và B = Blue (Câu 20).",
      svg: buildRegionMap(true)
    },
    "q23-send": {
      title: "Bài toán SEND + MORE = MONEY (Câu 23)",
      caption: "Phép cộng chữ số SEND + MORE = MONEY kèm các biến nhớ C1, C2, C3, C4 (Câu 23).",
      svg: buildCryptoDiagram("Phép cộng SEND + MORE = MONEY kèm biến nhớ C1 đến C4", {
        cols: 5,
        carries: [
          { col: 0, label: "C4" },
          { col: 1, label: "C3" },
          { col: 2, label: "C2" },
          { col: 3, label: "C1" }
        ],
        rows: [
          { chars: "SEND" },
          { op: "+", chars: "MORE" }
        ],
        result: "MONEY"
      })
    },
    "q25-minimax": {
      title: "Cây trò chơi Minimax (Câu 25)",
      caption: "Cây trò chơi 3 mức MIN – MAX – MIN với 13 nút lá (Câu 25).",
      svg: buildMinimax13(false)
    },
    "q26-ab-cuts": {
      title: "Cây cắt tỉa Alpha-Beta với vị trí (1) và (2) (Câu 26)",
      caption: "Cây Minimax với các giá trị đã tính và hai nhánh cắt đánh dấu (1), (2) (Câu 26).",
      svg: buildMinimax13(true)
    },
    "q27-ab-rl": {
      title: "Cây Alpha-Beta MAX–MIN–MAX (Câu 27)",
      caption: "Cây trò chơi 3 mức MAX – MIN – MAX dùng cho cắt tỉa Alpha-Beta từ phải sang trái (Câu 27).",
      svg: buildAlphaBeta15(true)
    },
    "q28-ab-lr": {
      title: "Cây Alpha-Beta MIN–MAX–MIN (Câu 28)",
      caption: "Cây trò chơi 3 mức MIN – MAX – MIN dùng cho cắt tỉa Alpha-Beta từ trái sang phải (Câu 28).",
      svg: buildAlphaBeta15(false)
    },
    "p1-8puzzle-h": {
      title: "8-Puzzle tính hàm heuristic h1, h2",
      caption: "Trạng thái Start và Goal dùng để tính hàm ước lượng h1 (ô sai vị trí) và h2 (khoảng cách Manhattan).",
      svg: buildPuzzleDiagram(
        "p1-8puzzle-h",
        "Trạng thái đầu và đích 8-Puzzle để tính heuristic h1 và h2",
        [
          [2, 4, 3],
          [6, 8, null],
          [7, 1, 5]
        ],
        [
          [1, 2, 3],
          [8, null, 4],
          [7, 6, 5]
        ]
      )
    },
    "p1-3puzzle-a1": {
      title: "3-Puzzle (2×2) — Ví dụ A* 1",
      caption: "Bài toán 3-Puzzle (2×2): Start [[2,3],[1,_]] đến Goal [[1,2],[_,3]].",
      svg: buildPuzzleDiagram(
        "p1-3puzzle-a1",
        "Bài toán 3-Puzzle 2x2 ví dụ A* thứ nhất",
        [
          [2, 3],
          [1, null]
        ],
        [
          [1, 2],
          [null, 3]
        ]
      )
    },
    "p1-3puzzle-a2": {
      title: "3-Puzzle (2×2) — Ví dụ A* 2",
      caption: "Bài toán 3-Puzzle (2×2): Start [[3,1],[2,_]] đến Goal [[1,2],[3,_]].",
      svg: buildPuzzleDiagram(
        "p1-3puzzle-a2",
        "Bài toán 3-Puzzle 2x2 ví dụ A* thứ hai",
        [
          [3, 1],
          [2, null]
        ],
        [
          [1, 2],
          [3, null]
        ]
      )
    },
    "p1-graph-abdef": {
      title: "Đồ thị vô hướng A–B–D–E–F (A*)",
      caption: "Đồ thị vô hướng từ A đến đích F kèm bảng giá trị heuristic h(n).",
      svg: buildP1GraphABDEF()
    },
    "p1-graph-abcdg": {
      title: "Đồ thị có hướng A–B–C–D–G (A*)",
      caption: "Đồ thị có hướng từ A đến đích G kèm trọng số cạnh và bảng heuristic h(n).",
      svg: buildP1GraphABCDG()
    },
    "p1-graph-badgreedy": {
      title: "Đồ thị minh họa Greedy tìm đường chưa tối ưu",
      caption: "Đồ thị có hướng A → F minh họa tìm kiếm Tham lam (Greedy) chọn nhánh chi phí lớn hơn A*.",
      svg: buildP1GraphBadGreedy()
    },
    "p1-4queens-h4": {
      title: "Bàn cờ 4-Queens với h = 4",
      caption: "Trạng thái 4-Queens đặt tại (0,A), (0,B), (0,C), (3,D) có 4 cặp hậu ăn nhau (h = 4).",
      svg: buildFourQueensBoard()
    },
    "p1-tree-ap": {
      title: "Cây trạng thái A–P (Tìm kiếm cục bộ)",
      caption: "Cây nhị phân 15 nút A–P kèm giá trị đánh giá tại mỗi nút.",
      svg: buildBinaryValueTree("Cây nhị phân A đến P kèm giá trị đánh giá", [
        { id: "A", val: 38 },
        { id: "B", val: 22 },
        { id: "C", val: 18 },
        { id: "D", val: 3 },
        { id: "E", val: 2 },
        { id: "F", val: 15 },
        { id: "G", val: 10 },
        { id: "H", val: 17 },
        { id: "I", val: 3 },
        { id: "J", val: 0 },
        { id: "K", val: 2 },
        { id: "L", val: 12 },
        { id: "M", val: 0 },
        { id: "N", val: 17 },
        { id: "P", val: 23 }
      ])
    },
    "p1-csp-4q": {
      title: "Đồ thị ràng buộc K4 (4-Queens CSP)",
      caption: "Đồ thị đầy đủ K4 biểu diễn ràng buộc khác hàng và khác đường chéo giữa 4 biến H1, H2, H3, H4.",
      svg: buildCspK4()
    },
    "p1-csp-ah": {
      title: "Lưới 8 ô A–H và đồ thị ràng buộc",
      caption: "Lưới chữ thập 8 ô (A–H) và đồ thị ràng buộc nối mọi cặp ô kề ngang, dọc, chéo (17 cạnh).",
      svg: buildCspAH()
    },
    "p1-crypto-math": {
      title: "Phép cộng MATH + MYTH = HARD",
      caption: "Bài toán mật mã số học CSP: MATH + MYTH = HARD.",
      svg: buildCryptoDiagram("Phép cộng chữ số MATH + MYTH = HARD", {
        cols: 4,
        rows: [
          { chars: "MATH" },
          { op: "+", chars: "MYTH" }
        ],
        result: "HARD"
      })
    },
    "p1-crypto-forty": {
      title: "Phép cộng FORTY + TEN + TEN = SIXTY",
      caption: "Bài toán mật mã số học CSP: FORTY + TEN + TEN = SIXTY.",
      svg: buildCryptoDiagram("Phép cộng chữ số FORTY + TEN + TEN = SIXTY", {
        cols: 5,
        rows: [
          { chars: "FORTY" },
          { op: "+", chars: "TEN" },
          { op: "+", chars: "TEN" }
        ],
        result: "SIXTY"
      })
    },
    "p1-crypto-violin": {
      title: "Phép trừ VIOLIN − CELLO = CORNET",
      caption: "Bài toán mật mã số học CSP: VIOLIN − CELLO = CORNET.",
      svg: buildCryptoDiagram("Phép trừ chữ số VIOLIN trừ CELLO bằng CORNET", {
        cols: 6,
        rows: [
          { chars: "VIOLIN" },
          { op: "−", chars: "CELLO" }
        ],
        result: "CORNET"
      })
    }
  };

  window.AI_DIAGRAMS = DIAGRAMS;

  window.renderAIDiagram = function (id) {
    if (!id || !Object.prototype.hasOwnProperty.call(DIAGRAMS, id)) {
      return "";
    }
    const item = DIAGRAMS[id];
    return (
      `<figure class="diagram-figure">` +
      `<div class="diagram-stage">${item.svg}</div>` +
      `<figcaption>${escapeHtml(item.caption)}</figcaption>` +
      `</figure>`
    );
  };
})();

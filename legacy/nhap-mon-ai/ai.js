(() => {
  "use strict";

  const META = window.AI_META || {
    courseTitle: "Nhập môn Trí tuệ nhân tạo",
    courseCode: "CT190",
    storageKey: "ct190_ai_study_v1",
    sources: {},
    chapters: [],
    sets: [],
    algoTable: null,
    cheatsheet: [],
    workedExamples: []
  };
  const MCQ = Array.isArray(window.AI_MCQ) ? window.AI_MCQ : [];
  const QA = Array.isArray(window.AI_QA) ? window.AI_QA : [];
  const WORKED_EXAMPLES = Array.isArray(META.workedExamples) ? META.workedExamples : [];
  const STORAGE_KEY = META.storageKey || "ct190_ai_study_v1";
  const LETTERS = ["A", "B", "C", "D", "E", "F"];
  const LOOKUP_PAGE_SIZE = 20;

  const CHAPTER_MAP = Object.fromEntries((META.chapters || []).map((c) => [c.id, c]));
  const SET_MAP = Object.fromEntries((META.sets || []).map((s) => [s.id, s]));
  const reducedMotionMql = window.matchMedia("(prefers-reduced-motion: reduce)");

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function normalizeVN(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/\s+/g, " ")
      .trim();
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function unescapeEntities(str) {
    return str
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, "&");
  }

  // ==================== SAFE KATEX + OFFLINE MATH FORMATTER ====================
  const mathCache = new Map();

  function renderLatexSnippet(latex, escapedOriginal) {
    if (typeof window.katex?.renderToString === "function") {
      try {
        return window.katex.renderToString(latex, {
          throwOnError: false,
          strict: "ignore",
          displayMode: false
        });
      } catch {
        // Fallback below if KaTeX fails on an edge case
      }
    }
    return `<span class="math-fallback">${escapedOriginal}</span>`;
  }

  function toLatexCommon(raw) {
    return raw
      .replace(/−/g, "-")
      .replace(/×/g, " \\times ")
      .replace(/·/g, " \\cdot ")
      .replace(/\*/g, " \\cdot ")
      .replace(/≤|<=/g, " \\le ")
      .replace(/≥|>=/g, " \\ge ")
      .replace(/≠|!=/g, " \\neq ")
      .replace(/∈/g, " \\in ")
      .replace(/⊆/g, " \\subseteq ")
      .replace(/∅/g, "\\emptyset")
      .replace(/∞/g, "\\infty")
      .replace(/ε/g, "\\varepsilon")
      .replace(/(?<!\\)\balpha\b/g, "\\alpha")
      .replace(/(?<!\\)\bbeta\b/g, "\\beta")
      .replace(/α/g, "\\alpha")
      .replace(/β/g, "\\beta")
      .replace(/⌊/g, "\\lfloor ")
      .replace(/⌋/g, " \\rfloor")
      .replace(/x_goal/g, "x_{\\text{goal}}")
      .replace(/y_goal/g, "y_{\\text{goal}}")
      .replace(/r_goal/g, "r_{\\text{goal}}")
      .replace(/c_goal/g, "c_{\\text{goal}}")
      .replace(/x_đích/g, "x_{\\text{đích}}")
      .replace(/y_đích/g, "y_{\\text{đích}}")
      .replace(/xG\b/g, "x_G")
      .replace(/yG\b/g, "y_G")
      .replace(/g_new/g, "g_{\\text{new}}")
      .replace(/h\s*\\cdot\s*\(/g, "h^*(")
      .replace(/h\s*\\cdot\s*(?=$|[\s,.)])/g, "h^*")
      .replace(/C\s*\\cdot\s*\//g, "C^*/")
      .replace(/\bh1\b/g, "h_1")
      .replace(/\bh2\b/g, "h_2")
      .replace(/\b10X([1-9])\b/g, "10 X_$1")
      .replace(/\bH([ij1-9])\b/g, "H_$1")
      .replace(/\bV([ij])\b/g, "V_$1")
      .replace(/\bX([ij1-9])\b/g, "X_$1")
      .replace(/\bC([1-9])\b/g, "C_$1")
      .replace(/\s+/g, " ")
      .trim();
  }

  function toLatexLogic(raw) {
    return raw
      .replace(/¬/g, "\\neg ")
      .replace(/∧/g, " \\land ")
      .replace(/∨/g, " \\lor ")
      .replace(/↔/g, " \\leftrightarrow ")
      .replace(/→/g, " \\to ")
      .replace(/≡/g, " \\equiv ")
      .replace(/⊨/g, " \\models ")
      .replace(/(?<!\\)\balpha\b/g, "\\alpha")
      .replace(/α/g, "\\alpha")
      .replace(/□/g, "\\square")
      .replace(/\bKB\b/g, "\\text{KB}")
      .replace(/\bTrue\b/g, "\\text{True}")
      .replace(/\bFalse\b/g, "\\text{False}")
      .replace(/\s+/g, " ")
      .trim();
  }

  function trimUnbalancedParens(str) {
    let lead = "";
    let trail = "";
    let core = str;

    // Trim unmatched leading/trailing spaces first
    const leadWs = core.match(/^\s*/)[0];
    const trailWs = core.match(/\s*$/)[0];
    lead += leadWs;
    trail = trailWs + trail;
    core = core.trim();

    let changed = true;
    while (changed && core.length > 0) {
      changed = false;
      let depth = 0;
      let minDepth = 0;
      for (let i = 0; i < core.length; i++) {
        if (core[i] === "(") depth++;
        else if (core[i] === ")") {
          depth--;
          if (depth < minDepth) minDepth = depth;
        }
      }
      if (minDepth < 0 && core.endsWith(")")) {
        core = core.slice(0, -1);
        trail = ")" + trail;
        changed = true;
      } else if (depth > 0 && core.startsWith("(")) {
        core = core.slice(1);
        lead = lead + "(";
        changed = true;
      }
    }
    return { lead, core, trail };
  }

  function formatMathHTML(rawText) {
    const src = String(rawText ?? "");
    if (!src) return "";

    const hasKatex = typeof window.katex?.renderToString === "function";
    const cacheKey = (hasKatex ? "k:" : "f:") + src;
    if (mathCache.has(cacheKey)) return mathCache.get(cacheKey);

    // 1. Escape HTML FIRST for strict XSS safety
    let text = escapeHTML(src);
    const tokens = [];

    const stash = (escapedChunk, latexFn) => {
      const idx = tokens.length;
      const rawChunk = unescapeEntities(escapedChunk);
      const latex = latexFn(rawChunk);
      tokens.push(renderLatexSnippet(latex, escapedChunk));
      return `\u0000M${idx}\u0000`;
    };

    // Pass 1: Propositional logic formulas & equivalences (must contain ¬, ∧, ∨, ↔, ≡, ⊨ or P→Q / S→R)
    const LOGIC_ATOM = "(?:KB|True|False|alpha|α|□|(?<![A-Za-zÀ-ỹ0-9_])[A-Z](?![A-Za-zÀ-ỹ0-9_]))";
    const LOGIC_TERM = `(?:\\(*\\s*¬*\\s*\\(*\\s*${LOGIC_ATOM}\\s*\\)*)`;
    const LOGIC_EXPR_RE = new RegExp(
      `\\(*\\s*¬*\\s*${LOGIC_TERM}(?:\\s*(?:∧|∨|→|↔|≡|⊨)\\s*\\(*\\s*¬*\\s*${LOGIC_TERM})+\\s*\\)*`,
      "g"
    );
    text = text.replace(LOGIC_EXPR_RE, (match) => {
      const { lead, core, trail } = trimUnbalancedParens(match);
      if (!core) return match;
      const hasStrictOp = /[¬∧∨↔≡⊨]/.test(core);
      const isCleanLogicImp = /^(?:\(\s*)?[PQRST]\s*→\s*[PQRST](?:\s*\))?$/.test(core);
      if (!hasStrictOp && !isCleanLogicImp) return match;
      return lead + stash(core, toLatexLogic) + trail;
    });

    // Standalone negated logic expressions like ¬(A ∧ B) already handled above, plus ¬Q, ¬P, ¬α, ¬alpha
    text = text.replace(/¬(?:\s*alpha\b|α|(?<![A-Za-zÀ-ỹ0-9_])[A-Z](?![A-Za-zÀ-ỹ0-9_]))/g, (m) =>
      stash(m, toLatexLogic)
    );

    // Pass 2: Manhattan, Euclidean & absolute-value formulas
    // e.g. h(x, y) = |x - x_goal| + |y - y_goal|, |x - x_goal| + |y - y_goal|, |r - r_goal| + |c - c_goal|, |x - xG| + |y - yG|
    text = text.replace(
      /(?:[hd]\s*(?:\([a-z,\s]+\))?\s*=\s*)?\|[^|\n<>&]{1,22}\|\s*\+\s*\|[^|\n<>&]{1,22}\|(?:\s*=\s*\d+)?/g,
      (m) => stash(m, toLatexCommon)
    );
    // Euclidean squared distance: (x - x_goal)^2 + (y - y_goal)^2
    text = text.replace(
      /\([a-z]\s*-\s*[a-z_]+\)\^2\s*\+\s*\([a-z]\s*-\s*[a-z_]+\)\^2/g,
      (m) => stash(m, toLatexCommon)
    );
    // h(x, y, z) = min(|x - 7|, |y - 7|, |z - 7|) and h(x, y, z) = |z - 7|
    text = text.replace(
      /h\(x,\s*y,\s*z\)\s*=\s*(?:min\([^)\n]+\)|\|z\s*-\s*7\|)/g,
      (m) => stash(m, (r) => toLatexCommon(r).replace(/\bmin\(/g, "\\min("))
    );

    // Pass 3: CSP & n-Queens constraints
    text = text.replace(
      /\|(?:Hi|Xi|u)\s*[-−]\s*(?:Hj|Xj|v)\|\s*(?:≠|!=|≥|&gt;=|&gt;)\s*(?:\|i\s*[-−]\s*j\||[12])/g,
      (m) => stash(m, toLatexCommon)
    );
    text = text.replace(
      /\bHi\s*\+\s*Hj\s*(?:≠|!=)\s*i\s*\+\s*j\b/g,
      (m) => stash(m, toLatexCommon)
    );
    text = text.replace(
      /\b(?:Hi\s*(?:≠|!=)\s*Hj|Vi\s*(?:≠|!=)\s*Vj)\b/g,
      (m) => stash(m, toLatexCommon)
    );

    // Pass 4: Cryptarithmetic column equations (D + E = 10*C1 + Y, 10*X1 + N − O = T, etc.)
    text = text.replace(
      /(?:\b10\s*[*·]?\s*[CX][1-5]|\b[A-Z](?:[1-5])?\b)(?:\s*[+\-−]\s*(?:10\s*[*·]?\s*[CX][1-5]|[2-9]?[A-Z](?:[1-5])?))+\s*=\s*(?:10\s*[*·]?\s*[CX][1-5]|[2-9]?[A-Z](?:[1-5])?)(?:\s*[+\-−]\s*(?:10\s*[*·]?\s*[CX][1-5]|[2-9]?[A-Z](?:[1-5])?))*/g,
      (m) => {
        if (!/(?:10\s*[*·]?\s*[CX][1-5]|[CX][1-5]|[+\-−].*=)/.test(m)) return m;
        return stash(m, toLatexCommon);
      }
    );

    // Pass 5: Heuristic & Search equations/inequalities
    // e.g. f(n) = g(n) + h(n), f(n) = h(n), f(n) = g(n), 0 <= h(n) <= h*(n), h1(n) <= h2(n) <= h*(n)
    text = text.replace(
      /\bf\(n\)\s*=\s*g\(n\)\s*\+\s*h\(n\)|\bf\(n\)\s*=\s*[gh]\(n\)|\bf\s*=\s*g\s*\+\s*h\b|\bf\s*=\s*[gh]\b/g,
      (m) => stash(m, toLatexCommon)
    );
    text = text.replace(
      /\b(?:0\s*(?:≤|&lt;=)\s*)?h[12]?\(n\)\s*(?:≤|&lt;=|≥|&gt;=)\s*h[12*]?\(n\)(?:\s*(?:≤|&lt;=)\s*h\*\(n\))?/g,
      (m) => stash(m, toLatexCommon)
    );
    text = text.replace(
      /\b(?:g_new\(m\)\s*=\s*g\(n\)\s*\+\s*c\(n,\s*m\)|f\(m\)\s*=\s*g_new\(m\)\s*\+\s*h\(m\)|g\(m\)\s*=\s*g_new\(m\)|g_new\(m\)\s*&lt;\s*g\(m\)|h\(D\)\s*&lt;=\s*w\(D,\s*B\)\s*\+\s*h\(B\)|h1\s*≤\s*h\*)/g,
      (m) => stash(m, toLatexCommon)
    );
    text = text.replace(
      /\b[fgh]\([AB]\)\s*(?:=|&lt;|&gt;)\s*[fgh]\([AB]\)/g,
      (m) => stash(m, toLatexCommon)
    );

    // Pass 6: Big-O complexity & powers
    text = text.replace(
      /\bO\(\s*b\^\(1\+⌊C\*\/ε⌋\)\s*\)/g,
      (m) => stash(m, () => "O(b^{1+\\lfloor C^*/\\varepsilon \\rfloor})")
    );
    text = text.replace(
      /\bO\(\s*b\^\(m\/2\)\s*\)/g,
      (m) => stash(m, () => "O(b^{m/2})")
    );
    text = text.replace(
      /\bO\(\s*(?:b\^[dml]|b\s*[*·]\s*[dml]|1)\s*\)/g,
      (m) => stash(m, (r) => toLatexCommon(r).replace(/b\^([dml])/g, "b^{$1}"))
    );
    text = text.replace(
      /(?:\|D\|\^n|\{0,\s*1\}(?:\^4|⁴)|\b2\^n\s*-\s*1\b|\b3\^n\b|\b2\^2\s*-\s*1\s*=\s*3\b|\b3\^2\s*=\s*9\b|\b9\^9\b|\b3\^8\b)/g,
      (m) => stash(m, (r) =>
        r
          .replace(/\{0,\s*1\}(?:\^4|⁴)/g, "\\{0, 1\\}^4")
          .replace(/\^([a-z0-9]+)/gi, "^{$1}")
      )
    );

    // Pass 7: Alpha-Beta update rules & inequalities
    text = text.replace(
      /(?:(?:α|\balpha)\s*=\s*max\((?:α|alpha),\s*v\)|(?:β|\bbeta)\s*=\s*min\((?:β|beta),\s*v\))/g,
      (m) => stash(m, (r) => toLatexCommon(r).replace(/\bmax\(/g, "\\max(").replace(/\bmin\(/g, "\\min("))
    );
    text = text.replace(
      /(?:(?:α|\balpha)\s*(?:=\s*-?\d+\s*)?(?:≥|&gt;=|≤|&lt;=|&lt;|&gt;)\s*(?:β|beta)(?:\s*=\s*-?\d+)?|(?:β|\bbeta)\s*(?:=\s*-?\d+\s*)?(?:≤|&lt;=|≥|&gt;=|&lt;|&gt;)\s*(?:α|alpha)(?:\s*=\s*-?\d+)?)/g,
      (m) => stash(m, toLatexCommon)
    );
    text = text.replace(/\bc\s*≥\s*ε\s*&gt;\s*0\b/g, (m) => stash(m, toLatexCommon));

    // Pass 8: Clean standalone function & inequality tokens
    text = text.replace(
      /\b(?:h\*\(n\)|[fgh][12]?\(n\))\b/g,
      (m) => stash(m, toLatexCommon)
    );
    text = text.replace(
      /(?<![A-Za-zÀ-ỹ0-9_])(?:i\s*(?:≠|!=)\s*j|[MHVCF]\s*(?:≠|!=)\s*0)(?![A-Za-zÀ-ỹ0-9_])/g,
      (m) => stash(m, toLatexCommon)
    );

    // Restore placeholders
    const out = text.replace(/\u0000M(\d+)\u0000/g, (_, idx) => tokens[Number(idx)] ?? "");

    if (mathCache.size > 2000) mathCache.clear();
    mathCache.set(cacheKey, out);
    return out;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function getChapterShort(cid) {
    return CHAPTER_MAP[cid]?.short || `Chương ${cid}`;
  }

  function getChapterTitle(cid) {
    return CHAPTER_MAP[cid]?.title || "";
  }

  // ==================== DIAGRAMS & INTERACTIVE LIGHTBOX ====================
  let diagramRenderSeq = 0;

  function uniquifySvgIds(svgMarkup) {
    const suffix = `-d${++diagramRenderSeq}`;
    const ids = [];
    let html = svgMarkup.replace(/\bid="([^"]+)"/g, (_, orig) => {
      ids.push(orig);
      return `id="${orig}${suffix}"`;
    });
    if (ids.length) {
      ids.forEach((orig) => {
        html = html.split(`url(#${orig})`).join(`url(#${orig}${suffix})`);
      });
    }
    return html;
  }

  function renderDiagramHTML(id, { clickableStage = true } = {}) {
    if (!id || typeof window.renderAIDiagram !== "function") return "";
    const raw = window.renderAIDiagram(id) || "";
    if (!raw) return "";
    let html = uniquifySvgIds(raw);
    const safeId = escapeHTML(id);
    const zoomBtn =
      `<button type="button" class="diagram-zoom-btn" data-zoom-diagram="${safeId}" aria-label="Phóng to sơ đồ">` +
      `<span aria-hidden="true">⤢</span><span>Phóng to</span>` +
      `</button>`;

    html = html.replace(
      /<figure class="diagram-figure">/,
      `<figure class="diagram-figure" data-diagram-id="${safeId}">${zoomBtn}`
    );

    if (clickableStage) {
      html = html.replace(
        /<div class="diagram-stage">/,
        `<div class="diagram-stage is-zoomable" data-zoom-diagram="${safeId}" title="Bấm để phóng to sơ đồ">`
      );
    }

    return html;
  }

  const lightbox = {
    zoom: 1,
    minZoom: 0.6,
    maxZoom: 2.5,
    step: 0.25,
    baseWidth: 720
  };

  function applyLightboxZoom() {
    const svg = $("#lightbox-stage .ai-svg");
    if (svg) {
      const targetW = Math.round(lightbox.baseWidth * lightbox.zoom);
      svg.style.width = `${targetW}px`;
      svg.style.maxWidth = "none";
    }
    const pct = Math.round(lightbox.zoom * 100);
    $("#lightbox-zoom-reset").textContent = `${pct}%`;
    $("#lightbox-zoom-out").disabled = lightbox.zoom <= lightbox.minZoom + 0.001;
    $("#lightbox-zoom-in").disabled = lightbox.zoom >= lightbox.maxZoom - 0.001;
  }

  function openDiagramLightbox(diagramId) {
    const dialog = $("#diagram-lightbox");
    const entry = window.AI_DIAGRAMS?.[diagramId];
    if (!dialog || !entry) return;

    $("#lightbox-title").textContent = entry.title || "Sơ đồ minh họa CT190";
    $("#lightbox-caption").textContent = entry.caption || "";

    const stage = $("#lightbox-stage");
    stage.innerHTML = uniquifySvgIds(entry.svg || "");

    const svg = stage.querySelector(".ai-svg");
    let vbW = 720;
    if (svg) {
      const vb = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
      if (vb.length === 4 && Number.isFinite(vb[2]) && vb[2] > 0) {
        vbW = vb[2];
      }
    }
    const maxViewportW = Math.max(300, Math.min(920, window.innerWidth - 96));
    lightbox.baseWidth = Math.min(maxViewportW, Math.max(520, Math.round(vbW * 1.12)));
    lightbox.zoom = 1;
    applyLightboxZoom();

    if (!dialog.open) dialog.showModal();
    $("#lightbox-viewport").scrollTo({ top: 0, left: 0 });
  }

  // ==================== RESPONSIVE DATA TABLES ====================
  function renderResponsiveTableHTML(tableData, captionId, { fullHeight = false, formatMath = true } = {}) {
    if (!tableData || !Array.isArray(tableData.headers) || !Array.isArray(tableData.rows)) {
      return "";
    }
    const headers = tableData.headers;
    const rows = tableData.rows;
    const caption = tableData.caption || "Bảng dữ liệu";
    const labelVars = headers
      .map((h, i) => `--label-${i + 1}:${JSON.stringify(String(h))}`)
      .join(";");
    const fmt = formatMath ? formatMathHTML : escapeHTML;

    return `
      <div class="table-wrapper ${fullHeight ? "table-wrapper--full" : ""}" tabindex="0" role="region" aria-labelledby="${escapeHTML(captionId)}">
        <table class="data-table" style="${escapeHTML(labelVars)}">
          <caption id="${escapeHTML(captionId)}">${formatMathHTML(caption)}</caption>
          <thead>
            <tr>
              ${headers.map((h) => `<th scope="col">${escapeHTML(h)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${rows.map((row) => `
              <tr>
                ${row.map((cell, idx) => idx === 0
                  ? `<th scope="row">${fmt(cell)}</th>`
                  : `<td>${fmt(cell)}</td>`
                ).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function algoGroupBadgeClass(groupName) {
    const norm = normalizeVN(groupName);
    if (norm.includes("heuristic")) return "tag-mastered";
    if (norm.includes("cuc bo")) return "tag-warn";
    if (norm.includes("doi khang")) return "tag-purple";
    return "tag-primary";
  }

  function renderAlgoTableHTML(tableData, captionId) {
    if (!tableData || !Array.isArray(tableData.headers) || !Array.isArray(tableData.rows)) {
      return `<p class="muted-text">Chưa có dữ liệu bảng so sánh giải thuật.</p>`;
    }
    const headers = tableData.headers;
    const rows = tableData.rows;
    const caption = tableData.caption || "Bảng tổng hợp so sánh các giải thuật tìm kiếm CT190";
    const labelVars = headers
      .map((h, i) => `--label-${i + 1}:${JSON.stringify(String(h))}`)
      .join(";");

    return `
      <div class="table-wrapper table-wrapper--full" tabindex="0" role="region" aria-labelledby="${escapeHTML(captionId)}">
        <table class="data-table" style="${escapeHTML(labelVars)}">
          <caption id="${escapeHTML(captionId)}">${escapeHTML(caption)}</caption>
          <thead>
            <tr>
              ${headers.map((h) => `<th scope="col">${escapeHTML(h)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${rows.map((row) => `
              <tr>
                ${row.map((cell, idx) => {
                  if (idx === 0) {
                    return `<th scope="row"><span class="tag ${algoGroupBadgeClass(cell)}">${escapeHTML(cell)}</span></th>`;
                  }
                  if (idx === 1) {
                    return `<td class="algo-name-cell">${escapeHTML(cell)}</td>`;
                  }
                  if (idx === 2) {
                    return `<td class="algo-formula-cell">${formatMathHTML(cell)}</td>`;
                  }
                  return `<td>${formatMathHTML(cell)}</td>`;
                }).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function formatStepText(step) {
    if (typeof step === "string") return step;
    if (step && typeof step === "object") {
      if (step.title && step.detail) return `${step.title}: ${step.detail}`;
      return step.text || step.detail || step.title || "";
    }
    return "";
  }

  function triggerAnimClass(el, cls) {
    if (!el || reducedMotionMql.matches) return;
    el.classList.remove("anim-next", "anim-prev", "is-entering", "just-starred");
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function launchConfetti() {
    if (reducedMotionMql.matches || typeof Element.prototype.animate !== "function") return;
    const colors = ["#0f52ba", "#56b4ff", "#06b6d4", "#0d7a4e", "#3cd495", "#f6b94c"];
    const frag = document.createDocumentFragment();
    const pieces = [];
    for (let i = 0; i < 28; i++) {
      const p = document.createElement("span");
      p.setAttribute("aria-hidden", "true");
      const size = 7 + Math.random() * 6;
      p.style.cssText = `
        position: fixed;
        inset-block-start: 20vh;
        inset-inline-start: ${25 + Math.random() * 50}vw;
        inline-size: ${size}px;
        block-size: ${size * 0.6}px;
        border-radius: 2px;
        background: ${colors[i % colors.length]};
        pointer-events: none;
        z-index: 999;
      `;
      frag.appendChild(p);
      pieces.push(p);
    }
    document.body.appendChild(frag);
    pieces.forEach((p, idx) => {
      const dx = (Math.random() - 0.5) * 320;
      const dy = 220 + Math.random() * 340;
      const rot = (Math.random() - 0.5) * 720;
      const anim = p.animate(
        [
          { transform: "translate(0, 0) rotate(0deg) scale(1)", opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(0.75)`, opacity: 0 }
        ],
        {
          duration: 1100 + Math.random() * 500,
          delay: idx * 14,
          easing: "cubic-bezier(0.2, 0.8, 0.3, 1)",
          fill: "forwards"
        }
      );
      anim.finished.then(() => p.remove()).catch(() => p.remove());
    });
  }

  // ==================== PERSISTENT STATE ====================
  function defaultState() {
    return { mcq: {}, qa: {}, exams: [] };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        mcq: parsed.mcq && typeof parsed.mcq === "object" ? parsed.mcq : {},
        qa: parsed.qa && typeof parsed.qa === "object" ? parsed.qa : {},
        exams: Array.isArray(parsed.exams) ? parsed.exams : []
      };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    updateHeaderProgress();
  }

  function getMcqRec(id) {
    if (!state.mcq[id]) {
      state.mcq[id] = { mastered: false, wrong: 0, right: 0, starred: false };
    }
    return state.mcq[id];
  }

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      state = loadState();
      updateHeaderProgress();
      renderDashboard();
    }
  });

  // ==================== VIEW ROUTING ====================
  const VIEW_META = {
    dashboard: {
      heading: "Tổng quan ôn thi cuối kỳ Nhập môn Trí tuệ nhân tạo (CT190)",
      title: "Tổng quan | Nhập môn Trí tuệ nhân tạo (CT190) · UniTU"
    },
    practice: {
      heading: `Luyện Trắc Nghiệm (${MCQ.length} câu CT190)`,
      title: `Trắc nghiệm ${MCQ.length} câu | CT190 AI · UniTU`
    },
    exam: {
      heading: "Thi Thử Cuối Kỳ CT190 (Chấm điểm thang 10)",
      title: "Thi thử cuối kỳ | CT190 AI · UniTU"
    },
    flashcards: {
      heading: `Flashcard Hỏi–Đáp 3D (${QA.length} thẻ CT190)`,
      title: `Flashcard ${QA.length} thẻ | CT190 AI · UniTU`
    },
    lookup: {
      heading: "Tra cứu · Bài giải mẫu & Bảng giải thuật CT190",
      title: "Tra cứu & Bài mẫu | CT190 AI · UniTU"
    }
  };

  let currentView = "dashboard";

  function switchView(viewName, { focusHeading = false } = {}) {
    if (!VIEW_META[viewName]) return;
    currentView = viewName;
    Object.keys(VIEW_META).forEach((v) => {
      const panel = $(`#view-${v}`);
      if (!panel) return;
      const isActive = v === viewName;
      panel.hidden = !isActive;
      if (isActive) triggerAnimClass(panel, "is-entering");
    });
    $$(".nav-btn").forEach((btn) => {
      if (btn.dataset.view === viewName) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
    const heading = $("#main-heading");
    heading.textContent = VIEW_META[viewName].heading;
    document.title = VIEW_META[viewName].title;
    window.scrollTo({ top: 0, behavior: "instant" });
    if (focusHeading) heading.focus({ preventScroll: true });

    if (viewName === "dashboard") renderDashboard();
    if (viewName === "practice") renderPracticeView();
    if (viewName === "exam") renderExamHistory();
    if (viewName === "flashcards") renderFlashcardsView();
    if (viewName === "lookup") renderLookupResults();
  }

  // ==================== HEADER & DASHBOARD ====================
  function computeProgressStats() {
    let mcqMastered = 0;
    let mcqWrong = 0;
    let mcqStarred = 0;
    MCQ.forEach((q) => {
      const r = state.mcq[q.id];
      if (!r) return;
      if (r.mastered) mcqMastered++;
      if (r.wrong > 0 && !r.mastered) mcqWrong++;
      if (r.starred) mcqStarred++;
    });

    let qaMastered = 0;
    QA.forEach((item) => {
      if (state.qa[item.id] === "mastered") qaMastered++;
    });

    const totalMastered = mcqMastered + qaMastered;
    const totalAll = MCQ.length + QA.length;
    const bestScore = state.exams.length
      ? Math.max(...state.exams.map((e) => Number(e.score) || 0))
      : null;

    return { mcqMastered, mcqWrong, mcqStarred, qaMastered, totalMastered, totalAll, bestScore };
  }

  function updateHeaderProgress() {
    const s = computeProgressStats();
    $("#header-progress-text").textContent = `${s.totalMastered}/${s.totalAll}`;
    const label = `${s.totalMastered} trên ${s.totalAll} câu đã thuộc`;
    const pill = $("#header-readiness");
    pill.setAttribute("title", label);
    pill.setAttribute("aria-label", label);
  }

  function syncStaticCounts() {
    $("#nav-badge-mcq").textContent = String(MCQ.length);
    $("#nav-badge-qa").textContent = String(QA.length);
    $("#hero-mcq-count").textContent = `${MCQ.length} câu trắc nghiệm`;
    $("#hero-qa-count").textContent = `${QA.length} thẻ Flashcard Hỏi–Đáp`;
    $("#hero-examples-count").textContent = `${WORKED_EXAMPLES.length} bài tập giải mẫu`;
    $("#dash-mcq-total").textContent = String(MCQ.length);
    $("#dash-qa-total").textContent = String(QA.length);
    $("#dash-mcq-progress").max = Math.max(1, MCQ.length);
    $("#dash-qa-progress").max = Math.max(1, QA.length);

    $("#lookup-tab-examples-count").textContent = String(WORKED_EXAMPLES.length);

    const practiceAllOpt = $('#practice-scope option[value="all"]');
    if (practiceAllOpt) practiceAllOpt.textContent = `Tất cả ${MCQ.length} câu trắc nghiệm`;
    const fcAllOpt = $('#fc-chapter option[value="all"]');
    if (fcAllOpt) fcAllOpt.textContent = `Tất cả ${(META.chapters || []).length} chương (${QA.length} thẻ)`;

    const lookupMcqOpt = $('#lookup-source option[value="mcq"]');
    if (lookupMcqOpt) lookupMcqOpt.textContent = `Trắc nghiệm (${MCQ.length} câu)`;
    const lookupQaOpt = $('#lookup-source option[value="qa"]');
    if (lookupQaOpt) lookupQaOpt.textContent = `Flashcard Hỏi–Đáp (${QA.length} thẻ)`;
    const lookupExOpt = $('#lookup-source option[value="examples"]');
    if (lookupExOpt) lookupExOpt.textContent = `Bài tập giải mẫu (${WORKED_EXAMPLES.length} bài)`;
  }

  function renderDashboard() {
    const s = computeProgressStats();
    const mcqPct = MCQ.length ? Math.round((s.mcqMastered / MCQ.length) * 100) : 0;
    const qaPct = QA.length ? Math.round((s.qaMastered / QA.length) * 100) : 0;
    const totalPct = s.totalAll ? Math.round((s.totalMastered / s.totalAll) * 100) : 0;

    $("#dash-mcq-stat").textContent = `${s.mcqMastered} / ${MCQ.length} đã thuộc (${mcqPct}%)`;
    $("#dash-mcq-progress").value = s.mcqMastered;
    $("#dash-qa-stat").textContent = `${s.qaMastered} / ${QA.length} đã thuộc (${qaPct}%)`;
    $("#dash-qa-progress").value = s.qaMastered;

    $("#metric-mastered").textContent = `${totalPct}%`;
    $("#metric-wrong").textContent = String(s.mcqWrong);
    $("#metric-starred").textContent = String(s.mcqStarred);
    $("#metric-best").textContent = s.bestScore !== null ? s.bestScore.toFixed(2) : "—";
    $("#qa-wrong-count").textContent = String(s.mcqWrong);

    const chContainer = $("#dashboard-chapters");
    chContainer.innerHTML = (META.chapters || []).map((ch) => {
      const chMcq = MCQ.filter((q) => q.chapter === ch.id);
      const chMcqDone = chMcq.filter((q) => state.mcq[q.id]?.mastered).length;
      const chQa = QA.filter((q) => q.chapter === ch.id);
      const chQaDone = chQa.filter((q) => state.qa[q.id] === "mastered").length;
      const denom = chMcq.length + chQa.length;
      const pct = denom ? Math.round(((chMcqDone + chQaDone) / denom) * 100) : 0;

      return `
        <article class="chapter-card">
          <div class="chapter-head">
            <span class="tag tag-primary">${escapeHTML(ch.short)}</span>
            <span class="tag ${pct === 100 && denom > 0 ? "tag-mastered" : "tag-subtle"}">${pct}% thuộc</span>
          </div>
          <h3 class="chapter-title">${escapeHTML(ch.title)}</h3>
          <div class="chapter-stats">
            <span>Trắc nghiệm: <strong>${chMcqDone}/${chMcq.length}</strong></span>
            <span>Flashcard: <strong>${chQaDone}/${chQa.length}</strong></span>
          </div>
          <progress value="${chMcqDone + chQaDone}" max="${Math.max(1, denom)}" aria-label="Tiến độ ${escapeHTML(ch.short)}"></progress>
          <div class="chapter-actions">
            <button type="button" class="btn btn-primary btn-sm" data-launch-mcq="ch:${ch.id}" ${chMcq.length ? "" : "disabled"}>Luyện TN (${chMcq.length})</button>
            <button type="button" class="btn btn-secondary btn-sm" data-launch-qa="${ch.id}" ${chQa.length ? "" : "disabled"}>Flashcard (${chQa.length})</button>
          </div>
        </article>
      `;
    }).join("");

    const setsContainer = $("#dashboard-sets");
    setsContainer.innerHTML = (META.sets || []).map((setObj) => {
      const setQs = MCQ.filter((q) => q.set === setObj.id);
      const done = setQs.filter((q) => state.mcq[q.id]?.mastered).length;
      const pct = setQs.length ? Math.round((done / setQs.length) * 100) : 0;
      const rangeText = setObj.from && setObj.to ? `Câu ${setObj.from}–${setObj.to}` : `${setQs.length} câu`;
      return `
        <article class="set-tile">
          <div class="set-tile-head">
            <span class="tag tag-primary">Bộ ${escapeHTML(setObj.id)} · ${escapeHTML(rangeText)}</span>
            <span class="tag ${pct === 100 && setQs.length > 0 ? "tag-mastered" : "tag-subtle"}">${done}/${setQs.length} thuộc (${pct}%)</span>
          </div>
          <h3 class="set-tile-title">${escapeHTML(setObj.label)}</h3>
          ${setObj.desc ? `<p class="set-tile-desc">${escapeHTML(setObj.desc)}</p>` : ""}
          <progress value="${done}" max="${Math.max(1, setQs.length)}" aria-label="Tiến độ ${escapeHTML(setObj.label)}"></progress>
          <div class="set-tile-actions">
            <button type="button" class="btn btn-primary btn-sm" data-launch-mcq="set:${setObj.id}">Luyện bộ này</button>
            <button type="button" class="btn btn-secondary btn-sm" data-launch-exam-set="${setObj.id}">Thi thử (${setQs.length} câu)</button>
          </div>
        </article>
      `;
    }).join("");

    window.UniTU?.applyStaggerFallback($("#view-dashboard"));
  }

  // ==================== VIEW 2: PRACTICE MCQ ====================
  const practice = {
    scope: "all",
    shuffleQ: false,
    shuffleOpt: true,
    autoNext: false,
    items: [],
    index: 0,
    streak: 0,
    autoTimer: null
  };

  function setupPracticeOptionsPopover() {
    const btn = $("#practice-opts-btn");
    const pop = $("#practice-opts-popover");
    if (!btn || !pop) return;

    const hasNativePopover = "popover" in HTMLElement.prototype;
    if (hasNativePopover) {
      // Position cleanly next to trigger in browsers with Popover API but without CSS Anchor Positioning
      const supportsAnchorArea = typeof CSS !== "undefined" && CSS.supports?.("position-area: block-end");
      if (!supportsAnchorArea) {
        pop.addEventListener("toggle", (e) => {
          if (e.newState !== "open") return;
          const rect = btn.getBoundingClientRect();
          const popRect = pop.getBoundingClientRect();
          const popW = popRect.width || 250;
          const left = Math.max(12, Math.min(window.innerWidth - popW - 12, rect.right - popW));
          const top = Math.min(window.innerHeight - (popRect.height || 160) - 12, rect.bottom + 6);
          pop.style.position = "fixed";
          pop.style.margin = "0";
          pop.style.inset = `${Math.max(12, top)}px auto auto ${left}px`;
        });
      }
      return;
    }

    // Progressive enhancement fallback for browsers without native Popover API
    pop.classList.add("is-fallback-popover");
    pop.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    const closeFallback = () => {
      pop.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = pop.hidden;
      pop.hidden = !willOpen;
      btn.setAttribute("aria-expanded", String(willOpen));
    });
    document.addEventListener("click", (e) => {
      if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) closeFallback();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !pop.hidden) {
        closeFallback();
        btn.focus();
      }
    });
  }

  function isShortOptionGrid(options) {
    return Array.isArray(options) && options.length >= 2 && options.every((opt) => String(opt).length <= 48);
  }

  function filterMcqByScope(scope) {
    if (scope === "all") return MCQ.slice();
    if (scope === "unmastered") return MCQ.filter((q) => !state.mcq[q.id]?.mastered);
    if (scope === "wrong") return MCQ.filter((q) => (state.mcq[q.id]?.wrong || 0) > 0 && !state.mcq[q.id]?.mastered);
    if (scope === "starred") return MCQ.filter((q) => state.mcq[q.id]?.starred);
    if (scope === "has-diagram") return MCQ.filter((q) => Boolean(q.diagram));
    if (scope === "with-note") return MCQ.filter((q) => Boolean(q.note));
    if (scope.startsWith("ch:")) return MCQ.filter((q) => q.chapter === Number(scope.slice(3)));
    if (scope.startsWith("set:")) return MCQ.filter((q) => q.set === Number(scope.slice(4)));
    return MCQ.slice();
  }

  function buildPracticeSession() {
    clearTimeout(practice.autoTimer);
    let list = filterMcqByScope(practice.scope);
    if (practice.shuffleQ) list = shuffleArray(list);
    practice.items = list.map((q) => {
      const indices = q.options.map((_, i) => i);
      return {
        q,
        optOrder: practice.shuffleOpt ? shuffleArray(indices) : indices,
        chosenOrigIdx: null,
        revealed: false
      };
    });
    practice.index = 0;
    practice.streak = 0;
    renderPracticeView();
  }

  function renderPracticeView({ navDir = null, justAnsweredOrig = null } = {}) {
    const emptyEl = $("#practice-empty");
    const workEl = $("#practice-workspace");
    if (!practice.items.length) {
      emptyEl.hidden = false;
      workEl.hidden = true;
      return;
    }
    emptyEl.hidden = true;
    workEl.hidden = false;

    if (navDir) triggerAnimClass($("#practice-quiz-card"), navDir === "next" ? "anim-next" : "anim-prev");

    const item = practice.items[practice.index];
    const q = item.q;
    const rec = getMcqRec(q.id);

    $("#pq-number").textContent = `Câu ${q.id}`;
    $("#pq-chapter").textContent = getChapterShort(q.chapter);
    $("#pq-position").textContent = `${practice.index + 1} / ${practice.items.length}`;
    $("#pq-mastery-badge").hidden = !rec.mastered;

    const diagramHTML = renderDiagramHTML(q.diagram, { clickableStage: true });
    $("#pq-diagram-badge").hidden = !diagramHTML;
    const pqDiagramEl = $("#pq-diagram");
    if (diagramHTML) {
      pqDiagramEl.innerHTML = diagramHTML;
      pqDiagramEl.hidden = false;
    } else {
      pqDiagramEl.innerHTML = "";
      pqDiagramEl.hidden = true;
    }

    const streakBadge = $("#pq-streak-badge");
    if (practice.streak >= 2) {
      streakBadge.hidden = false;
      streakBadge.textContent = `🔥 Chuỗi ${practice.streak} đúng`;
    } else {
      streakBadge.hidden = true;
    }

    const starBtn = $("#pq-star-btn");
    starBtn.setAttribute("aria-pressed", String(Boolean(rec.starred)));
    starBtn.innerHTML = `<span class="star-glyph" aria-hidden="true">${rec.starred ? "★" : "☆"}</span><span>${rec.starred ? "Đã gắn sao" : "Gắn sao"}</span>`;

    $("#pq-master-toggle-btn").textContent = rec.mastered ? "Bỏ đánh dấu thuộc" : "Đánh dấu đã thuộc";
    $("#pq-text").innerHTML = formatMathHTML(q.q);

    const optContainer = $("#pq-options");
    optContainer.classList.toggle("is-grid-2", isShortOptionGrid(q.options));

    const answered = item.chosenOrigIdx !== null || item.revealed;
    optContainer.innerHTML = item.optOrder.map((origIdx, displayIdx) => {
      const letter = LETTERS[displayIdx] || String(displayIdx + 1);
      let cls = "option-btn";
      let icon = "";
      if (answered) {
        if (origIdx === q.answer) {
          cls += " is-correct";
          if (justAnsweredOrig === origIdx) cls += " anim-pop";
          icon = "✓ Đúng";
        } else if (origIdx === item.chosenOrigIdx) {
          cls += " is-wrong";
          if (justAnsweredOrig === origIdx) cls += " anim-shake";
          icon = "✗ Sai";
        }
      }
      return `
        <button type="button" class="${cls}" data-orig-idx="${origIdx}" ${answered ? "disabled" : ""}>
          <span class="option-letter">${letter}</span>
          <span class="option-label-text">${formatMathHTML(q.options[origIdx])}</span>
          <span class="option-state-icon">${icon}</span>
        </button>
      `;
    }).join("");

    const fb = $("#pq-feedback");
    if (answered) {
      const correctLetter = LETTERS[item.optOrder.indexOf(q.answer)] || "";
      const correctOptHTML = formatMathHTML(q.options[q.answer]);
      fb.hidden = false;
      if (item.chosenOrigIdx === q.answer) {
        fb.className = "feedback-box is-ok";
        $("#pq-feedback-title").textContent = "✓ Chính xác!";
        $("#pq-feedback-detail").innerHTML = `Đáp án đúng là <strong>${escapeHTML(correctLetter)}.</strong> ${correctOptHTML}`;
      } else if (item.chosenOrigIdx !== null) {
        fb.className = "feedback-box is-err";
        $("#pq-feedback-title").textContent = "✗ Chưa đúng — đã lưu vào mục Câu hay sai để ôn lại";
        $("#pq-feedback-detail").innerHTML = `Đáp án đúng là <strong>${escapeHTML(correctLetter)}.</strong> ${correctOptHTML}`;
      } else {
        fb.className = "feedback-box is-ok";
        $("#pq-feedback-title").textContent = "Đáp án đúng:";
        $("#pq-feedback-detail").innerHTML = `<strong>${escapeHTML(correctLetter)}.</strong> ${correctOptHTML}`;
      }
    } else {
      fb.hidden = true;
    }

    const noteEl = $("#pq-note");
    if (q.note && answered) {
      noteEl.hidden = false;
      noteEl.innerHTML = formatMathHTML(q.note);
    } else {
      noteEl.hidden = true;
    }

    $("#pq-prev-btn").disabled = practice.index === 0;
    $("#pq-next-btn").disabled = practice.index >= practice.items.length - 1;
    $("#pq-reveal-btn").disabled = answered;

    let okCount = 0;
    let errCount = 0;
    practice.items.forEach((it) => {
      if (it.chosenOrigIdx !== null) {
        if (it.chosenOrigIdx === it.q.answer) okCount++;
        else errCount++;
      }
    });
    $("#ps-correct").textContent = String(okCount);
    $("#ps-wrong").textContent = String(errCount);
    $("#ps-left").textContent = String(practice.items.length - okCount - errCount);

    $("#practice-palette").innerHTML = practice.items.map((it, idx) => {
      const r = state.mcq[it.q.id];
      const classes = ["pal-btn"];
      if (idx === practice.index) classes.push("is-current");
      if (it.chosenOrigIdx !== null) {
        classes.push(it.chosenOrigIdx === it.q.answer ? "is-ok" : "is-err");
      }
      if (r?.starred) classes.push("is-starred");
      return `<button type="button" class="${classes.join(" ")}" data-pidx="${idx}" aria-label="Câu ${it.q.id}">${it.q.id}</button>`;
    }).join("");
  }

  function answerPracticeQuestion(origIdx) {
    const item = practice.items[practice.index];
    if (!item || item.chosenOrigIdx !== null || item.revealed) return;
    item.chosenOrigIdx = origIdx;
    const rec = getMcqRec(item.q.id);
    if (origIdx === item.q.answer) {
      rec.right++;
      rec.mastered = true;
      practice.streak++;
      window.UniTU?.announce("Chính xác!");
      if (practice.autoNext && practice.index < practice.items.length - 1) {
        practice.autoTimer = setTimeout(() => {
          practice.index++;
          renderPracticeView({ navDir: "next" });
        }, 720);
      }
    } else {
      rec.wrong++;
      rec.mastered = false;
      practice.streak = 0;
      window.UniTU?.announce(`Chưa đúng. Đáp án đúng là: ${item.q.options[item.q.answer]}`);
    }
    saveState();
    renderPracticeView({ justAnsweredOrig: origIdx });
  }

  // ==================== VIEW 3: MOCK EXAM ====================
  const exam = {
    active: false,
    paused: false,
    timerId: null,
    totalSec: 2700,
    leftSec: 2700,
    scopeLabel: "",
    items: [],
    index: 0,
    resultFilter: "all"
  };

  function pickBalancedQuestions(count) {
    const totalPool = MCQ.length;
    if (count >= totalPool) return shuffleArray(MCQ);
    const selected = [];
    const byChapter = (META.chapters || [])
      .map((ch) => shuffleArray(MCQ.filter((q) => q.chapter === ch.id)))
      .filter((pool) => pool.length > 0);
    byChapter.forEach((pool) => {
      const take = Math.max(1, Math.round((pool.length / totalPool) * count));
      selected.push(...pool.splice(0, take));
    });
    const remainingPool = shuffleArray(byChapter.flat());
    while (selected.length < count && remainingPool.length) {
      selected.push(remainingPool.pop());
    }
    return shuffleArray(selected.slice(0, count));
  }

  function startMockExam(presetCount, scopeVal, shuffleOpt, shuffleQ = true) {
    const durationMap = { 20: 15 * 60, 40: 30 * 60, 52: 45 * 60, 80: 60 * 60 };
    let pool = [];
    let label = "";

    if (scopeVal === "balanced") {
      pool = pickBalancedQuestions(presetCount);
      if (!shuffleQ) pool.sort((a, b) => a.id - b.id);
      label = "Toàn bộ các chương";
    } else if (scopeVal === "wrong") {
      const wrongs = shuffleArray(MCQ.filter((q) => (state.mcq[q.id]?.wrong || 0) > 0 && !state.mcq[q.id]?.mastered));
      const others = shuffleArray(MCQ.filter((q) => !wrongs.includes(q)));
      pool = [...wrongs, ...others].slice(0, presetCount);
      if (shuffleQ) pool = shuffleArray(pool);
      label = "Ưu tiên câu hay sai";
    } else if (scopeVal === "has-diagram") {
      const withDiag = shuffleArray(MCQ.filter((q) => Boolean(q.diagram)));
      const others = shuffleArray(MCQ.filter((q) => !q.diagram));
      pool = [...withDiag, ...others].slice(0, presetCount);
      if (shuffleQ) pool = shuffleArray(pool);
      label = "Ưu tiên câu có sơ đồ";
    } else if (scopeVal.startsWith("ch:")) {
      const cid = Number(scopeVal.slice(3));
      const chPool = MCQ.filter((q) => q.chapter === cid);
      pool = (shuffleQ ? shuffleArray(chPool) : chPool.slice()).slice(0, presetCount);
      label = getChapterShort(cid);
    } else if (scopeVal.startsWith("set:")) {
      const sid = Number(scopeVal.slice(4));
      const setPool = MCQ.filter((q) => q.set === sid);
      pool = (shuffleQ ? shuffleArray(setPool) : setPool.slice()).slice(0, presetCount);
      label = SET_MAP[sid]?.label || `Bộ ${sid}`;
    }

    if (!pool.length) {
      window.UniTU?.announce("Không có câu hỏi nào trong phạm vi đã chọn.");
      return;
    }

    const finalCount = pool.length;
    const totalSec = durationMap[finalCount]
      ? durationMap[finalCount]
      : (finalCount === presetCount && durationMap[presetCount])
        ? durationMap[presetCount]
        : Math.max(10, Math.round((finalCount * 45) / 60)) * 60;

    exam.active = true;
    exam.paused = false;
    exam.totalSec = totalSec;
    exam.leftSec = totalSec;
    exam.scopeLabel = `${finalCount} câu (${label})`;
    exam.index = 0;
    exam.items = pool.map((q) => {
      const idxs = q.options.map((_, i) => i);
      return {
        q,
        optOrder: shuffleOpt ? shuffleArray(idxs) : idxs,
        chosenOrigIdx: null,
        flagged: false
      };
    });

    $("#exam-setup-screen").hidden = true;
    $("#exam-result-screen").hidden = true;
    $("#exam-active-screen").hidden = false;
    $("#exam-hud-title").textContent = `Đề thi: ${exam.scopeLabel}`;
    $("#exam-pause-btn").textContent = "Tạm dừng";

    clearInterval(exam.timerId);
    exam.timerId = setInterval(tickExamTimer, 1000);
    renderExamActive();
    window.UniTU?.announce(`Đã bắt đầu bài thi ${finalCount} câu.`);
  }

  function tickExamTimer() {
    if (!exam.active || exam.paused) return;
    exam.leftSec--;
    updateExamTimerUI();
    if (exam.leftSec <= 0) finishMockExam(true);
  }

  function updateExamTimerUI() {
    const el = $("#exam-timer");
    el.textContent = formatTime(exam.leftSec);
    el.classList.toggle("is-low", exam.leftSec <= 120);
  }

  function renderExamActive({ navDir = null } = {}) {
    if (navDir) triggerAnimClass($("#exam-quiz-card"), navDir === "next" ? "anim-next" : "anim-prev");

    const item = exam.items[exam.index];
    const q = item.q;
    const answeredCount = exam.items.filter((it) => it.chosenOrigIdx !== null).length;

    $("#exam-hud-answered").textContent = `Đã làm: ${answeredCount} / ${exam.items.length}`;
    updateExamTimerUI();

    $("#eq-index").textContent = `Câu ${exam.index + 1} / ${exam.items.length}`;
    $("#eq-chapter").textContent = getChapterShort(q.chapter);
    $("#eq-orig-id").textContent = `Ngân hàng #${q.id}`;

    const flagBtn = $("#eq-flag-btn");
    flagBtn.setAttribute("aria-pressed", String(item.flagged));
    flagBtn.innerHTML = `<span aria-hidden="true">⚑</span><span>${item.flagged ? "Đã gắn cờ" : "Xem lại sau"}</span>`;

    $("#eq-text").innerHTML = formatMathHTML(q.q);

    const eqDiagramEl = $("#eq-diagram");
    const diagramHTML = renderDiagramHTML(q.diagram, { clickableStage: true });
    if (diagramHTML) {
      eqDiagramEl.innerHTML = diagramHTML;
      eqDiagramEl.hidden = false;
    } else {
      eqDiagramEl.innerHTML = "";
      eqDiagramEl.hidden = true;
    }

    const eqOptionsEl = $("#eq-options");
    eqOptionsEl.classList.toggle("is-grid-2", isShortOptionGrid(q.options));
    eqOptionsEl.innerHTML = item.optOrder.map((origIdx, dispIdx) => {
      const selected = item.chosenOrigIdx === origIdx;
      const letter = LETTERS[dispIdx] || String(dispIdx + 1);
      return `
        <button type="button" role="radio" aria-checked="${selected}" class="option-btn ${selected ? "is-selected" : ""}" data-exam-opt="${origIdx}">
          <span class="option-letter">${letter}</span>
          <span class="option-label-text">${formatMathHTML(q.options[origIdx])}</span>
          <span class="option-state-icon">${selected ? "●" : ""}</span>
        </button>
      `;
    }).join("");

    $("#eq-status-text").textContent = item.chosenOrigIdx !== null ? "Đã chọn đáp án" : "Chưa chọn đáp án";
    $("#eq-prev-btn").disabled = exam.index === 0;
    $("#eq-next-btn").disabled = exam.index >= exam.items.length - 1;

    $("#exam-palette").innerHTML = exam.items.map((it, idx) => {
      const cls = ["pal-btn"];
      if (idx === exam.index) cls.push("is-current");
      else if (it.chosenOrigIdx !== null) cls.push("is-answered");
      if (it.flagged) cls.push("is-flagged");
      return `<button type="button" class="${cls.join(" ")}" data-eidx="${idx}" aria-label="Câu thi số ${idx + 1}">${idx + 1}</button>`;
    }).join("");
  }

  function animateScoreDisplay(targetScore) {
    const scoreEl = $("#res-score");
    const ringEl = $("#res-ring-fill");
    const circ = 2 * Math.PI * 56;
    const targetOffset = circ * (1 - Math.min(1, targetScore / 10));

    if (ringEl) {
      ringEl.style.strokeDashoffset = String(circ);
      requestAnimationFrame(() => {
        ringEl.style.strokeDashoffset = String(targetOffset);
      });
    }

    if (reducedMotionMql.matches || targetScore === 0) {
      scoreEl.textContent = targetScore.toFixed(2);
      return;
    }

    const start = performance.now();
    const dur = 750;
    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      scoreEl.textContent = (targetScore * eased).toFixed(2);
      if (t < 1) requestAnimationFrame(step);
      else scoreEl.textContent = targetScore.toFixed(2);
    }
    requestAnimationFrame(step);
  }

  function finishMockExam(autoSubmitted = false) {
    clearInterval(exam.timerId);
    exam.active = false;
    exam.paused = false;

    const total = exam.items.length;
    let correct = 0;
    const wrongIds = [];
    const byChapter = {};

    exam.items.forEach((it) => {
      const cid = it.q.chapter;
      if (!byChapter[cid]) byChapter[cid] = { total: 0, correct: 0 };
      byChapter[cid].total++;

      const rec = getMcqRec(it.q.id);
      if (it.chosenOrigIdx === it.q.answer) {
        correct++;
        byChapter[cid].correct++;
        rec.right++;
        rec.mastered = true;
      } else {
        wrongIds.push(it.q.id);
        rec.wrong++;
        rec.mastered = false;
      }
    });

    const score = total ? Number(((correct / total) * 10).toFixed(2)) : 0;
    const usedSec = exam.totalSec - exam.leftSec;

    state.exams.unshift({
      date: new Date().toLocaleString("vi-VN", { hour12: false }),
      total,
      correct,
      score,
      durationSec: usedSec,
      scopeLabel: exam.scopeLabel
    });
    if (state.exams.length > 20) state.exams.length = 20;
    saveState();

    $("#exam-active-screen").hidden = true;
    $("#exam-setup-screen").hidden = true;
    $("#exam-result-screen").hidden = false;
    window.scrollTo({ top: 0, behavior: "instant" });

    animateScoreDisplay(score);
    if (score >= 8) launchConfetti();

    let verdict = "Cần ôn thêm nhé!";
    if (score >= 9) verdict = "Xuất sắc! Sẵn sàng thi điểm A+";
    else if (score >= 8) verdict = "Rất tốt! Giữ phong độ này nhé";
    else if (score >= 6.5) verdict = "Khá ổn — xử lý thêm các chương yếu";
    else if (score >= 5) verdict = "Đạt mức trung bình — nên ôn kỹ lại câu sai";
    $("#res-verdict").textContent = autoSubmitted ? `Hết giờ! ${verdict}` : verdict;
    $("#res-meta").textContent = `Đúng ${correct} / ${total} câu · Thời gian làm: ${formatTime(usedSec)} · ${exam.scopeLabel}`;
    $("#res-practice-wrong-btn").disabled = wrongIds.length === 0;

    $("#res-breakdown").innerHTML = Object.entries(byChapter)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([cid, stat]) => {
        const chShort = getChapterShort(Number(cid));
        const chTitle = getChapterTitle(Number(cid));
        const pct = Math.round((stat.correct / stat.total) * 100);
        return `
          <div class="breakdown-row">
            <div><strong>${escapeHTML(chShort)}</strong>${chTitle ? `: ${escapeHTML(chTitle)}` : ""}</div>
            <progress value="${stat.correct}" max="${stat.total}" aria-label="Kết quả ${escapeHTML(chShort)}"></progress>
            <div class="breakdown-stat-group">
              <span class="tag ${pct >= 80 ? "tag-mastered" : pct >= 50 ? "tag-warn" : "tag-err"}">${stat.correct}/${stat.total} (${pct}%)</span>
              ${stat.correct < stat.total ? `<button type="button" class="btn btn-secondary btn-sm" data-launch-mcq="ch:${cid}">Ôn chương này</button>` : ""}
            </div>
          </div>
        `;
      }).join("");

    exam.resultFilter = "all";
    $$("[data-res-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.resFilter === "all")));
    renderExamReviewList();
    renderExamHistory();
    window.UniTU?.announce(`Hoàn thành bài thi: ${score.toFixed(2)} trên 10 điểm, đúng ${correct} trên ${total} câu.`);
  }

  function renderExamReviewList() {
    const filtered = exam.items
      .map((it, idx) => ({ ...it, idx }))
      .filter((it) => {
        if (exam.resultFilter === "wrong") return it.chosenOrigIdx !== it.q.answer;
        if (exam.resultFilter === "flagged") return it.flagged;
        return true;
      });

    const listEl = $("#res-review-list");
    if (!filtered.length) {
      listEl.innerHTML = `<p class="muted-text">Không có câu hỏi nào khớp bộ lọc này.</p>`;
      return;
    }

    listEl.innerHTML = filtered.map((it) => {
      const isRight = it.chosenOrigIdx === it.q.answer;
      const chosenText = it.chosenOrigIdx !== null ? it.q.options[it.chosenOrigIdx] : "(Bỏ trống)";
      const diagHTML = renderDiagramHTML(it.q.diagram, { clickableStage: true });
      return `
        <article class="review-item ${isRight ? "is-right" : "is-wrong"}">
          <div class="quiz-tags">
            <span class="tag ${isRight ? "tag-mastered" : "tag-err"}">${isRight ? "✓ Đúng" : "✗ Sai"}</span>
            <span class="tag">Bài thi #${it.idx + 1} · Ngân hàng Câu ${it.q.id}</span>
            <span class="tag tag-subtle">${escapeHTML(getChapterShort(it.q.chapter))}</span>
            ${diagHTML ? `<span class="tag tag-diagram">◇ Có hình</span>` : ""}
            ${it.flagged ? `<span class="tag tag-warn">⚑ Gắn cờ</span>` : ""}
          </div>
          <p class="review-q">${formatMathHTML(it.q.q)}</p>
          ${diagHTML ? `<div class="review-diagram">${diagHTML}</div>` : ""}
          <p class="review-ans">Bạn chọn: <strong>${formatMathHTML(chosenText)}</strong></p>
          ${!isRight ? `<p class="review-ans review-ans-correct">Đáp án đúng: <strong>${formatMathHTML(it.q.options[it.q.answer])}</strong></p>` : ""}
          ${it.q.note ? `<div class="note-callout">${formatMathHTML(it.q.note)}</div>` : ""}
        </article>
      `;
    }).join("");
  }

  function renderExamHistory() {
    const emptyEl = $("#exam-history-empty");
    const wrapEl = $("#exam-history-wrap");
    const tbody = $("#exam-history-body");
    if (!state.exams.length) {
      emptyEl.hidden = false;
      wrapEl.hidden = true;
      return;
    }
    emptyEl.hidden = true;
    wrapEl.hidden = false;
    tbody.innerHTML = state.exams.map((e) => `
      <tr>
        <th scope="row">${escapeHTML(e.date)}</th>
        <td>${escapeHTML(e.scopeLabel)}</td>
        <td>${e.correct}/${e.total}</td>
        <td><strong>${Number(e.score).toFixed(2)}</strong></td>
      </tr>
    `).join("");
  }

  // ==================== VIEW 4: FLASHCARDS (3D FLIP) ====================
  const fc = {
    mode: "card",
    chapter: "all",
    status: "all",
    shuffle: false,
    queue: [],
    index: 0,
    flipped: false
  };

  function buildFlashcardQueue() {
    let list = QA.filter((item) => {
      if (fc.chapter !== "all" && item.chapter !== Number(fc.chapter)) return false;
      const st = state.qa[item.id] || "new";
      if (fc.status === "unmastered") return st !== "mastered";
      if (fc.status === "review") return st === "review" || st === "again";
      if (fc.status === "mastered") return st === "mastered";
      return true;
    });
    if (fc.shuffle) list = shuffleArray(list);
    fc.queue = list;
    fc.index = 0;
    fc.flipped = false;
    renderFlashcardsView();
  }

  function renderFlashcardsView() {
    const emptyEl = $("#fc-empty");
    const cardStage = $("#fc-card-stage");
    const listStage = $("#fc-list-stage");

    $("#fc-mode-card").setAttribute("aria-pressed", String(fc.mode === "card"));
    $("#fc-mode-list").setAttribute("aria-pressed", String(fc.mode === "list"));

    if (!fc.queue.length) {
      emptyEl.hidden = false;
      cardStage.hidden = true;
      listStage.hidden = true;
      return;
    }
    emptyEl.hidden = true;

    if (fc.mode === "card") {
      cardStage.hidden = false;
      listStage.hidden = true;
      renderSingleFlashcard();
    } else {
      cardStage.hidden = true;
      listStage.hidden = false;
      renderFlashcardAccordionList();
    }
  }

  function statusLabelVN(st) {
    if (st === "mastered") return { text: "✓ Đã thuộc", cls: "tag-mastered" };
    if (st === "review") return { text: "↻ Hơi quên", cls: "tag-warn" };
    if (st === "again") return { text: "✗ Chưa nhớ", cls: "tag-err" };
    return { text: "Chưa học", cls: "tag-subtle" };
  }

  function renderSingleFlashcard({ navDir = null } = {}) {
    if (navDir) triggerAnimClass($("#fc-shell"), navDir === "next" ? "anim-next" : "anim-prev");

    const item = fc.queue[fc.index];
    const st = statusLabelVN(state.qa[item.id]);
    const chShort = getChapterShort(item.chapter);

    $("#fc-counter").textContent = `Thẻ ${fc.index + 1} / ${fc.queue.length}`;
    $("#fc-progress").max = Math.max(1, fc.queue.length);
    $("#fc-progress").value = fc.index + 1;

    $("#fc-card-btn").setAttribute("aria-expanded", String(fc.flipped));

    $("#fc-card-num").textContent = item.type === "blank" ? `Điền khuyết · Thẻ ${item.id}` : `Thẻ ${item.id}`;
    $("#fc-card-ch").textContent = chShort;
    $("#fc-card-ch-back").textContent = `${chShort} · Thẻ ${item.id}`;

    const stTag = $("#fc-card-status-tag");
    stTag.textContent = st.text;
    stTag.className = `tag ${st.cls}`;

    $("#fc-front-text").innerHTML = formatMathHTML(item.q);
    $("#fc-back-text").innerHTML = formatMathHTML(item.a);

    const frontDiagramEl = $("#fc-front-diagram");
    // Only zoom button opens lightbox inside 3D card so tapping the card body still flips smoothly
    const diagramHTML = renderDiagramHTML(item.diagram, { clickableStage: false });
    if (diagramHTML) {
      frontDiagramEl.innerHTML = diagramHTML;
      frontDiagramEl.hidden = false;
    } else {
      frontDiagramEl.innerHTML = "";
      frontDiagramEl.hidden = true;
    }

    const fullEl = $("#fc-back-full");
    if (item.full) {
      fullEl.hidden = false;
      fullEl.innerHTML = `<strong>Câu đầy đủ:</strong> ${formatMathHTML(item.full)}`;
    } else {
      fullEl.hidden = true;
    }

    const noteEl = $("#fc-back-note");
    if (item.note) {
      noteEl.hidden = false;
      noteEl.innerHTML = formatMathHTML(item.note);
    } else {
      noteEl.hidden = true;
    }

    $("#fc-prev-btn").disabled = fc.index === 0;
    $("#fc-next-btn").disabled = fc.index >= fc.queue.length - 1;
  }

  function rateFlashcard(rating) {
    const item = fc.queue[fc.index];
    if (!item) return;
    state.qa[item.id] = rating;
    saveState();

    const note = $("#fc-queue-note");
    if (rating === "again") {
      const insertAt = Math.min(fc.queue.length, fc.index + 4);
      fc.queue.splice(insertAt, 0, item);
      note.textContent = "Đã xếp thẻ này lặp lại sau 3 thẻ nữa!";
      window.UniTU?.announce("Đã xếp lặp lại thẻ này sau 3 thẻ.");
    } else if (rating === "review") {
      note.textContent = "Đã đánh dấu cần ôn lại.";
      window.UniTU?.announce("Đã đánh dấu cần ôn lại.");
    } else {
      note.textContent = "Tuyệt vời! Đã đánh dấu thuộc.";
      window.UniTU?.announce("Đã đánh dấu thuộc thẻ này.");
    }

    fc.flipped = false;
    if (fc.index < fc.queue.length - 1) {
      fc.index++;
      renderSingleFlashcard({ navDir: "next" });
    } else {
      renderSingleFlashcard();
    }
  }

  function renderFlashcardAccordionList() {
    const container = $("#fc-accordion-items");
    const seen = new Set();
    const unique = fc.queue.filter((it) => {
      if (seen.has(it.id)) return false;
      seen.add(it.id);
      return true;
    });

    container.innerHTML = unique.map((item) => {
      const st = statusLabelVN(state.qa[item.id]);
      const isMastered = state.qa[item.id] === "mastered";
      const diagHTML = renderDiagramHTML(item.diagram, { clickableStage: true });
      return `
        <details>
          <summary>
            <span class="summary-tags">
              <span class="tag tag-primary">Thẻ ${escapeHTML(item.id)}</span>
              ${diagHTML ? `<span class="tag tag-diagram">◇ Hình</span>` : ""}
            </span>
            <span class="summary-text">${formatMathHTML(item.q)}</span>
          </summary>
          <div class="details-body">
            ${diagHTML ? `<div class="fc-list-diagram">${diagHTML}</div>` : ""}
            <p class="details-answer">⇒ ${formatMathHTML(item.a)}</p>
            ${item.full ? `<p class="muted-text details-orig-text">Nguyên văn: ${formatMathHTML(item.full)}</p>` : ""}
            ${item.note ? `<div class="note-callout">${formatMathHTML(item.note)}</div>` : ""}
            <div class="details-meta-row">
              <span class="tag ${st.cls}">${st.text} · ${escapeHTML(getChapterShort(item.chapter))}</span>
              <button type="button" class="btn btn-secondary btn-sm" data-qa-toggle="${escapeHTML(item.id)}">
                ${isMastered ? "Bỏ đánh dấu thuộc" : "✓ Đánh dấu đã thuộc"}
              </button>
            </div>
          </div>
        </details>
      `;
    }).join("");

    const toggleBtn = document.querySelector('[commandfor="fc-accordion-items"]');
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
  }

  // ==================== VIEW 5: LOOKUP (4 SUB-TABS + PAGINATION) ====================
  const lookupState = {
    tab: "search",
    shown: LOOKUP_PAGE_SIZE,
    exampleChapter: "all",
    combined: []
  };

  const LOOKUP_TABS = ["search", "examples", "algo", "cheatsheet"];

  function switchLookupTab(tabName, { focusTab = false } = {}) {
    if (!LOOKUP_TABS.includes(tabName)) return;
    lookupState.tab = tabName;

    LOOKUP_TABS.forEach((name) => {
      const tabBtn = $(`#lookup-tab-${name}`);
      const panel = $(`#lookup-panel-${name}`);
      const isActive = name === tabName;
      if (tabBtn) {
        tabBtn.setAttribute("aria-selected", String(isActive));
        tabBtn.tabIndex = isActive ? 0 : -1;
        if (isActive) {
          tabBtn.scrollIntoView?.({ block: "nearest", inline: "nearest" });
          if (focusTab) tabBtn.focus({ preventScroll: true });
        }
      }
      if (panel) {
        panel.hidden = !isActive;
      }
    });
  }

  function renderWorkedExampleBody(ex, tableIdPrefix) {
    const diagHTML = renderDiagramHTML(ex.diagram, { clickableStage: true });
    const steps = Array.isArray(ex.steps) ? ex.steps : [];
    const tableHTML = ex.table ? renderResponsiveTableHTML(ex.table, `${tableIdPrefix}-cap`, { fullHeight: true, formatMath: true }) : "";
    return `
      <div class="details-body worked-example-body">
        ${ex.summary ? `<p class="worked-summary">${formatMathHTML(ex.summary)}</p>` : ""}
        ${diagHTML ? `<div class="worked-diagram">${diagHTML}</div>` : ""}
        ${steps.length ? `
          <ol class="worked-steps">
            ${steps.map((s) => `<li>${formatMathHTML(formatStepText(s))}</li>`).join("")}
          </ol>
        ` : ""}
        ${tableHTML}
        ${ex.answer ? `<div class="worked-answer"><strong>Kết quả / Kết luận:</strong> ${formatMathHTML(ex.answer)}</div>` : ""}
        ${ex.tip ? `<div class="note-callout"><strong>Mẹo đi thi:</strong> ${formatMathHTML(ex.tip)}</div>` : ""}
      </div>
    `;
  }

  function renderWorkedExamplesSection() {
    const filterBar = $("#examples-chapter-filters");
    const weContainer = $("#worked-examples-items");

    const chapterCounts = new Map();
    WORKED_EXAMPLES.forEach((ex) => {
      chapterCounts.set(ex.chapter, (chapterCounts.get(ex.chapter) || 0) + 1);
    });
    const sortedChapters = Array.from(chapterCounts.keys()).sort((a, b) => a - b);

    const chips = [
      { value: "all", label: `Tất cả (${WORKED_EXAMPLES.length})` },
      ...sortedChapters.map((cid) => ({
        value: String(cid),
        label: `${getChapterShort(cid)} (${chapterCounts.get(cid)})`
      }))
    ];

    filterBar.innerHTML = chips.map((chip) => `
      <button
        type="button"
        class="filter-chip"
        data-ex-chapter="${escapeHTML(chip.value)}"
        aria-pressed="${String(lookupState.exampleChapter === chip.value)}"
      >${escapeHTML(chip.label)}</button>
    `).join("");

    const filtered = WORKED_EXAMPLES
      .map((ex, origIdx) => ({ ex, origIdx }))
      .filter(({ ex }) => lookupState.exampleChapter === "all" || String(ex.chapter) === lookupState.exampleChapter);

    if (!filtered.length) {
      weContainer.innerHTML = `<p class="muted-text">Chưa có bài tập giải mẫu trong chương này.</p>`;
      return;
    }

    weContainer.innerHTML = filtered.map(({ ex, origIdx }, visibleIdx) => `
      <details ${visibleIdx === 0 ? "open" : ""}>
        <summary>
          <span class="summary-tags">
            <span class="tag tag-primary">Bài mẫu #${origIdx + 1}</span>
            <span class="tag tag-subtle">${escapeHTML(getChapterShort(ex.chapter))}</span>
            ${ex.diagram ? `<span class="tag tag-diagram">◇ Sơ đồ</span>` : ""}
          </span>
          <span class="summary-text">${formatMathHTML(ex.title)}</span>
        </summary>
        ${renderWorkedExampleBody(ex, `we-tbl-${origIdx}`)}
      </details>
    `).join("");

    const weToggleBtn = document.querySelector('[commandfor="worked-examples-items"]');
    if (weToggleBtn) weToggleBtn.setAttribute("aria-expanded", String(filtered.length === 1));
  }

  function formatSourceEntry(src, fallbackTitle, fallbackDesc) {
    if (!src) return { title: fallbackTitle, desc: fallbackDesc };
    if (typeof src === "string") return { title: fallbackTitle, desc: src };
    return {
      title: src.title || src.name || fallbackTitle,
      desc: src.desc || src.description || src.detail || fallbackDesc
    };
  }

  function renderStaticLookupSections() {
    // 1. Algorithm comparison table (no vertical inner scrollbar on desktop, color-coded groups)
    $("#algo-table-container").innerHTML = renderAlgoTableHTML(META.algoTable, "algo-table-caption");

    // 2. Worked examples with chapter chips
    renderWorkedExamplesSection();

    // 3. Cheatsheet 2-column open visual card grid
    const cheatGroups = Array.isArray(META.cheatsheet) ? META.cheatsheet : [];
    $("#cheatsheet-grid").innerHTML = cheatGroups.map((grp) => `
      <article class="cheat-group-card">
        <div class="cheat-group-head">
          <h3 class="cheat-group-title">${escapeHTML(grp.group)}</h3>
          <span class="tag tag-subtle">${(grp.items || []).length} mục</span>
        </div>
        <ul class="cheat-item-list">
          ${(grp.items || []).map((it) => `
            <li class="cheat-item-row">
              <span class="cheat-key">${formatMathHTML(it.key)}</span>
              <span class="cheat-desc">${formatMathHTML(it.desc)}</span>
            </li>
          `).join("")}
        </ul>
      </article>
    `).join("");

    // 4. Sources summary card
    const srcMcq = formatSourceEntry(
      META.sources?.mcq,
      "Nguồn Trắc nghiệm & Đề thi thử gốc CT190",
      "Tổng hợp 52 câu đề thi thử gốc CT190 (2023–2024) và 28 câu bổ sung phủ đủ 6 chương lý thuyết, thuật toán tìm kiếm, CSP, đối kháng, logic và học máy."
    );
    const srcQa = formatSourceEntry(
      META.sources?.qa,
      "Nguồn Tài liệu ôn thi CTU (77 trang) & Flashcard",
      "Tổng hợp 90 thẻ Hỏi–Đáp, điền khuyết, 10 bài tập giải mẫu có bảng vết Open/Close và các sơ đồ minh họa SVG cho học phần CT190."
    );
    const diagramCount = window.AI_DIAGRAMS ? Object.keys(window.AI_DIAGRAMS).length : 0;
    const mcqWithDiagram = MCQ.filter((q) => Boolean(q.diagram)).length;

    $("#sources-list").innerHTML = `
      <article class="source-card">
        <span class="tag tag-primary">Tài liệu 1 · Ngân hàng Trắc nghiệm</span>
        <h3 class="source-card-title">${escapeHTML(srcMcq.title)}</h3>
        <p>${escapeHTML(srcMcq.desc)}</p>
        <div class="source-stats">
          <span class="tag tag-subtle">${MCQ.length} câu trắc nghiệm</span>
          <span class="tag tag-subtle">${(META.sets || []).length} bộ đề</span>
          <span class="tag tag-diagram">${mcqWithDiagram} câu có sơ đồ</span>
        </div>
      </article>
      <article class="source-card">
        <span class="tag tag-mastered">Tài liệu 2 · Ôn tập &amp; Bài giải mẫu CTU</span>
        <h3 class="source-card-title">${escapeHTML(srcQa.title)}</h3>
        <p>${escapeHTML(srcQa.desc)}</p>
        <div class="source-stats">
          <span class="tag tag-subtle">${QA.length} thẻ Flashcard</span>
          <span class="tag tag-subtle">${WORKED_EXAMPLES.length} bài giải mẫu</span>
          <span class="tag tag-diagram">${diagramCount} sơ đồ SVG</span>
        </div>
      </article>
    `;
  }

  function renderLookupSlice() {
    const combined = lookupState.combined;
    const qRaw = $("#lookup-query").value.trim();
    const qNorm = normalizeVN(qRaw);
    const total = combined.length;

    $("#lookup-count").textContent = String(total);
    $("#lookup-tab-search-count").textContent = String(total);

    const container = $("#lookup-results");
    const paginationEl = $("#lookup-pagination");
    const showingTextEl = $("#lookup-showing-text");
    const pageStatusEl = $("#lookup-page-status");
    const loadMoreBtn = $("#lookup-load-more-btn");

    if (!total) {
      showingTextEl.textContent = "0 kết quả";
      paginationEl.hidden = true;
      container.innerHTML = `<p class="muted-text">Không tìm thấy nội dung nào khớp với "${escapeHTML(qRaw)}". Thử từ khóa ngắn hơn nhé.</p>`;
      return;
    }

    const visibleCount = Math.min(lookupState.shown, total);
    const slice = combined.slice(0, visibleCount);
    const autoOpen = Boolean(qNorm) && total <= 12;

    const statusLine = `Đang hiện ${visibleCount} / ${total} kết quả`;
    showingTextEl.textContent = statusLine;
    pageStatusEl.textContent = statusLine;

    container.innerHTML = slice.map((entry, rIdx) => {
      const { kind, item } = entry;
      if (kind === "mcq") {
        const diagHTML = renderDiagramHTML(item.diagram, { clickableStage: true });
        return `
          <details ${autoOpen ? "open" : ""}>
            <summary>
              <span class="summary-tags">
                <span class="tag tag-primary">TN #${escapeHTML(item.id)}</span>
                ${diagHTML ? `<span class="tag tag-diagram">◇ Hình</span>` : ""}
              </span>
              <span class="summary-text">${formatMathHTML(item.q)}</span>
            </summary>
            <div class="details-body">
              ${diagHTML ? `<div class="lookup-diagram">${diagHTML}</div>` : ""}
              <p class="details-answer">✓ Đáp án: ${LETTERS[item.answer] || ""}. ${formatMathHTML(item.options[item.answer])}</p>
              <ol class="details-options" type="A">
                ${item.options.map((opt, idx) => `<li class="${idx === item.answer ? "is-right-opt" : ""}">${formatMathHTML(opt)}</li>`).join("")}
              </ol>
              ${item.note ? `<div class="note-callout">${formatMathHTML(item.note)}</div>` : ""}
              <div class="details-meta-row">
                <span class="tag tag-subtle">${escapeHTML(getChapterShort(item.chapter))} · ${escapeHTML(SET_MAP[item.set]?.label || `Bộ ${item.set}`)}</span>
              </div>
            </div>
          </details>
        `;
      }

      if (kind === "qa") {
        const diagHTML = renderDiagramHTML(item.diagram, { clickableStage: true });
        return `
          <details ${autoOpen ? "open" : ""}>
            <summary>
              <span class="summary-tags">
                <span class="tag tag-mastered">HĐ #${escapeHTML(item.id)}</span>
                ${diagHTML ? `<span class="tag tag-diagram">◇ Hình</span>` : ""}
              </span>
              <span class="summary-text">${formatMathHTML(item.q)}</span>
            </summary>
            <div class="details-body">
              ${diagHTML ? `<div class="lookup-diagram">${diagHTML}</div>` : ""}
              <p class="details-answer">⇒ ${formatMathHTML(item.a)}</p>
              ${item.full ? `<p class="muted-text details-orig-text">Nguyên văn: ${formatMathHTML(item.full)}</p>` : ""}
              ${item.note ? `<div class="note-callout">${formatMathHTML(item.note)}</div>` : ""}
              <div class="details-meta-row">
                <span class="tag tag-subtle">${escapeHTML(getChapterShort(item.chapter))} · Flashcard CT190</span>
              </div>
            </div>
          </details>
        `;
      }

      return `
        <details ${autoOpen ? "open" : ""}>
          <summary>
            <span class="summary-tags">
              <span class="tag tag-warn">Bài mẫu #${entry.idx + 1}</span>
              <span class="tag tag-subtle">${escapeHTML(getChapterShort(item.chapter))}</span>
              ${item.diagram ? `<span class="tag tag-diagram">◇ Sơ đồ</span>` : ""}
            </span>
            <span class="summary-text">${formatMathHTML(item.title)}</span>
          </summary>
          ${renderWorkedExampleBody(item, `lkp-we-${rIdx}`)}
        </details>
      `;
    }).join("");

    const remaining = total - visibleCount;
    if (remaining > 0) {
      paginationEl.hidden = false;
      const nextChunk = Math.min(LOOKUP_PAGE_SIZE, remaining);
      loadMoreBtn.textContent = `Xem thêm (+${nextChunk})`;
    } else {
      paginationEl.hidden = true;
    }

    const toggleBtn = document.querySelector('[commandfor="lookup-results"]');
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", String(autoOpen));
  }

  function renderLookupResults({ resetPage = false } = {}) {
    const qRaw = $("#lookup-query").value.trim();
    const qNorm = normalizeVN(qRaw);
    const source = $("#lookup-source").value;
    const chVal = $("#lookup-chapter").value;

    const combined = [];

    if (source === "all" || source === "mcq" || source === "diagram" || source === "note") {
      MCQ.forEach((m) => {
        if (source === "diagram" && !m.diagram) return;
        if (source === "note" && !m.note) return;
        if (chVal !== "all" && m.chapter !== Number(chVal)) return;
        const haystack = normalizeVN(`cau ${m.id} ${m.q} ${m.options.join(" ")} ${m.note || ""}`);
        if (!qNorm || haystack.includes(qNorm)) combined.push({ kind: "mcq", item: m });
      });
    }

    if (source === "all" || source === "qa" || source === "diagram" || source === "note") {
      QA.forEach((a) => {
        if (source === "diagram" && !a.diagram) return;
        if (source === "note" && !a.note) return;
        if (chVal !== "all" && a.chapter !== Number(chVal)) return;
        const haystack = normalizeVN(`the ${a.id} cau ${a.id} ${a.q} ${a.a} ${a.full || ""} ${a.note || ""}`);
        if (!qNorm || haystack.includes(qNorm)) combined.push({ kind: "qa", item: a });
      });
    }

    if (source === "all" || source === "examples" || source === "diagram" || source === "note") {
      WORKED_EXAMPLES.forEach((ex, idx) => {
        if (source === "diagram" && !ex.diagram) return;
        if (source === "note" && !ex.tip) return;
        if (chVal !== "all" && ex.chapter !== Number(chVal)) return;
        const stepsText = (ex.steps || []).map(formatStepText).join(" ");
        const tableText = ex.table ? `${ex.table.caption || ""} ${(ex.table.headers || []).join(" ")} ${(ex.table.rows || []).flat().join(" ")}` : "";
        const haystack = normalizeVN(`bai mau ${idx + 1} ${ex.id || ""} ${ex.title} ${ex.summary || ""} ${stepsText} ${tableText} ${ex.answer || ""} ${ex.tip || ""}`);
        if (!qNorm || haystack.includes(qNorm)) combined.push({ kind: "example", item: ex, idx });
      });
    }

    lookupState.combined = combined;
    if (resetPage) lookupState.shown = LOOKUP_PAGE_SIZE;
    renderLookupSlice();
  }

  function populateSelectOptions() {
    const chOpts = (META.chapters || [])
      .map((c) => `<option value="ch:${c.id}">${escapeHTML(c.short)}: ${escapeHTML(c.title)}</option>`)
      .join("");
    const setOpts = (META.sets || [])
      .map((s) => {
        const count = MCQ.filter((q) => q.set === s.id).length;
        return `<option value="set:${s.id}">Bộ ${escapeHTML(s.id)}: ${escapeHTML(s.label)} (${count} câu)</option>`;
      })
      .join("");

    $("#practice-scope-chapters").innerHTML = chOpts;
    $("#practice-scope-sets").innerHTML = setOpts;
    $("#exam-scope-chapters").innerHTML = chOpts;
    $("#exam-scope-sets").innerHTML = setOpts;

    if (SET_MAP[1]) {
      $("#exam-scope").value = "set:1";
    }

    const plainChOpts = (META.chapters || [])
      .map((c) => `<option value="${c.id}">${escapeHTML(c.short)}: ${escapeHTML(c.title)}</option>`)
      .join("");
    $("#fc-chapter").insertAdjacentHTML("beforeend", plainChOpts);
    $("#lookup-chapter").insertAdjacentHTML("beforeend", plainChOpts);
  }

  // ==================== EVENTS ====================
  function bindEvents() {
    $$(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view, { focusHeading: true }));
    });

    // Dashboard quick actions
    $("#qa-btn-exam52").addEventListener("click", () => {
      switchView("exam");
      const hasSet1 = MCQ.some((q) => q.set === 1);
      startMockExam(52, hasSet1 ? "set:1" : "balanced", true, true);
    });
    $("#qa-btn-wrong").addEventListener("click", () => {
      const wrongList = filterMcqByScope("wrong");
      practice.scope = wrongList.length ? "wrong" : "unmastered";
      $("#practice-scope").value = practice.scope;
      buildPracticeSession();
      switchView("practice", { focusHeading: true });
    });
    $("#qa-btn-flash").addEventListener("click", () => {
      fc.mode = "card";
      fc.chapter = "all";
      fc.status = "unmastered";
      $("#fc-chapter").value = "all";
      $("#fc-status").value = "unmastered";
      buildFlashcardQueue();
      switchView("flashcards", { focusHeading: true });
    });
    $("#qa-btn-examples").addEventListener("click", () => {
      switchView("lookup", { focusHeading: true });
      switchLookupTab("examples");
    });

    // Global delegated launchers & diagram zoom triggers
    document.addEventListener("click", (e) => {
      const zoomTrigger = e.target.closest("[data-zoom-diagram]");
      if (zoomTrigger) {
        e.stopPropagation();
        openDiagramLightbox(zoomTrigger.dataset.zoomDiagram);
        return;
      }

      const mcqLauncher = e.target.closest("[data-launch-mcq]");
      if (mcqLauncher) {
        practice.scope = mcqLauncher.dataset.launchMcq;
        $("#practice-scope").value = practice.scope;
        buildPracticeSession();
        switchView("practice", { focusHeading: true });
        return;
      }
      const qaLauncher = e.target.closest("[data-launch-qa]");
      if (qaLauncher) {
        fc.chapter = qaLauncher.dataset.launchQa;
        fc.status = "all";
        $("#fc-chapter").value = fc.chapter;
        $("#fc-status").value = "all";
        buildFlashcardQueue();
        switchView("flashcards", { focusHeading: true });
        return;
      }
      const examSetLauncher = e.target.closest("[data-launch-exam-set]");
      if (examSetLauncher) {
        const sid = Number(examSetLauncher.dataset.launchExamSet);
        const setCount = MCQ.filter((q) => q.set === sid).length || 52;
        switchView("exam");
        startMockExam(setCount, `set:${sid}`, true, true);
      }
    });

    // Lightbox zoom controls
    $("#lightbox-zoom-out").addEventListener("click", () => {
      lightbox.zoom = Math.max(lightbox.minZoom, Number((lightbox.zoom - lightbox.step).toFixed(2)));
      applyLightboxZoom();
    });
    $("#lightbox-zoom-reset").addEventListener("click", () => {
      lightbox.zoom = 1;
      applyLightboxZoom();
    });
    $("#lightbox-zoom-in").addEventListener("click", () => {
      lightbox.zoom = Math.min(lightbox.maxZoom, Number((lightbox.zoom + lightbox.step).toFixed(2)));
      applyLightboxZoom();
    });

    // Practice
    $("#practice-scope").addEventListener("change", (e) => {
      practice.scope = e.target.value;
      buildPracticeSession();
    });
    $("#practice-shuffle-q").addEventListener("change", (e) => {
      practice.shuffleQ = e.target.checked;
      buildPracticeSession();
    });
    $("#practice-shuffle-opt").addEventListener("change", (e) => {
      practice.shuffleOpt = e.target.checked;
      buildPracticeSession();
    });
    $("#practice-auto-next").addEventListener("change", (e) => {
      practice.autoNext = e.target.checked;
    });
    $("#practice-restart-btn").addEventListener("click", buildPracticeSession);
    $("#practice-reset-filter-btn").addEventListener("click", () => {
      practice.scope = "all";
      $("#practice-scope").value = "all";
      buildPracticeSession();
    });

    $("#pq-options").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-orig-idx]");
      if (!btn || btn.disabled) return;
      answerPracticeQuestion(Number(btn.dataset.origIdx));
    });

    $("#pq-star-btn").addEventListener("click", () => {
      const item = practice.items[practice.index];
      if (!item) return;
      const rec = getMcqRec(item.q.id);
      rec.starred = !rec.starred;
      saveState();
      renderPracticeView();
      if (rec.starred) triggerAnimClass($("#pq-star-btn"), "just-starred");
      window.UniTU?.announce(rec.starred ? "Đã gắn sao câu hỏi." : "Đã bỏ gắn sao.");
    });

    $("#pq-reveal-btn").addEventListener("click", () => {
      const item = practice.items[practice.index];
      if (!item) return;
      item.revealed = true;
      renderPracticeView();
    });

    $("#pq-master-toggle-btn").addEventListener("click", () => {
      const item = practice.items[practice.index];
      if (!item) return;
      const rec = getMcqRec(item.q.id);
      rec.mastered = !rec.mastered;
      saveState();
      renderPracticeView();
    });

    $("#pq-prev-btn").addEventListener("click", () => {
      if (practice.index > 0) {
        clearTimeout(practice.autoTimer);
        practice.index--;
        renderPracticeView({ navDir: "prev" });
      }
    });
    $("#pq-next-btn").addEventListener("click", () => {
      if (practice.index < practice.items.length - 1) {
        clearTimeout(practice.autoTimer);
        practice.index++;
        renderPracticeView({ navDir: "next" });
      }
    });

    $("#practice-palette").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pidx]");
      if (!btn) return;
      clearTimeout(practice.autoTimer);
      const nextIdx = Number(btn.dataset.pidx);
      const dir = nextIdx >= practice.index ? "next" : "prev";
      practice.index = nextIdx;
      renderPracticeView({ navDir: dir });
    });

    // Exam
    $$('input[name="exam-preset"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        const val = Number(radio.value);
        const scopeEl = $("#exam-scope");
        if (val === 80 && scopeEl.value.startsWith("set:")) {
          scopeEl.value = "balanced";
        } else if (val === 52 && scopeEl.value === "balanced" && SET_MAP[1]) {
          scopeEl.value = "set:1";
        }
      });
    });

    $("#exam-start-btn").addEventListener("click", () => {
      const preset = Number($('input[name="exam-preset"]:checked')?.value || 52);
      startMockExam(
        preset,
        $("#exam-scope").value,
        $("#exam-shuffle-opt").checked,
        $("#exam-shuffle-q").checked
      );
    });

    $("#eq-options").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-exam-opt]");
      if (!btn || !exam.active) return;
      exam.items[exam.index].chosenOrigIdx = Number(btn.dataset.examOpt);
      renderExamActive();
    });

    $("#eq-flag-btn").addEventListener("click", () => {
      if (!exam.active) return;
      exam.items[exam.index].flagged = !exam.items[exam.index].flagged;
      renderExamActive();
    });

    $("#eq-prev-btn").addEventListener("click", () => {
      if (exam.index > 0) {
        exam.index--;
        renderExamActive({ navDir: "prev" });
      }
    });
    $("#eq-next-btn").addEventListener("click", () => {
      if (exam.index < exam.items.length - 1) {
        exam.index++;
        renderExamActive({ navDir: "next" });
      }
    });

    $("#exam-palette").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-eidx]");
      if (!btn) return;
      const nextIdx = Number(btn.dataset.eidx);
      const dir = nextIdx >= exam.index ? "next" : "prev";
      exam.index = nextIdx;
      renderExamActive({ navDir: dir });
    });

    $("#exam-pause-btn").addEventListener("click", () => {
      exam.paused = !exam.paused;
      $("#exam-pause-btn").textContent = exam.paused ? "Tiếp tục" : "Tạm dừng";
      window.UniTU?.announce(exam.paused ? "Đã tạm dừng đồng hồ." : "Đã tiếp tục đếm giờ.");
    });

    $("#exam-quit-btn").addEventListener("click", async () => {
      const ok = await window.UniTU.confirmModal("Hủy bài thi thử?", "Kết quả bài thi đang làm sẽ không được lưu.", "Hủy bài");
      if (!ok) return;
      clearInterval(exam.timerId);
      exam.active = false;
      $("#exam-active-screen").hidden = true;
      $("#exam-setup-screen").hidden = false;
    });

    $("#exam-submit-btn").addEventListener("click", async () => {
      const unanswered = exam.items.filter((it) => it.chosenOrigIdx === null).length;
      const msg = unanswered > 0
        ? `Bạn còn ${unanswered} câu chưa chọn đáp án. Bạn vẫn muốn nộp bài ngay bây giờ chứ?`
        : "Bạn đã trả lời tất cả câu hỏi. Nộp bài để chấm điểm ngay?";
      const ok = await window.UniTU.confirmModal("Nộp bài thi thử?", msg, "Nộp bài ngay");
      if (ok) finishMockExam(false);
    });

    $("#res-new-exam-btn").addEventListener("click", () => {
      $("#exam-result-screen").hidden = true;
      $("#exam-setup-screen").hidden = false;
      renderExamHistory();
    });

    $("#res-practice-wrong-btn").addEventListener("click", () => {
      practice.scope = "wrong";
      $("#practice-scope").value = "wrong";
      buildPracticeSession();
      switchView("practice", { focusHeading: true });
    });

    $$("[data-res-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        exam.resultFilter = btn.dataset.resFilter;
        $$("[data-res-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        renderExamReviewList();
      });
    });

    // Flashcards
    $("#fc-mode-card").addEventListener("click", () => { fc.mode = "card"; renderFlashcardsView(); });
    $("#fc-mode-list").addEventListener("click", () => { fc.mode = "list"; renderFlashcardsView(); });
    $("#fc-chapter").addEventListener("change", (e) => { fc.chapter = e.target.value; buildFlashcardQueue(); });
    $("#fc-status").addEventListener("change", (e) => { fc.status = e.target.value; buildFlashcardQueue(); });
    $("#fc-shuffle").addEventListener("change", (e) => { fc.shuffle = e.target.checked; buildFlashcardQueue(); });
    $("#fc-reset-filter-btn").addEventListener("click", () => {
      fc.chapter = "all";
      fc.status = "all";
      $("#fc-chapter").value = "all";
      $("#fc-status").value = "all";
      buildFlashcardQueue();
    });

    const fcCardBtn = $("#fc-card-btn");
    fcCardBtn.addEventListener("click", (e) => {
      if (e.target.closest(".diagram-zoom-btn")) return;
      fc.flipped = !fc.flipped;
      renderSingleFlashcard();
    });
    fcCardBtn.addEventListener("keydown", (e) => {
      if (e.target.closest(".diagram-zoom-btn")) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        fc.flipped = !fc.flipped;
        renderSingleFlashcard();
      }
    });

    $("#fc-prev-btn").addEventListener("click", () => {
      if (fc.index > 0) {
        fc.index--;
        fc.flipped = false;
        renderSingleFlashcard({ navDir: "prev" });
      }
    });
    $("#fc-next-btn").addEventListener("click", () => {
      if (fc.index < fc.queue.length - 1) {
        fc.index++;
        fc.flipped = false;
        renderSingleFlashcard({ navDir: "next" });
      }
    });

    $("#fc-rate-group").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-rate]");
      if (!btn) return;
      rateFlashcard(btn.dataset.rate);
    });

    $("#fc-accordion-items").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-qa-toggle]");
      if (!btn) return;
      const id = btn.dataset.qaToggle;
      state.qa[id] = state.qa[id] === "mastered" ? "review" : "mastered";
      saveState();
      renderFlashcardAccordionList();
    });

    // Lookup sub-tabs (click + full roving arrow-key navigation)
    const tablist = $("#lookup-tablist");
    tablist.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-lookup-tab]");
      if (!tab) return;
      switchLookupTab(tab.dataset.lookupTab);
    });
    tablist.addEventListener("keydown", (e) => {
      const currentIdx = LOOKUP_TABS.indexOf(lookupState.tab);
      let nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (currentIdx + 1) % LOOKUP_TABS.length;
      else if (e.key === "ArrowLeft") nextIdx = (currentIdx - 1 + LOOKUP_TABS.length) % LOOKUP_TABS.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = LOOKUP_TABS.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        switchLookupTab(LOOKUP_TABS[nextIdx], { focusTab: true });
      }
    });

    // Lookup search & filters (auto-switch to Search sub-tab + reset page to 20)
    let lookupTimer = null;
    $("#lookup-query").addEventListener("input", () => {
      clearTimeout(lookupTimer);
      lookupTimer = setTimeout(() => {
        switchLookupTab("search");
        renderLookupResults({ resetPage: true });
        window.UniTU?.announce(`Tìm thấy ${$("#lookup-count").textContent} kết quả.`);
      }, 140);
    });
    $("#lookup-source").addEventListener("change", () => {
      switchLookupTab("search");
      renderLookupResults({ resetPage: true });
    });
    $("#lookup-chapter").addEventListener("change", () => {
      switchLookupTab("search");
      renderLookupResults({ resetPage: true });
    });

    $("#lookup-load-more-btn").addEventListener("click", () => {
      lookupState.shown += LOOKUP_PAGE_SIZE;
      renderLookupSlice();
    });

    // Worked Examples chapter filter chips
    $("#examples-chapter-filters").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-ex-chapter]");
      if (!chip) return;
      lookupState.exampleChapter = chip.dataset.exChapter;
      renderWorkedExamplesSection();
    });

    // Export / Import / Reset progress
    $("#export-progress-btn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `unitu-ct190-ai-progress-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      window.UniTU?.announce("Đã xuất file sao lưu tiến độ CT190.");
    });

    $("#import-progress-input").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (!parsed || typeof parsed !== "object" || !parsed.mcq || !parsed.qa) throw new Error("invalid");
        state = { mcq: parsed.mcq, qa: parsed.qa, exams: Array.isArray(parsed.exams) ? parsed.exams : [] };
        saveState();
        renderDashboard();
        renderExamHistory();
        window.UniTU?.announce("Đã khôi phục tiến độ CT190 thành công.");
      } catch {
        window.UniTU?.announce("File sao lưu không hợp lệ.");
      } finally {
        e.target.value = "";
      }
    });

    $("#reset-all-progress-btn").addEventListener("click", async () => {
      const settingsDialog = $("#settings-dialog");
      await window.UniTU.closeDialogAnimated(settingsDialog, "cancel");
      const ok = await window.UniTU.confirmModal(
        "Đặt lại toàn bộ tiến độ CT190?",
        "Thao tác này sẽ xóa toàn bộ câu đã thuộc, câu gắn sao, câu sai và lịch sử thi thử của môn Nhập môn Trí tuệ nhân tạo.",
        "Xóa toàn bộ"
      );
      if (!ok) return;
      state = defaultState();
      saveState();
      buildPracticeSession();
      buildFlashcardQueue();
      renderDashboard();
      renderExamHistory();
      window.UniTU?.announce("Đã đặt lại toàn bộ tiến độ ôn tập CT190.");
    });

    // Global keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      // Lightbox keyboard zoom controls
      const lightboxDialog = $("#diagram-lightbox");
      if (lightboxDialog?.open) {
        if (e.key === "+" || e.key === "=") {
          e.preventDefault();
          $("#lightbox-zoom-in").click();
        } else if (e.key === "-") {
          e.preventDefault();
          $("#lightbox-zoom-out").click();
        } else if (e.key === "0") {
          e.preventDefault();
          $("#lightbox-zoom-reset").click();
        }
        return;
      }

      if (document.querySelector("dialog[open]")) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const key = e.key.toLowerCase();
      const mapIdx = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };

      if (currentView === "practice" && practice.items.length) {
        const item = practice.items[practice.index];
        if (key in mapIdx && mapIdx[key] < item.optOrder.length) {
          e.preventDefault();
          answerPracticeQuestion(item.optOrder[mapIdx[key]]);
          return;
        }
        if (e.key === "ArrowRight" || (e.key === "Enter" && item.chosenOrigIdx !== null)) {
          if (practice.index < practice.items.length - 1) {
            e.preventDefault();
            clearTimeout(practice.autoTimer);
            practice.index++;
            renderPracticeView({ navDir: "next" });
          }
          return;
        }
        if (e.key === "ArrowLeft" && practice.index > 0) {
          e.preventDefault();
          clearTimeout(practice.autoTimer);
          practice.index--;
          renderPracticeView({ navDir: "prev" });
          return;
        }
        if (key === "s") {
          e.preventDefault();
          $("#pq-star-btn").click();
        }
      } else if (currentView === "exam" && exam.active && exam.items.length) {
        const item = exam.items[exam.index];
        if (key in mapIdx && mapIdx[key] < item.optOrder.length) {
          e.preventDefault();
          item.chosenOrigIdx = item.optOrder[mapIdx[key]];
          renderExamActive();
          return;
        }
        if (e.key === "ArrowRight" && exam.index < exam.items.length - 1) {
          e.preventDefault();
          exam.index++;
          renderExamActive({ navDir: "next" });
          return;
        }
        if (e.key === "ArrowLeft" && exam.index > 0) {
          e.preventDefault();
          exam.index--;
          renderExamActive({ navDir: "prev" });
          return;
        }
        if (key === "f") {
          e.preventDefault();
          item.flagged = !item.flagged;
          renderExamActive();
        }
      } else if (currentView === "flashcards" && fc.mode === "card" && fc.queue.length) {
        if (e.key === " " && document.activeElement !== $("#fc-card-btn") && !document.activeElement?.closest(".diagram-zoom-btn")) {
          e.preventDefault();
          fc.flipped = !fc.flipped;
          renderSingleFlashcard();
        } else if (e.key === "1") {
          e.preventDefault();
          rateFlashcard("again");
        } else if (e.key === "2") {
          e.preventDefault();
          rateFlashcard("review");
        } else if (e.key === "3") {
          e.preventDefault();
          rateFlashcard("mastered");
        } else if (e.key === "ArrowRight" && fc.index < fc.queue.length - 1) {
          e.preventDefault();
          fc.index++;
          fc.flipped = false;
          renderSingleFlashcard({ navDir: "next" });
        } else if (e.key === "ArrowLeft" && fc.index > 0) {
          e.preventDefault();
          fc.index--;
          fc.flipped = false;
          renderSingleFlashcard({ navDir: "prev" });
        }
      }
    });
  }

  function init() {
    syncStaticCounts();
    populateSelectOptions();
    setupPracticeOptionsPopover();
    renderStaticLookupSections();
    bindEvents();
    buildPracticeSession();
    buildFlashcardQueue();
    updateHeaderProgress();
    renderDashboard();
    renderExamHistory();
    renderLookupResults({ resetPage: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

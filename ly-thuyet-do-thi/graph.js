(() => {
  "use strict";

  const META = window.GRAPH_META || { chapters: [], sets: [], storageKey: "ct175_graph_study_v1" };
  const LESSONS = Array.isArray(window.GRAPH_LESSONS) ? window.GRAPH_LESSONS : [];
  const LABS = Array.isArray(window.GRAPH_LABS) ? window.GRAPH_LABS : [];
  const MCQ = Array.isArray(window.GRAPH_MCQ) ? window.GRAPH_MCQ : [];
  const QA = Array.isArray(window.GRAPH_QA) ? window.GRAPH_QA : [];
  const HANDBOOK = window.GRAPH_HANDBOOK || { tables: [], templates: [], errata: [], sources: [] };
  const DIAGRAMS = window.GRAPH_DIAGRAMS || {};
  const STORAGE_KEY = META.storageKey || "ct175_graph_study_v1";

  const TOTAL_LESSONS = LESSONS.length;
  const TOTAL_LABS = LABS.length;
  const TOTAL_MCQ = MCQ.length;
  const TOTAL_QA = QA.length;
  const TOTAL_ITEMS = TOTAL_LESSONS + TOTAL_LABS + TOTAL_MCQ + TOTAL_QA;

  const CHAPTERS = META.chapters || [];
  const CHAPTER_MAP = Object.fromEntries(CHAPTERS.map((c) => [String(c.id), c]));

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ==================== UTILITIES ====================
  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeVN(str) {
    return String(str ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/\s+/g, " ")
      .trim();
  }

  function formatInline(str) {
    const stash = [];
    let s = String(str ?? "").replace(/\r\n/g, "\n");
    s = s.replace(/`([^`\n]+)`/g, (_, code) => {
      const idx = stash.length;
      stash.push(`<code>${escapeHTML(code)}</code>`);
      return `\u0000C${idx}\u0000`;
    });
    s = escapeHTML(s);
    s = s.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, "<em>$1</em>");
    s = s.replace(/\n/g, "<br>");
    s = s.replace(/\u0000C(\d+)\u0000/g, (_, idx) => stash[Number(idx)] ?? "");
    return s;
  }

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function formatDateShort(iso) {
    try {
      const d = new Date(iso);
      return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    } catch { return ""; }
  }

  // ==================== C SYNTAX HIGHLIGHTER ====================
  const C_KEYWORDS = new Set([
    "if", "else", "for", "while", "do", "switch", "case", "default", "break", "continue",
    "return", "typedef", "struct", "const", "static", "sizeof", "enum", "union", "goto"
  ]);
  const C_PRIMS = new Set(["int", "void", "char", "float", "double", "long", "short", "unsigned", "signed"]);
  const C_TYPES = new Set(["Graph", "Graph_DSC", "Graph_MTK", "Edge", "List", "Queue", "Stack", "Label", "Pair", "FILE"]);
  const C_TOKEN_RE = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|^\s*#[a-zA-Z]+(?:\s+<[^>]+>)?|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b/gm;

  function highlightC(code) {
    const src = String(code ?? "");
    let out = "", last = 0, m;
    C_TOKEN_RE.lastIndex = 0;
    while ((m = C_TOKEN_RE.exec(src)) !== null) {
      if (m.index > last) out += escapeHTML(src.slice(last, m.index));
      const tok = m[0];
      const safe = escapeHTML(tok);
      const t0 = tok.trim()[0];
      if (t0 === "/") out += `<span class="tok-com">${safe}</span>`;
      else if (t0 === "#") out += `<span class="tok-pre">${safe}</span>`;
      else if (t0 === '"' || t0 === "'") out += `<span class="tok-str">${safe}</span>`;
      else if (t0 >= "0" && t0 <= "9") out += `<span class="tok-num">${safe}</span>`;
      else if (C_KEYWORDS.has(tok)) out += `<span class="tok-kw">${safe}</span>`;
      else if (C_PRIMS.has(tok)) out += `<span class="tok-prim">${safe}</span>`;
      else if (C_TYPES.has(tok)) out += `<span class="tok-type">${safe}</span>`;
      else out += safe;
      last = C_TOKEN_RE.lastIndex;
    }
    if (last < src.length) out += escapeHTML(src.slice(last));
    return out;
  }

  function renderCodeBlock(code, label = "C") {
    if (!code) return "";
    return `
      <div class="code-block">
        <div class="code-block-head">
          <span class="code-block-label">${escapeHTML(label)}</span>
          <button type="button" class="code-copy-btn">Sao chép</button>
        </div>
        <pre tabindex="0"><code class="lang-c">${highlightC(code)}</code></pre>
      </div>
    `;
  }

  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(text); return true; } catch {}
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.cssText = "position:fixed;inset:-9999px;opacity:0;";
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy"); ta.remove();
      return ok;
    } catch { return false; }
  }

  // ==================== DIAGRAMS & LIGHTBOX ====================
  function renderDiagramBox(id) {
    const entry = id && DIAGRAMS[id];
    if (!entry || !entry.svg) return "";
    return `
      <div class="diagram-box">
        <div class="diagram-box-head">
          <span class="diagram-box-title">${escapeHTML(entry.title || "Sơ đồ trực quan")}</span>
          <button type="button" class="btn btn-ghost btn-sm" data-zoom-diagram="${escapeHTML(id)}">⤢ Phóng to</button>
        </div>
        <div class="diagram-stage-wrap is-zoomable" data-zoom-diagram="${escapeHTML(id)}">${entry.svg}</div>
        ${entry.caption ? `<p class="diagram-box-caption">${escapeHTML(entry.caption)}</p>` : ""}
      </div>
    `;
  }

  let lbZoom = 100;
  function setLbZoom(z) {
    lbZoom = Math.min(240, Math.max(60, z));
    $("#lightbox-stage").style.width = `${lbZoom}%`;
    $("#lightbox-zoom-reset").textContent = `${lbZoom}%`;
  }
  function openLightbox(id) {
    const entry = DIAGRAMS[id];
    if (!entry) return;
    $("#lightbox-title").textContent = entry.title || "Sơ đồ CT175";
    $("#lightbox-caption").textContent = entry.caption || "";
    $("#lightbox-stage").innerHTML = entry.svg;
    setLbZoom(100);
    $("#diagram-lightbox").showModal();
  }

  // ==================== PERSISTENT STATE ====================
  function createEmptyState() {
    return {
      mcq: {},
      qa: {}, // stores lessons ("l-01"), labs ("lab-1"), flashcards ("1") as "mastered" | "review"
      labChecks: {},
      exams: [],
      lastLessonId: LESSONS[0]?.id || "l-01",
      lastLabId: LABS[0]?.id || "lab-1"
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyState();
      const p = JSON.parse(raw);
      return {
        mcq: p.mcq && typeof p.mcq === "object" ? p.mcq : {},
        qa: p.qa && typeof p.qa === "object" ? p.qa : {},
        labChecks: p.labChecks && typeof p.labChecks === "object" ? p.labChecks : {},
        exams: Array.isArray(p.exams) ? p.exams : [],
        lastLessonId: typeof p.lastLessonId === "string" ? p.lastLessonId : (LESSONS[0]?.id || "l-01"),
        lastLabId: typeof p.lastLabId === "string" ? p.lastLabId : (LABS[0]?.id || "lab-1")
      };
    } catch { return createEmptyState(); }
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    updateGlobalProgressUI();
  }

  function getMcqRec(id) {
    const r = state.mcq[String(id)];
    return { mastered: Boolean(r?.mastered), wrong: Number(r?.wrong) || 0, right: Number(r?.right) || 0, starred: Boolean(r?.starred) };
  }
  function patchMcqRec(id, patch) {
    state.mcq[String(id)] = { ...getMcqRec(id), ...patch };
    saveState();
  }

  function computeStats() {
    const lessonsDone = LESSONS.filter((l) => state.qa[l.id] === "mastered").length;
    const labsDone = LABS.filter((lb) => state.qa[lb.id] === "mastered").length;
    const mcqDone = MCQ.filter((q) => getMcqRec(q.id).mastered).length;
    const mcqWrong = MCQ.filter((q) => { const r = getMcqRec(q.id); return r.wrong > 0 && !r.mastered; }).length;
    const qaDone = QA.filter((it) => state.qa[String(it.id)] === "mastered").length;
    const totalDone = lessonsDone + labsDone + mcqDone + qaDone;
    const bestScore = state.exams.length ? Math.max(...state.exams.map((e) => Number(e.score) || 0)) : null;
    return { lessonsDone, labsDone, mcqDone, mcqWrong, qaDone, totalDone, bestScore };
  }

  function updateGlobalProgressUI() {
    const s = computeStats();
    const pct = TOTAL_ITEMS ? Math.round((s.totalDone / TOTAL_ITEMS) * 100) : 0;
    $("#header-progress-text").textContent = `${s.totalDone}/${TOTAL_ITEMS}`;
    $("#header-readiness").setAttribute("aria-label", `${s.totalDone} trên ${TOTAL_ITEMS} mục đã hoàn thành`);

    $("#dash-lessons-stat").textContent = `${s.lessonsDone} / ${TOTAL_LESSONS} đã học (${Math.round((s.lessonsDone / Math.max(1, TOTAL_LESSONS)) * 100)}%)`;
    $("#dash-lessons-progress").value = s.lessonsDone;
    $("#lessons-sidebar-count").textContent = `${s.lessonsDone}/${TOTAL_LESSONS}`;

    $("#dash-labs-stat").textContent = `${s.labsDone} / ${TOTAL_LABS} hoàn thành (${Math.round((s.labsDone / Math.max(1, TOTAL_LABS)) * 100)}%)`;
    $("#dash-labs-progress").value = s.labsDone;

    const mqTotal = TOTAL_MCQ + TOTAL_QA;
    const mqDone = s.mcqDone + s.qaDone;
    $("#dash-mcqqa-stat").textContent = `${mqDone} / ${mqTotal} đã thuộc (${Math.round((mqDone / Math.max(1, mqTotal)) * 100)}%)`;
    $("#dash-mcqqa-progress").value = mqDone;

    $("#metric-mastered").textContent = `${pct}%`;
    $("#metric-wrong").textContent = String(s.mcqWrong);
    $("#metric-labs").textContent = `${s.labsDone}/${TOTAL_LABS}`;
    $("#metric-best").textContent = s.bestScore !== null ? s.bestScore.toFixed(2) : "—";
    $("#practice-mode-summary").textContent = `${TOTAL_MCQ} câu · Đã thuộc ${s.mcqDone}`;

    const curL = LESSONS.find((l) => l.id === currentLessonId) || LESSONS[0];
    if (curL) $("#qa-btn-continue-lesson").textContent = `Học tiếp Bài ${curL.code} →`;
  }

  // ==================== NAVIGATION ====================
  let activeView = "dashboard";
  let vizInitialized = false;

  function switchView(view) {
    if (activeView === "visualizer" && view !== "visualizer") window.GraphVisualizer?.stop();
    activeView = view;
    $$(".view-panel").forEach((sec) => { sec.hidden = sec.id !== `view-${view}`; });
    $$(".primary-nav .nav-btn").forEach((btn) => {
      if (btn.dataset.view === view) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    if (view === "dashboard") renderDashboardChapters();
    else if (view === "lessons") renderLesson(currentLessonId);
    else if (view === "visualizer") {
      if (!vizInitialized) {
        window.GraphVisualizer?.init($("#visualizer-mount"));
        vizInitialized = true;
      }
    } else if (view === "labs") renderLab(currentLabId);
    else if (view === "practice") renderPracticeCard();
    else if (view === "flashcards") renderFlashcards();
    else if (view === "handbook") renderHandbookSearch();

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openVisualizerMode(modeId) {
    switchView("visualizer");
    if (modeId) window.GraphVisualizer?.selectMode(modeId);
  }

  // ==================== VIEW 1: DASHBOARD ====================
  function renderDashboardChapters() {
    const el = $("#dashboard-chapters");
    if (!el) return;
    el.innerHTML = CHAPTERS.map((ch) => {
      const chLessons = LESSONS.filter((l) => l.chapter === ch.id);
      const firstLesson = chLessons[0];
      const chDone = chLessons.filter((l) => state.qa[l.id] === "mastered").length;
      const lab = LABS[ch.id - 1];
      return `
        <div class="chapter-row">
          <div class="ch-num">C${ch.id}</div>
          <div class="ch-main">
            <h4>${escapeHTML(ch.title)} <span class="mono-stat">(${escapeHTML(ch.weeks)} · ${chDone}/${chLessons.length} bài)</span></h4>
            <p>${escapeHTML(ch.summary)}</p>
          </div>
          <div class="ch-actions">
            ${firstLesson ? `<button type="button" class="btn btn-secondary btn-sm" data-open-lesson="${firstLesson.id}">Lý thuyết</button>` : ""}
            ${firstLesson?.vizMode ? `<button type="button" class="btn btn-ghost btn-sm" data-open-viz="${firstLesson.vizMode}">Mô phỏng</button>` : ""}
            ${lab ? `<button type="button" class="btn btn-ghost btn-sm" data-open-lab="${lab.id}">Code C (${lab.code})</button>` : ""}
          </div>
        </div>
      `;
    }).join("");
  }

  // ==================== VIEW 2: LESSONS ====================
  let currentLessonId = state.lastLessonId;

  function renderLessonSidebar() {
    const nav = $("#lesson-nav-list");
    const mob = $("#lesson-mobile-select");
    if (!nav || !mob) return;
    nav.innerHTML = CHAPTERS.map((ch) => {
      const items = LESSONS.filter((l) => l.chapter === ch.id);
      return `
        <div class="lesson-nav-group">
          <p class="lesson-nav-ch">${escapeHTML(ch.short)}</p>
          ${items.map((l) => {
            const done = state.qa[l.id] === "mastered";
            return `<button type="button" class="lesson-nav-btn" data-lesson-id="${l.id}" aria-current="${l.id === currentLessonId ? "true" : "false"}">
              <span class="mono-code">${escapeHTML(l.code)}</span>
              <span>${escapeHTML(l.title)}</span>
              ${done ? `<span class="ln-done" aria-label="Đã học">✓</span>` : ""}
            </button>`;
          }).join("")}
        </div>
      `;
    }).join("");

    mob.innerHTML = LESSONS.map((l) => `<option value="${l.id}"${l.id === currentLessonId ? " selected" : ""}>Bài ${l.code} — ${escapeHTML(l.title)}</option>`).join("");
  }

  function renderLesson(id) {
    const idx = Math.max(0, LESSONS.findIndex((l) => l.id === id));
    const l = LESSONS[idx];
    if (!l) return;
    currentLessonId = l.id;
    state.lastLessonId = l.id;
    saveState();
    renderLessonSidebar();

    const done = state.qa[l.id] === "mastered";
    $("#lesson-code-tag").textContent = `Bài ${l.code}`;
    $("#lesson-chapter-tag").textContent = CHAPTER_MAP[String(l.chapter)]?.short || `CĐ ${l.chapter}`;
    $("#lesson-read-tag").textContent = `${l.readMin} phút đọc`;
    $("#lesson-done-badge").hidden = !done;
    $("#lesson-title").textContent = l.title;
    $("#lesson-summary").textContent = l.summary;

    const mBtn = $("#lesson-toggle-master-btn");
    mBtn.setAttribute("aria-pressed", String(done));
    mBtn.textContent = done ? "✓ Đã học xong (bấm để bỏ)" : "✓ Đánh dấu đã học xong";

    const vBtn = $("#lesson-open-viz-btn");
    vBtn.textContent = `▶ ${l.vizLabel || "Mở mô phỏng trực quan"}`;
    vBtn.dataset.vizTarget = l.vizMode || "repr";

    const diagWrap = $("#lesson-diagram");
    if (l.diagram && DIAGRAMS[l.diagram]) {
      diagWrap.innerHTML = renderDiagramBox(l.diagram);
      diagWrap.hidden = false;
    } else {
      diagWrap.innerHTML = "";
      diagWrap.hidden = true;
    }

    const tocItems = [];
    $("#lesson-body").innerHTML = (l.sections || []).map((sec, sIdx) => {
      const sid = `lsec-${sIdx}`;
      tocItems.push({ id: sid, text: sec.heading });
      const blocksHtml = (sec.blocks || []).map((blk) => {
        if (blk.type === "p") return `<p>${formatInline(blk.text)}</p>`;
        if (blk.type === "ul") return `<ul>${blk.items.map((x) => `<li>${formatInline(x)}</li>`).join("")}</ul>`;
        if (blk.type === "ol") return `<ol>${blk.items.map((x) => `<li>${formatInline(x)}</li>`).join("")}</ol>`;
        if (blk.type === "code") return renderCodeBlock(blk.code, blk.filename || "C");
        if (blk.type === "diagram") return renderDiagramBox(blk.id);
        if (blk.type === "callout") {
          const cls = blk.kind === "warn" ? "callout-warning" : blk.kind === "tip" ? "callout-tip" : "callout-note";
          return `<div class="callout ${cls}"><p class="callout-title">${escapeHTML(blk.title || "Lưu ý")}</p><p>${formatInline(blk.text)}</p></div>`;
        }
        if (blk.type === "table") {
          return `
            <div class="table-card">
              ${blk.caption ? `<div class="table-card-cap">${escapeHTML(blk.caption)}</div>` : ""}
              <div class="table-scroll">
                <table class="data-table">
                  <thead><tr>${blk.headers.map((h) => `<th>${formatInline(h)}</th>`).join("")}</tr></thead>
                  <tbody>${blk.rows.map((r) => `<tr>${r.map((c) => `<td>${formatInline(c)}</td>`).join("")}</tr>`).join("")}</tbody>
                </table>
              </div>
            </div>
          `;
        }
        return "";
      }).join("");
      return `<section><h2 id="${sid}">${escapeHTML(sec.heading)}</h2>${blocksHtml}</section>`;
    }).join("");

    const tocRail = $("#lesson-toc");
    if (tocItems.length) {
      $("#lesson-toc-list").innerHTML = tocItems.map((t) => `<li><a href="#${t.id}">${escapeHTML(t.text)}</a></li>`).join("");
      tocRail.hidden = false;
    } else tocRail.hidden = true;

    const tk = $("#lesson-takeaways");
    if (l.takeaways?.length) {
      $("#lesson-takeaways-list").innerHTML = l.takeaways.map((t) => `<li>${formatInline(t)}</li>`).join("");
      tk.hidden = false;
    } else tk.hidden = true;

    $("#lesson-prev-btn").disabled = idx === 0;
    $("#lesson-next-btn").disabled = idx >= LESSONS.length - 1;
  }

  // ==================== VIEW 4: LABS (6 C SESSIONS) ====================
  let currentLabId = state.lastLabId;

  function renderLabSelector() {
    $("#lab-selector-buttons").innerHTML = LABS.map((lb) => {
      const done = state.qa[lb.id] === "mastered";
      return `<button type="button" class="lab-sel-btn" data-lab-id="${lb.id}" aria-pressed="${lb.id === currentLabId}">
        <span>${escapeHTML(lb.code)} · ${escapeHTML(lb.week)}</span>
        ${done ? `<span class="lab-sel-done">✓</span>` : ""}
      </button>`;
    }).join("");
  }

  function renderLab(id) {
    const lb = LABS.find((x) => x.id === id) || LABS[0];
    if (!lb) return;
    currentLabId = lb.id;
    state.lastLabId = lb.id;
    saveState();
    renderLabSelector();

    const done = state.qa[lb.id] === "mastered";
    $("#lab-week-tag").textContent = `${lb.code} · ${lb.week}`;
    $("#lab-active-title").textContent = lb.title;
    $("#lab-summary").textContent = lb.summary;

    const mBtn = $("#lab-master-toggle");
    mBtn.setAttribute("aria-pressed", String(done));
    mBtn.textContent = done ? "✓ Đã hoàn thành buổi này" : "✓ Đánh dấu xong buổi này";

    $("#lab-open-viz-btn").dataset.vizTarget = lb.vizMode || "repr";
    $("#lab-diagram-box").innerHTML = lb.diagram ? renderDiagramBox(lb.diagram) : "";

    // Bug Hunt
    const bhBox = $("#lab-bughunt-box");
    if (lb.bugHunt) {
      bhBox.hidden = false;
      $("#bughunt-heading").textContent = lb.bugHunt.title;
      $("#bughunt-code").innerHTML = renderCodeBlock(lb.bugHunt.buggyCode, "code_mau_co_loi.c");
      $("#bughunt-answer-details").open = false;
      $("#bughunt-answer-body").innerHTML = `<p>${formatInline(lb.bugHunt.answer)}</p>`;
    } else bhBox.hidden = true;

    // Exercises list
    const checks = state.labChecks[lb.id] || {};
    const doneCount = lb.exercises.filter((ex) => checks[ex.id]).length;
    $("#lab-check-stat").textContent = `Đã làm: ${doneCount} / ${lb.exercises.length} nhóm bài`;
    $("#lab-check-progress").max = Math.max(1, lb.exercises.length);
    $("#lab-check-progress").value = doneCount;

    $("#lab-exercises-list").innerHTML = lb.exercises.map((ex) => {
      const checked = Boolean(checks[ex.id]);
      return `
        <article class="lab-ex-card">
          <div class="lab-ex-head">
            <label class="lab-ex-check">
              <input type="checkbox" data-lab-ex="${ex.id}" ${checked ? "checked" : ""}>
              <span>${escapeHTML(ex.title)}</span>
            </label>
            <span class="tag tag-subtle">${escapeHTML(ex.kind)}</span>
          </div>
          <p class="lab-ex-spec">${formatInline(ex.spec)}</p>
          ${ex.sampleIO ? `<div class="lab-ex-io">${escapeHTML(ex.sampleIO)}</div>` : ""}
          ${ex.trap ? `<div class="callout callout-warning"><p class="callout-title">Lưu ý &amp; Bẫy CodeRunner</p><p>${formatInline(ex.trap)}</p></div>` : ""}
          <details class="sol-details">
            <summary>Xem lời giải Code C chuẩn CT175</summary>
            <div class="sol-details-body">${renderCodeBlock(ex.code, `${ex.id}.c`)}</div>
          </details>
        </article>
      `;
    }).join("");
  }

  // ==================== VIEW 5: TRẮC NGHIỆM & THI THỬ ====================
  let pracList = [];
  let pracIdx = 0;
  let pracSession = {}; // qId -> { chosen, correct, perm }
  let mockState = null;
  let mockTimerId = null;

  function buildPracticeList() {
    const scope = $("#practice-scope").value;
    let items = MCQ.slice();
    if (scope === "unmastered") items = items.filter((q) => !getMcqRec(q.id).mastered);
    else if (scope === "wrong") items = items.filter((q) => { const r = getMcqRec(q.id); return r.wrong > 0 && !r.mastered; });
    else if (scope === "starred") items = items.filter((q) => getMcqRec(q.id).starred);
    else if (scope === "trap") items = items.filter((q) => q.trap);
    else if (scope.startsWith("ch-")) {
      const ch = Number(scope.slice(3));
      items = items.filter((q) => q.chapter === ch);
    }
    if ($("#practice-shuffle-q").checked) items = shuffleArray(items);
    pracList = items;
    pracIdx = 0;
    pracSession = {};
    renderPracticeCard();
  }

  function renderPracticeCard() {
    const empty = $("#practice-empty");
    const ws = $("#practice-workspace");
    if (!pracList.length) { empty.hidden = false; ws.hidden = true; return; }
    empty.hidden = true; ws.hidden = false;

    const q = pracList[pracIdx];
    const rec = getMcqRec(q.id);
    if (!pracSession[q.id]) {
      const idxArr = q.options.map((_, i) => i);
      pracSession[q.id] = { chosen: null, perm: $("#practice-shuffle-opt").checked ? shuffleArray(idxArr) : idxArr };
    }
    const ses = pracSession[q.id];

    $("#pq-orig").textContent = `Câu ${q.id}`;
    $("#pq-chapter").textContent = `CĐ ${q.chapter}`;
    $("#pq-position").textContent = `${pracIdx + 1} / ${pracList.length}`;
    $("#pq-trap-badge").hidden = !q.trap;
    $("#pq-mastery-badge").hidden = !rec.mastered;
    const starBtn = $("#pq-star-btn");
    starBtn.setAttribute("aria-pressed", String(rec.starred));
    starBtn.textContent = rec.starred ? "★ Đã gắn sao" : "☆ Gắn sao";

    $("#pq-text").innerHTML = formatInline(q.q);
    const codeBox = $("#pq-code");
    if (q.code) { codeBox.innerHTML = renderCodeBlock(q.code, "C"); codeBox.hidden = false; }
    else { codeBox.innerHTML = ""; codeBox.hidden = true; }

    const dBox = $("#pq-diagram");
    if (q.diagram && DIAGRAMS[q.diagram]) { dBox.innerHTML = renderDiagramBox(q.diagram); dBox.hidden = false; }
    else { dBox.innerHTML = ""; dBox.hidden = true; }

    const answered = ses.chosen !== null;
    const letters = ["A", "B", "C", "D"];
    $("#pq-options").innerHTML = ses.perm.map((origIdx, dispIdx) => {
      let cls = "opt-btn";
      if (answered) {
        if (origIdx === q.answer) cls += " is-correct";
        else if (origIdx === ses.chosen) cls += " is-wrong";
      }
      return `<button type="button" class="${cls}" data-opt-orig="${origIdx}" ${answered ? "disabled" : ""}>
        <span class="opt-key">${letters[dispIdx]}</span>
        <span>${formatInline(q.options[origIdx])}</span>
      </button>`;
    }).join("");

    const fb = $("#pq-feedback");
    if (answered) {
      const ok = ses.chosen === q.answer;
      fb.hidden = false;
      fb.className = `feedback-box ${ok ? "is-ok" : "is-err"}`;
      $("#pq-feedback-title").textContent = ok ? "✓ Chính xác!" : "✗ Chưa đúng — xem giải thích:";
      $("#pq-feedback-detail").innerHTML = formatInline(q.explain);
    } else fb.hidden = true;

    $("#pq-master-toggle-btn").textContent = rec.mastered ? "Bỏ đánh dấu đã thuộc" : "Đánh dấu đã thuộc";
    $("#pq-prev-btn").disabled = pracIdx === 0;
    $("#pq-next-btn").disabled = pracIdx >= pracList.length - 1;

    // Palette & mini stats
    let okC = 0, errC = 0;
    $("#practice-palette").innerHTML = pracList.map((item, i) => {
      const st = pracSession[item.id];
      let cls = "pal-btn";
      if (i === pracIdx) cls += " is-current";
      if (st && st.chosen !== null) {
        if (st.chosen === item.answer) { cls += " is-ok"; okC++; }
        else { cls += " is-err"; errC++; }
      }
      return `<button type="button" class="${cls}" data-pal-idx="${i}">${i + 1}</button>`;
    }).join("");
    $("#ps-correct").textContent = String(okC);
    $("#ps-wrong").textContent = String(errC);
    $("#ps-left").textContent = String(pracList.length - okC - errC);
  }

  function answerPractice(origIdx) {
    const q = pracList[pracIdx];
    if (!q) return;
    const ses = pracSession[q.id];
    if (!ses || ses.chosen !== null) return;
    ses.chosen = origIdx;
    const ok = origIdx === q.answer;
    const rec = getMcqRec(q.id);
    patchMcqRec(q.id, {
      right: rec.right + (ok ? 1 : 0),
      wrong: rec.wrong + (ok ? 0 : 1),
      mastered: ok ? true : rec.mastered
    });
    renderPracticeCard();
  }

  // Mock Exam
  function renderMockHistory() {
    const empty = $("#mock-history-empty");
    const wrap = $("#mock-history-wrap");
    if (!state.exams.length) { empty.hidden = false; wrap.hidden = true; return; }
    empty.hidden = true; wrap.hidden = false;
    $("#mock-history-body").innerHTML = state.exams.slice(0, 8).map((e) =>
      `<tr><td>${escapeHTML(formatDateShort(e.date))}</td><td>${escapeHTML(e.label)}</td><td>${e.correct}/${e.total}</td><td><strong>${Number(e.score).toFixed(2)}</strong></td></tr>`
    ).join("");
  }

  function startMockExam() {
    const preset = document.querySelector('input[name="mock-preset"]:checked')?.value || "mixed-24";
    let qs = [];
    let mins = 25, label = "24 câu (6 CĐ)";
    if (preset === "all-48") {
      qs = shuffleArray(MCQ);
      mins = 45; label = "48 câu toàn bộ";
    } else {
      CHAPTERS.forEach((ch) => {
        qs.push(...shuffleArray(MCQ.filter((q) => q.chapter === ch.id)).slice(0, 4));
      });
      qs = shuffleArray(qs);
    }
    mockState = {
      label, qs, idx: 0, secLeft: mins * 60,
      answers: {},
      perms: Object.fromEntries(qs.map((q) => [q.id, shuffleArray(q.options.map((_, i) => i))]))
    };
    $("#mock-setup-screen").hidden = true;
    $("#mock-result-screen").hidden = true;
    $("#mock-active-screen").hidden = false;
    clearInterval(mockTimerId);
    mockTimerId = setInterval(() => {
      if (!mockState) return clearInterval(mockTimerId);
      mockState.secLeft--;
      $("#mock-timer").textContent = formatTime(mockState.secLeft);
      if (mockState.secLeft <= 0) submitMockExam();
    }, 1000);
    renderMockQuestion();
  }

  function renderMockQuestion() {
    if (!mockState) return;
    const q = mockState.qs[mockState.idx];
    const picked = mockState.answers[q.id];
    const perm = mockState.perms[q.id];
    $("#mock-hud-answered").textContent = `Đã chọn: ${Object.keys(mockState.answers).length} / ${mockState.qs.length}`;
    $("#mock-timer").textContent = formatTime(mockState.secLeft);
    $("#mq-index").textContent = `Câu ${mockState.idx + 1} / ${mockState.qs.length}`;
    $("#mq-chapter").textContent = `CĐ ${q.chapter}`;
    $("#mq-text").innerHTML = formatInline(q.q);
    $("#mq-code").innerHTML = q.code ? renderCodeBlock(q.code, "C") : "";
    $("#mq-code").hidden = !q.code;
    $("#mq-diagram").innerHTML = q.diagram && DIAGRAMS[q.diagram] ? renderDiagramBox(q.diagram) : "";
    $("#mq-diagram").hidden = !(q.diagram && DIAGRAMS[q.diagram]);

    const letters = ["A", "B", "C", "D"];
    $("#mq-options").innerHTML = perm.map((origIdx, dIdx) => `
      <button type="button" class="opt-btn${picked === origIdx ? " is-picked" : ""}" data-mock-opt="${origIdx}">
        <span class="opt-key">${letters[dIdx]}</span>
        <span>${formatInline(q.options[origIdx])}</span>
      </button>
    `).join("");

    $("#mq-prev-btn").disabled = mockState.idx === 0;
    $("#mq-next-btn").disabled = mockState.idx >= mockState.qs.length - 1;
    $("#mock-palette").innerHTML = mockState.qs.map((it, i) => {
      let cls = "pal-btn";
      if (i === mockState.idx) cls += " is-current";
      if (mockState.answers[it.id] !== undefined) cls += " is-answered";
      return `<button type="button" class="${cls}" data-mock-pal="${i}">${i + 1}</button>`;
    }).join("");
  }

  function submitMockExam() {
    if (!mockState) return;
    clearInterval(mockTimerId);
    const { qs, answers, label } = mockState;
    let correct = 0;
    const reviewHtml = qs.map((q, i) => {
      const ch = answers[q.id];
      const ok = ch === q.answer;
      if (ok) correct++;
      const rec = getMcqRec(q.id);
      patchMcqRec(q.id, { right: rec.right + (ok ? 1 : 0), wrong: rec.wrong + (ok ? 0 : 1), mastered: ok ? true : rec.mastered });
      return `
        <div class="review-item">
          <p><strong>Câu ${i + 1} (CĐ ${q.chapter}) — ${ok ? "✓ Đúng" : "✗ Sai"}:</strong> ${formatInline(q.q)}</p>
          <p class="muted-text">Đáp án đúng: <strong>${formatInline(q.options[q.answer])}</strong>${!ok && ch !== undefined ? ` · Bạn chọn: ${formatInline(q.options[ch])}` : ""}</p>
          <p>${formatInline(q.explain)}</p>
        </div>
      `;
    }).join("");

    const score = (correct / Math.max(1, qs.length)) * 10;
    state.exams.unshift({ date: new Date().toISOString(), label, correct, total: qs.length, score });
    state.exams = state.exams.slice(0, 20);
    saveState();

    $("#mock-active-screen").hidden = true;
    $("#mock-result-screen").hidden = false;
    $("#res-score").textContent = score.toFixed(2);
    $("#res-verdict").textContent = score >= 8 ? "Xuất sắc! Đã chắc kiến thức CT175" : score >= 5 ? "Đạt yêu cầu — ôn kỹ các câu sai bên dưới" : "Cần xem lại Mô phỏng & Lý thuyết";
    $("#res-meta").textContent = `Đúng ${correct} / ${qs.length} câu (${label})`;
    $("#res-review-list").innerHTML = reviewHtml;
    mockState = null;
    renderMockHistory();
  }

  // ==================== VIEW 6: FLASHCARDS ====================
  let fcList = [], fcIdx = 0, fcMode = "card";

  function buildFlashcards() {
    const ch = $("#fc-chapter").value;
    const st = $("#fc-status").value;
    let items = QA.slice();
    if (ch !== "all") items = items.filter((x) => x.chapter === Number(ch));
    if (st === "mastered") items = items.filter((x) => state.qa[String(x.id)] === "mastered");
    else if (st === "review") items = items.filter((x) => state.qa[String(x.id)] === "review");
    else if (st === "unmastered") items = items.filter((x) => state.qa[String(x.id)] !== "mastered");
    if ($("#fc-shuffle").checked) items = shuffleArray(items);
    fcList = items; fcIdx = 0;
    renderFlashcards();
  }

  function renderFlashcards() {
    const empty = $("#fc-empty");
    const stage = $("#fc-card-stage");
    const listStage = $("#fc-list-stage");
    if (!fcList.length) { empty.hidden = false; stage.hidden = true; listStage.hidden = true; return; }
    empty.hidden = true;
    if (fcMode === "list") {
      stage.hidden = true; listStage.hidden = false;
      $("#fc-accordion-items").innerHTML = fcList.map((it) => `
        <details class="accordion-item">
          <summary><span><strong>Thẻ ${it.id} (CĐ ${it.chapter}):</strong> ${formatInline(it.q)}</span></summary>
          <div class="accordion-body"><p>${formatInline(it.full || it.a)}</p>${it.note ? `<p class="muted-text">${formatInline(it.note)}</p>` : ""}</div>
        </details>
      `).join("");
      return;
    }
    stage.hidden = false; listStage.hidden = true;
    const card = fcList[fcIdx];
    const st = state.qa[String(card.id)];
    $("#fc-counter").textContent = `Thẻ ${fcIdx + 1} / ${fcList.length}`;
    $("#fc-progress").max = fcList.length;
    $("#fc-progress").value = fcIdx + 1;
    $("#fc-card-num").textContent = `Thẻ ${card.id}`;
    $("#fc-card-ch").textContent = `CĐ ${card.chapter}`;
    $("#fc-card-ch-back").textContent = `CĐ ${card.chapter}`;
    $("#fc-card-status-tag").textContent = st === "mastered" ? "✓ Đã thuộc" : st === "review" ? "↻ Cần ôn" : "Chưa học";
    $("#fc-front-text").innerHTML = formatInline(card.q);
    $("#fc-back-text").innerHTML = formatInline(card.full || card.a);
    const nEl = $("#fc-back-note");
    if (card.note) { nEl.innerHTML = `<p>${formatInline(card.note)}</p>`; nEl.hidden = false; } else nEl.hidden = true;

    const btn = $("#fc-card-btn");
    btn.classList.remove("is-flipped");
    btn.setAttribute("aria-expanded", "false");
    $("#fc-prev-btn").disabled = fcIdx === 0;
    $("#fc-next-btn").disabled = fcIdx >= fcList.length - 1;
  }

  function rateFlashcard(rate) {
    const card = fcList[fcIdx];
    if (!card) return;
    if (rate === "again") {
      state.qa[String(card.id)] = "review";
      // Re-insert 3 cards later
      const pos = Math.min(fcList.length, fcIdx + 4);
      fcList.splice(pos, 0, card);
    } else {
      state.qa[String(card.id)] = rate;
    }
    saveState();
    if (fcIdx < fcList.length - 1) fcIdx++;
    renderFlashcards();
  }

  // ==================== VIEW 7: HANDBOOK (ACCESSIBLE TABS) ====================
  function selectHandbookTab(tabKey, moveFocus = false) {
    $$("#handbook-tablist .hb-tab").forEach((tab) => {
      const sel = tab.dataset.hbTab === tabKey;
      tab.setAttribute("aria-selected", String(sel));
      tab.tabIndex = sel ? 0 : -1;
      const panel = $(`#hb-panel-${tab.dataset.hbTab}`);
      if (panel) {
        if (sel) panel.removeAttribute("hidden");
        else panel.setAttribute("hidden", "until-found");
      }
      if (sel && moveFocus) tab.focus();
    });
  }

  function renderHandbookStatic() {
    $("#hb-tables-list").innerHTML = (HANDBOOK.tables || []).map((tb) => `
      <div class="table-card">
        <div class="table-card-cap">${escapeHTML(tb.title)}</div>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr>${tb.headers.map((h) => `<th>${formatInline(h)}</th>`).join("")}</tr></thead>
            <tbody>${tb.rows.map((r) => `<tr>${r.map((c) => `<td>${formatInline(c)}</td>`).join("")}</tr>`).join("")}</tbody>
          </table>
        </div>
      </div>
    `).join("");

    $("#hb-templates-list").innerHTML = (HANDBOOK.templates || []).map((tp) => `
      <div><h4 style="margin:0 0 0.35rem;font-size:0.92rem">${escapeHTML(tp.title)}</h4>${renderCodeBlock(tp.code, tp.filename)}</div>
    `).join("");

    $("#hb-diagrams-grid").innerHTML = Object.keys(DIAGRAMS).map((id) => renderDiagramBox(id)).join("");

    $("#hb-errata-list").innerHTML = (HANDBOOK.errata || []).map((e) => `
      <div class="hb-errata-card">
        <h4><span class="mono-code">${escapeHTML(e.id)} · CĐ ${e.chapter}</span> — ${escapeHTML(e.title)}</h4>
        <p>${formatInline(e.detail)}</p>
      </div>
    `).join("");

    $("#hb-sources-list").innerHTML = (HANDBOOK.sources || []).map((s) => `<p><strong>${escapeHTML(s.title)}:</strong> ${escapeHTML(s.detail)}</p>`).join("");
  }

  function renderHandbookSearch() {
    const q = normalizeVN($("#handbook-query").value);
    const items = [];
    LESSONS.forEach((l) => items.push({ kind: `Bài ${l.code}`, title: l.title, body: l.summary, hay: normalizeVN(`${l.title} ${l.summary} ${(l.takeaways || []).join(" ")}`) }));
    LABS.forEach((lb) => lb.exercises.forEach((ex) => items.push({ kind: lb.code, title: ex.title, body: `${ex.spec}\n\nLưu ý: ${ex.trap || ""}`, hay: normalizeVN(`${lb.title} ${ex.title} ${ex.spec} ${ex.trap}`) })));
    MCQ.forEach((m) => items.push({ kind: `TN #${m.id}`, title: m.q, body: `${m.options[m.answer]}\n\n${m.explain}`, hay: normalizeVN(`${m.q} ${m.options.join(" ")} ${m.explain}`) }));
    QA.forEach((f) => items.push({ kind: `Thẻ #${f.id}`, title: f.q, body: f.full || f.a, hay: normalizeVN(`${f.q} ${f.a} ${f.note || ""}`) }));

    const matched = q ? items.filter((it) => it.hay.includes(q)) : items.slice(0, 25);
    $("#hb-search-count").textContent = String(q ? matched.length : items.length);
    $("#hb-search-meta").textContent = q ? `Tìm thấy ${matched.length} mục khớp "${$("#handbook-query").value}"` : `Tổng cộng ${items.length} mục (đang hiện 25 mục đầu — gõ từ khóa để lọc nhanh)`;
    $("#hb-search-results").innerHTML = matched.slice(0, 40).map((it) => `
      <details class="accordion-item">
        <summary><span><strong class="mono-code">[${escapeHTML(it.kind)}]</strong> ${formatInline(it.title)}</span></summary>
        <div class="accordion-body"><p>${formatInline(it.body)}</p></div>
      </details>
    `).join("");
  }

  // ==================== INIT & EVENT BINDING ====================
  function init() {
    // Populate chapter filters
    const chOpts = CHAPTERS.map((c) => `<option value="ch-${c.id}">${escapeHTML(c.short)}</option>`).join("");
    $("#practice-scope-chapters").innerHTML = chOpts;
    $("#fc-chapter").innerHTML = `<option value="all">Tất cả 6 chuyên đề (${TOTAL_QA} thẻ)</option>` + CHAPTERS.map((c) => `<option value="${c.id}">${escapeHTML(c.short)}</option>`).join("");

    // Nav buttons
    $$(".primary-nav .nav-btn").forEach((btn) => btn.addEventListener("click", () => switchView(btn.dataset.view)));

    // Dashboard shortcuts
    $("#qa-btn-visualizer").addEventListener("click", () => openVisualizerMode("repr"));
    $("#qa-btn-continue-lesson").addEventListener("click", () => switchView("lessons"));
    $("#qa-btn-labs").addEventListener("click", () => switchView("labs"));
    $("#qa-btn-mock").addEventListener("click", () => {
      switchView("practice");
      $("#practice-mode-exam").click();
    });
    $("#qa-btn-errata").addEventListener("click", () => { switchView("handbook"); selectHandbookTab("errata"); });
    $("#qa-btn-diagrams").addEventListener("click", () => { switchView("handbook"); selectHandbookTab("diagrams"); });

    // Global delegated clicks (copy code, zoom diagram, quick jumps)
    document.addEventListener("click", async (e) => {
      const copyBtn = e.target.closest(".code-copy-btn");
      if (copyBtn) {
        const codeText = copyBtn.closest(".code-block")?.querySelector("pre")?.textContent || "";
        if (await copyText(codeText)) {
          copyBtn.textContent = "Đã chép ✓";
          setTimeout(() => { copyBtn.textContent = "Sao chép"; }, 1400);
        }
        return;
      }
      const zoomEl = e.target.closest("[data-zoom-diagram]");
      if (zoomEl) { openLightbox(zoomEl.dataset.zoomDiagram); return; }

      const openL = e.target.closest("[data-open-lesson]");
      if (openL) { currentLessonId = openL.dataset.openLesson; switchView("lessons"); return; }

      const openV = e.target.closest("[data-open-viz]");
      if (openV) { openVisualizerMode(openV.dataset.openViz); return; }

      const openLb = e.target.closest("[data-open-lab]");
      if (openLb) { currentLabId = openLb.dataset.openLab; switchView("labs"); return; }

      const navL = e.target.closest("[data-lesson-id]");
      if (navL) { renderLesson(navL.dataset.lessonId); return; }

      const selLab = e.target.closest("[data-lab-id]");
      if (selLab) { renderLab(selLab.dataset.labId); return; }
    });

    // Lesson actions
    $("#lesson-mobile-select").addEventListener("change", (e) => renderLesson(e.target.value));
    $("#lesson-toggle-master-btn").addEventListener("click", () => {
      const done = state.qa[currentLessonId] === "mastered";
      if (done) delete state.qa[currentLessonId];
      else state.qa[currentLessonId] = "mastered";
      saveState();
      renderLesson(currentLessonId);
    });
    $("#lesson-open-viz-btn").addEventListener("click", (e) => openVisualizerMode(e.currentTarget.dataset.vizTarget));
    $("#lesson-footer-viz-btn").addEventListener("click", () => {
      const l = LESSONS.find((x) => x.id === currentLessonId);
      openVisualizerMode(l?.vizMode || "repr");
    });
    const jumpLessonLab = () => {
      const l = LESSONS.find((x) => x.id === currentLessonId);
      currentLabId = LABS[(l?.chapter || 1) - 1]?.id || "lab-1";
      switchView("labs");
    };
    $("#lesson-go-lab-btn").addEventListener("click", jumpLessonLab);
    $("#lesson-footer-lab-btn").addEventListener("click", jumpLessonLab);
    $("#lesson-go-mcq-btn").addEventListener("click", () => {
      const l = LESSONS.find((x) => x.id === currentLessonId);
      $("#practice-scope").value = l ? `ch-${l.chapter}` : "all";
      buildPracticeList();
      switchView("practice");
    });
    $("#lesson-prev-btn").addEventListener("click", () => {
      const idx = LESSONS.findIndex((l) => l.id === currentLessonId);
      if (idx > 0) renderLesson(LESSONS[idx - 1].id);
    });
    $("#lesson-next-btn").addEventListener("click", () => {
      const idx = LESSONS.findIndex((l) => l.id === currentLessonId);
      if (idx < LESSONS.length - 1) renderLesson(LESSONS[idx + 1].id);
    });

    // Lab actions
    $("#lab-open-viz-btn").addEventListener("click", (e) => openVisualizerMode(e.currentTarget.dataset.vizTarget));
    $("#lab-master-toggle").addEventListener("click", () => {
      const done = state.qa[currentLabId] === "mastered";
      if (done) delete state.qa[currentLabId];
      else state.qa[currentLabId] = "mastered";
      saveState();
      renderLab(currentLabId);
    });
    $("#lab-exercises-list").addEventListener("change", (e) => {
      const cb = e.target.closest("[data-lab-ex]");
      if (!cb) return;
      if (!state.labChecks[currentLabId]) state.labChecks[currentLabId] = {};
      state.labChecks[currentLabId][cb.dataset.labEx] = cb.checked;
      const lb = LABS.find((x) => x.id === currentLabId);
      if (lb && lb.exercises.every((ex) => state.labChecks[currentLabId][ex.id])) {
        state.qa[currentLabId] = "mastered";
      }
      saveState();
      renderLab(currentLabId);
    });

    // Practice & Mock Exam
    $("#practice-mode-study").addEventListener("click", () => {
      $("#practice-mode-study").setAttribute("aria-pressed", "true");
      $("#practice-mode-exam").setAttribute("aria-pressed", "false");
      $("#practice-study-panel").hidden = false;
      $("#practice-exam-panel").hidden = true;
    });
    $("#practice-mode-exam").addEventListener("click", () => {
      $("#practice-mode-study").setAttribute("aria-pressed", "false");
      $("#practice-mode-exam").setAttribute("aria-pressed", "true");
      $("#practice-study-panel").hidden = true;
      $("#practice-exam-panel").hidden = false;
      renderMockHistory();
    });
    $("#practice-scope").addEventListener("change", buildPracticeList);
    $("#practice-shuffle-q").addEventListener("change", buildPracticeList);
    $("#practice-shuffle-opt").addEventListener("change", buildPracticeList);
    $("#practice-restart-btn").addEventListener("click", buildPracticeList);
    $("#practice-reset-filter-btn").addEventListener("click", () => { $("#practice-scope").value = "all"; buildPracticeList(); });
    $("#pq-options").addEventListener("click", (e) => {
      const b = e.target.closest("[data-opt-orig]");
      if (b) answerPractice(Number(b.dataset.optOrig));
    });
    $("#pq-prev-btn").addEventListener("click", () => { if (pracIdx > 0) { pracIdx--; renderPracticeCard(); } });
    $("#pq-next-btn").addEventListener("click", () => { if (pracIdx < pracList.length - 1) { pracIdx++; renderPracticeCard(); } });
    $("#pq-reveal-btn").addEventListener("click", () => { const q = pracList[pracIdx]; if (q) answerPractice(q.answer); });
    $("#pq-star-btn").addEventListener("click", () => {
      const q = pracList[pracIdx];
      if (!q) return;
      patchMcqRec(q.id, { starred: !getMcqRec(q.id).starred });
      renderPracticeCard();
    });
    $("#pq-master-toggle-btn").addEventListener("click", () => {
      const q = pracList[pracIdx];
      if (!q) return;
      patchMcqRec(q.id, { mastered: !getMcqRec(q.id).mastered });
      renderPracticeCard();
    });
    $("#practice-palette").addEventListener("click", (e) => {
      const b = e.target.closest("[data-pal-idx]");
      if (b) { pracIdx = Number(b.dataset.palIdx); renderPracticeCard(); }
    });

    $("#mock-start-btn").addEventListener("click", startMockExam);
    $("#mock-quit-btn").addEventListener("click", () => {
      clearInterval(mockTimerId); mockState = null;
      $("#mock-active-screen").hidden = true; $("#mock-setup-screen").hidden = false;
    });
    $("#mock-submit-btn").addEventListener("click", submitMockExam);
    $("#mq-options").addEventListener("click", (e) => {
      const b = e.target.closest("[data-mock-opt]");
      if (!b || !mockState) return;
      const q = mockState.qs[mockState.idx];
      mockState.answers[q.id] = Number(b.dataset.mockOpt);
      renderMockQuestion();
    });
    $("#mq-prev-btn").addEventListener("click", () => { if (mockState && mockState.idx > 0) { mockState.idx--; renderMockQuestion(); } });
    $("#mq-next-btn").addEventListener("click", () => { if (mockState && mockState.idx < mockState.qs.length - 1) { mockState.idx++; renderMockQuestion(); } });
    $("#mock-palette").addEventListener("click", (e) => {
      const b = e.target.closest("[data-mock-pal]");
      if (b && mockState) { mockState.idx = Number(b.dataset.mockPal); renderMockQuestion(); }
    });
    $("#res-new-exam-btn").addEventListener("click", () => { $("#mock-result-screen").hidden = true; $("#mock-setup-screen").hidden = false; });
    $("#res-practice-wrong-btn").addEventListener("click", () => {
      $("#practice-mode-study").click();
      $("#practice-scope").value = "wrong";
      buildPracticeList();
    });

    // Flashcards
    $("#fc-mode-card").addEventListener("click", () => { fcMode = "card"; $("#fc-mode-card").setAttribute("aria-pressed", "true"); $("#fc-mode-list").setAttribute("aria-pressed", "false"); renderFlashcards(); });
    $("#fc-mode-list").addEventListener("click", () => { fcMode = "list"; $("#fc-mode-card").setAttribute("aria-pressed", "false"); $("#fc-mode-list").setAttribute("aria-pressed", "true"); renderFlashcards(); });
    $("#fc-chapter").addEventListener("change", buildFlashcards);
    $("#fc-status").addEventListener("change", buildFlashcards);
    $("#fc-shuffle").addEventListener("change", buildFlashcards);
    $("#fc-reset-filter-btn").addEventListener("click", () => { $("#fc-chapter").value = "all"; $("#fc-status").value = "all"; buildFlashcards(); });
    const toggleFlip = () => {
      const btn = $("#fc-card-btn");
      const fl = btn.classList.toggle("is-flipped");
      btn.setAttribute("aria-expanded", String(fl));
    };
    $("#fc-card-btn").addEventListener("click", toggleFlip);
    $("#fc-card-btn").addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggleFlip(); } });
    $("#fc-prev-btn").addEventListener("click", () => { if (fcIdx > 0) { fcIdx--; renderFlashcards(); } });
    $("#fc-next-btn").addEventListener("click", () => { if (fcIdx < fcList.length - 1) { fcIdx++; renderFlashcards(); } });
    $$("[data-rate]").forEach((b) => b.addEventListener("click", () => rateFlashcard(b.dataset.rate)));

    // Handbook accessible tabs (with keyboard arrow navigation & beforematch)
    const hbTabs = $$("#handbook-tablist .hb-tab");
    hbTabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => selectHandbookTab(tab.dataset.hbTab));
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); selectHandbookTab(hbTabs[(idx + 1) % hbTabs.length].dataset.hbTab, true); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); selectHandbookTab(hbTabs[(idx - 1 + hbTabs.length) % hbTabs.length].dataset.hbTab, true); }
      });
    });
    $$(".hb-panel").forEach((panel) => {
      panel.addEventListener("beforematch", () => {
        const key = panel.id.replace("hb-panel-", "");
        selectHandbookTab(key);
      });
    });
    $("#handbook-query").addEventListener("input", () => {
      renderHandbookSearch();
      if ($("#handbook-query").value.trim()) selectHandbookTab("search");
    });

    // Lightbox zoom
    $("#lightbox-zoom-in").addEventListener("click", () => setLbZoom(lbZoom + 20));
    $("#lightbox-zoom-out").addEventListener("click", () => setLbZoom(lbZoom - 20));
    $("#lightbox-zoom-reset").addEventListener("click", () => setLbZoom(100));

    // Backup / Reset JSON
    $("#export-progress-btn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "unitu-ct175-progress.json"; a.click();
      URL.revokeObjectURL(a.href);
    });
    $("#import-progress-input").addEventListener("change", async (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        state = loadState();
        updateGlobalProgressUI();
        renderDashboardChapters();
      } catch {}
    });
    $("#reset-all-progress-btn").addEventListener("click", async () => {
      const ok = await window.UniTU?.confirmModal("Đặt lại tiến độ CT175", "Xóa toàn bộ bài đã học, trắc nghiệm và điểm thi thử CT175?", "Đặt lại");
      if (ok) {
        state = createEmptyState();
        saveState();
        renderDashboardChapters();
        buildPracticeList();
        buildFlashcards();
      }
    });

    // Global keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (document.querySelector("dialog[open]")) return;
      if (activeView === "visualizer") {
        if (e.key === "ArrowLeft") { e.preventDefault(); window.GraphVisualizer?.stepBy(-1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); window.GraphVisualizer?.stepBy(1); }
      } else if (activeView === "practice" && !$("#practice-study-panel").hidden) {
        if (["1", "2", "3", "4"].includes(e.key)) {
          const btn = $$("#pq-options .opt-btn")[Number(e.key) - 1];
          if (btn && !btn.disabled) btn.click();
        } else if (e.key === "ArrowLeft") $("#pq-prev-btn").click();
        else if (e.key === "ArrowRight") $("#pq-next-btn").click();
        else if (e.key.toLowerCase() === "s") $("#pq-star-btn").click();
      } else if (activeView === "flashcards" && fcMode === "card") {
        if (e.key === " ") { e.preventDefault(); toggleFlip(); }
        else if (e.key === "1") rateFlashcard("again");
        else if (e.key === "2") rateFlashcard("review");
        else if (e.key === "3") rateFlashcard("mastered");
        else if (e.key === "ArrowLeft") $("#fc-prev-btn").click();
        else if (e.key === "ArrowRight") $("#fc-next-btn").click();
      }
    });

    // Initial renders
    renderDashboardChapters();
    renderHandbookStatic();
    renderHandbookSearch();
    buildPracticeList();
    buildFlashcards();
    updateGlobalProgressUI();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

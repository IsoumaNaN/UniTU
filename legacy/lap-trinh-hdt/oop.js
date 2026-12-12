(() => {
  "use strict";

  const META = window.OOP_META || {
    courseTitle: "Lập trình hướng đối tượng",
    courseCode: "CT176",
    storageKey: "ct176_oop_study_v1",
    chapters: [],
    sets: [],
    contexts: {}
  };
  const LESSONS = Array.isArray(window.OOP_LESSONS) ? window.OOP_LESSONS : [];
  const MCQ = Array.isArray(window.OOP_MCQ) ? window.OOP_MCQ : [];
  const EXAMS = Array.isArray(window.OOP_EXAMS) ? window.OOP_EXAMS : [];
  const QA = Array.isArray(window.OOP_QA) ? window.OOP_QA : [];
  const HANDBOOK = window.OOP_HANDBOOK || { tables: [], templates: [], errata: [], sources: [] };
  const DIAGRAMS = window.OOP_DIAGRAMS || {};
  const STORAGE_KEY = META.storageKey || "ct176_oop_study_v1";

  const TOTAL_LESSONS = LESSONS.length;
  const TOTAL_MCQ = MCQ.length;
  const TOTAL_QA = QA.length;
  const TOTAL_EXAMS = EXAMS.length;
  const TOTAL_ITEMS = TOTAL_MCQ + TOTAL_LESSONS + TOTAL_QA + TOTAL_EXAMS;
  const HANDBOOK_PAGE_SIZE = 20;

  const CHAPTERS = Array.isArray(META.chapters) ? META.chapters : [];
  const SETS = Array.isArray(META.sets) ? META.sets : [];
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

  function slugify(text, idx) {
    const base = normalizeVN(text).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return `sec-${base || "muc"}-${idx}`;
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

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function formatDateShort(iso) {
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return String(iso || "");
      const dd = String(d.getDate()).padStart(2, "0");
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const hh = String(d.getHours()).padStart(2, "0");
      const mi = String(d.getMinutes()).padStart(2, "0");
      return `${dd}/${mm} ${hh}:${mi}`;
    } catch {
      return String(iso || "");
    }
  }

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function getChapterShort(chId) {
    return CHAPTER_MAP[String(chId)]?.short || `Chương ${chId}`;
  }

  function getChapterTitle(chId) {
    return CHAPTER_MAP[String(chId)]?.title || `Chương ${chId}`;
  }

  function getAnswerIndex(q) {
    if (typeof q?.answer === "number") return q.answer;
    const idx = "ABCD".indexOf(String(q?.answer ?? "").trim().toUpperCase());
    return idx >= 0 ? idx : 0;
  }

  function getContextsList() {
    const raw = META.contexts;
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    return Object.entries(raw).map(([id, ctx]) => ({ id, ...ctx }));
  }

  function getContextById(ctxId) {
    if (!ctxId) return null;
    const raw = META.contexts;
    if (!raw) return null;
    if (Array.isArray(raw)) return raw.find((c) => c.id === ctxId) || null;
    return raw[ctxId] ? { id: ctxId, ...raw[ctxId] } : null;
  }

  // ==================== SINGLE-PASS JAVA SYNTAX HIGHLIGHTER ====================
  const JAVA_KEYWORDS = new Set([
    "package", "import", "public", "private", "protected",
    "class", "interface", "abstract", "extends", "implements",
    "static", "final", "void", "return", "new", "super", "this",
    "if", "else", "for", "while", "do", "switch", "case", "break",
    "continue", "default", "try", "catch", "finally", "throw", "throws",
    "instanceof", "null", "true", "false", "enum", "synchronized", "assert"
  ]);

  const JAVA_PRIMITIVES = new Set([
    "byte", "short", "int", "long", "float", "double", "char", "boolean"
  ]);

  const JAVA_TOKEN_RE =
    /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|@[A-Za-z_]\w*|\b(?:0[xX][0-9a-fA-F_]+|\d[\d_]*(?:\.[\d_]+)?(?:[eE][+-]?\d+)?[fFdDlL]?)\b|\b[A-Za-z_$][\w$]*\b/g;

  function highlightJava(code) {
    const src = String(code ?? "").replace(/\r\n/g, "\n");
    JAVA_TOKEN_RE.lastIndex = 0;
    let out = "";
    let lastIndex = 0;
    let match;

    while ((match = JAVA_TOKEN_RE.exec(src)) !== null) {
      if (match.index > lastIndex) {
        out += escapeHTML(src.slice(lastIndex, match.index));
      }
      const tok = match[0];
      const safe = escapeHTML(tok);
      const c0 = tok[0];

      if (c0 === "/") {
        out += `<span class="tok-com">${safe}</span>`;
      } else if (c0 === '"' || c0 === "'") {
        out += `<span class="tok-str">${safe}</span>`;
      } else if (c0 === "@") {
        out += `<span class="tok-ann">${safe}</span>`;
      } else if (c0 >= "0" && c0 <= "9") {
        out += `<span class="tok-num">${safe}</span>`;
      } else if (JAVA_KEYWORDS.has(tok)) {
        out += `<span class="tok-kw">${safe}</span>`;
      } else if (JAVA_PRIMITIVES.has(tok)) {
        out += `<span class="tok-prim">${safe}</span>`;
      } else if (/^[A-Z][A-Za-z0-9]*$/.test(tok)) {
        out += `<span class="tok-type">${safe}</span>`;
      } else {
        out += safe;
      }

      lastIndex = JAVA_TOKEN_RE.lastIndex;
    }

    if (lastIndex < src.length) {
      out += escapeHTML(src.slice(lastIndex));
    }
    return out;
  }

  window.highlightJava = highlightJava;

  function renderCodeBlock(code, { label = "Java" } = {}) {
    if (!code) return "";
    return `
      <div class="code-block">
        <div class="code-block-head">
          <span class="code-block-label">${escapeHTML(label)}</span>
          <button type="button" class="code-copy-btn">Sao chép</button>
        </div>
        <pre tabindex="0"><code class="lang-java">${highlightJava(code)}</code></pre>
      </div>
    `;
  }

  async function copyTextSafe(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {}
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;inset:-9999px;opacity:0;";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  // ==================== UML DIAGRAM RENDERING + LIGHTBOX ====================
  function getDiagramEntry(id) {
    if (!id) return null;
    if (Object.prototype.hasOwnProperty.call(DIAGRAMS, id)) {
      const d = DIAGRAMS[id];
      if (d && typeof d === "object") return d;
      if (typeof d === "string") return { title: "Sơ đồ lớp UML", caption: "", svg: d };
    }
    return null;
  }

  function renderDiagramBox(id, { clickableStage = true } = {}) {
    if (!id) return "";
    const entry = getDiagramEntry(id);
    if (entry && entry.svg) {
      const title = entry.title || "Sơ đồ lớp UML";
      const caption = entry.caption || "";
      return `
        <div class="diagram-box">
          <div class="diagram-box-head">
            <span class="diagram-box-title">${escapeHTML(title)}</span>
            <button type="button" class="btn btn-ghost btn-sm" data-zoom-diagram="${escapeHTML(id)}">⤢ Phóng to</button>
          </div>
          <div class="diagram-stage-wrap${clickableStage ? " is-zoomable" : ""}"${clickableStage ? ` data-zoom-diagram="${escapeHTML(id)}"` : ""}>
            ${entry.svg}
          </div>
          ${caption ? `<p class="diagram-box-caption">${escapeHTML(caption)}</p>` : ""}
        </div>
      `;
    }
    if (typeof window.renderOOPDiagram === "function") {
      const raw = window.renderOOPDiagram(id);
      if (!raw) return "";
      return `
        <div class="diagram-box">
          <div class="diagram-box-head">
            <span class="diagram-box-title">Sơ đồ lớp UML</span>
            <button type="button" class="btn btn-ghost btn-sm" data-zoom-diagram="${escapeHTML(id)}">⤢ Phóng to</button>
          </div>
          <div class="diagram-stage-wrap${clickableStage ? " is-zoomable" : ""}"${clickableStage ? ` data-zoom-diagram="${escapeHTML(id)}"` : ""}>
            ${raw}
          </div>
        </div>
      `;
    }
    return "";
  }

  function renderContextContent(ctx) {
    if (!ctx) return "";
    const parts = [];
    if (ctx.note) {
      parts.push(`<div class="callout callout-note"><p>${formatInline(ctx.note)}</p></div>`);
    }
    const diagId = ctx.diagram || (getDiagramEntry(ctx.id) ? ctx.id : null);
    if (diagId) {
      parts.push(renderDiagramBox(diagId, { clickableStage: true }));
    }
    if (Array.isArray(ctx.files) && ctx.files.length) {
      ctx.files.forEach((f) => {
        parts.push(renderCodeBlock(f.code, { label: f.name || f.filename || "Java" }));
      });
    } else if (ctx.code) {
      parts.push(renderCodeBlock(ctx.code, { label: ctx.title || "Java" }));
    }
    return parts.join("");
  }

  let lightboxZoom = 100;

  function applyLightboxZoom() {
    const stage = $("#lightbox-stage");
    const resetBtn = $("#lightbox-zoom-reset");
    if (!stage || !resetBtn) return;
    stage.style.width = `${lightboxZoom}%`;
    resetBtn.textContent = `${lightboxZoom}%`;
  }

  function openDiagramLightbox(id) {
    const dialog = $("#diagram-lightbox");
    if (!dialog) return;
    const entry = getDiagramEntry(id);
    const svgHTML = entry?.svg || (typeof window.renderOOPDiagram === "function" ? window.renderOOPDiagram(id) : "");
    if (!svgHTML) return;

    $("#lightbox-title").textContent = entry?.title || "Sơ đồ lớp UML";
    $("#lightbox-caption").textContent = entry?.caption || "";
    $("#lightbox-stage").innerHTML = svgHTML;
    lightboxZoom = 100;
    applyLightboxZoom();
    dialog.showModal();
  }

  // ==================== LOCALSTORAGE STATE (HUB COMPATIBLE) ====================
  function createEmptyState() {
    return {
      mcq: {},
      qa: {},
      exams: [],
      rubrics: {},
      lastLessonId: LESSONS[0]?.id || "l-01"
    };
  }

  function sanitizeState(parsed) {
    const base = createEmptyState();
    if (!parsed || typeof parsed !== "object") return base;
    if (parsed.mcq && typeof parsed.mcq === "object") base.mcq = parsed.mcq;
    if (parsed.qa && typeof parsed.qa === "object") base.qa = parsed.qa;
    if (Array.isArray(parsed.exams)) base.exams = parsed.exams;
    if (parsed.rubrics && typeof parsed.rubrics === "object") base.rubrics = parsed.rubrics;
    if (typeof parsed.lastLessonId === "string" && parsed.lastLessonId) {
      base.lastLessonId = parsed.lastLessonId;
    }
    return base;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyState();
      return sanitizeState(JSON.parse(raw));
    } catch {
      return createEmptyState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    updateGlobalProgressUI();
  }

  function getMcqRec(id) {
    const rec = state.mcq[String(id)];
    return {
      mastered: Boolean(rec?.mastered),
      wrong: Number(rec?.wrong) || 0,
      right: Number(rec?.right) || 0,
      starred: Boolean(rec?.starred)
    };
  }

  function updateMcqRec(id, patch) {
    const key = String(id);
    const cur = getMcqRec(id);
    state.mcq[key] = { ...cur, ...patch };
    saveState();
  }

  function isLessonMastered(lessonId) {
    return state.qa[String(lessonId)] === "mastered";
  }

  function isExamDone(examId) {
    return state.qa[String(examId)] === "mastered";
  }

  function getExamRubric(examId) {
    const r = state.rubrics[String(examId)];
    return r && typeof r === "object" ? r : {};
  }

  // ==================== GLOBAL PROGRESS UI ====================
  function computeProgressStats() {
    const lessonsDone = LESSONS.filter((l) => isLessonMastered(l.id)).length;
    const mcqMastered = MCQ.filter((q) => getMcqRec(q.id).mastered).length;
    const mcqWrong = MCQ.filter((q) => {
      const r = getMcqRec(q.id);
      return r.wrong > 0 && !r.mastered;
    }).length;
    const qaMastered = QA.filter((it) => state.qa[String(it.id)] === "mastered").length;
    const examsDone = EXAMS.filter((ex) => isExamDone(ex.id)).length;
    const totalDone = lessonsDone + mcqMastered + qaMastered + examsDone;
    const bestScore = state.exams.length
      ? Math.max(...state.exams.map((e) => Number(e.score) || 0))
      : null;

    return {
      lessonsDone,
      mcqMastered,
      mcqWrong,
      qaMastered,
      examsDone,
      qaAndExamsDone: qaMastered + examsDone,
      qaAndExamsTotal: TOTAL_QA + TOTAL_EXAMS,
      totalDone,
      bestScore
    };
  }

  function updateGlobalProgressUI() {
    const s = computeProgressStats();
    const totalPct = TOTAL_ITEMS ? Math.round((s.totalDone / TOTAL_ITEMS) * 100) : 0;
    const lessonsPct = TOTAL_LESSONS ? Math.round((s.lessonsDone / TOTAL_LESSONS) * 100) : 0;
    const mcqPct = TOTAL_MCQ ? Math.round((s.mcqMastered / TOTAL_MCQ) * 100) : 0;
    const qaExPct = s.qaAndExamsTotal ? Math.round((s.qaAndExamsDone / s.qaAndExamsTotal) * 100) : 0;

    $("#header-progress-text").textContent = `${s.totalDone}/${TOTAL_ITEMS}`;
    $("#header-readiness").setAttribute("aria-label", `${s.totalDone} trên ${TOTAL_ITEMS} mục đã hoàn thành`);

    $("#dash-lessons-total").textContent = String(TOTAL_LESSONS);
    $("#dash-lessons-stat").textContent = `${s.lessonsDone} / ${TOTAL_LESSONS} đã học (${lessonsPct}%)`;
    $("#dash-lessons-progress").max = Math.max(1, TOTAL_LESSONS);
    $("#dash-lessons-progress").value = s.lessonsDone;
    $("#lessons-sidebar-count").textContent = `${s.lessonsDone}/${TOTAL_LESSONS}`;

    $("#dash-mcq-total").textContent = String(TOTAL_MCQ);
    $("#dash-mcq-stat").textContent = `${s.mcqMastered} / ${TOTAL_MCQ} đã thuộc (${mcqPct}%)`;
    $("#dash-mcq-progress").max = Math.max(1, TOTAL_MCQ);
    $("#dash-mcq-progress").value = s.mcqMastered;

    $("#dash-qa-total").textContent = String(s.qaAndExamsTotal);
    $("#dash-qa-stat").textContent = `${s.qaAndExamsDone} / ${s.qaAndExamsTotal} hoàn thành (${qaExPct}%)`;
    $("#dash-qa-progress").max = Math.max(1, s.qaAndExamsTotal);
    $("#dash-qa-progress").value = s.qaAndExamsDone;

    $("#metric-mastered").textContent = `${totalPct}%`;
    $("#metric-wrong").textContent = String(s.mcqWrong);
    $("#metric-practicals").textContent = `${s.examsDone}/${TOTAL_EXAMS}`;
    $("#metric-best").textContent = s.bestScore !== null ? s.bestScore.toFixed(2) : "—";
    $("#qa-wrong-count").textContent = String(s.mcqWrong);

    const activeLesson = LESSONS.find((l) => l.id === currentLessonId) || LESSONS[0];
    if (activeLesson) {
      $("#qa-btn-continue-lesson").textContent = `Học tiếp Bài ${activeLesson.code} →`;
    }

    $("#practice-mode-summary").textContent = `${TOTAL_MCQ} câu · Đã thuộc ${s.mcqMastered}`;
  }

  // ==================== VIEW ROUTING ====================
  const VIEW_TITLES = {
    dashboard: "Tổng quan · CT176 Lập trình hướng đối tượng (Java)",
    lessons: "Bài học lý thuyết · CT176 Lập trình hướng đối tượng (Java)",
    practice: "Trắc nghiệm · CT176 Lập trình hướng đối tượng (Java)",
    exams: "Đề thực hành · CT176 Lập trình hướng đối tượng (Java)",
    flashcards: "Flashcard · CT176 Lập trình hướng đối tượng (Java)",
    handbook: "Sổ tay & Tra cứu · CT176 Lập trình hướng đối tượng (Java)"
  };

  let currentView = "dashboard";
  let currentLessonId = LESSONS.some((l) => l.id === state.lastLessonId)
    ? state.lastLessonId
    : LESSONS[0]?.id || "l-01";

  function switchView(viewName, { focusHeading = false } = {}) {
    if (!VIEW_TITLES[viewName]) return;
    currentView = viewName;

    $$(".view-panel").forEach((sec) => {
      sec.hidden = sec.id !== `view-${viewName}`;
    });
    $$(".nav-btn").forEach((btn) => {
      if (btn.dataset.view === viewName) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    const heading = $("#main-heading");
    heading.textContent = VIEW_TITLES[viewName];
    document.title = `${VIEW_TITLES[viewName]} · UniTU`;

    if (viewName === "dashboard") renderDashboard();
    else if (viewName === "lessons") renderLessonView();
    else if (viewName === "practice") renderPracticeView();
    else if (viewName === "exams") renderPracticalExamView();
    else if (viewName === "flashcards") renderFlashcardsView();
    else if (viewName === "handbook") renderHandbookSearch();

    window.scrollTo({ top: 0, behavior: "instant" });
    if (focusHeading) heading.focus();
  }

  // ==================== VIEW 1: TỔNG QUAN (DASHBOARD) ====================
  function renderDashboard() {
    updateGlobalProgressUI();

    $("#dash-lessons-inline").textContent = `${TOTAL_LESSONS} bài học lý thuyết`;
    $("#dash-mcq-inline").textContent = `${TOTAL_MCQ} câu trắc nghiệm`;
    $("#dash-exams-inline").textContent = `${TOTAL_EXAMS} đề thi thực hành`;
    $("#dash-qa-inline").textContent = `${TOTAL_QA} flashcard`;
    $("#dash-errata-inline").textContent = `${(HANDBOOK.errata || []).length} Errata JLS`;

    const chContainer = $("#dashboard-chapters");
    chContainer.innerHTML = CHAPTERS.map((ch) => {
      const chLessons = LESSONS.filter((l) => Number(l.chapter) === Number(ch.id));
      const chMcq = MCQ.filter((q) => Number(q.chapter) === Number(ch.id));
      const chQa = QA.filter((it) => Number(it.chapter) === Number(ch.id));
      const lDone = chLessons.filter((l) => isLessonMastered(l.id)).length;
      const mDone = chMcq.filter((q) => getMcqRec(q.id).mastered).length;
      const qDone = chQa.filter((it) => state.qa[String(it.id)] === "mastered").length;
      const total = chLessons.length + chMcq.length + chQa.length;
      const done = lDone + mDone + qDone;
      const firstLessonId = chLessons[0]?.id || LESSONS[0]?.id || "l-01";

      return `
        <div class="chapter-row">
          <span class="chapter-row-num">CĐ ${escapeHTML(ch.id)}</span>
          <div class="chapter-row-main">
            <h4 class="chapter-row-title">${escapeHTML(ch.title)}</h4>
            <div class="chapter-row-meta">
              <span>Bài học ${lDone}/${chLessons.length}</span>
              <span>Trắc nghiệm ${mDone}/${chMcq.length}</span>
              <span>Flashcard ${qDone}/${chQa.length}</span>
              <progress class="chapter-row-bar" value="${done}" max="${Math.max(1, total)}" aria-label="Tiến độ ${escapeHTML(ch.short)}"></progress>
            </div>
          </div>
          <div class="chapter-row-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-open-lesson="${escapeHTML(firstLessonId)}">Học bài</button>
            <button type="button" class="btn btn-ghost btn-sm" data-open-mcq-ch="${escapeHTML(ch.id)}">Trắc nghiệm</button>
            <button type="button" class="btn btn-ghost btn-sm" data-open-fc-ch="${escapeHTML(ch.id)}">Flashcard</button>
          </div>
        </div>
      `;
    }).join("");

    const setsContainer = $("#dashboard-sets");
    setsContainer.innerHTML = SETS.map((setObj) => {
      const setQs = MCQ.filter((q) => Number(q.set) === Number(setObj.id));
      const done = setQs.filter((q) => getMcqRec(q.id).mastered).length;
      const pct = setQs.length ? Math.round((done / setQs.length) * 100) : 0;
      const presetKey = Number(setObj.id) === 1 ? "set-cbcc" : "set-decuong";

      return `
        <article class="set-card">
          <div class="set-card-top">
            <span class="tag tag-primary">Bộ đề ${escapeHTML(setObj.id)} · ${setQs.length} câu</span>
            <span class="mono-stat">${done}/${setQs.length} (${pct}%)</span>
          </div>
          <h4 class="set-card-title">${escapeHTML(setObj.label || setObj.title || `Bộ đề ${setObj.id}`)}</h4>
          <p class="set-card-desc">${escapeHTML(setObj.desc || "")}</p>
          <progress value="${done}" max="${Math.max(1, setQs.length)}" aria-label="Tiến độ ${escapeHTML(setObj.label || "")}"></progress>
          <div class="set-card-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-open-mcq-set="${escapeHTML(setObj.id)}">Luyện tập</button>
            <button type="button" class="btn btn-ghost btn-sm" data-start-mock-preset="${presetKey}">Thi thử bộ này →</button>
          </div>
        </article>
      `;
    }).join("");
  }

  // ==================== VIEW 1B: BÀI HỌC LÝ THUYẾT (3-COLUMN DOCS) ====================
  function renderLessonSidebar() {
    const navList = $("#lesson-nav-list");
    const mobileSel = $("#lesson-mobile-select");

    navList.innerHTML = CHAPTERS.map((ch) => {
      const items = LESSONS.filter((l) => Number(l.chapter) === Number(ch.id));
      if (!items.length) return "";
      return `
        <div class="lesson-nav-group">
          <p class="lesson-nav-group-title">${escapeHTML(ch.short)}</p>
          ${items
            .map((l) => {
              const active = l.id === currentLessonId;
              const done = isLessonMastered(l.id);
              return `
                <button type="button" class="lesson-nav-btn${active ? " is-active" : ""}" data-select-lesson="${escapeHTML(l.id)}" aria-current="${active ? "true" : "false"}">
                  <span class="lesson-nav-code">${escapeHTML(l.code)}</span>
                  <span>${escapeHTML(l.title)}</span>
                  ${done ? `<span class="lesson-nav-check" aria-label="Đã học">✓</span>` : ""}
                </button>
              `;
            })
            .join("")}
        </div>
      `;
    }).join("");

    mobileSel.innerHTML = CHAPTERS.map((ch) => {
      const items = LESSONS.filter((l) => Number(l.chapter) === Number(ch.id));
      if (!items.length) return "";
      return `<optgroup label="${escapeHTML(ch.short)}: ${escapeHTML(ch.title)}">${items
        .map(
          (l) =>
            `<option value="${escapeHTML(l.id)}"${l.id === currentLessonId ? " selected" : ""}>Bài ${escapeHTML(l.code)} · ${escapeHTML(l.title)}${isLessonMastered(l.id) ? " ✓" : ""}</option>`
        )
        .join("")}</optgroup>`;
    }).join("");
  }

  function renderLessonBlock(block, tblCounter) {
    if (!block || typeof block !== "object") return "";
    if (block.type === "p") {
      return `<p>${formatInline(block.text)}</p>`;
    }
    if (block.type === "ul") {
      const items = Array.isArray(block.items) ? block.items : [];
      return `<ul>${items.map((it) => `<li>${formatInline(it)}</li>`).join("")}</ul>`;
    }
    if (block.type === "ol") {
      const items = Array.isArray(block.items) ? block.items : [];
      return `<ol>${items.map((it) => `<li>${formatInline(it)}</li>`).join("")}</ol>`;
    }
    if (block.type === "code") {
      return renderCodeBlock(block.code, { label: block.filename || block.label || "Java" });
    }
    if (block.type === "callout") {
      const k = String(block.kind || "note").toLowerCase();
      const clsMap = {
        tip: "callout-tip",
        warn: "callout-warning",
        warning: "callout-warning",
        errata: "callout-caution",
        caution: "callout-caution",
        note: "callout-note"
      };
      const defaultTitles = {
        tip: "Mẹo ghi nhớ & phòng thi",
        warn: "Lưu ý dễ nhầm",
        warning: "Lưu ý dễ nhầm",
        errata: "Errata / Bẫy JLS",
        caution: "Cảnh báo",
        note: "Ghi chú"
      };
      const cls = clsMap[k] || "callout-note";
      const title = block.title || defaultTitles[k] || "Ghi chú";
      return `<div class="callout ${cls}"><p class="callout-title">${formatInline(title)}</p><p>${formatInline(block.text)}</p></div>`;
    }
    if (block.type === "table") {
      return renderResponsiveTableHTML(block, `lesson-${tblCounter.count++}`);
    }
    if (block.type === "diagram") {
      return renderDiagramBox(block.diagram || block.id, { clickableStage: true });
    }
    return "";
  }

  function renderLessonView() {
    const lesson = LESSONS.find((l) => l.id === currentLessonId) || LESSONS[0];
    if (!lesson) {
      $("#lesson-title").textContent = "Chưa có dữ liệu bài học";
      $("#lesson-summary").textContent = "";
      $("#lesson-body").innerHTML = `<p class="muted-text">Vui lòng kiểm tra file data/lessons.js.</p>`;
      return;
    }

    currentLessonId = lesson.id;
    if (state.lastLessonId !== lesson.id) {
      state.lastLessonId = lesson.id;
      saveState();
    }

    renderLessonSidebar();

    const done = isLessonMastered(lesson.id);
    const prCh = lesson.practiceChapter || lesson.chapter;

    $("#lesson-code-tag").textContent = `Bài ${lesson.code}`;
    $("#lesson-chapter-tag").textContent = getChapterShort(lesson.chapter);
    $("#lesson-read-tag").textContent = `${lesson.readMin || 5} phút đọc`;
    $("#lesson-done-badge").hidden = !done;
    $("#lesson-title").textContent = lesson.title;
    $("#lesson-summary").innerHTML = formatInline(lesson.summary || "");

    const masterBtn = $("#lesson-toggle-master-btn");
    masterBtn.setAttribute("aria-pressed", String(done));
    masterBtn.textContent = done ? "✓ Đã học xong bài này" : "✓ Đánh dấu đã học xong";

    const goMcqBtn = $("#lesson-go-mcq-btn");
    goMcqBtn.textContent = `Luyện trắc nghiệm Chương ${prCh} →`;
    goMcqBtn.dataset.chapter = String(prCh);

    const goFcBtn = $("#lesson-go-fc-btn");
    goFcBtn.textContent = `Lật Flashcard Chương ${prCh} →`;
    goFcBtn.dataset.chapter = String(prCh);

    $("#lesson-footer-mcq-btn").dataset.chapter = String(prCh);
    $("#lesson-footer-fc-btn").dataset.chapter = String(prCh);

    const diagWrap = $("#lesson-diagram");
    if (lesson.diagram) {
      diagWrap.hidden = false;
      diagWrap.innerHTML = renderDiagramBox(lesson.diagram, { clickableStage: true });
    } else {
      diagWrap.hidden = true;
      diagWrap.innerHTML = "";
    }

    // Render sections & collect right-rail TOC
    const toc = [];
    const tblCounter = { count: 1 };
    const sections = Array.isArray(lesson.sections) ? lesson.sections : [];
    $("#lesson-body").innerHTML = sections
      .map((sec, sIdx) => {
        const secId = slugify(sec.heading || `muc-${sIdx + 1}`, sIdx + 1);
        toc.push({ id: secId, heading: sec.heading || `Mục ${sIdx + 1}` });
        const blocksHTML = (Array.isArray(sec.blocks) ? sec.blocks : [])
          .map((b) => renderLessonBlock(b, tblCounter))
          .join("");
        return `<section aria-labelledby="${secId}"><h2 id="${secId}">${formatInline(sec.heading || "")}</h2>${blocksHTML}</section>`;
      })
      .join("");

    // Key Takeaways
    const takeaways = Array.isArray(lesson.keyTakeaways) ? lesson.keyTakeaways : [];
    const tkBox = $("#lesson-takeaways");
    if (takeaways.length) {
      tkBox.hidden = false;
      $("#lesson-takeaways-list").innerHTML = takeaways.map((t) => `<li>${formatInline(t)}</li>`).join("");
    } else {
      tkBox.hidden = true;
      $("#lesson-takeaways-list").innerHTML = "";
    }

    // Right sticky TOC rail
    const tocRail = $("#lesson-toc");
    const tocList = $("#lesson-toc-list");
    if (toc.length >= 2) {
      tocRail.hidden = false;
      tocList.innerHTML = toc
        .map((t) => `<li><a href="#${escapeHTML(t.id)}">${formatInline(t.heading)}</a></li>`)
        .join("");
    } else {
      tocRail.hidden = true;
      tocList.innerHTML = "";
    }

    const idx = LESSONS.findIndex((l) => l.id === lesson.id);
    const prevBtn = $("#lesson-prev-btn");
    const nextBtn = $("#lesson-next-btn");
    prevBtn.disabled = idx <= 0;
    nextBtn.disabled = idx < 0 || idx >= LESSONS.length - 1;
    prevBtn.textContent = idx > 0 ? `← Bài ${LESSONS[idx - 1].code}` : "← Bài trước";
    nextBtn.textContent = idx >= 0 && idx < LESSONS.length - 1 ? `Bài ${LESSONS[idx + 1].code} →` : "Bài tiếp theo →";
  }

  // ==================== VIEW 2: TRẮC NGHIỆM (LUYỆN TẬP + THI THỬ) ====================
  let practiceSubMode = "study"; // "study" | "exam"

  const study = {
    scope: "all",
    shuffleQ: false,
    shuffleOpt: true,
    autoNext: false,
    list: [],
    index: 0,
    sessionAnswers: new Map(), // qId -> { chosenOrigIdx, isCorrect, revealed }
    optionMaps: new Map(), // qId -> array of orig indices in displayed order
    autoNextTimer: null
  };

  function setPracticeSubMode(mode) {
    practiceSubMode = mode === "exam" ? "exam" : "study";
    $("#practice-mode-study").setAttribute("aria-pressed", String(practiceSubMode === "study"));
    $("#practice-mode-exam").setAttribute("aria-pressed", String(practiceSubMode === "exam"));
    $("#practice-study-panel").hidden = practiceSubMode !== "study";
    $("#practice-exam-panel").hidden = practiceSubMode !== "exam";

    if (practiceSubMode === "study") {
      renderStudyQuestion();
    } else {
      renderMockHistory();
    }
  }

  function renderPracticeView() {
    setPracticeSubMode(practiceSubMode);
  }

  function filterMcqByScope(scope) {
    if (scope === "all") return MCQ.slice();
    if (scope === "unmastered") return MCQ.filter((q) => !getMcqRec(q.id).mastered);
    if (scope === "wrong") return MCQ.filter((q) => getMcqRec(q.id).wrong > 0 && !getMcqRec(q.id).mastered);
    if (scope === "starred") return MCQ.filter((q) => getMcqRec(q.id).starred);
    if (scope === "errata") return MCQ.filter((q) => Boolean(q.errata));
    if (scope === "with-code") return MCQ.filter((q) => Boolean(q.code));
    if (scope === "with-context") return MCQ.filter((q) => Boolean(q.context));
    if (scope.startsWith("ctx:")) {
      const ctxId = scope.slice(4);
      return MCQ.filter((q) => q.context === ctxId);
    }
    if (scope.startsWith("set:")) {
      const sid = Number(scope.slice(4));
      return MCQ.filter((q) => Number(q.set) === sid);
    }
    if (scope.startsWith("ch:")) {
      const cid = Number(scope.slice(3));
      return MCQ.filter((q) => Number(q.chapter) === cid);
    }
    return MCQ.slice();
  }

  function buildOptionOrder(q, shouldShuffle) {
    const indices = (q.options || []).map((_, idx) => idx);
    if (!shouldShuffle || q.keepOrder) return indices;
    return shuffleArray(indices);
  }

  function rebuildStudyQueue({ jumpToId = null } = {}) {
    clearTimeout(study.autoNextTimer);
    let items = filterMcqByScope(study.scope);
    if (study.shuffleQ && jumpToId === null) {
      items = shuffleArray(items);
    }
    study.list = items;
    study.sessionAnswers.clear();
    study.optionMaps.clear();
    items.forEach((q) => {
      study.optionMaps.set(q.id, buildOptionOrder(q, study.shuffleOpt));
    });

    if (jumpToId !== null) {
      const foundIdx = items.findIndex((q) => String(q.id) === String(jumpToId));
      study.index = foundIdx >= 0 ? foundIdx : 0;
    } else {
      study.index = 0;
    }
    renderStudyQuestion();
  }

  function isShortOptionsGrid(options) {
    if (!Array.isArray(options) || options.length < 2) return false;
    return options.every((opt) => {
      const s = String(opt ?? "");
      return !s.includes("\n") && s.trim().length <= 44;
    });
  }

  function formatOptionContent(opt) {
    const s = String(opt ?? "");
    if (s.includes("\n")) {
      return `<pre class="opt-code"><code>${highlightJava(s)}</code></pre>`;
    }
    return formatInline(s);
  }

  function renderStudyQuestion() {
    const emptyEl = $("#practice-empty");
    const workspace = $("#practice-workspace");

    if (!study.list.length) {
      emptyEl.hidden = false;
      workspace.hidden = true;
      const msgs = {
        wrong: "Bạn không còn câu sai nào cần ôn lại — rất tốt!",
        starred: "Bạn chưa gắn sao câu hỏi nào.",
        unmastered: "Chúc mừng! Bạn đã đánh dấu thuộc toàn bộ câu trắc nghiệm."
      };
      $("#practice-empty-desc").textContent = msgs[study.scope] || "Không có câu hỏi nào khớp bộ lọc hiện tại.";
      return;
    }

    emptyEl.hidden = true;
    workspace.hidden = false;

    const q = study.list[study.index];
    const rec = getMcqRec(q.id);
    const ansState = study.sessionAnswers.get(q.id) || null;
    const correctOrigIdx = getAnswerIndex(q);
    const optOrder = study.optionMaps.get(q.id) || buildOptionOrder(q, false);

    $("#pq-orig").textContent = q.origLabel || `Câu ${q.id}`;
    $("#pq-chapter").textContent = getChapterShort(q.chapter);
    $("#pq-position").textContent = `${study.index + 1} / ${study.list.length}`;
    $("#pq-errata-badge").hidden = !q.errata;
    $("#pq-mastery-badge").hidden = !rec.mastered;

    const starBtn = $("#pq-star-btn");
    starBtn.setAttribute("aria-pressed", String(rec.starred));
    starBtn.querySelector(".star-glyph").textContent = rec.starred ? "★" : "☆";

    // Collapsible Context Code & UML Drawer
    const ctxDetails = $("#pq-context-disclosure");
    const ctx = getContextById(q.context);
    if (ctx) {
      ctxDetails.hidden = false;
      ctxDetails.open = false;
      $("#pq-context-summary").textContent = `Xem mã nguồn bối cảnh (${ctx.id === "ctx-cbcc" ? "CBCC / CBGD / GiangDay" : "LapTrinhVien / CongTyWeb"}) & UML`;
      $("#pq-context-body").innerHTML = renderContextContent(ctx);
    } else {
      ctxDetails.hidden = true;
      ctxDetails.open = false;
      $("#pq-context-body").innerHTML = "";
    }

    $("#pq-text").innerHTML = formatInline(q.q);

    const codeWrap = $("#pq-code");
    if (q.code) {
      codeWrap.hidden = false;
      codeWrap.innerHTML = renderCodeBlock(q.code, { label: "Java" });
    } else {
      codeWrap.hidden = true;
      codeWrap.innerHTML = "";
    }

    const diagWrap = $("#pq-diagram");
    if (q.diagram) {
      diagWrap.hidden = false;
      diagWrap.innerHTML = renderDiagramBox(q.diagram, { clickableStage: true });
    } else {
      diagWrap.hidden = true;
      diagWrap.innerHTML = "";
    }

    const optsEl = $("#pq-options");
    optsEl.classList.toggle("options-grid-2", isShortOptionsGrid(q.options));
    const letters = ["A", "B", "C", "D"];

    optsEl.innerHTML = optOrder
      .map((origIdx, dispIdx) => {
        const optText = q.options[origIdx] ?? "";
        let cls = "option-btn";
        let disabled = "";
        if (ansState) {
          disabled = " disabled";
          if (origIdx === correctOrigIdx) cls += " is-correct";
          else if (ansState.chosenOrigIdx === origIdx) cls += " is-wrong";
          else cls += " is-dimmed";
        }
        return `
          <button type="button" class="${cls}" data-opt-orig="${origIdx}" data-opt-disp="${dispIdx}"${disabled}>
            <span class="opt-letter">${letters[dispIdx] || dispIdx + 1}</span>
            <span class="opt-text">${formatOptionContent(optText)}</span>
          </button>
        `;
      })
      .join("");

    const fbBox = $("#pq-feedback");
    const errataNoteEl = $("#pq-errata-note");
    const noteEl = $("#pq-note");

    if (ansState) {
      const dispCorrectIdx = optOrder.indexOf(correctOrigIdx);
      const correctLetter = letters[dispCorrectIdx] || "";
      fbBox.hidden = false;
      fbBox.className = `feedback-box ${ansState.isCorrect ? "is-ok" : "is-err"}`;
      if (ansState.revealed) {
        $("#pq-feedback-title").textContent = `Đáp án đúng: ${correctLetter}`;
        $("#pq-feedback-detail").innerHTML = formatInline(q.options[correctOrigIdx] || "");
      } else if (ansState.isCorrect) {
        $("#pq-feedback-title").textContent = `✓ Chính xác! (${correctLetter})`;
        $("#pq-feedback-detail").textContent = "Đã ghi nhận câu này vào danh sách đã thuộc.";
      } else {
        $("#pq-feedback-title").textContent = `✗ Chưa đúng — Đáp án đúng là ${correctLetter}`;
        $("#pq-feedback-detail").innerHTML = formatInline(q.options[correctOrigIdx] || "");
      }

      if (typeof q.errata === "string" && q.errata.trim()) {
        errataNoteEl.hidden = false;
        errataNoteEl.innerHTML = `<p class="callout-title">⚠ Lưu ý Errata / Đặc tả JLS</p><p>${formatInline(q.errata)}</p>`;
      } else if (q.errata === true) {
        errataNoteEl.hidden = false;
        errataNoteEl.innerHTML = `<p class="callout-title">⚠ Câu có Errata / Bẫy JLS</p><p>Xem kỹ phần giải thích và đối chiếu mục <strong>Errata &amp; Bẫy JLS</strong> trong Sổ tay.</p>`;
      } else {
        errataNoteEl.hidden = true;
      }

      if (q.note) {
        noteEl.hidden = false;
        noteEl.innerHTML = `<p class="callout-title">Giải thích chi tiết</p><p>${formatInline(q.note)}</p>`;
      } else {
        noteEl.hidden = true;
      }
    } else {
      fbBox.hidden = true;
      errataNoteEl.hidden = true;
      noteEl.hidden = true;
    }

    $("#pq-prev-btn").disabled = study.index === 0;
    $("#pq-next-btn").disabled = study.index >= study.list.length - 1;
    $("#pq-reveal-btn").disabled = Boolean(ansState);
    $("#pq-master-toggle-btn").textContent = rec.mastered ? "Bỏ đánh dấu thuộc" : "Đánh dấu đã thuộc";

    renderStudyPalette();
  }

  function renderStudyPalette() {
    let okCount = 0;
    let errCount = 0;
    study.sessionAnswers.forEach((v) => {
      if (v.isCorrect) okCount++;
      else errCount++;
    });

    $("#ps-correct").textContent = String(okCount);
    $("#ps-wrong").textContent = String(errCount);
    $("#ps-left").textContent = String(Math.max(0, study.list.length - study.sessionAnswers.size));

    const pal = $("#practice-palette");
    pal.innerHTML = study.list
      .map((q, idx) => {
        const rec = getMcqRec(q.id);
        const ans = study.sessionAnswers.get(q.id);
        const classes = ["pal-btn"];
        if (idx === study.index) classes.push("is-current");
        else if (ans) classes.push(ans.isCorrect ? "is-ok" : "is-err");
        else if (rec.mastered) classes.push("is-ok");
        if (rec.starred) classes.push("is-starred");
        return `<button type="button" class="${classes.join(" ")}" data-pal-idx="${idx}" aria-label="Câu ${idx + 1}">${idx + 1}</button>`;
      })
      .join("");
  }

  function answerStudyQuestion(origIdx) {
    const q = study.list[study.index];
    if (!q || study.sessionAnswers.has(q.id)) return;

    const correctIdx = getAnswerIndex(q);
    const isCorrect = origIdx === correctIdx;
    study.sessionAnswers.set(q.id, { chosenOrigIdx: origIdx, isCorrect, revealed: false });

    const rec = getMcqRec(q.id);
    if (isCorrect) {
      updateMcqRec(q.id, { right: rec.right + 1, mastered: true });
      window.UniTU?.announce("Chính xác.");
    } else {
      updateMcqRec(q.id, { wrong: rec.wrong + 1, mastered: false });
      window.UniTU?.announce("Chưa đúng.");
    }

    renderStudyQuestion();

    if (isCorrect && study.autoNext && study.index < study.list.length - 1) {
      clearTimeout(study.autoNextTimer);
      study.autoNextTimer = setTimeout(() => {
        if (currentView === "practice" && practiceSubMode === "study" && study.index < study.list.length - 1) {
          study.index++;
          renderStudyQuestion();
        }
      }, 650);
    }
  }

  function revealStudyAnswer() {
    const q = study.list[study.index];
    if (!q || study.sessionAnswers.has(q.id)) return;
    study.sessionAnswers.set(q.id, { chosenOrigIdx: -1, isCorrect: false, revealed: true });
    renderStudyQuestion();
  }

  // ==================== MOCK EXAM (THANG 10) ====================
  const mock = {
    active: false,
    paused: false,
    timerId: null,
    totalSec: 2400,
    remainSec: 2400,
    scopeLabel: "",
    items: [], // { q, optOrder }
    answers: new Map(), // index -> chosenOrigIdx
    flagged: new Set(),
    index: 0,
    lastResult: null,
    resFilter: "all"
  };

  function getMockPresetConfig(preset) {
    if (preset === "set-cbcc") {
      return {
        label: "29 câu · BT Lý thuyết CBCC",
        durationMin: 25,
        pool: MCQ.filter((q) => Number(q.set) === 1),
        limit: 29
      };
    }
    if (preset === "set-decuong") {
      return {
        label: "50 câu · Đề cương OOP Java",
        durationMin: 40,
        pool: MCQ.filter((q) => Number(q.set) === 2),
        limit: 50
      };
    }
    if (preset === "mixed-30") {
      return {
        label: "30 câu · Tổng hợp 6 chuyên đề",
        durationMin: 25,
        pool: MCQ.slice(),
        limit: 30,
        balanced: true
      };
    }
    return {
      label: `${TOTAL_MCQ} câu · Toàn bộ ngân hàng`,
      durationMin: 60,
      pool: MCQ.slice(),
      limit: TOTAL_MCQ
    };
  }

  function pickBalancedQuestions(pool, limit) {
    const byCh = new Map();
    pool.forEach((q) => {
      const k = String(q.chapter);
      if (!byCh.has(k)) byCh.set(k, []);
      byCh.get(k).push(q);
    });
    const picked = [];
    const perCh = Math.max(1, Math.floor(limit / Math.max(1, byCh.size)));
    const leftovers = [];
    byCh.forEach((arr) => {
      const s = shuffleArray(arr);
      picked.push(...s.slice(0, perCh));
      leftovers.push(...s.slice(perCh));
    });
    if (picked.length < limit) {
      picked.push(...shuffleArray(leftovers).slice(0, limit - picked.length));
    }
    return picked.slice(0, limit);
  }

  function renderMockHistory() {
    const list = state.exams || [];
    const emptyEl = $("#mock-history-empty");
    const wrapEl = $("#mock-history-wrap");
    const tbody = $("#mock-history-body");

    if (!list.length) {
      emptyEl.hidden = false;
      wrapEl.hidden = true;
      tbody.innerHTML = "";
      return;
    }
    emptyEl.hidden = true;
    wrapEl.hidden = false;

    tbody.innerHTML = list
      .slice(0, 12)
      .map((rec) => {
        const sc = Number(rec.score) || 0;
        const cls = sc >= 8 ? "tag-mastered" : sc >= 5 ? "tag-warn" : "tag-err";
        return `
          <tr>
            <th scope="row">${escapeHTML(formatDateShort(rec.date))}</th>
            <td>${escapeHTML(rec.scopeLabel || `${rec.total} câu`)}</td>
            <td>${escapeHTML(rec.correct)}/${escapeHTML(rec.total)}</td>
            <td><span class="tag ${cls}">${sc.toFixed(2)}</span></td>
          </tr>
        `;
      })
      .join("");
  }

  function showMockScreen(screen) {
    $("#mock-setup-screen").hidden = screen !== "setup";
    $("#mock-active-screen").hidden = screen !== "active";
    $("#mock-result-screen").hidden = screen !== "result";
  }

  function stopMockTimer() {
    if (mock.timerId) {
      clearInterval(mock.timerId);
      mock.timerId = null;
    }
  }

  function updateMockTimerDisplay() {
    const el = $("#mock-timer");
    el.textContent = formatTime(mock.remainSec);
    el.classList.toggle("is-low", mock.remainSec <= 300);
  }

  function startMockTimer() {
    stopMockTimer();
    mock.timerId = setInterval(() => {
      if (mock.paused || !mock.active) return;
      mock.remainSec--;
      updateMockTimerDisplay();
      if (mock.remainSec <= 0) {
        submitMockExam(true);
      }
    }, 1000);
  }

  function startMockExam(overridePreset = null) {
    if (overridePreset) {
      const radio = document.querySelector(`input[name="mock-preset"][value="${overridePreset}"]`);
      if (radio) radio.checked = true;
    }
    const chosen = document.querySelector('input[name="mock-preset"]:checked')?.value || "set-decuong";
    const cfg = getMockPresetConfig(chosen);
    const shuffleQ = $("#mock-shuffle-q").checked;
    const shuffleOpt = $("#mock-shuffle-opt").checked;

    let selected = cfg.balanced ? pickBalancedQuestions(cfg.pool, cfg.limit) : cfg.pool.slice(0, cfg.limit);
    if (shuffleQ) selected = shuffleArray(selected);
    if (!selected.length) return;

    mock.active = true;
    mock.paused = false;
    mock.scopeLabel = cfg.label;
    mock.totalSec = cfg.durationMin * 60;
    mock.remainSec = mock.totalSec;
    mock.items = selected.map((q) => ({ q, optOrder: buildOptionOrder(q, shuffleOpt) }));
    mock.answers.clear();
    mock.flagged.clear();
    mock.index = 0;

    $("#mock-hud-title").textContent = cfg.label;
    $("#mock-pause-btn").textContent = "Tạm dừng";
    updateMockTimerDisplay();
    showMockScreen("active");
    renderMockQuestion();
    startMockTimer();
  }

  function renderMockQuestion() {
    const item = mock.items[mock.index];
    if (!item) return;
    const { q, optOrder } = item;
    const chosenOrig = mock.answers.has(mock.index) ? mock.answers.get(mock.index) : null;
    const isFlagged = mock.flagged.has(mock.index);

    $("#mock-hud-answered").textContent = `Đã chọn: ${mock.answers.size} / ${mock.items.length}`;
    $("#mq-index").textContent = `Câu ${mock.index + 1} / ${mock.items.length}`;
    $("#mq-chapter").textContent = getChapterShort(q.chapter);
    $("#mq-orig").textContent = q.origLabel || `Câu ${q.id}`;
    $("#mq-flag-btn").setAttribute("aria-pressed", String(isFlagged));

    const ctxDetails = $("#mq-context-disclosure");
    const ctx = getContextById(q.context);
    if (ctx) {
      ctxDetails.hidden = false;
      ctxDetails.open = false;
      $("#mq-context-summary").textContent = `Xem mã nguồn bối cảnh (${ctx.id === "ctx-cbcc" ? "CBCC / CBGD / GiangDay" : "LapTrinhVien / CongTyWeb"}) & UML`;
      $("#mq-context-body").innerHTML = renderContextContent(ctx);
    } else {
      ctxDetails.hidden = true;
      ctxDetails.open = false;
      $("#mq-context-body").innerHTML = "";
    }

    $("#mq-text").innerHTML = formatInline(q.q);

    const codeWrap = $("#mq-code");
    if (q.code) {
      codeWrap.hidden = false;
      codeWrap.innerHTML = renderCodeBlock(q.code, { label: "Java" });
    } else {
      codeWrap.hidden = true;
      codeWrap.innerHTML = "";
    }

    const diagWrap = $("#mq-diagram");
    if (q.diagram) {
      diagWrap.hidden = false;
      diagWrap.innerHTML = renderDiagramBox(q.diagram, { clickableStage: true });
    } else {
      diagWrap.hidden = true;
      diagWrap.innerHTML = "";
    }

    const optsEl = $("#mq-options");
    optsEl.classList.toggle("options-grid-2", isShortOptionsGrid(q.options));
    const letters = ["A", "B", "C", "D"];

    optsEl.innerHTML = optOrder
      .map((origIdx, dispIdx) => {
        const selected = chosenOrig === origIdx;
        return `
          <button type="button" role="radio" aria-checked="${selected}" class="option-btn${selected ? " is-selected" : ""}" data-mock-orig="${origIdx}">
            <span class="opt-letter">${letters[dispIdx] || dispIdx + 1}</span>
            <span class="opt-text">${formatOptionContent(q.options[origIdx] ?? "")}</span>
          </button>
        `;
      })
      .join("");

    if (chosenOrig !== null) {
      const disp = optOrder.indexOf(chosenOrig);
      $("#mq-status-text").textContent = `Đã chọn đáp án ${letters[disp] || ""}`;
    } else {
      $("#mq-status-text").textContent = "Chưa chọn đáp án";
    }

    $("#mq-prev-btn").disabled = mock.index === 0;
    $("#mq-next-btn").disabled = mock.index >= mock.items.length - 1;

    const pal = $("#mock-palette");
    pal.innerHTML = mock.items
      .map((_, idx) => {
        const classes = ["pal-btn"];
        if (idx === mock.index) classes.push("is-current");
        else if (mock.answers.has(idx)) classes.push("is-answered");
        if (mock.flagged.has(idx)) classes.push("is-flagged");
        return `<button type="button" class="${classes.join(" ")}" data-mock-pal="${idx}" aria-label="Câu ${idx + 1}">${idx + 1}</button>`;
      })
      .join("");
  }

  function submitMockExam(isTimeout = false) {
    stopMockTimer();
    mock.active = false;
    mock.paused = false;

    const total = mock.items.length;
    let correct = 0;
    const wrongIds = [];
    const chStats = new Map();

    const details = mock.items.map((item, idx) => {
      const { q, optOrder } = item;
      const correctOrig = getAnswerIndex(q);
      const chosenOrig = mock.answers.has(idx) ? mock.answers.get(idx) : null;
      const isCorrect = chosenOrig === correctOrig;
      const isFlagged = mock.flagged.has(idx);

      const chKey = String(q.chapter);
      if (!chStats.has(chKey)) chStats.set(chKey, { total: 0, correct: 0 });
      const cs = chStats.get(chKey);
      cs.total++;

      const rec = getMcqRec(q.id);
      if (isCorrect) {
        correct++;
        cs.correct++;
        state.mcq[String(q.id)] = { ...rec, right: rec.right + 1, mastered: true };
      } else {
        wrongIds.push(q.id);
        state.mcq[String(q.id)] = { ...rec, wrong: rec.wrong + 1, mastered: false };
      }

      return { idx, q, optOrder, chosenOrig, correctOrig, isCorrect, isFlagged };
    });

    const score = total ? Math.round(((correct / total) * 10) * 100) / 100 : 0;
    const durationSec = Math.max(1, mock.totalSec - mock.remainSec);

    state.exams.unshift({
      date: new Date().toISOString(),
      total,
      correct,
      score,
      durationSec,
      scopeLabel: mock.scopeLabel
    });
    if (state.exams.length > 30) state.exams = state.exams.slice(0, 30);
    saveState();

    mock.lastResult = { total, correct, score, durationSec, isTimeout, chStats, details, wrongIds };
    mock.resFilter = "all";
    renderMockResult();
    showMockScreen("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderMockResult() {
    const r = mock.lastResult;
    if (!r) return;

    $("#res-score").textContent = r.score.toFixed(2);
    $("#res-score-bar").value = r.score;

    let verdict = "Cần ôn lại kỹ các chuyên đề nền tảng";
    if (r.score >= 9) verdict = "Xuất sắc — Sẵn sàng điểm A CT176!";
    else if (r.score >= 8) verdict = "Rất tốt — Nắm vững kiến thức Java OOP";
    else if (r.score >= 6.5) verdict = "Khá — Chú ý thêm các câu bẫy JLS & kế thừa";
    else if (r.score >= 5) verdict = "Đạt yêu cầu — Cần luyện thêm câu sai";
    if (r.isTimeout) verdict = `Hết giờ làm bài · ${verdict}`;

    $("#res-verdict").textContent = verdict;
    $("#res-meta").textContent = `Đúng ${r.correct}/${r.total} câu · Thời gian ${formatTime(r.durationSec)} · ${mock.scopeLabel}`;
    $("#res-practice-wrong-btn").disabled = r.wrongIds.length === 0;

    $("#res-breakdown").innerHTML = CHAPTERS.filter((ch) => r.chStats.has(String(ch.id)))
      .map((ch) => {
        const st = r.chStats.get(String(ch.id));
        const pct = st.total ? Math.round((st.correct / st.total) * 100) : 0;
        return `
          <div class="breakdown-row">
            <span><strong>${escapeHTML(ch.short)}:</strong> ${escapeHTML(ch.title)}</span>
            <progress value="${st.correct}" max="${st.total}" aria-label="Kết quả ${escapeHTML(ch.short)}"></progress>
            <span class="mono-stat">${st.correct}/${st.total} (${pct}%)</span>
          </div>
        `;
      })
      .join("");

    renderMockReviewList();
  }

  function renderMockReviewList() {
    const r = mock.lastResult;
    if (!r) return;
    const letters = ["A", "B", "C", "D"];

    $$("[data-res-filter]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.resFilter === mock.resFilter));
    });

    const filtered = r.details.filter((d) => {
      if (mock.resFilter === "wrong") return !d.isCorrect;
      if (mock.resFilter === "flagged") return d.isFlagged;
      return true;
    });

    const listEl = $("#res-review-list");
    if (!filtered.length) {
      listEl.innerHTML = `<p class="muted-text" style="padding:1rem 0">Không có câu nào trong bộ lọc này.</p>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((d) => {
        const chosenLetter = d.chosenOrig !== null ? letters[d.optOrder.indexOf(d.chosenOrig)] || "" : "Bỏ trống";
        const correctLetter = letters[d.optOrder.indexOf(d.correctOrig)] || "";
        return `
          <article class="review-item">
            <div class="review-item-head">
              <span class="tag ${d.isCorrect ? "tag-mastered" : "tag-err"}">${d.isCorrect ? "✓ Đúng" : "✗ Sai"} · Câu ${d.idx + 1}</span>
              <span class="tag">${escapeHTML(d.q.origLabel || `#${d.q.id}`)}</span>
              <span class="tag tag-subtle">${escapeHTML(getChapterShort(d.q.chapter))}</span>
              ${d.isFlagged ? `<span class="tag tag-warn">⚑ Gắn cờ</span>` : ""}
              ${d.q.errata ? `<span class="tag tag-warn">⚠ Errata</span>` : ""}
            </div>
            <p class="review-q">${formatInline(d.q.q)}</p>
            ${d.q.code ? renderCodeBlock(d.q.code, { label: "Java" }) : ""}
            <div class="review-answers">
              <div>Bạn chọn: <span class="${d.isCorrect ? "review-ans-ok" : "review-ans-err"}">${escapeHTML(chosenLetter)}${d.chosenOrig !== null ? `. ${formatInline(d.q.options[d.chosenOrig])}` : ""}</span></div>
              ${!d.isCorrect ? `<div>Đáp án đúng: <span class="review-ans-ok">${escapeHTML(correctLetter)}. ${formatInline(d.q.options[d.correctOrig])}</span></div>` : ""}
            </div>
            ${d.q.note ? `<div class="callout callout-note"><p>${formatInline(d.q.note)}</p></div>` : ""}
          </article>
        `;
      })
      .join("");
  }

  // ==================== VIEW 3: ĐỀ THỰC HÀNH (A4 EXAM PAPER) ====================
  let currentExamId = EXAMS[0]?.id || "exam-1";
  const practTimer = {
    running: false,
    remainSec: 3000,
    timerId: null
  };

  function stopPractTimer() {
    if (practTimer.timerId) {
      clearInterval(practTimer.timerId);
      practTimer.timerId = null;
    }
    practTimer.running = false;
    const btn = $("#pract-timer-start");
    if (btn) btn.textContent = "Bắt đầu bấm giờ";
  }

  function resetPractTimer(durationMin) {
    stopPractTimer();
    practTimer.remainSec = (Number(durationMin) || 50) * 60;
    const disp = $("#pract-timer-display");
    if (disp) {
      disp.textContent = formatTime(practTimer.remainSec);
      disp.classList.remove("is-low");
    }
  }

  function togglePractTimer() {
    const btn = $("#pract-timer-start");
    const disp = $("#pract-timer-display");
    if (practTimer.running) {
      stopPractTimer();
      return;
    }
    practTimer.running = true;
    btn.textContent = "Tạm dừng";
    practTimer.timerId = setInterval(() => {
      practTimer.remainSec = Math.max(0, practTimer.remainSec - 1);
      disp.textContent = formatTime(practTimer.remainSec);
      disp.classList.toggle("is-low", practTimer.remainSec <= 300);
      if (practTimer.remainSec <= 0) {
        stopPractTimer();
        window.UniTU?.announce("Đã hết thời gian làm đề thực hành.");
      }
    }, 1000);
  }

  function getExamShortPillLabel(ex, idx) {
    const code = ex.code || `Đề 0${idx + 1}`;
    const m = String(ex.title || "").match(/\(([^)]+)\)/);
    return m ? `${code} · ${m[1]}` : `${code} · ${ex.title}`;
  }

  function calcExamRubricScore(exam) {
    const checked = getExamRubric(exam.id);
    const itemsA = exam.partA?.items || [];
    const itemsB = exam.partB?.items || [];
    let earned = 0;
    let total = 0;
    [...itemsA, ...itemsB].forEach((it, idx) => {
      const key = it.id || `item-${idx}`;
      const pts = Number(it.points) || 0;
      total += pts;
      if (checked[key]) earned += pts;
    });
    return { earned, total: total || Number(exam.totalPoints) || 10 };
  }

  function updateExamRubricScoreUI(exam) {
    const { earned, total } = calcExamRubricScore(exam);
    $("#exam-rubric-score").textContent = `Tự chấm: ${earned.toFixed(1)} / ${total.toFixed(1)} điểm`;
    $("#exam-rubric-progress").max = total;
    $("#exam-rubric-progress").value = earned;
  }

  function renderPracticalExamView({ resetClock = false } = {}) {
    const exam = EXAMS.find((e) => e.id === currentExamId) || EXAMS[0];
    if (!exam) return;
    currentExamId = exam.id;

    // Switcher pills
    $("#exam-selector-buttons").innerHTML = EXAMS.map((ex, idx) => {
      const active = ex.id === exam.id;
      const done = isExamDone(ex.id);
      return `
        <button type="button" class="exam-pill" data-select-exam="${escapeHTML(ex.id)}" aria-pressed="${active}">
          <span>${escapeHTML(getExamShortPillLabel(ex, idx))}</span>
          ${done ? `<span class="exam-pill-done" aria-label="Đã làm xong">✓</span>` : ""}
        </button>
      `;
    }).join("");

    $("#exam-semester-tag").textContent = exam.semester || "CT176";
    $("#exam-duration-tag").textContent = `${exam.durationMin || 50} phút`;
    $("#exam-points-tag").textContent = `${Number(exam.totalPoints || 10).toFixed(1).replace(".", ",")} điểm`;
    $("#exam-active-title").textContent = `${exam.code ? `${exam.code}: ` : ""}${exam.title}`;
    $("#exam-relation-tag").textContent = exam.relation || "Java OOP";
    $("#exam-submit-note").textContent = exam.submitNote || "";

    if (resetClock || !practTimer.running) {
      resetPractTimer(exam.durationMin || 50);
    }

    const done = isExamDone(exam.id);
    const masterBtn = $("#exam-master-toggle");
    masterBtn.setAttribute("aria-pressed", String(done));
    masterBtn.textContent = done ? "✓ Đã làm xong đề này" : "✓ Đánh dấu đã làm xong";

    // UML Diagram
    $("#exam-diagram-box").innerHTML = renderDiagramBox(exam.diagram, { clickableStage: true });

    // Interactive Self-Grading Checklist (Phần A & Phần B)
    const checked = getExamRubric(exam.id);
    const renderPart = (part, prefix) => {
      if (!part) return "";
      const items = Array.isArray(part.items) ? part.items : [];
      const partTotal = items.reduce((acc, it) => acc + (Number(it.points) || 0), 0);
      const partEarned = items.reduce((acc, it, idx) => {
        const key = it.id || `${prefix}${idx + 1}`;
        return acc + (checked[key] ? Number(it.points) || 0 : 0);
      }, 0);

      return `
        <div class="rubric-part">
          <div class="rubric-part-head">
            <h3 class="rubric-part-title">${escapeHTML(part.title || "")}</h3>
            <span class="mono-stat">${partEarned.toFixed(1)} / ${partTotal.toFixed(1)}đ</span>
          </div>
          <div class="rubric-list">
            ${items
              .map((it, idx) => {
                const key = it.id || `${prefix}${idx + 1}`;
                const isChecked = Boolean(checked[key]);
                return `
                  <label class="rubric-item${isChecked ? " is-checked" : ""}">
                    <input type="checkbox" data-rubric-exam="${escapeHTML(exam.id)}" data-rubric-item="${escapeHTML(key)}"${isChecked ? " checked" : ""}>
                    <span class="rubric-text">${formatInline(it.text)}</span>
                    <span class="rubric-pts">${Number(it.points).toFixed(1)}đ</span>
                  </label>
                `;
              })
              .join("")}
          </div>
        </div>
      `;
    };

    $("#exam-rubric-container").innerHTML = renderPart(exam.partA, "a") + renderPart(exam.partB, "b");
    updateExamRubricScoreUI(exam);

    // Hints & Pitfalls
    const hints = Array.isArray(exam.hints) ? exam.hints : exam.hints ? [exam.hints] : [];
    const pitfalls = Array.isArray(exam.pitfalls) ? exam.pitfalls : exam.pitfalls ? [exam.pitfalls] : [];
    $("#exam-hints-details").open = false;
    $("#exam-hints-body").innerHTML = `
      <div class="hints-grid">
        <div class="hints-col">
          <h4>Gợi ý cài đặt chuẩn</h4>
          <ul>${hints.map((h) => `<li>${formatInline(h)}</li>`).join("")}</ul>
        </div>
        <div class="hints-col hints-col-warn">
          <h4>Bẫy hay mất điểm</h4>
          <ul>${pitfalls.map((p) => `<li>${formatInline(p)}</li>`).join("")}</ul>
        </div>
      </div>
    `;

    // Solutions (2 .java files)
    const sols = Array.isArray(exam.solutions) ? exam.solutions : [];
    $("#exam-sol-count").textContent = String(sols.length);
    $("#exam-solutions-details").open = false;
    $("#exam-solutions-body").innerHTML = sols
      .map(
        (sol) => `
        <div class="solution-file">
          ${sol.summary ? `<p class="solution-file-summary">${formatInline(sol.summary)}</p>` : ""}
          ${renderCodeBlock(sol.code, { label: sol.filename || "Solution.java" })}
        </div>
      `
      )
      .join("");
  }

  // ==================== VIEW 4: FLASHCARD (60 QA) ====================
  const fc = {
    mode: "card", // "card" | "list"
    chapter: "all",
    type: "all",
    status: "all",
    shuffle: false,
    queue: [],
    index: 0,
    flipped: false
  };

  function statusLabelVN(st) {
    if (st === "mastered") return { text: "✓ Đã thuộc", cls: "tag-mastered" };
    if (st === "review") return { text: "↻ Hơi quên", cls: "tag-warn" };
    if (st === "again") return { text: "✗ Chưa nhớ", cls: "tag-err" };
    return { text: "Chưa học", cls: "tag-subtle" };
  }

  function rebuildFlashcardQueue({ jumpToId = null } = {}) {
    let items = QA.filter((it) => {
      if (fc.chapter !== "all" && String(it.chapter) !== fc.chapter) return false;
      if (fc.type !== "all" && it.type !== fc.type) return false;
      const st = state.qa[String(it.id)] || "new";
      if (fc.status === "unmastered" && st === "mastered") return false;
      if (fc.status === "review" && st !== "review" && st !== "again") return false;
      if (fc.status === "mastered" && st !== "mastered") return false;
      return true;
    });

    if (fc.shuffle && jumpToId === null) {
      items = shuffleArray(items);
    }

    fc.queue = items;
    fc.flipped = false;
    if (jumpToId !== null) {
      const idx = items.findIndex((it) => String(it.id) === String(jumpToId));
      fc.index = idx >= 0 ? idx : 0;
    } else {
      fc.index = 0;
    }
    $("#fc-queue-note").textContent = "";
    renderFlashcardsView();
  }

  function renderFlashcardsView() {
    $("#fc-mode-card").setAttribute("aria-pressed", String(fc.mode === "card"));
    $("#fc-mode-list").setAttribute("aria-pressed", String(fc.mode === "list"));

    const emptyEl = $("#fc-empty");
    const cardStage = $("#fc-card-stage");
    const listStage = $("#fc-list-stage");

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
      renderFlashcardList();
    }
  }

  function renderSingleFlashcard() {
    const item = fc.queue[fc.index];
    if (!item) return;

    const st = statusLabelVN(state.qa[String(item.id)]);
    const chShort = getChapterShort(item.chapter);

    $("#fc-counter").textContent = `Thẻ ${fc.index + 1} / ${fc.queue.length}`;
    $("#fc-progress").max = Math.max(1, fc.queue.length);
    $("#fc-progress").value = fc.index + 1;

    $("#fc-card-btn").setAttribute("aria-expanded", String(fc.flipped));
    $("#fc-card-num").textContent = item.type === "blank" ? `Điền khuyết · #${item.id}` : `Thẻ #${item.id}`;
    $("#fc-card-ch").textContent = chShort;
    $("#fc-card-ch-back").textContent = `${chShort} · #${item.id}`;

    const stTag = $("#fc-card-status-tag");
    stTag.textContent = st.text;
    stTag.className = `tag ${st.cls}`;

    $("#fc-front-text").innerHTML = formatInline(item.q);

    const codeWrap = $("#fc-front-code");
    if (item.code) {
      codeWrap.hidden = false;
      codeWrap.innerHTML = renderCodeBlock(item.code, { label: "Java" });
    } else {
      codeWrap.hidden = true;
      codeWrap.innerHTML = "";
    }

    const diagWrap = $("#fc-front-diagram");
    if (item.diagram) {
      diagWrap.hidden = false;
      diagWrap.innerHTML = renderDiagramBox(item.diagram, { clickableStage: false });
    } else {
      diagWrap.hidden = true;
      diagWrap.innerHTML = "";
    }

    $("#fc-back-text").innerHTML = formatInline(item.a);

    const fullEl = $("#fc-back-full");
    if (item.full) {
      fullEl.hidden = false;
      fullEl.innerHTML = `<strong>Câu đầy đủ:</strong> ${formatInline(item.full)}`;
    } else {
      fullEl.hidden = true;
      fullEl.innerHTML = "";
    }

    const noteEl = $("#fc-back-note");
    if (item.note) {
      noteEl.hidden = false;
      noteEl.innerHTML = `<p>${formatInline(item.note)}</p>`;
    } else {
      noteEl.hidden = true;
      noteEl.innerHTML = "";
    }

    $("#fc-prev-btn").disabled = fc.index === 0;
    $("#fc-next-btn").disabled = fc.index >= fc.queue.length - 1;
  }

  function rateFlashcard(rating) {
    const item = fc.queue[fc.index];
    if (!item) return;

    state.qa[String(item.id)] = rating;
    saveState();

    const note = $("#fc-queue-note");
    if (rating === "again") {
      const insertAt = Math.min(fc.queue.length, fc.index + 4);
      fc.queue.splice(insertAt, 0, item);
      note.textContent = "Đã xếp thẻ này lặp lại sau 3 thẻ.";
      window.UniTU?.announce("Đã xếp lặp lại thẻ sau 3 thẻ.");
    } else if (rating === "review") {
      note.textContent = "Đã đánh dấu cần ôn lại.";
      window.UniTU?.announce("Đã đánh dấu cần ôn lại.");
    } else {
      note.textContent = "Đã đánh dấu thuộc thẻ này.";
      window.UniTU?.announce("Đã đánh dấu thuộc.");
    }

    fc.flipped = false;
    if (fc.index < fc.queue.length - 1) {
      fc.index++;
    }
    renderSingleFlashcard();
  }

  function renderFlashcardList() {
    const container = $("#fc-accordion-items");
    const seen = new Set();
    const unique = fc.queue.filter((it) => {
      if (seen.has(it.id)) return false;
      seen.add(it.id);
      return true;
    });

    container.innerHTML = unique
      .map((item) => {
        const st = statusLabelVN(state.qa[String(item.id)]);
        const isMastered = state.qa[String(item.id)] === "mastered";
        return `
          <details>
            <summary>
              <span class="summary-tags">
                <span class="tag tag-primary">#${escapeHTML(item.id)}</span>
                ${item.type === "blank" ? `<span class="tag tag-warn">Điền khuyết</span>` : ""}
              </span>
              <span class="summary-text">${formatInline(item.q)}</span>
            </summary>
            <div class="details-body">
              ${item.code ? renderCodeBlock(item.code, { label: "Java" }) : ""}
              <p class="details-answer">⇒ ${formatInline(item.a)}</p>
              ${item.full ? `<p class="muted-text">Câu đầy đủ: ${formatInline(item.full)}</p>` : ""}
              ${item.note ? `<div class="callout callout-note"><p>${formatInline(item.note)}</p></div>` : ""}
              <div class="details-meta-row">
                <span class="tag ${st.cls}">${st.text} · ${escapeHTML(getChapterShort(item.chapter))}</span>
                <button type="button" class="btn btn-secondary btn-sm" data-qa-toggle="${escapeHTML(item.id)}">
                  ${isMastered ? "Bỏ đánh dấu thuộc" : "✓ Đánh dấu đã thuộc"}
                </button>
              </div>
            </div>
          </details>
        `;
      })
      .join("");

    const toggleBtn = document.querySelector('[commandfor="fc-accordion-items"]');
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
  }

  // ==================== VIEW 5: SỔ TAY (HANDBOOK) ====================
  const HB_TABS = ["search", "tables", "contexts", "errata"];
  const hbState = {
    tab: "search",
    shown: HANDBOOK_PAGE_SIZE,
    hits: []
  };

  function switchHandbookTab(tabName, { focusTab = false } = {}) {
    if (!HB_TABS.includes(tabName)) return;
    hbState.tab = tabName;

    HB_TABS.forEach((name) => {
      const tabBtn = $(`#hb-tab-${name}`);
      const panel = $(`#hb-panel-${name}`);
      const active = name === tabName;
      if (tabBtn) {
        tabBtn.setAttribute("aria-selected", String(active));
        tabBtn.tabIndex = active ? 0 : -1;
        if (active) {
          tabBtn.scrollIntoView?.({ block: "nearest", inline: "nearest" });
          if (focusTab) tabBtn.focus({ preventScroll: true });
        }
      }
      if (panel) {
        panel.hidden = active ? false : "until-found";
      }
    });
  }

  function renderResponsiveTableHTML(tbl, idx) {
    const headers = Array.isArray(tbl.headers) ? tbl.headers : [];
    const rows = Array.isArray(tbl.rows) ? tbl.rows : [];
    const capId = `hb-tbl-cap-${idx}`;
    const styleVars = headers
      .map((h, i) => `--label-${i + 1}:${JSON.stringify(String(h))}`)
      .join(";");

    const thead = `<thead><tr>${headers.map((h) => `<th scope="col">${formatInline(h)}</th>`).join("")}</tr></thead>`;
    const tbody = `<tbody>${rows
      .map((r) => {
        const cells = headers.map((_, ci) => {
          const val = formatInline(r[ci] ?? "");
          return ci === 0 ? `<th scope="row">${val}</th>` : `<td>${val}</td>`;
        });
        return `<tr>${cells.join("")}</tr>`;
      })
      .join("")}</tbody>`;

    return `
      <div class="table-card">
        ${tbl.title ? `<h3 class="table-card-title">${formatInline(tbl.title)}</h3>` : ""}
        ${tbl.caption && tbl.title ? `<p class="table-card-caption">${formatInline(tbl.caption)}</p>` : ""}
        <div class="table-wrapper" tabindex="0" role="region" aria-labelledby="${capId}">
          <table class="data-table" style="${escapeHTML(styleVars)}">
            <caption id="${capId}"${tbl.title ? ' class="visually-hidden"' : ""}>${escapeHTML(tbl.caption || tbl.title || `Bảng ${idx + 1}`)}</caption>
            ${thead}
            ${tbody}
          </table>
        </div>
        ${tbl.note ? `<p class="table-card-note">${formatInline(tbl.note)}</p>` : ""}
      </div>
    `;
  }

  function severityBadge(sev) {
    const s = String(sev || "").toLowerCase();
    if (s === "error" || s === "critical" || s === "high") return { text: "Lỗi đề gốc", cls: "tag-err" };
    if (s === "version") return { text: "Khác biệt Java / JLS", cls: "tag-primary" };
    return { text: "Bẫy dễ nhầm", cls: "tag-warn" };
  }

  function renderHandbookStatic() {
    // Sub-tab 2: Tables & Code Templates
    const tables = Array.isArray(HANDBOOK.tables) ? HANDBOOK.tables : [];
    $("#hb-tables-list").innerHTML = tables.map((t, i) => renderResponsiveTableHTML(t, i)).join("");

    const templates = Array.isArray(HANDBOOK.templates) ? HANDBOOK.templates : [];
    $("#hb-templates-list").innerHTML = templates
      .map(
        (tpl) => `
        <article class="template-card">
          <div class="template-card-head">
            <h3>${formatInline(tpl.title)}</h3>
            ${tpl.tag ? `<span class="tag tag-primary">${escapeHTML(tpl.tag)}</span>` : ""}
          </div>
          ${tpl.summary || tpl.desc ? `<p class="muted-text">${formatInline(tpl.summary || tpl.desc)}</p>` : ""}
          ${renderCodeBlock(tpl.code, { label: tpl.filename || "Java Template" })}
          ${
            Array.isArray(tpl.tips) && tpl.tips.length
              ? `<ul class="template-tips">${tpl.tips.map((t) => `<li>${formatInline(t)}</li>`).join("")}</ul>`
              : ""
          }
        </article>
      `
      )
      .join("");

    // Sub-tab 3: Contexts & UML
    const contexts = getContextsList();
    $("#hb-contexts-list").innerHTML = contexts
      .map((ctx) => {
        const count = MCQ.filter((q) => q.context === ctx.id).length;
        return `
          <article class="context-card">
            <div class="context-card-head">
              <div>
                <h3>${escapeHTML(ctx.title || ctx.id)}</h3>
                <span class="mono-stat">${count} câu trắc nghiệm liên kết trực tiếp</span>
              </div>
              ${
                count
                  ? `<button type="button" class="btn btn-secondary btn-sm" data-open-mcq-ctx="${escapeHTML(ctx.id)}">Luyện ${count} câu bối cảnh này →</button>`
                  : ""
              }
            </div>
            ${renderContextContent(ctx)}
          </article>
        `;
      })
      .join("");

    // Sub-tab 4: Errata & Sources
    const errata = Array.isArray(HANDBOOK.errata) ? HANDBOOK.errata : [];
    $("#hb-errata-count").textContent = String(errata.length);
    $("#hb-errata-list").innerHTML = errata
      .map((er, idx) => {
        const badge = severityBadge(er.severity);
        return `
          <article class="errata-card">
            <div class="errata-card-top">
              <span class="tag ${badge.cls}">${badge.text}</span>
              <span class="tag">#${escapeHTML(er.id || idx + 1)}</span>
              ${er.source ? `<span class="mono-stat">${escapeHTML(er.source)}</span>` : ""}
            </div>
            <h3>${formatInline(er.title)}</h3>
            <div class="errata-grid">
              <div class="errata-col">
                <span class="errata-col-label">Vấn đề / Bẫy trong tài liệu</span>
                ${formatInline(er.issue)}
              </div>
              <div class="errata-col errata-col-fix">
                <span class="errata-col-label">Đính chính &amp; Cách xử lý khi thi</span>
                ${formatInline(er.fix)}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    const sources = Array.isArray(HANDBOOK.sources) ? HANDBOOK.sources : [];
    $("#hb-sources-list").innerHTML = sources
      .map(
        (s) => `
        <div class="source-item">
          ${s.badge ? `<span class="tag tag-primary source-badge">${escapeHTML(s.badge)}</span>` : ""}
          <h4>${escapeHTML(s.title)}</h4>
          <p>${formatInline(s.detail)}</p>
        </div>
      `
      )
      .join("");
  }

  function renderHandbookSearch({ resetPage = true } = {}) {
    const q = normalizeVN($("#handbook-query").value);
    const srcFilter = $("#handbook-source").value;
    const chFilter = $("#handbook-chapter").value;
    const hits = [];

    if (srcFilter === "all" || srcFilter === "lessons") {
      LESSONS.forEach((l) => {
        if (chFilter !== "all" && String(l.chapter) !== chFilter) return;
        const secText = (l.sections || [])
          .map((s) => {
            const bText = (s.blocks || [])
              .map((b) =>
                [b.text, b.title, b.code, b.caption, ...(b.items || []), ...(Array.isArray(b.rows) ? b.rows.flat() : [])]
                  .filter(Boolean)
                  .join(" ")
              )
              .join(" ");
            return `${s.heading || ""} ${bText}`;
          })
          .join(" ");
        const hay = normalizeVN(`bai ${l.code} ${l.title} ${l.summary || ""} ${secText} ${(l.keyTakeaways || []).join(" ")}`);
        if (!q || hay.includes(q)) {
          hits.push({ kind: "lesson", item: l });
        }
      });
    }

    if (srcFilter === "all" || srcFilter === "mcq") {
      MCQ.forEach((m) => {
        if (chFilter !== "all" && String(m.chapter) !== chFilter) return;
        const hay = normalizeVN(`${m.origLabel || ""} ${m.q} ${m.code || ""} ${(m.options || []).join(" ")} ${m.note || ""}`);
        if (!q || hay.includes(q)) {
          hits.push({ kind: "mcq", item: m });
        }
      });
    }

    if (srcFilter === "all" || srcFilter === "qa") {
      QA.forEach((it) => {
        if (chFilter !== "all" && String(it.chapter) !== chFilter) return;
        const hay = normalizeVN(`${it.q} ${it.code || ""} ${it.a} ${it.full || ""} ${it.note || ""}`);
        if (!q || hay.includes(q)) {
          hits.push({ kind: "qa", item: it });
        }
      });
    }

    if ((srcFilter === "all" || srcFilter === "exams") && chFilter === "all") {
      EXAMS.forEach((ex) => {
        const itemsText = [...(ex.partA?.items || []), ...(ex.partB?.items || [])].map((x) => x.text).join(" ");
        const hay = normalizeVN(`${ex.code} ${ex.title} ${ex.relation} ${ex.semester} ${itemsText} ${(ex.hints || []).join(" ")}`);
        if (!q || hay.includes(q)) {
          hits.push({ kind: "exam", item: ex });
        }
      });
    }

    if ((srcFilter === "all" || srcFilter === "errata") && chFilter === "all") {
      (HANDBOOK.errata || []).forEach((er) => {
        const hay = normalizeVN(`${er.source} ${er.title} ${er.issue} ${er.fix}`);
        if (!q || hay.includes(q)) {
          hits.push({ kind: "errata", item: er });
        }
      });
    }

    hbState.hits = hits;
    if (resetPage) hbState.shown = HANDBOOK_PAGE_SIZE;

    $("#hb-search-count").textContent = String(hits.length);
    $("#hb-results-total").textContent = String(hits.length);
    renderHandbookResultsPage();
  }

  function renderHandbookResultsPage() {
    const hits = hbState.hits;
    const container = $("#hb-search-results");
    const pagEl = $("#hb-pagination");
    const showingCount = Math.min(hbState.shown, hits.length);

    $("#hb-showing-text").textContent = `Đang hiện ${showingCount} / ${hits.length}`;

    if (!hits.length) {
      container.innerHTML = `<p class="muted-text" style="padding:1rem 0">Không tìm thấy nội dung khớp từ khóa.</p>`;
      pagEl.hidden = true;
      return;
    }

    const letters = ["A", "B", "C", "D"];
    container.innerHTML = hits
      .slice(0, showingCount)
      .map((hit) => {
        if (hit.kind === "lesson") {
          const l = hit.item;
          return `
            <details>
              <summary>
                <span class="summary-tags">
                  <span class="tag tag-primary">Bài ${escapeHTML(l.code)}</span>
                  <span class="tag">${escapeHTML(getChapterShort(l.chapter))}</span>
                </span>
                <span class="summary-text">${escapeHTML(l.title)}</span>
              </summary>
              <div class="details-body">
                <p>${formatInline(l.summary || "")}</p>
                ${
                  Array.isArray(l.keyTakeaways) && l.keyTakeaways.length
                    ? `<ul>${l.keyTakeaways.slice(0, 3).map((t) => `<li>${formatInline(t)}</li>`).join("")}</ul>`
                    : ""
                }
                <div class="details-meta-row">
                  <span class="tag tag-subtle">${l.readMin || 5} phút đọc</span>
                  <button type="button" class="btn btn-secondary btn-sm" data-jump-lesson="${escapeHTML(l.id)}">Mở bài học →</button>
                </div>
              </div>
            </details>
          `;
        }
        if (hit.kind === "mcq") {
          const m = hit.item;
          const ansIdx = getAnswerIndex(m);
          return `
            <details>
              <summary>
                <span class="summary-tags">
                  <span class="tag tag-primary">TN</span>
                  <span class="tag">${escapeHTML(m.origLabel || `#${m.id}`)}</span>
                  ${m.errata ? `<span class="tag tag-warn">⚠ Errata</span>` : ""}
                </span>
                <span class="summary-text">${formatInline(m.q)}</span>
              </summary>
              <div class="details-body">
                ${m.code ? renderCodeBlock(m.code, { label: "Java" }) : ""}
                <p class="details-answer">⇒ Đáp án ${letters[ansIdx] || ""}: ${formatInline(m.options?.[ansIdx] || "")}</p>
                ${m.note ? `<div class="callout callout-note"><p>${formatInline(m.note)}</p></div>` : ""}
                <div class="details-meta-row">
                  <span class="tag tag-subtle">${escapeHTML(getChapterShort(m.chapter))}</span>
                  <button type="button" class="btn btn-secondary btn-sm" data-jump-mcq="${escapeHTML(m.id)}">Mở trong Trắc nghiệm →</button>
                </div>
              </div>
            </details>
          `;
        }
        if (hit.kind === "qa") {
          const it = hit.item;
          return `
            <details>
              <summary>
                <span class="summary-tags">
                  <span class="tag tag-mastered">Thẻ #${escapeHTML(it.id)}</span>
                  ${it.type === "blank" ? `<span class="tag tag-warn">Điền khuyết</span>` : ""}
                </span>
                <span class="summary-text">${formatInline(it.q)}</span>
              </summary>
              <div class="details-body">
                ${it.code ? renderCodeBlock(it.code, { label: "Java" }) : ""}
                <p class="details-answer">⇒ ${formatInline(it.a)}</p>
                ${it.note ? `<div class="callout callout-note"><p>${formatInline(it.note)}</p></div>` : ""}
                <div class="details-meta-row">
                  <span class="tag tag-subtle">${escapeHTML(getChapterShort(it.chapter))}</span>
                  <button type="button" class="btn btn-secondary btn-sm" data-jump-qa="${escapeHTML(it.id)}">Mở Flashcard →</button>
                </div>
              </div>
            </details>
          `;
        }
        if (hit.kind === "exam") {
          const ex = hit.item;
          return `
            <details>
              <summary>
                <span class="summary-tags">
                  <span class="tag tag-primary">${escapeHTML(ex.code)}</span>
                  <span class="tag">${escapeHTML(ex.relation)}</span>
                </span>
                <span class="summary-text">${escapeHTML(ex.title)}</span>
              </summary>
              <div class="details-body">
                <p class="muted-text">${escapeHTML(ex.semester)} · ${ex.durationMin} phút</p>
                <p>${escapeHTML(ex.partA?.title || "")} · ${escapeHTML(ex.partB?.title || "")}</p>
                <div class="details-meta-row">
                  <span class="tag tag-subtle">Đề thực hành Java</span>
                  <button type="button" class="btn btn-secondary btn-sm" data-jump-exam="${escapeHTML(ex.id)}">Mở Đề thực hành →</button>
                </div>
              </div>
            </details>
          `;
        }
        const er = hit.item;
        const badge = severityBadge(er.severity);
        return `
          <details>
            <summary>
              <span class="summary-tags">
                <span class="tag ${badge.cls}">${badge.text}</span>
                <span class="tag">${escapeHTML(er.source || "")}</span>
              </span>
              <span class="summary-text">${formatInline(er.title)}</span>
            </summary>
            <div class="details-body">
              <p><strong>Vấn đề:</strong> ${formatInline(er.issue)}</p>
              <p><strong>Đính chính:</strong> ${formatInline(er.fix)}</p>
            </div>
          </details>
        `;
      })
      .join("");

    const remaining = hits.length - showingCount;
    if (remaining > 0) {
      pagEl.hidden = false;
      $("#hb-page-status").textContent = `Đang hiện ${showingCount} / ${hits.length} kết quả`;
      $("#hb-load-more-btn").textContent = `Xem thêm (+${Math.min(HANDBOOK_PAGE_SIZE, remaining)})`;
    } else {
      pagEl.hidden = true;
    }

    const toggleBtn = document.querySelector('[commandfor="hb-search-results"]');
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
  }

  // ==================== BACKUP / EXPORT / IMPORT / RESET ====================
  function exportProgress() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "unitu-ct176-progress.json";
    a.click();
    URL.revokeObjectURL(url);
    window.UniTU?.announce("Đã xuất file sao lưu tiến độ CT176.");
  }

  function importProgress(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        state = sanitizeState(parsed);
        saveState();
        switchView(currentView);
        window.UniTU?.announce("Đã nhập tiến độ CT176 thành công.");
      } catch {
        window.UniTU?.announce("File sao lưu không hợp lệ.");
      }
    };
    reader.readAsText(file);
  }

  // ==================== POPULATE DYNAMIC SELECTS ====================
  function populateSelects() {
    $("#nav-badge-lessons").textContent = String(TOTAL_LESSONS);
    $("#nav-badge-mcq").textContent = String(TOTAL_MCQ);
    $("#nav-badge-exams").textContent = String(TOTAL_EXAMS);
    $("#nav-badge-qa").textContent = String(TOTAL_QA);

    const pSets = $("#practice-scope-sets");
    pSets.innerHTML = SETS.map((s) => {
      const cnt = MCQ.filter((q) => Number(q.set) === Number(s.id)).length;
      return `<option value="set:${s.id}">Bộ ${s.id}: ${escapeHTML(s.label || "")} (${cnt})</option>`;
    }).join("");

    const pChaps = $("#practice-scope-chapters");
    pChaps.innerHTML = CHAPTERS.map((c) => {
      const cnt = MCQ.filter((q) => Number(q.chapter) === Number(c.id)).length;
      return `<option value="ch:${c.id}">${escapeHTML(c.short)}: ${escapeHTML(c.title)} (${cnt})</option>`;
    }).join("");

    const contexts = getContextsList();
    if (contexts.length) {
      const ctxGroup = document.createElement("optgroup");
      ctxGroup.label = "Theo bối cảnh mã nguồn";
      contexts.forEach((ctx) => {
        const cnt = MCQ.filter((q) => q.context === ctx.id).length;
        const opt = document.createElement("option");
        opt.value = `ctx:${ctx.id}`;
        opt.textContent = `${ctx.title || ctx.id} (${cnt})`;
        ctxGroup.appendChild(opt);
      });
      $("#practice-scope").appendChild(ctxGroup);
    }

    const fcCh = $("#fc-chapter");
    fcCh.innerHTML =
      `<option value="all">Tất cả ${CHAPTERS.length} chuyên đề (${TOTAL_QA} thẻ)</option>` +
      CHAPTERS.map((c) => {
        const cnt = QA.filter((it) => Number(it.chapter) === Number(c.id)).length;
        return `<option value="${c.id}">${escapeHTML(c.short)}: ${escapeHTML(c.title)} (${cnt})</option>`;
      }).join("");

    const hbCh = $("#handbook-chapter");
    hbCh.innerHTML =
      `<option value="all">Tất cả chuyên đề</option>` +
      CHAPTERS.map((c) => `<option value="${c.id}">${escapeHTML(c.short)}: ${escapeHTML(c.title)}</option>`).join("");
  }

  // ==================== EVENT WIRING ====================
  function bindEvents() {
    // Primary top navigation
    $$(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view, { focusHeading: true }));
    });

    // Global delegated clicks: copy code + zoom UML diagram
    document.addEventListener("click", async (e) => {
      const copyBtn = e.target.closest(".code-copy-btn");
      if (copyBtn) {
        e.stopPropagation();
        const codeEl = copyBtn.closest(".code-block")?.querySelector("pre code");
        if (!codeEl) return;
        const ok = await copyTextSafe(codeEl.textContent || "");
        if (ok) {
          copyBtn.textContent = "✓ Đã chép";
          copyBtn.classList.add("is-copied");
          window.UniTU?.announce("Đã sao chép đoạn code Java.");
          clearTimeout(copyBtn._copyTimer);
          copyBtn._copyTimer = setTimeout(() => {
            copyBtn.textContent = "Sao chép";
            copyBtn.classList.remove("is-copied");
          }, 1800);
        }
        return;
      }

      const zoomTarget = e.target.closest("[data-zoom-diagram]");
      if (zoomTarget) {
        e.stopPropagation();
        openDiagramLightbox(zoomTarget.dataset.zoomDiagram);
      }
    });

    // Dashboard shortcuts
    $("#qa-btn-continue-lesson").addEventListener("click", () => switchView("lessons", { focusHeading: true }));
    $("#qa-btn-practicals").addEventListener("click", () => switchView("exams", { focusHeading: true }));
    $("#qa-btn-mock-exam").addEventListener("click", () => {
      practiceSubMode = "exam";
      showMockScreen(mock.active ? "active" : "setup");
      switchView("practice", { focusHeading: true });
    });
    $("#qa-btn-wrong").addEventListener("click", () => {
      practiceSubMode = "study";
      study.scope = "wrong";
      $("#practice-scope").value = "wrong";
      rebuildStudyQueue();
      switchView("practice", { focusHeading: true });
    });
    $("#qa-btn-errata").addEventListener("click", () => {
      switchView("handbook", { focusHeading: true });
      switchHandbookTab("errata");
    });
    $("#qa-btn-contexts").addEventListener("click", () => {
      switchView("handbook", { focusHeading: true });
      switchHandbookTab("contexts");
    });

    // Delegated main-content actions
    $("#app-main").addEventListener("click", (e) => {
      const openLesson = e.target.closest("[data-open-lesson], [data-select-lesson], [data-jump-lesson]");
      if (openLesson) {
        currentLessonId =
          openLesson.dataset.openLesson || openLesson.dataset.selectLesson || openLesson.dataset.jumpLesson;
        if (currentView === "lessons") {
          renderLessonView();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          switchView("lessons", { focusHeading: true });
        }
        return;
      }

      const openMcqCh = e.target.closest("[data-open-mcq-ch]");
      if (openMcqCh) {
        practiceSubMode = "study";
        study.scope = `ch:${openMcqCh.dataset.openMcqCh}`;
        $("#practice-scope").value = study.scope;
        rebuildStudyQueue();
        switchView("practice", { focusHeading: true });
        return;
      }

      const openMcqSet = e.target.closest("[data-open-mcq-set]");
      if (openMcqSet) {
        practiceSubMode = "study";
        study.scope = `set:${openMcqSet.dataset.openMcqSet}`;
        $("#practice-scope").value = study.scope;
        rebuildStudyQueue();
        switchView("practice", { focusHeading: true });
        return;
      }

      const openMcqCtx = e.target.closest("[data-open-mcq-ctx]");
      if (openMcqCtx) {
        practiceSubMode = "study";
        const ctxId = openMcqCtx.dataset.openMcqCtx;
        study.scope = `ctx:${ctxId}`;
        // Ensure temporary option exists or fallback cleanly to with-context
        if (!Array.from($("#practice-scope").options).some((o) => o.value === study.scope)) {
          $("#practice-scope").value = "with-context";
        } else {
          $("#practice-scope").value = study.scope;
        }
        rebuildStudyQueue();
        switchView("practice", { focusHeading: true });
        return;
      }

      const startPreset = e.target.closest("[data-start-mock-preset]");
      if (startPreset) {
        practiceSubMode = "exam";
        switchView("practice", { focusHeading: true });
        startMockExam(startPreset.dataset.startMockPreset);
        return;
      }

      const openFcCh = e.target.closest("[data-open-fc-ch]");
      if (openFcCh) {
        fc.chapter = openFcCh.dataset.openFcCh;
        fc.type = "all";
        fc.status = "all";
        $("#fc-chapter").value = fc.chapter;
        $("#fc-type").value = "all";
        $("#fc-status").value = "all";
        rebuildFlashcardQueue();
        switchView("flashcards", { focusHeading: true });
        return;
      }

      const selectExam = e.target.closest("[data-select-exam]");
      if (selectExam) {
        currentExamId = selectExam.dataset.selectExam;
        renderPracticalExamView({ resetClock: true });
        return;
      }

      const jumpExam = e.target.closest("[data-jump-exam]");
      if (jumpExam) {
        currentExamId = jumpExam.dataset.jumpExam;
        switchView("exams", { focusHeading: true });
        renderPracticalExamView({ resetClock: true });
        return;
      }

      const jumpMcq = e.target.closest("[data-jump-mcq]");
      if (jumpMcq) {
        practiceSubMode = "study";
        study.scope = "all";
        $("#practice-scope").value = "all";
        rebuildStudyQueue({ jumpToId: jumpMcq.dataset.jumpMcq });
        switchView("practice", { focusHeading: true });
        return;
      }

      const jumpQa = e.target.closest("[data-jump-qa]");
      if (jumpQa) {
        fc.chapter = "all";
        fc.type = "all";
        fc.status = "all";
        fc.mode = "card";
        $("#fc-chapter").value = "all";
        $("#fc-type").value = "all";
        $("#fc-status").value = "all";
        rebuildFlashcardQueue({ jumpToId: jumpQa.dataset.jumpQa });
        switchView("flashcards", { focusHeading: true });
        return;
      }

      const qaToggle = e.target.closest("[data-qa-toggle]");
      if (qaToggle) {
        const qid = qaToggle.dataset.qaToggle;
        if (state.qa[qid] === "mastered") delete state.qa[qid];
        else state.qa[qid] = "mastered";
        saveState();
        renderFlashcardList();
        return;
      }

      const optBtn = e.target.closest("[data-opt-orig]");
      if (optBtn && !optBtn.disabled) {
        answerStudyQuestion(Number(optBtn.dataset.optOrig));
        return;
      }

      const palBtn = e.target.closest("[data-pal-idx]");
      if (palBtn) {
        clearTimeout(study.autoNextTimer);
        study.index = Number(palBtn.dataset.palIdx);
        renderStudyQuestion();
        return;
      }

      const mockOpt = e.target.closest("[data-mock-orig]");
      if (mockOpt) {
        mock.answers.set(mock.index, Number(mockOpt.dataset.mockOrig));
        renderMockQuestion();
        return;
      }

      const mockPal = e.target.closest("[data-mock-pal]");
      if (mockPal) {
        mock.index = Number(mockPal.dataset.mockPal);
        renderMockQuestion();
        return;
      }

      const resFilterBtn = e.target.closest("[data-res-filter]");
      if (resFilterBtn) {
        mock.resFilter = resFilterBtn.dataset.resFilter;
        renderMockReviewList();
      }
    });

    // View 1B: Lesson reader controls
    $("#lesson-mobile-select").addEventListener("change", (e) => {
      currentLessonId = e.target.value;
      renderLessonView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    $("#lesson-toggle-master-btn").addEventListener("click", () => {
      if (isLessonMastered(currentLessonId)) delete state.qa[currentLessonId];
      else state.qa[currentLessonId] = "mastered";
      saveState();
      renderLessonView();
    });

    const openChapterMcq = (ch) => {
      practiceSubMode = "study";
      study.scope = `ch:${ch}`;
      $("#practice-scope").value = study.scope;
      rebuildStudyQueue();
      switchView("practice", { focusHeading: true });
    };

    const openChapterFc = (ch) => {
      fc.chapter = String(ch);
      fc.type = "all";
      fc.status = "all";
      $("#fc-chapter").value = fc.chapter;
      $("#fc-type").value = "all";
      $("#fc-status").value = "all";
      rebuildFlashcardQueue();
      switchView("flashcards", { focusHeading: true });
    };

    $("#lesson-go-mcq-btn").addEventListener("click", (e) => openChapterMcq(e.currentTarget.dataset.chapter || "1"));
    $("#lesson-footer-mcq-btn").addEventListener("click", (e) => openChapterMcq(e.currentTarget.dataset.chapter || "1"));
    $("#lesson-go-fc-btn").addEventListener("click", (e) => openChapterFc(e.currentTarget.dataset.chapter || "1"));
    $("#lesson-footer-fc-btn").addEventListener("click", (e) => openChapterFc(e.currentTarget.dataset.chapter || "1"));

    $("#lesson-prev-btn").addEventListener("click", () => {
      const idx = LESSONS.findIndex((l) => l.id === currentLessonId);
      if (idx > 0) {
        currentLessonId = LESSONS[idx - 1].id;
        renderLessonView();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    $("#lesson-next-btn").addEventListener("click", () => {
      const idx = LESSONS.findIndex((l) => l.id === currentLessonId);
      if (idx >= 0 && idx < LESSONS.length - 1) {
        currentLessonId = LESSONS[idx + 1].id;
        renderLessonView();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    // View 2: Practice mode & study controls
    $("#practice-mode-study").addEventListener("click", () => setPracticeSubMode("study"));
    $("#practice-mode-exam").addEventListener("click", () => {
      setPracticeSubMode("exam");
      if (!mock.active && !mock.lastResult) showMockScreen("setup");
    });

    $("#practice-scope").addEventListener("change", (e) => {
      study.scope = e.target.value;
      rebuildStudyQueue();
    });
    $("#practice-shuffle-q").addEventListener("change", (e) => {
      study.shuffleQ = e.target.checked;
      rebuildStudyQueue();
    });
    $("#practice-shuffle-opt").addEventListener("change", (e) => {
      study.shuffleOpt = e.target.checked;
      rebuildStudyQueue();
    });
    $("#practice-auto-next").addEventListener("change", (e) => {
      study.autoNext = e.target.checked;
    });
    $("#practice-restart-btn").addEventListener("click", () => rebuildStudyQueue());
    $("#practice-reset-filter-btn").addEventListener("click", () => {
      study.scope = "all";
      $("#practice-scope").value = "all";
      rebuildStudyQueue();
    });

    $("#pq-star-btn").addEventListener("click", () => {
      const q = study.list[study.index];
      if (!q) return;
      const rec = getMcqRec(q.id);
      updateMcqRec(q.id, { starred: !rec.starred });
      renderStudyQuestion();
    });
    $("#pq-prev-btn").addEventListener("click", () => {
      clearTimeout(study.autoNextTimer);
      if (study.index > 0) {
        study.index--;
        renderStudyQuestion();
      }
    });
    $("#pq-next-btn").addEventListener("click", () => {
      clearTimeout(study.autoNextTimer);
      if (study.index < study.list.length - 1) {
        study.index++;
        renderStudyQuestion();
      }
    });
    $("#pq-reveal-btn").addEventListener("click", revealStudyAnswer);
    $("#pq-master-toggle-btn").addEventListener("click", () => {
      const q = study.list[study.index];
      if (!q) return;
      const rec = getMcqRec(q.id);
      updateMcqRec(q.id, { mastered: !rec.mastered });
      renderStudyQuestion();
    });

    // View 2: Mock Exam controls
    $("#mock-start-btn").addEventListener("click", () => startMockExam());
    $("#mock-pause-btn").addEventListener("click", () => {
      mock.paused = !mock.paused;
      $("#mock-pause-btn").textContent = mock.paused ? "Tiếp tục" : "Tạm dừng";
    });
    $("#mock-quit-btn").addEventListener("click", async () => {
      const ok = await window.UniTU?.confirmModal(
        "Hủy bài thi thử?",
        "Kết quả bài thi đang làm sẽ không được lưu.",
        "Hủy bài"
      );
      if (!ok) return;
      stopMockTimer();
      mock.active = false;
      showMockScreen("setup");
      renderMockHistory();
    });
    $("#mock-submit-btn").addEventListener("click", async () => {
      const unanswered = mock.items.length - mock.answers.size;
      const msg =
        unanswered > 0
          ? `Bạn còn ${unanswered} câu chưa chọn đáp án. Bạn vẫn muốn nộp bài ngay?`
          : "Bạn đã hoàn thành tất cả câu hỏi. Xác nhận nộp bài và chấm điểm thang 10?";
      const ok = await window.UniTU?.confirmModal("Nộp bài thi thử?", msg, "Nộp bài");
      if (ok) submitMockExam(false);
    });
    $("#mq-flag-btn").addEventListener("click", () => {
      if (mock.flagged.has(mock.index)) mock.flagged.delete(mock.index);
      else mock.flagged.add(mock.index);
      renderMockQuestion();
    });
    $("#mq-prev-btn").addEventListener("click", () => {
      if (mock.index > 0) {
        mock.index--;
        renderMockQuestion();
      }
    });
    $("#mq-next-btn").addEventListener("click", () => {
      if (mock.index < mock.items.length - 1) {
        mock.index++;
        renderMockQuestion();
      }
    });
    $("#res-new-exam-btn").addEventListener("click", () => {
      mock.lastResult = null;
      showMockScreen("setup");
      renderMockHistory();
    });
    $("#res-practice-wrong-btn").addEventListener("click", () => {
      practiceSubMode = "study";
      study.scope = "wrong";
      $("#practice-scope").value = "wrong";
      rebuildStudyQueue();
      setPracticeSubMode("study");
    });

    // View 3: Practical Exam controls
    $("#pract-timer-start").addEventListener("click", togglePractTimer);
    $("#pract-timer-reset").addEventListener("click", () => {
      const exam = EXAMS.find((e) => e.id === currentExamId) || EXAMS[0];
      resetPractTimer(exam?.durationMin || 50);
    });
    $("#exam-master-toggle").addEventListener("click", () => {
      if (isExamDone(currentExamId)) delete state.qa[currentExamId];
      else state.qa[currentExamId] = "mastered";
      saveState();
      renderPracticalExamView({ resetClock: false });
    });
    $("#exam-rubric-reset").addEventListener("click", () => {
      delete state.rubrics[currentExamId];
      saveState();
      renderPracticalExamView({ resetClock: false });
    });
    $("#exam-rubric-container").addEventListener("change", (e) => {
      const cb = e.target.closest("input[data-rubric-exam]");
      if (!cb) return;
      const exId = cb.dataset.rubricExam;
      const itemId = cb.dataset.rubricItem;
      if (!state.rubrics[exId] || typeof state.rubrics[exId] !== "object") {
        state.rubrics[exId] = {};
      }
      state.rubrics[exId][itemId] = cb.checked;
      saveState();

      cb.closest(".rubric-item")?.classList.toggle("is-checked", cb.checked);
      const exam = EXAMS.find((ex) => ex.id === exId);
      if (exam) {
        updateExamRubricScoreUI(exam);
        // Update part subtotal badges cleanly
        const checked = getExamRubric(exId);
        $$(".rubric-part", $("#exam-rubric-container")).forEach((partEl, pi) => {
          const partObj = pi === 0 ? exam.partA : exam.partB;
          const items = partObj?.items || [];
          const pTot = items.reduce((a, x) => a + (Number(x.points) || 0), 0);
          const pEarn = items.reduce((a, x, xi) => {
            const k = x.id || `${pi === 0 ? "a" : "b"}${xi + 1}`;
            return a + (checked[k] ? Number(x.points) || 0 : 0);
          }, 0);
          const statEl = partEl.querySelector(".rubric-part-head .mono-stat");
          if (statEl) statEl.textContent = `${pEarn.toFixed(1)} / ${pTot.toFixed(1)}đ`;
        });
      }
    });

    // View 4: Flashcards controls
    $("#fc-mode-card").addEventListener("click", () => {
      fc.mode = "card";
      renderFlashcardsView();
    });
    $("#fc-mode-list").addEventListener("click", () => {
      fc.mode = "list";
      renderFlashcardsView();
    });
    $("#fc-chapter").addEventListener("change", (e) => {
      fc.chapter = e.target.value;
      rebuildFlashcardQueue();
    });
    $("#fc-type").addEventListener("change", (e) => {
      fc.type = e.target.value;
      rebuildFlashcardQueue();
    });
    $("#fc-status").addEventListener("change", (e) => {
      fc.status = e.target.value;
      rebuildFlashcardQueue();
    });
    $("#fc-shuffle").addEventListener("change", (e) => {
      fc.shuffle = e.target.checked;
      rebuildFlashcardQueue();
    });
    $("#fc-reset-filter-btn").addEventListener("click", () => {
      fc.chapter = "all";
      fc.type = "all";
      fc.status = "all";
      $("#fc-chapter").value = "all";
      $("#fc-type").value = "all";
      $("#fc-status").value = "all";
      rebuildFlashcardQueue();
    });

    const fcCardBtn = $("#fc-card-btn");
    const toggleFlip = () => {
      fc.flipped = !fc.flipped;
      fcCardBtn.setAttribute("aria-expanded", String(fc.flipped));
    };
    fcCardBtn.addEventListener("click", (e) => {
      if (e.target.closest("button, a, pre")) return;
      toggleFlip();
    });
    fcCardBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFlip();
      }
    });

    $("#fc-prev-btn").addEventListener("click", () => {
      if (fc.index > 0) {
        fc.index--;
        fc.flipped = false;
        renderSingleFlashcard();
      }
    });
    $("#fc-next-btn").addEventListener("click", () => {
      if (fc.index < fc.queue.length - 1) {
        fc.index++;
        fc.flipped = false;
        renderSingleFlashcard();
      }
    });
    $("#fc-rate-group").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-rate]");
      if (btn) rateFlashcard(btn.dataset.rate);
    });

    // View 5: Handbook tabs & search
    const tablist = $("#handbook-tablist");
    const tabs = $$(".hb-tab", tablist);
    tablist.addEventListener("click", (e) => {
      const tab = e.target.closest(".hb-tab");
      if (tab) switchHandbookTab(tab.dataset.hbTab);
    });
    tablist.addEventListener("keydown", (e) => {
      const curIdx = tabs.indexOf(document.activeElement);
      if (curIdx === -1) return;
      let next = curIdx;
      if (e.key === "ArrowRight") next = (curIdx + 1) % tabs.length;
      else if (e.key === "ArrowLeft") next = (curIdx - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      else return;
      e.preventDefault();
      tabs[next].focus();
      switchHandbookTab(tabs[next].dataset.hbTab);
    });

    HB_TABS.forEach((name) => {
      const panel = $(`#hb-panel-${name}`);
      panel?.addEventListener("beforematch", () => switchHandbookTab(name));
    });

    $("#handbook-query").addEventListener("input", () => {
      if (hbState.tab !== "search") switchHandbookTab("search");
      renderHandbookSearch({ resetPage: true });
    });
    $("#handbook-source").addEventListener("change", () => {
      if (hbState.tab !== "search") switchHandbookTab("search");
      renderHandbookSearch({ resetPage: true });
    });
    $("#handbook-chapter").addEventListener("change", () => {
      if (hbState.tab !== "search") switchHandbookTab("search");
      renderHandbookSearch({ resetPage: true });
    });
    $("#hb-load-more-btn").addEventListener("click", () => {
      hbState.shown += HANDBOOK_PAGE_SIZE;
      renderHandbookResultsPage();
    });

    // Lightbox zoom controls
    $("#lightbox-zoom-out").addEventListener("click", () => {
      lightboxZoom = Math.max(50, lightboxZoom - 20);
      applyLightboxZoom();
    });
    $("#lightbox-zoom-in").addEventListener("click", () => {
      lightboxZoom = Math.min(240, lightboxZoom + 20);
      applyLightboxZoom();
    });
    $("#lightbox-zoom-reset").addEventListener("click", () => {
      lightboxZoom = 100;
      applyLightboxZoom();
    });

    // Settings backup & reset
    $("#export-progress-btn").addEventListener("click", exportProgress);
    $("#import-progress-input").addEventListener("change", (e) => {
      importProgress(e.target.files?.[0]);
      e.target.value = "";
    });
    $("#reset-all-progress-btn").addEventListener("click", async () => {
      const ok = await window.UniTU?.confirmModal(
        "Đặt lại tiến độ CT176?",
        "Toàn bộ tiến độ trắc nghiệm, flashcard, lịch sử thi thử và bảng tự chấm đề thực hành của CT176 sẽ bị xóa.",
        "Đặt lại"
      );
      if (!ok) return;
      stopMockTimer();
      stopPractTimer();
      mock.active = false;
      mock.lastResult = null;
      state = createEmptyState();
      currentLessonId = LESSONS[0]?.id || "l-01";
      saveState();
      rebuildStudyQueue();
      rebuildFlashcardQueue();
      showMockScreen("setup");
      renderMockHistory();
      switchView(currentView);
    });

    // Global keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const lightbox = $("#diagram-lightbox");
      if (lightbox?.open) {
        if (e.key === "+" || e.key === "=") {
          lightboxZoom = Math.min(240, lightboxZoom + 20);
          applyLightboxZoom();
        } else if (e.key === "-") {
          lightboxZoom = Math.max(50, lightboxZoom - 20);
          applyLightboxZoom();
        } else if (e.key === "0") {
          lightboxZoom = 100;
          applyLightboxZoom();
        }
        return;
      }

      if (document.querySelector("dialog[open]")) return;

      const key = e.key.toLowerCase();

      if (currentView === "practice" && practiceSubMode === "study" && study.list.length) {
        const optIdx = ["1", "2", "3", "4"].indexOf(key) !== -1
          ? ["1", "2", "3", "4"].indexOf(key)
          : ["a", "b", "c", "d"].indexOf(key);
        if (optIdx !== -1) {
          const q = study.list[study.index];
          const order = study.optionMaps.get(q.id) || [];
          if (order[optIdx] !== undefined) {
            e.preventDefault();
            answerStudyQuestion(order[optIdx]);
          }
          return;
        }
        if (e.key === "ArrowLeft" && study.index > 0) {
          e.preventDefault();
          study.index--;
          renderStudyQuestion();
        } else if (e.key === "ArrowRight" && study.index < study.list.length - 1) {
          e.preventDefault();
          study.index++;
          renderStudyQuestion();
        } else if (key === "s") {
          e.preventDefault();
          $("#pq-star-btn").click();
        }
        return;
      }

      if (currentView === "practice" && practiceSubMode === "exam" && mock.active) {
        const optIdx = ["1", "2", "3", "4"].indexOf(key) !== -1
          ? ["1", "2", "3", "4"].indexOf(key)
          : ["a", "b", "c", "d"].indexOf(key);
        if (optIdx !== -1) {
          const item = mock.items[mock.index];
          if (item && item.optOrder[optIdx] !== undefined) {
            e.preventDefault();
            mock.answers.set(mock.index, item.optOrder[optIdx]);
            renderMockQuestion();
          }
          return;
        }
        if (e.key === "ArrowLeft" && mock.index > 0) {
          e.preventDefault();
          mock.index--;
          renderMockQuestion();
        } else if (e.key === "ArrowRight" && mock.index < mock.items.length - 1) {
          e.preventDefault();
          mock.index++;
          renderMockQuestion();
        } else if (key === "f") {
          e.preventDefault();
          $("#mq-flag-btn").click();
        }
        return;
      }

      if (currentView === "flashcards" && fc.mode === "card" && fc.queue.length) {
        if (e.key === " ") {
          if (document.activeElement !== fcCardBtn) {
            e.preventDefault();
            toggleFlip();
          }
        } else if (key === "1") {
          e.preventDefault();
          rateFlashcard("again");
        } else if (key === "2") {
          e.preventDefault();
          rateFlashcard("review");
        } else if (key === "3") {
          e.preventDefault();
          rateFlashcard("mastered");
        } else if (e.key === "ArrowLeft" && fc.index > 0) {
          e.preventDefault();
          fc.index--;
          fc.flipped = false;
          renderSingleFlashcard();
        } else if (e.key === "ArrowRight" && fc.index < fc.queue.length - 1) {
          e.preventDefault();
          fc.index++;
          fc.flipped = false;
          renderSingleFlashcard();
        }
      }
    });
  }

  // ==================== INIT ====================
  function init() {
    populateSelects();
    renderHandbookStatic();
    rebuildStudyQueue();
    rebuildFlashcardQueue();
    renderMockHistory();
    bindEvents();
    switchView("dashboard");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

(() => {
  "use strict";

  const META = window.DSTT_META || {
    courseTitle: "Đại số tuyến tính và Hình học",
    courseCode: "TN012",
    storageKey: "tn012_dstt_study_v1",
    chapters: []
  };
  const LESSONS = Array.isArray(window.DSTT_LESSONS) ? window.DSTT_LESSONS : [];
  const EXERCISES = Array.isArray(window.DSTT_EXERCISES) ? window.DSTT_EXERCISES : [];
  const EXAMS_LIST = Array.isArray(window.DSTT_EXAMS) ? window.DSTT_EXAMS : [];
  const HANDBOOK = window.DSTT_HANDBOOK || { algoTable: null, cheatsheet: [], errataTable: null, sources: [] };
  const STORAGE_KEY = META.storageKey || "tn012_dstt_study_v1";

  const TOTAL_LESSONS = LESSONS.length;
  const TOTAL_EXERCISES = EXERCISES.length;
  const TOTAL_ITEMS = TOTAL_LESSONS + TOTAL_EXERCISES;

  const CHAPTER_MAP = Object.fromEntries((META.chapters || []).map((c) => [c.id, c]));
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ==================== PROGRESS STORAGE (SYNCED WITH UNITU HOME.JS) ====================
  // home.js reads: parsed.qa[id] === "mastered" and parsed.mcq[id].mastered === true
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { qa: {}, mcq: {}, exams: [], lastLessonId: LESSONS[1]?.id || LESSONS[0]?.id || "l-00" };
      const parsed = JSON.parse(raw);
      return {
        qa: parsed.qa && typeof parsed.qa === "object" ? parsed.qa : {},
        mcq: parsed.mcq && typeof parsed.mcq === "object" ? parsed.mcq : {},
        exams: Array.isArray(parsed.exams) ? parsed.exams : [],
        lastLessonId: typeof parsed.lastLessonId === "string" ? parsed.lastLessonId : (LESSONS[1]?.id || "l-00")
      };
    } catch {
      return { qa: {}, mcq: {}, exams: [], lastLessonId: LESSONS[1]?.id || "l-00" };
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    updateGlobalProgressUI();
  }

  function isLessonMastered(lid) {
    return state.qa[lid] === "mastered";
  }

  function getExState(eid) {
    const rec = state.mcq[String(eid)];
    return {
      mastered: Boolean(rec?.mastered),
      review: Boolean(rec?.review),
      starred: Boolean(rec?.starred)
    };
  }

  function setExState(eid, patch) {
    const key = String(eid);
    const cur = getExState(eid);
    const next = { ...cur, ...patch };
    if (patch.mastered === true) next.review = false;
    if (patch.review === true) next.mastered = false;
    state.mcq[key] = next;
    saveState();
  }

  // ==================== UTILITIES ====================
  function normalizeVN(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/\s+/g, " ")
      .trim();
  }

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function slugify(text, idx) {
    const base = normalizeVN(text).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return `sec-${base || "muc"}-${idx}`;
  }

  // ==================== SAFE MARKDOWN + KATEX ENGINE ====================
  const katexCache = new Map();

  function renderKatex(tex, displayMode) {
    const key = (displayMode ? "D:" : "I:") + tex;
    if (katexCache.has(key)) return katexCache.get(key);
    let html;
    if (typeof window.katex?.renderToString === "function") {
      try {
        const rendered = window.katex.renderToString(tex, {
          displayMode,
          throwOnError: false,
          strict: "ignore"
        });
        html = displayMode ? `<div class="math-display-wrap">${rendered}</div>` : rendered;
      } catch {
        html = displayMode
          ? `<div class="math-display-wrap"><span class="math-fallback">${escapeHTML(tex)}</span></div>`
          : `<span class="math-fallback">${escapeHTML(tex)}</span>`;
      }
    } else {
      html = displayMode
        ? `<div class="math-display-wrap"><span class="math-fallback">${escapeHTML(tex)}</span></div>`
        : `<span class="math-fallback">${escapeHTML(tex)}</span>`;
    }
    if (katexCache.size > 4000) katexCache.clear();
    katexCache.set(key, html);
    return html;
  }

  function mapInternalLink(href) {
    if (!href) return null;
    if (/^https?:\/\//i.test(href)) return { external: true, href };
    const clean = href.split("#")[0];
    const base = clean.split("/").pop() || "";
    const lessonMatch = LESSONS.find((l) => {
      if (base.startsWith("00_")) return l.id === "l-00";
      const codePrefix = l.code.replace(".", "\\.");
      return new RegExp(`^${codePrefix}_`).test(base);
    });
    if (lessonMatch) return { type: "lesson", id: lessonMatch.id };
    const exChMatch = base.match(/Bai_tap_va_Loi_giai_Chuong_(\d)/i);
    if (exChMatch) return { type: "exercises", chapter: Number(exChMatch[1]) };
    if (/De_Mau_3_Cau/i.test(base)) return { type: "exam", id: "exam-1-3cau" };
    return null;
  }

  function renderInline(rawText) {
    const tokens = [];
    const stash = (html) => {
      const i = tokens.length;
      tokens.push(html);
      return `\u0000T${i}\u0000`;
    };

    let s = String(rawText ?? "");

    // 1. Protect inline code `...` first
    s = s.replace(/`([^`\n]+)`/g, (_, code) => stash(`<code>${escapeHTML(code)}</code>`));

    // 2. Protect escaped dollar \$
    s = s.replace(/\\\$/g, () => stash("$"));

    // 3. Protect display math $$...$$ inside inline strings
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => stash(renderKatex(tex.trim(), true)));

    // 4. Protect inline math $...$
    s = s.replace(/\$([^\n$]+?)\$/g, (_, tex) => stash(renderKatex(tex.trim(), false)));

    // 5. Escape HTML on remaining plain text
    s = escapeHTML(s);

    // 6. Links [label](href)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
      const mapped = mapInternalLink(href.trim());
      if (mapped?.external) {
        return `<a href="${escapeHTML(mapped.href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
      }
      if (mapped?.type === "lesson") {
        return `<a href="#lesson-${mapped.id}" data-jump-lesson="${mapped.id}">${label}</a>`;
      }
      if (mapped?.type === "exercises") {
        return `<a href="#exercises-ch-${mapped.chapter}" data-jump-ex-ch="${mapped.chapter}">${label}</a>`;
      }
      if (mapped?.type === "exam") {
        return `<a href="#exam-${mapped.id}" data-jump-exam="${mapped.id}">${label}</a>`;
      }
      return `<strong>${label}</strong>`;
    });

    // 7. Bold, italic, strikethrough
    s = s.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, "<em>$1</em>");
    s = s.replace(/~~([^~\n]+?)~~/g, "<del>$1</del>");

    // 8. Restore stashed HTML tokens (loop once in case nested)
    s = s.replace(/\u0000T(\d+)\u0000/g, (_, idx) => tokens[Number(idx)] ?? "");
    return s;
  }

  function renderMarkdown(md, { collectToc = false } = {}) {
    const toc = [];
    const blockTokens = [];
    const stashBlock = (html) => {
      const i = blockTokens.length;
      blockTokens.push(html);
      return `\n\n\u0000B${i}\u0000\n\n`;
    };

    let src = String(md ?? "").replace(/\r\n/g, "\n");

    // A. Protect inline <details><summary>...</summary>...</details> blocks recursively
    src = src.replace(
      /<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi,
      (_, sumText, innerMd) => {
        const cleanSum = sumText.replace(/<\/?strong>/gi, "").trim();
        const innerHtml = renderMarkdown(innerMd.trim()).html;
        return stashBlock(
          `<details class="sol-details"><summary>${renderInline(cleanSum)}</summary><div class="sol-details-body">${innerHtml}</div></details>`
        );
      }
    );

    // B. Protect fenced code blocks ```...```
    src = src.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const cls = lang ? ` class="language-${escapeHTML(lang)}"` : "";
      return stashBlock(`<pre tabindex="0"><code${cls}>${escapeHTML(code.trimEnd())}</code></pre>`);
    });

    // C. Line-by-line block parser (handles > callouts BEFORE display $$ so math inside callouts stays clean!)
    const lines = src.split("\n");
    const out = [];
    let i = 0;

    const isTableSep = (line) => /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(line) && line.includes("-");
    const splitTableRow = (line) => {
      let trimmed = line.trim();
      if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
      if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
      const cells = [];
      let cur = "";
      let inMath = false;
      for (let k = 0; k < trimmed.length; k++) {
        const ch = trimmed[k];
        if (ch === "$" && trimmed[k - 1] !== "\\") inMath = !inMath;
        if (ch === "|" && !inMath && trimmed[k - 1] !== "\\") {
          cells.push(cur.trim());
          cur = "";
        } else {
          cur += ch;
        }
      }
      cells.push(cur.trim());
      return cells;
    };

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Stashed block placeholder
      const bm = trimmed.match(/^\u0000B(\d+)\u0000$/);
      if (bm) {
        out.push(blockTokens[Number(bm[1])] || "");
        i++;
        continue;
      }

      // Display math block $$...$$ (single-line or multi-line)
      if (trimmed.startsWith("$$")) {
        if (trimmed.length > 4 && trimmed.endsWith("$$")) {
          out.push(renderKatex(trimmed.slice(2, -2).trim(), true));
          i++;
          continue;
        }
        const mLines = [trimmed.slice(2)];
        i++;
        while (i < lines.length) {
          const cur = lines[i];
          const endIdx = cur.indexOf("$$");
          if (endIdx !== -1) {
            mLines.push(cur.slice(0, endIdx));
            i++;
            break;
          }
          mLines.push(cur);
          i++;
        }
        out.push(renderKatex(mLines.join("\n").trim(), true));
        continue;
      }

      // Horizontal rule
      if (/^(?:---+|\*\*\*+|___+)$/.test(trimmed)) {
        out.push("<hr>");
        i++;
        continue;
      }

      // Headings ##, ###, ####
      const hm = line.match(/^(#{2,4})\s+(.*)$/);
      if (hm) {
        const level = hm[1].length;
        const rawTitle = hm[2].trim();
        const plainTitle = rawTitle.replace(/\*\*|\*|`/g, "");
        const id = slugify(plainTitle, toc.length + 1);
        if (collectToc && level === 2) {
          toc.push({ id, title: rawTitle });
        }
        out.push(`<h${level} id="${id}">${renderInline(rawTitle)}</h${level}>`);
        i++;
        continue;
      }

      // Callout / Blockquote (> ...)
      if (trimmed.startsWith(">")) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          qLines.push(lines[i].replace(/^\s*>\s?/, ""));
          i++;
        }
        const first = qLines[0]?.trim() || "";
        const cm = first.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(.*)$/i);
        if (cm) {
          const kind = cm[1].toLowerCase();
          const labelMap = {
            note: "Ghi chú",
            tip: "Mẹo hay",
            important: "Quan trọng",
            warning: "Cảnh báo / Errata",
            caution: "Chú ý đặc biệt"
          };
          const rest = (cm[2] ? [cm[2]] : []).concat(qLines.slice(1)).join("\n").trim();
          const innerHtml = renderMarkdown(rest).html;
          out.push(
            `<div class="callout callout-${kind}"><p class="callout-title">${labelMap[kind] || kind}</p>${innerHtml}</div>`
          );
        } else {
          const innerHtml = renderMarkdown(qLines.join("\n").trim()).html;
          out.push(`<blockquote class="plain-quote">${innerHtml}</blockquote>`);
        }
        continue;
      }

      // GFM Table
      if (line.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        const headers = splitTableRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
          rows.push(splitTableRow(lines[i]));
          i++;
        }
        const thead = `<thead><tr>${headers.map((h) => `<th scope="col">${renderInline(h)}</th>`).join("")}</tr></thead>`;
        const tbody = `<tbody>${rows
          .map((r) => `<tr>${headers.map((_, idx) => `<td>${renderInline(r[idx] ?? "")}</td>`).join("")}</tr>`)
          .join("")}</tbody>`;
        out.push(`<div class="table-wrapper" tabindex="0"><table class="md-table">${thead}${tbody}</table></div>`);
        continue;
      }

      // Unordered list (- or *) — stops cleanly before standalone $$ display math
      if (/^\s*[-*+]\s+/.test(line)) {
        const items = [];
        while (
          i < lines.length &&
          (/^\s*[-*+]\s+/.test(lines[i]) ||
            (/^\s{2,}\S/.test(lines[i]) && !lines[i].trim().startsWith("$$") && items.length))
        ) {
          if (/^\s*[-*+]\s+/.test(lines[i])) {
            items.push(lines[i].replace(/^\s*[-*+]\s+/, ""));
          } else {
            items[items.length - 1] += " " + lines[i].trim();
          }
          i++;
        }
        out.push(`<ul>${items.map((it) => `<li>${renderInline(it)}</li>`).join("")}</ul>`);
        continue;
      }

      // Ordered list (1. 2. ...) — stops cleanly before standalone $$ display math
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (
          i < lines.length &&
          (/^\s*\d+\.\s+/.test(lines[i]) ||
            (/^\s{2,}\S/.test(lines[i]) && !lines[i].trim().startsWith("$$") && items.length))
        ) {
          if (/^\s*\d+\.\s+/.test(lines[i])) {
            items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
          } else {
            items[items.length - 1] += " " + lines[i].trim();
          }
          i++;
        }
        out.push(`<ol>${items.map((it) => `<li>${renderInline(it)}</li>`).join("")}</ol>`);
        continue;
      }

      // Paragraph (collect consecutive non-special lines)
      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !/^\u0000B\d+\u0000$/.test(lines[i].trim()) &&
        !lines[i].trim().startsWith("$$") &&
        !/^#{2,4}\s+/.test(lines[i]) &&
        !lines[i].trim().startsWith(">") &&
        !/^\s*[-*+]\s+/.test(lines[i]) &&
        !/^\s*\d+\.\s+/.test(lines[i]) &&
        !/^(?:---+|\*\*\*+|___+)$/.test(lines[i].trim()) &&
        !(lines[i].includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1]))
      ) {
        pLines.push(lines[i].trim());
        i++;
      }
      if (pLines.length) {
        out.push(`<p>${renderInline(pLines.join(" "))}</p>`);
      } else {
        i++;
      }
    }

    return { html: out.join("\n"), toc };
  }

  // ==================== VIEW ROUTING ====================
  const VIEW_TITLES = {
    dashboard: "Ôn tập tự luận Đại số tuyến tính & Hình học (TN012)",
    lessons: "Giáo trình tự học 13 bài (CTU + Gilbert Strang)",
    exercises: "Kho 42 bài tập tự luận giải chi tiết theo 4 chương",
    exams: "Đề mẫu Tự luận Cuối kỳ TN012 (Bấm giờ viết giấy)",
    handbook: "Sổ tay Công thức, Thuật toán & Đính chính Errata CTU"
  };

  let currentView = "dashboard";
  let currentLessonId = LESSONS.some((l) => l.id === state.lastLessonId)
    ? state.lastLessonId
    : (LESSONS[1]?.id || LESSONS[0]?.id || "l-00");
  let currentExamId = EXAMS_LIST[0]?.id || "exam-1-3cau";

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
    else if (viewName === "exercises") renderExercisesView();
    else if (viewName === "exams") renderExamView();
    else if (viewName === "handbook") renderHandbookSearch();

    window.scrollTo({ top: 0, behavior: "instant" });
    if (focusHeading) heading.focus();
  }

  // ==================== GLOBAL PROGRESS SYNC ====================
  function updateGlobalProgressUI() {
    const lessonsDone = LESSONS.filter((l) => isLessonMastered(l.id)).length;
    const exDone = EXERCISES.filter((e) => getExState(e.id).mastered).length;
    const exReview = EXERCISES.filter((e) => getExState(e.id).review).length;
    const exStar = EXERCISES.filter((e) => getExState(e.id).starred).length;
    const totalDone = lessonsDone + exDone;
    const totalPct = TOTAL_ITEMS ? Math.round((totalDone / TOTAL_ITEMS) * 100) : 0;
    const lessonPct = TOTAL_LESSONS ? Math.round((lessonsDone / TOTAL_LESSONS) * 100) : 0;
    const exPct = TOTAL_EXERCISES ? Math.round((exDone / TOTAL_EXERCISES) * 100) : 0;

    $("#header-progress-text").textContent = `${totalDone}/${TOTAL_ITEMS}`;
    $("#header-readiness").setAttribute("aria-label", `${totalDone} trên ${TOTAL_ITEMS} mục đã nắm`);

    $("#dash-lessons-stat").textContent = `${lessonsDone} / ${TOTAL_LESSONS} đã nắm (${lessonPct}%)`;
    $("#dash-lessons-progress").value = lessonsDone;
    $("#dash-lessons-progress").max = TOTAL_LESSONS;

    $("#dash-ex-stat").textContent = `${exDone} / ${TOTAL_EXERCISES} tự giải được (${exPct}%)`;
    $("#dash-ex-progress").value = exDone;
    $("#dash-ex-progress").max = TOTAL_EXERCISES;

    $("#metric-mastered").textContent = `${totalPct}%`;
    $("#metric-lessons-done").textContent = `${lessonsDone}/${TOTAL_LESSONS}`;
    $("#metric-review").textContent = String(exReview);
    $("#metric-starred").textContent = String(exStar);
    $("#lessons-sidebar-count").textContent = `${lessonsDone}/${TOTAL_LESSONS}`;
  }

  // ==================== VIEW 1: DASHBOARD ====================
  function renderDashboard() {
    updateGlobalProgressUI();
    const grid = $("#dashboard-chapters");
    grid.innerHTML = (META.chapters || [])
      .map((ch) => {
        const chLessons = LESSONS.filter((l) => l.chapter === ch.id);
        const chEx = EXERCISES.filter((e) => e.chapter === ch.id);
        const lDone = chLessons.filter((l) => isLessonMastered(l.id)).length;
        const eDone = chEx.filter((e) => getExState(e.id).mastered).length;
        const total = chLessons.length + chEx.length;
        const done = lDone + eDone;
        const pct = total ? Math.round((done / total) * 100) : 0;
        const firstLessonId = chLessons[0]?.id || "l-00";

        return `
          <article class="chapter-card">
            <div class="chapter-card-top">
              <span class="tag tag-primary">${escapeHTML(ch.short)}</span>
              <span class="tag ${pct === 100 ? "tag-mastered" : "tag-subtle"}">${pct}%</span>
            </div>
            <h3>${escapeHTML(ch.title)}</h3>
            <div class="chapter-card-stats">
              <span>Bài học: <strong>${lDone}/${chLessons.length}</strong></span>
              <span>Tự luận: <strong>${eDone}/${chEx.length}</strong></span>
            </div>
            <progress value="${done}" max="${total}" aria-label="Tiến độ ${escapeHTML(ch.short)}"></progress>
            <div class="chapter-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-lesson="${firstLessonId}">Học lý thuyết</button>
              <button type="button" class="btn btn-secondary btn-sm" data-open-ex-ch="${ch.id}">Làm ${chEx.length} bài tập</button>
            </div>
          </article>
        `;
      })
      .join("");

    window.UniTU?.applyStaggerFallback(grid.parentElement);
  }

  // ==================== VIEW 2: LESSONS ====================
  function renderLessonSidebar() {
    const groups = [
      { ch: 0, label: "Mở đầu" },
      ...(META.chapters || []).map((c) => ({ ch: c.id, label: `${c.short}` }))
    ];
    const nav = $("#lesson-nav-list");
    nav.innerHTML = groups
      .map((g) => {
        const items = LESSONS.filter((l) => l.chapter === g.ch);
        if (!items.length) return "";
        return `
          <div class="lesson-nav-group">
            <p class="lesson-nav-group-title">${escapeHTML(g.label)}</p>
            ${items
              .map((l) => {
                const active = l.id === currentLessonId;
                const done = isLessonMastered(l.id);
                return `
                  <button type="button" class="lesson-nav-btn ${active ? "is-active" : ""}" data-select-lesson="${l.id}">
                    <span class="lesson-nav-code">${escapeHTML(l.code)}</span>
                    <span>${escapeHTML(l.title)}</span>
                    ${done ? `<span class="lesson-nav-check" aria-label="Đã nắm">✓</span>` : ""}
                  </button>
                `;
              })
              .join("")}
          </div>
        `;
      })
      .join("");

    const mobileSel = $("#lesson-mobile-select");
    mobileSel.innerHTML = LESSONS.map(
      (l) =>
        `<option value="${l.id}" ${l.id === currentLessonId ? "selected" : ""}>[${l.code}] ${escapeHTML(l.title)}${isLessonMastered(l.id) ? " ✓" : ""}</option>`
    ).join("");
  }

  function renderLessonView() {
    const idx = Math.max(0, LESSONS.findIndex((l) => l.id === currentLessonId));
    const lesson = LESSONS[idx];
    if (!lesson) return;
    currentLessonId = lesson.id;
    state.lastLessonId = lesson.id;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}

    renderLessonSidebar();

    const chObj = CHAPTER_MAP[lesson.chapter];
    $("#lesson-code-tag").textContent = lesson.chapter === 0 ? "Tổng quan" : `Bài ${lesson.code}`;
    $("#lesson-chapter-tag").textContent = chObj ? chObj.short : "Toàn môn TN012";

    const errTag = $("#lesson-errata-tag");
    errTag.hidden = !lesson.errataCount;

    const mastered = isLessonMastered(lesson.id);
    $("#lesson-done-badge").hidden = !mastered;

    const toggleBtn = $("#lesson-toggle-master-btn");
    toggleBtn.textContent = mastered ? "✓ Đã nắm bài này (bấm để bỏ)" : "✓ Đánh dấu đã nắm bài này";
    toggleBtn.classList.toggle("btn-secondary", mastered);
    toggleBtn.classList.toggle("btn-primary", !mastered);

    const goExBtn = $("#lesson-go-exercises-btn");
    if (lesson.chapter >= 1) {
      goExBtn.hidden = false;
      goExBtn.textContent = `Làm bài tập Chương ${lesson.chapter} →`;
      goExBtn.dataset.chapter = String(lesson.chapter);
    } else {
      goExBtn.hidden = true;
    }

    $("#lesson-title").textContent = lesson.title;
    $("#lesson-summary").textContent = lesson.summary;

    const { html, toc } = renderMarkdown(lesson.content, { collectToc: true });
    $("#lesson-body").innerHTML = html;

    const tocNav = $("#lesson-toc");
    const tocList = $("#lesson-toc-list");
    if (toc.length >= 2) {
      tocNav.hidden = false;
      tocList.innerHTML = toc
        .map((item) => `<li><a href="#${item.id}">${renderInline(item.title)}</a></li>`)
        .join("");
    } else {
      tocNav.hidden = true;
    }

    const prevBtn = $("#lesson-prev-btn");
    const nextBtn = $("#lesson-next-btn");
    prevBtn.disabled = idx === 0;
    prevBtn.textContent = idx > 0 ? `← ${LESSONS[idx - 1].code}` : "← Bài đầu";
    nextBtn.disabled = idx >= LESSONS.length - 1;
    nextBtn.textContent = idx < LESSONS.length - 1 ? `${LESSONS[idx + 1].code} →` : "Hết bài →";
  }

  // ==================== VIEW 3: WRITTEN EXERCISES ====================
  let exFilter = { chapter: "all", level: "all", status: "all" };

  function renderExercisesView({ scrollToId = null } = {}) {
    $("#ex-filter-chapter").value = exFilter.chapter;
    $("#ex-filter-level").value = exFilter.level;
    $("#ex-filter-status").value = exFilter.status;

    const filtered = EXERCISES.filter((ex) => {
      if (exFilter.chapter !== "all" && String(ex.chapter) !== exFilter.chapter) return false;
      if (exFilter.level !== "all" && String(ex.level) !== exFilter.level) return false;
      const st = getExState(ex.id);
      if (exFilter.status === "todo" && (st.mastered || st.review)) return false;
      if (exFilter.status === "review" && !st.review) return false;
      if (exFilter.status === "mastered" && !st.mastered) return false;
      if (exFilter.status === "starred" && !st.starred) return false;
      return true;
    });

    $("#ex-count-label").textContent = `Đang hiện ${filtered.length} / ${TOTAL_EXERCISES} bài`;
    const list = $("#exercises-list");
    const empty = $("#ex-empty");

    if (!filtered.length) {
      list.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    const toggleBtn = $("#ex-toggle-all-btn");
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.textContent = "Mở tất cả lời giải";

    list.innerHTML = filtered
      .map((ex) => {
        const st = getExState(ex.id);
        const lvlCls = ex.level === 2 ? "tag-primary" : ex.level === 3 ? "tag-warn" : "tag-subtle";
        return `
          <article class="ex-card ${st.mastered ? "is-mastered" : ""} ${st.review ? "is-review" : ""}" id="ex-card-${ex.id}" data-ex-id="${ex.id}">
            <div class="ex-card-top">
              <div class="ex-tags">
                <span class="tag tag-primary">Chương ${ex.chapter}</span>
                <span class="tag ${lvlCls}">${escapeHTML(ex.levelLabel)}</span>
                ${st.mastered ? `<span class="tag tag-mastered">✓ Tự giải được</span>` : ""}
                ${st.review ? `<span class="tag tag-warn">↻ Còn vướng</span>` : ""}
              </div>
              <div class="ex-status-btns" role="group" aria-label="Đánh giá mức độ làm bài ${ex.id}">
                <button type="button" class="status-chip is-ok" data-ex-action="mastered" data-ex-id="${ex.id}" aria-pressed="${st.mastered}">✓ Tự giải được</button>
                <button type="button" class="status-chip is-warn" data-ex-action="review" data-ex-id="${ex.id}" aria-pressed="${st.review}">↻ Còn vướng</button>
                <button type="button" class="status-chip is-star" data-ex-action="starred" data-ex-id="${ex.id}" aria-pressed="${st.starred}">${st.starred ? "★ Đã lưu" : "☆ Lưu"}</button>
              </div>
            </div>
            <h3 class="ex-title">${renderInline(ex.title)}</h3>
            <div class="md-prose">${renderMarkdown(ex.problem).html}</div>
            <details class="sol-details">
              <summary>Xem lời giải chi tiết từng bước</summary>
              <div class="sol-details-body md-prose">${renderMarkdown(ex.solution).html}</div>
            </details>
          </article>
        `;
      })
      .join("");

    if (scrollToId) {
      const target = document.getElementById(`ex-card-${scrollToId}`);
      if (target) {
        requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "start" }));
      }
    }
  }

  // ==================== VIEW 4: WRITTEN SAMPLE EXAMS ====================
  let examTimer = { secondsLeft: 3600, running: false, intervalId: null };

  function stopExamTimer() {
    if (examTimer.intervalId) {
      clearInterval(examTimer.intervalId);
      examTimer.intervalId = null;
    }
    examTimer.running = false;
    const btn = $("#exam-timer-start");
    if (btn) btn.textContent = "Bắt đầu bấm giờ";
  }

  function resetExamTimer(minutes) {
    stopExamTimer();
    examTimer.secondsLeft = (minutes || 60) * 60;
    const disp = $("#exam-timer-display");
    if (disp) disp.textContent = formatTime(examTimer.secondsLeft);
  }

  function toggleExamTimer() {
    const btn = $("#exam-timer-start");
    if (examTimer.running) {
      stopExamTimer();
      btn.textContent = "Tiếp tục bấm giờ";
      return;
    }
    examTimer.running = true;
    btn.textContent = "Tạm dừng";
    examTimer.intervalId = setInterval(() => {
      examTimer.secondsLeft = Math.max(0, examTimer.secondsLeft - 1);
      $("#exam-timer-display").textContent = formatTime(examTimer.secondsLeft);
      if (examTimer.secondsLeft === 0) {
        stopExamTimer();
        window.UniTU?.announce("Đã hết thời gian làm bài đề mẫu!");
      }
    }, 1000);
  }

  function renderExamView() {
    const exam = EXAMS_LIST.find((e) => e.id === currentExamId) || EXAMS_LIST[0];
    if (!exam) return;
    currentExamId = exam.id;

    $("#exam-active-title").textContent = exam.title;
    $("#exam-active-desc").textContent = exam.desc;
    $("#exam-duration-tag").textContent = `${exam.durationMin} phút`;
    $("#exam-points-tag").textContent = `Thang ${exam.totalPoints}`;

    $("#exam-selector-buttons").innerHTML = EXAMS_LIST.map((e) => {
      const active = e.id === currentExamId;
      return `<button type="button" class="btn btn-sm ${active ? "btn-primary" : "btn-secondary"}" data-select-exam="${e.id}">${escapeHTML(e.badge)}</button>`;
    }).join("");

    resetExamTimer(exam.durationMin);

    const toggleSolBtn = $("#exam-toggle-solutions");
    toggleSolBtn.setAttribute("aria-expanded", "false");
    toggleSolBtn.textContent = "Mở hết bài giải";

    $("#exam-paper-list").innerHTML = exam.questions
      .map(
        (q) => `
        <article class="exam-q-card">
          <div class="exam-q-head">
            <h3 class="exam-q-title">${renderInline(q.title)}</h3>
            <span class="tag tag-primary">${escapeHTML(q.points)}</span>
          </div>
          <div class="md-prose">${renderMarkdown(q.problem).html}</div>
          <div class="exam-hint-box">
            <strong>💡 Định hướng nhanh:</strong> ${renderInline(q.hint)}
          </div>
          <details class="sol-details">
            <summary>Xem bài giải chi tiết Câu ${q.num}</summary>
            <div class="sol-details-body md-prose">${renderMarkdown(q.solution).html}</div>
          </details>
        </article>
      `
      )
      .join("");
  }

  // ==================== VIEW 5: HANDBOOK & SEARCH ====================
  let activeHbTab = "search";

  function switchHandbookTab(tabName) {
    activeHbTab = tabName;
    const tabs = $$(".lookup-tab", $("#handbook-tablist"));
    tabs.forEach((t) => {
      const selected = t.dataset.hbTab === tabName;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    ["search", "algos", "formulas", "errata"].forEach((name) => {
      const panel = $(`#hb-panel-${name}`);
      if (!panel) return;
      if (name === tabName) {
        panel.hidden = false;
      } else {
        panel.hidden = "until-found";
      }
    });
  }

  function renderHandbookStatic() {
    // 1. 10-Algorithm Table
    const at = HANDBOOK.algoTable;
    if (at) {
      $("#hb-algo-table").innerHTML = `
        <div class="table-wrapper" tabindex="0">
          <table class="data-table">
            <thead><tr>${at.headers.map((h) => `<th scope="col">${escapeHTML(h)}</th>`).join("")}</tr></thead>
            <tbody>
              ${at.rows
                .map((row) => `<tr>${row.map((cell) => `<td>${renderInline(cell)}</td>`).join("")}</tr>`)
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    // 2. 6 Formula Cheatsheet Cards
    $("#hb-cheatsheet-grid").innerHTML = (HANDBOOK.cheatsheet || [])
      .map(
        (grp) => `
        <article class="cheat-card">
          <h3>${escapeHTML(grp.group)}</h3>
          <ul class="cheat-list">
            ${grp.items
              .map(
                (it) => `
              <li class="cheat-item">
                <div class="cheat-key">${renderInline(it.key)}</div>
                <div class="cheat-desc">${renderInline(it.desc)}</div>
              </li>
            `
              )
              .join("")}
          </ul>
        </article>
      `
      )
      .join("");

    // 3. Sources
    $("#hb-sources-list").innerHTML = (HANDBOOK.sources || [])
      .map(
        (s) => `
        <div class="source-item">
          <h3>${escapeHTML(s.title)}</h3>
          <p>${escapeHTML(s.detail)}</p>
        </div>
      `
      )
      .join("");

    // 4. 12 CTU Errata Table
    const et = HANDBOOK.errataTable;
    if (et) {
      $("#hb-errata-table").innerHTML = `
        <div class="table-wrapper" tabindex="0">
          <table class="data-table">
            <thead><tr>${et.headers.map((h) => `<th scope="col">${escapeHTML(h)}</th>`).join("")}</tr></thead>
            <tbody>
              ${et.rows
                .map((row) => `<tr>${row.map((cell) => `<td>${renderInline(cell)}</td>`).join("")}</tr>`)
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    }
  }

  function renderHandbookSearch() {
    const q = normalizeVN($("#handbook-query").value);
    const chFilter = $("#handbook-chapter").value;
    const hits = [];

    LESSONS.forEach((l) => {
      if (chFilter !== "all" && String(l.chapter) !== chFilter) return;
      const hay = normalizeVN(`${l.code} ${l.title} ${l.summary} ${l.content}`);
      if (!q || hay.includes(q)) {
        hits.push({
          kind: "Bài học",
          tagClass: "tag-primary",
          chapter: l.chapter ? `Chương ${l.chapter}` : "Tổng quan",
          title: `[${l.code}] ${l.title}`,
          snippet: l.summary,
          action: { type: "lesson", id: l.id }
        });
      }
    });

    EXERCISES.forEach((ex) => {
      if (chFilter !== "all" && String(ex.chapter) !== chFilter) return;
      const hay = normalizeVN(`${ex.title} ${ex.levelLabel} ${ex.problem} ${ex.solution}`);
      if (!q || hay.includes(q)) {
        hits.push({
          kind: `Tự luận · ${ex.levelLabel}`,
          tagClass: "tag-mastered",
          chapter: `Chương ${ex.chapter}`,
          title: ex.title,
          snippet: ex.problem.replace(/\$\$[\s\S]*?\$\$/g, "[công thức]").slice(0, 140) + "…",
          action: { type: "exercise", id: ex.id, chapter: ex.chapter }
        });
      }
    });

    $("#hb-search-count").textContent = String(hits.length);
    $("#hb-results-total").textContent = String(hits.length);

    const container = $("#hb-search-results");
    if (!hits.length) {
      container.innerHTML = `<p class="muted-text">Không tìm thấy nội dung khớp từ khóa. Thử gõ ngắn hơn (ví dụ: <code>gauss</code>, <code>dinh thuc</code>, <code>gram</code>, <code>cheo hoa</code>).</p>`;
      return;
    }

    container.innerHTML = hits
      .slice(0, 40)
      .map(
        (h) => `
        <button type="button" class="search-hit" data-hit-type="${h.action.type}" data-hit-id="${h.action.id}" data-hit-ch="${h.action.chapter || ""}">
          <div class="search-hit-top">
            <span class="tag ${h.tagClass}">${escapeHTML(h.kind)}</span>
            <span class="tag tag-subtle">${escapeHTML(h.chapter)}</span>
          </div>
          <span class="search-hit-title">${renderInline(h.title)}</span>
          <span class="search-hit-snippet">${renderInline(h.snippet)}</span>
        </button>
      `
      )
      .join("");
  }

  // ==================== BACKUP / RESET ====================
  function exportProgress() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "unitu-tn012-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importProgress(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (parsed && typeof parsed === "object") {
          state = {
            qa: parsed.qa && typeof parsed.qa === "object" ? parsed.qa : {},
            mcq: parsed.mcq && typeof parsed.mcq === "object" ? parsed.mcq : {},
            exams: Array.isArray(parsed.exams) ? parsed.exams : [],
            lastLessonId: typeof parsed.lastLessonId === "string" ? parsed.lastLessonId : currentLessonId
          };
          saveState();
          switchView(currentView);
          window.UniTU?.announce("Đã khôi phục tiến độ ôn tập TN012.");
        }
      } catch {
        window.UniTU?.announce("File sao lưu không hợp lệ.");
      }
    };
    reader.readAsText(file);
  }

  // ==================== EVENT WIRING ====================
  function bindEvents() {
    // Primary nav
    $$(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view, { focusHeading: true }));
    });

    // Quick actions on Dashboard
    $("#qa-btn-exam1").addEventListener("click", () => {
      currentExamId = "exam-1-3cau";
      switchView("exams", { focusHeading: true });
    });
    $("#qa-btn-start-lessons").addEventListener("click", () => switchView("lessons", { focusHeading: true }));
    $("#qa-btn-exercises").addEventListener("click", () => switchView("exercises", { focusHeading: true }));
    $("#qa-btn-handbook").addEventListener("click", () => {
      switchView("handbook", { focusHeading: true });
      switchHandbookTab("formulas");
    });

    // Delegated clicks across main app
    $("#app-main").addEventListener("click", (e) => {
      const openLesson = e.target.closest("[data-open-lesson], [data-select-lesson], [data-jump-lesson]");
      if (openLesson) {
        e.preventDefault();
        currentLessonId =
          openLesson.dataset.openLesson || openLesson.dataset.selectLesson || openLesson.dataset.jumpLesson;
        switchView("lessons");
        return;
      }

      const openExCh = e.target.closest("[data-open-ex-ch], [data-jump-ex-ch]");
      if (openExCh) {
        e.preventDefault();
        exFilter = { chapter: openExCh.dataset.openExCh || openExCh.dataset.jumpExCh, level: "all", status: "all" };
        switchView("exercises");
        return;
      }

      const jumpExam = e.target.closest("[data-jump-exam], [data-select-exam]");
      if (jumpExam) {
        e.preventDefault();
        currentExamId = jumpExam.dataset.jumpExam || jumpExam.dataset.selectExam;
        switchView("exams");
        return;
      }

      const exActionBtn = e.target.closest("[data-ex-action]");
      if (exActionBtn) {
        const eid = Number(exActionBtn.dataset.exId);
        const action = exActionBtn.dataset.exAction;
        const cur = getExState(eid);
        setExState(eid, { [action]: !cur[action] });
        renderExercisesView();
        return;
      }

      const hitBtn = e.target.closest(".search-hit");
      if (hitBtn) {
        const type = hitBtn.dataset.hitType;
        if (type === "lesson") {
          currentLessonId = hitBtn.dataset.hitId;
          switchView("lessons");
        } else if (type === "exercise") {
          exFilter = { chapter: hitBtn.dataset.hitCh || "all", level: "all", status: "all" };
          switchView("exercises");
          renderExercisesView({ scrollToId: hitBtn.dataset.hitId });
        }
      }
    });

    // Lesson controls
    $("#lesson-mobile-select").addEventListener("change", (e) => {
      currentLessonId = e.target.value;
      renderLessonView();
    });

    $("#lesson-toggle-master-btn").addEventListener("click", () => {
      if (isLessonMastered(currentLessonId)) delete state.qa[currentLessonId];
      else state.qa[currentLessonId] = "mastered";
      saveState();
      renderLessonView();
    });

    $("#lesson-go-exercises-btn").addEventListener("click", (e) => {
      const ch = e.currentTarget.dataset.chapter || "all";
      exFilter = { chapter: ch, level: "all", status: "all" };
      switchView("exercises", { focusHeading: true });
    });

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

    // Exercise filters & toggle-all
    ["ex-filter-chapter", "ex-filter-level", "ex-filter-status"].forEach((id) => {
      $(`#${id}`).addEventListener("change", () => {
        exFilter = {
          chapter: $("#ex-filter-chapter").value,
          level: $("#ex-filter-level").value,
          status: $("#ex-filter-status").value
        };
        renderExercisesView();
      });
    });

    $("#ex-reset-filters-btn").addEventListener("click", () => {
      exFilter = { chapter: "all", level: "all", status: "all" };
      renderExercisesView();
    });

    $("#ex-toggle-all-btn").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      const expand = btn.getAttribute("aria-expanded") !== "true";
      $$("#exercises-list details.sol-details").forEach((d) => {
        d.open = expand;
      });
      btn.setAttribute("aria-expanded", String(expand));
      btn.textContent = expand ? "Thu gọn tất cả lời giải" : "Mở tất cả lời giải";
    });

    // Exam controls
    $("#exam-timer-start").addEventListener("click", toggleExamTimer);
    $("#exam-timer-reset").addEventListener("click", () => {
      const exam = EXAMS_LIST.find((e) => e.id === currentExamId) || EXAMS_LIST[0];
      resetExamTimer(exam?.durationMin || 60);
    });
    $("#exam-toggle-solutions").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      const expand = btn.getAttribute("aria-expanded") !== "true";
      $$("#exam-paper-list details.sol-details").forEach((d) => {
        d.open = expand;
      });
      btn.setAttribute("aria-expanded", String(expand));
      btn.textContent = expand ? "Thu gọn hết bài giải" : "Mở hết bài giải";
    });

    // Handbook tabs (accessible arrow-key navigation + beforematch support)
    const tablist = $("#handbook-tablist");
    const tabs = $$(".lookup-tab", tablist);
    tablist.addEventListener("click", (e) => {
      const tab = e.target.closest(".lookup-tab");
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

    ["search", "algos", "formulas", "errata"].forEach((name) => {
      const panel = $(`#hb-panel-${name}`);
      panel?.addEventListener("beforematch", () => switchHandbookTab(name));
    });

    $("#handbook-query").addEventListener("input", () => {
      if (activeHbTab !== "search") switchHandbookTab("search");
      renderHandbookSearch();
    });
    $("#handbook-chapter").addEventListener("change", () => {
      if (activeHbTab !== "search") switchHandbookTab("search");
      renderHandbookSearch();
    });

    // Settings backup & reset
    $("#export-progress-btn").addEventListener("click", exportProgress);
    $("#import-progress-input").addEventListener("change", (e) => {
      importProgress(e.target.files?.[0]);
      e.target.value = "";
    });
    $("#reset-all-progress-btn").addEventListener("click", async () => {
      const ok = await window.UniTU?.confirmModal(
        "Đặt lại tiến độ TN012?",
        "Toàn bộ đánh dấu bài học đã nắm và bài tập tự luận đã giải của môn TN012 sẽ bị xóa. Bạn chắc chắn muốn tiếp tục?",
        "Đặt lại"
      );
      if (!ok) return;
      state = { qa: {}, mcq: {}, exams: [], lastLessonId: LESSONS[1]?.id || "l-00" };
      saveState();
      switchView(currentView);
    });
  }

  function init() {
    $("#nav-badge-lessons").textContent = String(TOTAL_LESSONS);
    $("#nav-badge-exercises").textContent = String(TOTAL_EXERCISES);
    renderHandbookStatic();
    bindEvents();
    switchView("dashboard");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

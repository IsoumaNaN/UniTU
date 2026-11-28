(() => {
  "use strict";

  const SUBJECTS = window.UNITU_SUBJECTS || [];
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  let activeFilter = "all";
  let searchQuery = "";

  function normalizeVN(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .trim();
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function readSubjectProgress(subj) {
    if (!subj.storageKey || subj.status !== "ready") {
      return { mastered: 0, total: subj.stats.total || 0, exams: 0, bestScore: null };
    }
    try {
      const raw = localStorage.getItem(subj.storageKey);
      if (!raw) return { mastered: 0, total: subj.stats.total, exams: 0, bestScore: null };
      const parsed = JSON.parse(raw);
      const mcqMastered = Object.values(parsed.mcq || {}).filter((r) => r && r.mastered).length;
      const qaMastered = Object.values(parsed.qa || {}).filter((v) => v === "mastered").length;
      const exams = Array.isArray(parsed.exams) ? parsed.exams : [];
      const bestScore = exams.length ? Math.max(...exams.map((e) => Number(e.score) || 0)) : null;
      return {
        mastered: Math.min(subj.stats.total, mcqMastered + qaMastered),
        total: subj.stats.total,
        exams: exams.length,
        bestScore
      };
    } catch {
      return { mastered: 0, total: subj.stats.total, exams: 0, bestScore: null };
    }
  }

  function updateSummaryHero() {
    let readyCount = 0;
    let totalQuestions = 0;
    let totalMastered = 0;
    let totalExams = 0;

    SUBJECTS.forEach((subj) => {
      if (subj.status === "ready") {
        readyCount++;
        const p = readSubjectProgress(subj);
        totalQuestions += p.total;
        totalMastered += p.mastered;
        totalExams += p.exams;
      }
    });

    const pct = totalQuestions ? Math.round((totalMastered / totalQuestions) * 100) : 0;
    $("#hub-header-progress").textContent = `${totalMastered}/${totalQuestions} thuộc`;
    $("#hub-stat-ready").textContent = String(readyCount);
    $("#hub-stat-questions").textContent = String(totalQuestions);
    $("#hub-stat-mastered").textContent = String(totalMastered);
    $("#hub-stat-exams").textContent = String(totalExams);
    $("#hub-ring-pct").textContent = `${pct}%`;

    const ring = $("#hub-ring-fill");
    if (ring) {
      const circumference = 2 * Math.PI * 50;
      const targetOffset = circumference * (1 - pct / 100);
      requestAnimationFrame(() => {
        ring.style.strokeDashoffset = String(targetOffset);
      });
    }
  }

  function renderSubjects() {
    const qNorm = normalizeVN(searchQuery);
    const filtered = SUBJECTS.filter((s) => {
      if (activeFilter !== "all" && s.status !== activeFilter) return false;
      if (!qNorm) return true;
      const hay = normalizeVN(`${s.code} ${s.name} ${s.shortName} ${s.group} ${s.description}`);
      return hay.includes(qNorm);
    });

    const grid = $("#subjects-grid");
    const empty = $("#subjects-empty");

    if (!filtered.length) {
      grid.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    grid.innerHTML = filtered.map((subj) => {
      const p = readSubjectProgress(subj);
      const pct = p.total ? Math.round((p.mastered / p.total) * 100) : 0;
      const isReady = subj.status === "ready";

      return `
        <article class="subject-card ${isReady ? "is-ready" : "is-planned"}" style="--card-accent-light: ${subj.accent}; --card-accent-dark: ${subj.accentDark};">
          <div class="subject-top">
            <span class="subject-code">${escapeHTML(subj.code)} · ${escapeHTML(subj.group)}</span>
            <span class="tag ${isReady ? "tag-mastered" : "tag-subtle"}">
              ${isReady ? "✓ Sẵn sàng ôn" : "Sắp cập nhật"}
            </span>
          </div>

          <h3 class="subject-title">${escapeHTML(subj.name)}</h3>
          <p class="subject-desc">${escapeHTML(subj.description)}</p>

          <div class="subject-features">
            ${subj.features.map((f) => `<span class="tag tag-subtle">${escapeHTML(f)}</span>`).join("")}
          </div>

          ${isReady ? `
            <div class="subject-progress">
              <div class="subject-progress-row">
                <span>Tiến độ: <strong>${p.mastered} / ${p.total} câu (${pct}%)</strong></span>
                <span>${p.bestScore !== null ? `Thi cao nhất: <strong>${p.bestScore.toFixed(2)}</strong>` : `${subj.stats.chapters} chương`}</span>
              </div>
              <progress value="${p.mastered}" max="${p.total}" aria-label="Tiến độ môn ${escapeHTML(subj.name)}"></progress>
            </div>
          ` : ""}

          <div class="subject-footer">
            ${isReady ? `
              <a class="btn subject-card-cta" href="${escapeHTML(subj.href)}">
                <span>Vào ôn thi ${escapeHTML(subj.shortName)}</span>
                <span class="arrow-glide" aria-hidden="true">→</span>
              </a>
            ` : `
              <button type="button" class="btn btn-secondary" style="width:100%;" disabled>
                Chưa có ngân hàng câu hỏi
              </button>
            `}
          </div>
        </article>
      `;
    }).join("");

    window.UniTU?.applyStaggerFallback(grid.parentElement);
  }

  function init() {
    updateSummaryHero();
    renderSubjects();

    $$("[data-hub-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.hubFilter;
        $$("[data-hub-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        renderSubjects();
      });
    });

    $("#hub-search-input").addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderSubjects();
    });

    window.addEventListener("storage", () => {
      updateSummaryHero();
      renderSubjects();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

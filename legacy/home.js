(() => {
  "use strict";

  const SUBJECTS = window.UNITU_SUBJECTS || [];
  const $ = (sel, root = document) => root.querySelector(sel);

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

  function updateSummary() {
    let readyCount = 0;
    let totalItems = 0;
    let totalMastered = 0;
    let totalExams = 0;

    SUBJECTS.forEach((subj) => {
      if (subj.status === "ready") {
        readyCount++;
        const p = readSubjectProgress(subj);
        totalItems += p.total;
        totalMastered += p.mastered;
        totalExams += p.exams;
      }
    });

    const pct = totalItems ? Math.round((totalMastered / totalItems) * 100) : 0;
    $("#hub-header-progress").textContent = `${totalMastered}/${totalItems}`;
    $("#hub-stat-ready").textContent = String(readyCount);
    $("#hub-stat-questions").textContent = String(totalItems);
    $("#hub-stat-mastered").textContent = String(totalMastered);
    $("#hub-stat-exams").textContent = String(totalExams);
    $("#hub-ring-pct").textContent = `${pct}%`;
  }

  function resolveAccent(subj) {
    const isDark =
      document.querySelector('meta[name="color-scheme"]')?.content === "dark" ||
      (document.querySelector('meta[name="color-scheme"]')?.content !== "light" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    return isDark ? subj.accentDark : subj.accent;
  }

  function renderSubjects() {
    const qNorm = normalizeVN(searchQuery);
    const matches = (s) => {
      if (!qNorm) return true;
      const hay = normalizeVN(`${s.code} ${s.name} ${s.shortName} ${s.group} ${s.description}`);
      return hay.includes(qNorm);
    };

    const ready = SUBJECTS.filter((s) => s.status === "ready" && matches(s));
    const planned = SUBJECTS.filter((s) => s.status !== "ready" && matches(s));

    const grid = $("#subjects-grid");
    const empty = $("#subjects-empty");

    if (!ready.length) {
      grid.innerHTML = "";
      empty.hidden = false;
    } else {
      empty.hidden = true;
      // Prioritize newest study-first subjects up top
      const ordered = [...ready].sort((a, b) => {
        const rank = { "ly-thuyet-do-thi": 0, "lap-trinh-hdt": 1, "dai-so-tuyen-tinh": 2, "nhap-mon-ai": 3, "cnxh-kh": 4 };
        return (rank[a.id] ?? 9) - (rank[b.id] ?? 9);
      });

      grid.innerHTML = ordered
        .map((subj) => {
          const p = readSubjectProgress(subj);
          const pct = p.total ? Math.round((p.mastered / p.total) * 100) : 0;
          const accent = resolveAccent(subj);
          const unitLabel = subj.id === "dai-so-tuyen-tinh" || subj.id === "lap-trinh-hdt" || subj.id === "ly-thuyet-do-thi" ? "mục" : "câu";

          return `
            <a class="subject-card" href="${escapeHTML(subj.href)}" style="--card-accent: ${escapeHTML(accent)};">
              <div class="subject-body">
                <div class="subject-meta-row">
                  <span class="subject-code">${escapeHTML(subj.code)}</span>
                  <span class="subject-group">${escapeHTML(subj.group)}</span>
                </div>
                <h2 class="subject-title">${escapeHTML(subj.name)}</h2>
                <p class="subject-desc">${escapeHTML(subj.description)}</p>
                <ul class="subject-highlights">
                  ${subj.features.map((f) => `<li>${escapeHTML(f)}</li>`).join("")}
                </ul>
                <div class="subject-progress">
                  <div class="subject-progress-row">
                    <span><strong>${p.mastered}</strong> / ${p.total} ${unitLabel} (${pct}%)</span>
                    <span>${p.bestScore !== null ? `Cao nhất ${p.bestScore.toFixed(2)}` : `${subj.stats.chapters} chương`}</span>
                  </div>
                  <progress value="${p.mastered}" max="${p.total}" aria-label="Tiến độ ${escapeHTML(subj.name)}"></progress>
                </div>
              </div>
              <div class="subject-footer">
                <span>Vào ôn tập</span>
                <span aria-hidden="true">→</span>
              </div>
            </a>
          `;
        })
        .join("");
    }

    const plannedSec = $("#planned-section");
    const plannedList = $("#planned-list");
    const plannedLabel = $("#planned-summary-label");
    if (!planned.length) {
      plannedSec.hidden = true;
    } else {
      plannedSec.hidden = false;
      plannedLabel.textContent = `${planned.length} học phần dự kiến (chưa có dữ liệu)`;
      plannedList.innerHTML = planned
        .map(
          (s) => `
          <li>
            <span><span class="planned-code">${escapeHTML(s.code)}</span>${escapeHTML(s.name)}</span>
            <span class="muted-text">${escapeHTML(s.group)}</span>
          </li>
        `
        )
        .join("");
    }
  }

  function init() {
    updateSummary();
    renderSubjects();

    $("#hub-search-input").addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderSubjects();
    });

    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", renderSubjects);
    window.addEventListener("storage", () => {
      updateSummary();
      renderSubjects();
    });

    // Re-render card accents when user toggles theme in settings dialog
    document.querySelectorAll('input[name="theme-pref"]').forEach((r) => {
      r.addEventListener("change", () => setTimeout(renderSubjects, 10));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

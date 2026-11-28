(() => {
  "use strict";

  const THEME_KEY = "color-scheme";
  const FONT_KEY = "unitu_font_size";
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const darkMql = window.matchMedia("(prefers-color-scheme: dark)");

  // ==================== CROSS-DOCUMENT VIEW TRANSITION DIRECTION ====================
  if ("onpagereveal" in window) {
    window.addEventListener("pagereveal", (e) => {
      if (!e.viewTransition) return;
      e.viewTransition.ready?.catch(() => {});
      e.viewTransition.finished?.catch(() => {});
      const fromUrl = window.navigation?.activation?.from?.url || document.referrer || "";
      const toUrl = window.navigation?.activation?.entry?.url || window.location.href;
      try {
        const fromDepth = new URL(fromUrl).pathname.replace(/\/index\.html$/, "/").split("/").filter(Boolean).length;
        const toDepth = new URL(toUrl).pathname.replace(/\/index\.html$/, "/").split("/").filter(Boolean).length;
        e.viewTransition.types.add(toDepth < fromDepth ? "back" : "forward");
      } catch {
        e.viewTransition.types.add("forward");
      }
    });
  }

  // ==================== THEME & FONT PREFERENCES ====================
  function getSavedScheme() {
    try {
      const v = localStorage.getItem(THEME_KEY);
      return v === "light" || v === "dark" ? v : "system";
    } catch {
      return "system";
    }
  }

  function applyScheme(pref) {
    if (!metaScheme) return;
    if (pref === "light" || pref === "dark") {
      metaScheme.content = pref;
      try { localStorage.setItem(THEME_KEY, pref); } catch {}
    } else {
      metaScheme.content = "light dark";
      try { localStorage.removeItem(THEME_KEY); } catch {}
    }
    syncThemeUI();
  }

  function syncThemeUI() {
    const pref = getSavedScheme();
    const label = document.getElementById("system-scheme-label");
    if (label) label.textContent = darkMql.matches ? "Đang: Tối" : "Đang: Sáng";
    document.querySelectorAll('input[name="theme-pref"]').forEach((input) => {
      input.checked = input.value === pref;
    });
  }

  function applyFontSize(size) {
    const valid = ["sm", "md", "lg"].includes(size) ? size : "md";
    document.documentElement.dataset.font = valid;
    try { localStorage.setItem(FONT_KEY, valid); } catch {}
    document.querySelectorAll('input[name="font-size"]').forEach((r) => {
      r.checked = r.value === valid;
    });
  }

  darkMql.addEventListener("change", syncThemeUI);
  window.addEventListener("storage", (e) => {
    if (e.key === THEME_KEY && metaScheme) {
      metaScheme.content = e.newValue === "light" || e.newValue === "dark" ? e.newValue : "light dark";
      syncThemeUI();
    } else if (e.key === FONT_KEY) {
      applyFontSize(e.newValue || "md");
    }
  });

  // ==================== TOP-LAYER DIALOG EXIT + LIGHT-DISMISS FALLBACK ====================
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
      return false;
    }
    const probe = document.createElement("div");
    probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = "none";
    supportsDisplayTransition = getComputedStyle(probe).display === "block";
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
  }

  async function closeDialogAnimated(dialog, returnValue) {
    if (!dialog || !dialog.open) return;
    if (!supportsTopLayerExit()) {
      if (dialog.hasAttribute("data-closing")) return;
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 600))
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }
    dialog.close(returnValue);
  }

  function enhanceDialogs() {
    const hasClosedBy = "closedBy" in HTMLDialogElement.prototype;
    document.querySelectorAll("dialog").forEach((dialog) => {
      // Intercept Esc / native cancel so Firefox/Safari also play exit animation
      dialog.addEventListener("cancel", (event) => {
        if (!supportsTopLayerExit()) {
          event.preventDefault();
          closeDialogAnimated(dialog, "cancel");
        }
      });

      // Intercept <form method="dialog"> submit when fallback exit animation is needed
      dialog.addEventListener("submit", (event) => {
        if (event.target.method === "dialog" && !supportsTopLayerExit()) {
          event.preventDefault();
          const rv = event.submitter?.value ?? "";
          closeDialogAnimated(dialog, rv);
        }
      });

      // Mandatory backdrop light-dismiss fallback when closedBy is unsupported
      if (!hasClosedBy && dialog.getAttribute("closedby") === "any") {
        dialog.addEventListener("click", (event) => {
          if (event.target !== dialog) return;
          const rect = dialog.getBoundingClientRect();
          const inside =
            rect.top <= event.clientY &&
            event.clientY <= rect.top + rect.height &&
            rect.left <= event.clientX &&
            event.clientX <= rect.left + rect.width;
          if (!inside) closeDialogAnimated(dialog, "cancel");
        });
      }
    });
  }

  // ==================== ACCORDION COMMANDFOR + FALLBACK ====================
  function handleToggleAll(targetEl, sourceBtn) {
    if (!targetEl || !sourceBtn) return;
    const expand = sourceBtn.getAttribute("aria-expanded") !== "true";
    targetEl.querySelectorAll(":scope > details").forEach((d) => {
      d.open = expand;
    });
    sourceBtn.setAttribute("aria-expanded", String(expand));
  }

  function syncToggleAllButton(detailsEl) {
    const container = detailsEl.parentElement;
    if (!container || !container.id) return;
    const btn = document.querySelector(`[commandfor="${CSS.escape(container.id)}"][command="--toggle-all"]`);
    if (!btn) return;
    const items = container.querySelectorAll(":scope > details");
    const allOpen = items.length > 0 && Array.prototype.every.call(items, (d) => d.open);
    btn.setAttribute("aria-expanded", String(allOpen));
  }

  document.addEventListener("command", (event) => {
    if (event.command !== "--toggle-all") return;
    handleToggleAll(event.target, event.source);
  }, { capture: true });

  if (!Object.hasOwn(HTMLButtonElement.prototype, "commandForElement")) {
    document.addEventListener("click", (event) => {
      const btn = event.target.closest('[command="--toggle-all"][commandfor]');
      if (!btn) return;
      const target = document.getElementById(btn.getAttribute("commandfor"));
      handleToggleAll(target, btn);
    });
  }

  document.addEventListener("toggle", (event) => {
    if (event.target instanceof HTMLDetailsElement) {
      syncToggleAllButton(event.target);
    }
  }, { capture: true });

  // ==================== SIBLING-INDEX() STAGGER FALLBACK ====================
  const supportsSiblingIndex =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("animation-delay: calc(sibling-index() * 0.1s)");

  function applyStaggerFallback(root = document) {
    if (supportsSiblingIndex) return;
    root.querySelectorAll(".stagger-group").forEach((group) => {
      Array.from(group.children).forEach((el, idx) => {
        el.style.setProperty("--sibling-index", String(idx + 1));
      });
    });
  }

  // ==================== LIVE ANNOUNCER ====================
  let announceTimer = null;
  function announce(msg) {
    const el = document.getElementById("live-status");
    if (!el) return;
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      el.textContent = "";
      requestAnimationFrame(() => {
        el.textContent = msg;
      });
    }, 120);
  }

  // ==================== CONFIRM MODAL HELPER ====================
  function confirmModal(title, message, okLabel = "Đồng ý") {
    return new Promise((resolve) => {
      const dialog = document.getElementById("confirm-dialog");
      if (!dialog) return resolve(true);
      document.getElementById("confirm-title").textContent = title;
      document.getElementById("confirm-message").textContent = message;
      document.getElementById("confirm-ok-btn").textContent = okLabel;
      const onClose = () => {
        dialog.removeEventListener("close", onClose);
        resolve(dialog.returnValue === "confirm");
      };
      dialog.addEventListener("close", onClose);
      dialog.showModal();
    });
  }

  // ==================== INIT SHARED CONTROLS ====================
  function initShared() {
    enhanceDialogs();
    syncThemeUI();
    try {
      applyFontSize(localStorage.getItem(FONT_KEY) || "md");
    } catch {
      applyFontSize("md");
    }
    applyStaggerFallback();

    const settingsBtn = document.getElementById("open-settings-btn");
    const settingsDialog = document.getElementById("settings-dialog");
    if (settingsBtn && settingsDialog) {
      settingsBtn.addEventListener("click", () => {
        syncThemeUI();
        settingsDialog.showModal();
      });
    }

    document.querySelectorAll('input[name="theme-pref"]').forEach((r) => {
      r.addEventListener("change", () => {
        if (r.checked) applyScheme(r.value);
      });
    });

    document.querySelectorAll('input[name="font-size"]').forEach((r) => {
      r.addEventListener("change", () => {
        if (r.checked) applyFontSize(r.value);
      });
    });
  }

  window.UniTU = {
    initShared,
    applyStaggerFallback,
    closeDialogAnimated,
    confirmModal,
    announce,
    syncThemeUI
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initShared);
  } else {
    initShared();
  }
})();

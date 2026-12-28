(() => {
  const root = document.documentElement;
  const THEME_KEY = "boleh-tahu-theme";

  // 1. Light / Dark Mode Toggle (defaults to OS setting)
  const getSystemTheme = () =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    const btn = document.querySelector("[data-theme-toggle]");
    if (btn) {
      const nextLabel = theme === "dark" ? "Ganti ke Light Mode" : "Ganti ke Dark Mode";
      btn.setAttribute("aria-label", nextLabel);
      btn.setAttribute("title", nextLabel);
    }
  };

  const savedTheme = (() => {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  })();

  applyTheme(savedTheme === "dark" || savedTheme === "light" ? savedTheme : getSystemTheme());

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
    let manual = null;
    try {
      manual = localStorage.getItem(THEME_KEY);
    } catch {}
    if (!manual) applyTheme(event.matches ? "dark" : "light");
  });

  const themeBtn = document.querySelector("[data-theme-toggle]");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
    });
  }

  // 2. Reading Progress Bar fallback (for browsers without CSS animation-timeline: scroll())
  const progressBar = document.querySelector("[data-reading-progress]");
  if (progressBar && !CSS.supports("animation-timeline", "scroll()")) {
    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      progressBar.style.setProperty("--read-progress", ratio.toFixed(4));
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    updateProgress();
  }

  // 3. Copy Article Link Button
  const copyBtn = document.querySelector("[data-copy-link]");
  if (copyBtn) {
    const labelEl = copyBtn.querySelector("[data-copy-label]");
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        if (labelEl) {
          const prev = labelEl.textContent;
          labelEl.textContent = "Tautan disalin!";
          setTimeout(() => {
            labelEl.textContent = prev;
          }, 2000);
        }
      } catch {
        window.prompt("Salin tautan artikel ini:", window.location.href);
      }
    });
  }

  // 4. Home Page Instant Search, Category Filter & "Lihat lebih banyak"
  const grid = document.querySelector("[data-posts-grid]");
  if (grid) {
    const cards = Array.from(grid.querySelectorAll("[data-post-card]"));
    const searchInput = document.querySelector("[data-search-input]");
    const clearBtn = document.querySelector("[data-search-clear]");
    const chips = Array.from(document.querySelectorAll("[data-category-chip]"));
    const emptyState = document.querySelector("[data-empty-state]");
    const countLabel = document.querySelector("[data-posts-count]");
    const loadMoreBtn = document.querySelector("[data-load-more]");

    const initialLimit = Math.max(1, Number(grid.dataset.limit) || 6);
    let visibleLimit = initialLimit;
    let activeCategory = "all";
    let query = "";

    const renderList = () => {
      const q = query.trim().toLowerCase();
      const matched = cards.filter((card) => {
        const cat = (card.dataset.category || "").toLowerCase();
        const hay = (card.dataset.search || "").toLowerCase();
        const catOk = activeCategory === "all" || cat === activeCategory;
        const queryOk = !q || hay.includes(q);
        return catOk && queryOk;
      });

      const isFiltering = activeCategory !== "all" || q.length > 0;
      const limit = isFiltering ? matched.length : visibleLimit;

      cards.forEach((card) => {
        card.hidden = true;
      });

      matched.forEach((card, idx) => {
        if (idx < limit) {
          card.hidden = false;
        }
      });

      if (emptyState) emptyState.hidden = matched.length > 0;
      if (clearBtn) clearBtn.hidden = q.length === 0;
      if (countLabel) {
        countLabel.textContent =
          matched.length === cards.length
            ? `${cards.length} artikel`
            : `${matched.length} dari ${cards.length} artikel`;
      }
      if (loadMoreBtn) {
        loadMoreBtn.hidden = isFiltering || visibleLimit >= matched.length;
      }
    };

    if (searchInput) {
      searchInput.addEventListener("input", (event) => {
        query = event.target.value;
        renderList();
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener("click", () => {
        query = "";
        searchInput.value = "";
        searchInput.focus();
        renderList();
      });
    }

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        activeCategory = (chip.dataset.categoryChip || "all").toLowerCase();
        chips.forEach((c) => {
          const isMatch = (c.dataset.categoryChip || "all").toLowerCase() === activeCategory;
          c.setAttribute("aria-pressed", String(isMatch));
        });
        renderList();
        if (chip.dataset.scrollToPosts === "true") {
          const target = document.getElementById("daftar-artikel");
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => {
        visibleLimit += initialLimit;
        renderList();
      });
    }

    renderList();
  }
})();

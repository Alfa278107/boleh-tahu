(() => {
  const root = document.documentElement;
  const THEME_KEY = "boleh-tahu-theme";
  const THEME_COLORS = { light: "#F8F9FA", dark: "#000000" };
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const prefersReducedMotion = () => reducedMotionQuery.matches;
  const scrollBehavior = () => (prefersReducedMotion() ? "auto" : "smooth");

  // 1. Light / Dark Mode Toggle (syncs header + mobile thumb-zone dock + meta theme-color)
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-toggle]"));
  const getSystemTheme = () =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    const nextLabel = theme === "dark" ? "Ganti ke Light Mode" : "Ganti ke Dark Mode";
    themeButtons.forEach((btn) => {
      btn.setAttribute("aria-label", nextLabel);
      btn.setAttribute("title", nextLabel);
    });
    let metaTheme = document.querySelector('meta[name="theme-color"]');
    if (!metaTheme) {
      metaTheme = document.createElement("meta");
      metaTheme.setAttribute("name", "theme-color");
      document.head.appendChild(metaTheme);
    }
    metaTheme.setAttribute("content", theme === "dark" ? THEME_COLORS.dark : THEME_COLORS.light);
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

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
    });
  });

  // 2. Non-intrusive Status Toast Helper
  const toastEl = document.querySelector("[data-toast]");
  const toastMsgEl = document.querySelector("[data-toast-message]");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    if (toastMsgEl && message) toastMsgEl.textContent = message;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2000);
  };

  // 3. Unified Passive Scroll Controller (Sticky Header + Back to Top + Reading Progress Fallback)
  const siteHeader = document.querySelector("[data-site-header]") || document.querySelector(".site-header");
  const backToTopBtn = document.querySelector("[data-back-to-top]");
  const progressBar = document.querySelector("[data-reading-progress]");
  const needsProgressFallback = Boolean(progressBar && !CSS.supports("animation-timeline", "scroll()"));

  let lastScrollY = Math.max(0, window.scrollY);
  let scrollTicking = false;

  const syncScrollUI = () => {
    scrollTicking = false;
    const y = Math.max(0, window.scrollY);
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;

    // A. Adaptive Sticky Header (data-scrolled + mobile smart auto-hide)
    if (siteHeader) {
      if (y > 16) {
        siteHeader.setAttribute("data-scrolled", "true");
      } else {
        siteHeader.removeAttribute("data-scrolled");
      }

      const delta = y - lastScrollY;
      if (window.innerWidth < 768 && !prefersReducedMotion()) {
        if (y > 120 && delta > 6) {
          siteHeader.setAttribute("data-header-hidden", "true");
        } else if (delta < -4 || y <= 120) {
          siteHeader.removeAttribute("data-header-hidden");
        }
      } else {
        siteHeader.removeAttribute("data-header-hidden");
      }
    }

    // B. Floating Back to Top Button (> 360px + progress ring)
    if (backToTopBtn) {
      const showBackTop = y > 360;
      backToTopBtn.classList.toggle("is-visible", showBackTop);
      if (showBackTop) {
        backToTopBtn.removeAttribute("tabindex");
        backToTopBtn.removeAttribute("aria-hidden");
      } else {
        backToTopBtn.setAttribute("tabindex", "-1");
        backToTopBtn.setAttribute("aria-hidden", "true");
      }
      backToTopBtn.style.setProperty("--scroll-pct", (ratio * 100).toFixed(1));
    }

    // C. Reading Progress Bar Fallback
    if (needsProgressFallback && progressBar) {
      progressBar.style.setProperty("--read-progress", ratio.toFixed(4));
    }

    lastScrollY = y;
  };

  const onScrollOrResize = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(syncScrollUI);
    }
  };

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });
  syncScrollUI();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", scrollToTop);
  }

  document.querySelectorAll("[data-scroll-top]").forEach((btn) => {
    btn.addEventListener("click", scrollToTop);
  });

  // 4. Copy Article Link Micro-Interaction (icon link -> check + status toast)
  const copyButtons = Array.from(document.querySelectorAll("[data-copy-link]"));
  if (copyButtons.length > 0) {
    let copyResetTimer = null;
    copyButtons.forEach((btn) => {
      const labelEl = btn.querySelector("[data-copy-label]");
      if (labelEl && !labelEl.dataset.defaultLabel) {
        labelEl.dataset.defaultLabel = labelEl.textContent;
      }

      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          copyButtons.forEach((b) => {
            b.classList.add("is-copied");
            const lbl = b.querySelector("[data-copy-label]");
            if (lbl) {
              lbl.textContent = lbl.dataset.shortLabel === "true" ? "Tersalin" : "Tautan disalin";
            }
          });
          showToast("Tautan artikel disalin");

          if (copyResetTimer) clearTimeout(copyResetTimer);
          copyResetTimer = setTimeout(() => {
            copyButtons.forEach((b) => {
              b.classList.remove("is-copied");
              const lbl = b.querySelector("[data-copy-label]");
              if (lbl && lbl.dataset.defaultLabel) {
                lbl.textContent = lbl.dataset.defaultLabel;
              }
            });
          }, 2000);
        } catch {
          window.prompt("Salin tautan artikel ini:", window.location.href);
        }
      });
    });
  }

  // 5. Mobile Thumb-Zone Bottom Dock Actions & Desktop "/" Search Shortcut
  const searchInput = document.querySelector("[data-search-input]");
  const searchWrap = document.querySelector("[data-search-wrap]");
  const chipsWrap = document.querySelector("[data-chips-wrap]");

  const focusSearchSmooth = () => {
    if (!searchInput) return false;
    searchInput.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
    searchInput.focus({ preventScroll: true });
    return true;
  };

  document.querySelectorAll("[data-dock-search]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!focusSearchSmooth()) {
        const homeUrl = btn.dataset.homeUrl || "/";
        window.location.href = `${homeUrl}#cari-artikel`;
      }
    });
  });

  document.querySelectorAll("[data-dock-topics]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById("filter-kategori") || document.getElementById("daftar-artikel");
      if (target) {
        target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      } else {
        const homeUrl = btn.dataset.homeUrl || "/";
        window.location.href = `${homeUrl}#daftar-artikel`;
      }
    });
  });

  if (window.location.hash === "#cari-artikel" && searchInput) {
    requestAnimationFrame(() => searchInput.focus());
  }

  if (searchInput) {
    document.addEventListener("keydown", (event) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const active = document.activeElement;
      const tag = active ? active.tagName : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (active && active.isContentEditable)) {
        return;
      }
      event.preventDefault();
      focusSearchSmooth();
      searchInput.select();
    });
  }

  if (chipsWrap) {
    const scroller = chipsWrap.querySelector(".category-chips");
    if (scroller) {
      const syncChipsFade = () => {
        const atEnd = scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 6;
        chipsWrap.classList.toggle("is-end", atEnd);
      };
      scroller.addEventListener("scroll", syncChipsFade, { passive: true });
      window.addEventListener("resize", syncChipsFade, { passive: true });
      syncChipsFade();
    }
  }

  // 6. Below-the-Fold Scroll Reveal (Progressive Enhancement via .js-reveal, once-only)
  const revealCandidates = Array.from(
    document.querySelectorAll("[data-reveal], .prose .article-figure"),
  );
  if (revealCandidates.length > 0 && "IntersectionObserver" in window && !prefersReducedMotion()) {
    root.classList.add("js-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries.filter((entry) => entry.isIntersecting);
        let cardStep = 0;
        entering.forEach((entry) => {
          const el = entry.target;
          if (el.matches("[data-post-card]")) {
            el.style.setProperty("--stagger-index", String(Math.min(cardStep, 4)));
            cardStep++;
          } else {
            el.style.setProperty("--stagger-index", "0");
          }
          el.classList.add("is-revealed");
          observer.unobserve(el);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" },
    );

    revealCandidates.forEach((el) => {
      // Keep elements already visible near top of initial viewport instant to avoid LCP/above-fold flash
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.45 && rect.bottom > 0) {
        return;
      }
      el.classList.add("reveal-item");
      observer.observe(el);
    });
  }

  // 7. Home Page Instant Search, Category Filter & "Lihat lebih banyak"
  const grid = document.querySelector("[data-posts-grid]");
  if (grid) {
    const cards = Array.from(grid.querySelectorAll("[data-post-card]"));
    const clearBtn = document.querySelector("[data-search-clear]");
    const chips = Array.from(document.querySelectorAll("[data-category-chip]"));
    const emptyState = document.querySelector("[data-empty-state]");
    const countLabel = document.querySelector("[data-posts-count]");
    const loadMoreBtn = document.querySelector("[data-load-more]");

    const initialLimit = Math.max(1, Number(grid.dataset.limit) || 6);
    let visibleLimit = initialLimit;
    let activeCategory = "all";
    let query = "";

    const renderList = (animateFilter = false) => {
      const q = query.trim().toLowerCase();
      if (searchWrap) searchWrap.classList.toggle("has-query", q.length > 0);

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
        card.classList.remove("is-filter-enter");
      });

      matched.forEach((card, idx) => {
        if (idx < limit) {
          card.hidden = false;
          card.classList.add("is-revealed");
          if (animateFilter && !prefersReducedMotion()) {
            card.style.setProperty("--stagger-index", String(Math.min(idx, 4)));
            void card.offsetWidth;
            card.classList.add("is-filter-enter");
          }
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
        renderList(true);
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener("click", () => {
        query = "";
        searchInput.value = "";
        searchInput.focus();
        renderList(true);
      });
    }

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const nextCat = (chip.dataset.categoryChip || "all").toLowerCase();
        const changed = nextCat !== activeCategory;
        activeCategory = nextCat;
        chips.forEach((c) => {
          const isMatch = (c.dataset.categoryChip || "all").toLowerCase() === activeCategory;
          c.setAttribute("aria-pressed", String(isMatch));
        });
        renderList(changed);
        if (chip.dataset.scrollToPosts === "true") {
          const target = document.getElementById("daftar-artikel");
          if (target) target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
        }
      });
    });

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => {
        visibleLimit += initialLimit;
        renderList(true);
      });
    }

    renderList(false);
  }
})();

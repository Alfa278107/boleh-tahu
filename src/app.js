(() => {
  const root = document.documentElement;
  const THEME_KEY = "boleh-tahu-theme";
  const isArticlePage = document.body.classList.contains("page-article");
  const THEME_COLORS = {
    light: isArticlePage ? "#FFFFFF" : "#F5F7FA",
    dark: "#000000",
  };
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const prefersReducedMotion = () => reducedMotionQuery.matches;
  const scrollBehavior = () => (prefersReducedMotion() ? "auto" : "smooth");

  // Shared search & filter DOM references hoisted before scroll/dock controllers (prevents TDZ on < 768px)
  const searchInput = document.querySelector("[data-search-input]");
  const searchWrap = document.querySelector("[data-search-wrap]");
  const chipsWrap = document.querySelector("[data-chips-wrap]");

  // =========================================================================
  // 1. Light / Dark Mode + View Transitions Circular Reveal
  // =========================================================================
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

  const toggleThemeFromButton = (btn) => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const persist = () => {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
    };

    if (!document.startViewTransition || prefersReducedMotion()) {
      applyTheme(next);
      persist();
      return;
    }

    const rect = btn.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    root.classList.add("is-theme-transitioning");
    const transition = document.startViewTransition(() => {
      applyTheme(next);
      persist();
    });

    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${Math.ceil(maxRadius)}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 420,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});

    transition.finished.finally(() => {
      root.classList.remove("is-theme-transitioning");
    });
  };

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => toggleThemeFromButton(btn));
  });

  // =========================================================================
  // 2. Media Shimmer Skeleton Loading Transition (Zero Text Blocking)
  // =========================================================================
  const bindMediaSkeleton = (container) => {
    if (!container) return;
    const img = container.querySelector("img");
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) {
      container.classList.remove("is-img-loading");
      container.classList.add("is-img-loaded");
      return;
    }
    container.classList.add("is-img-loading");
    const finish = () => {
      container.classList.remove("is-img-loading");
      container.classList.add("is-img-loaded");
    };
    img.addEventListener("load", finish, { once: true });
    img.addEventListener("error", finish, { once: true });
  };

  Array.from(
    document.querySelectorAll(
      ".featured-card__media, .post-card__media, .article-cover, .article-figure, .rec-item__thumb",
    ),
  ).forEach(bindMediaSkeleton);

  // =========================================================================
  // 3. Non-Intrusive Status Toast Helper
  // =========================================================================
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

  // =========================================================================
  // 4. Floating Pill Mobile Nav — Exclusive Active State + ResizeObserver
  // =========================================================================
  const mobileDock = document.querySelector("[data-mobile-dock]");
  const dockTrack = document.querySelector("[data-dock-track]");
  const dockIndicator = document.querySelector("[data-dock-indicator]");
  const dockItems = mobileDock ? Array.from(mobileDock.querySelectorAll(".dock-btn")) : [];
  const homeDockBtn = mobileDock ? mobileDock.querySelector('[data-dock-item="home"]') : null;
  const searchDockBtn = mobileDock ? mobileDock.querySelector('[data-dock-item="search"]') : null;
  const topicsDockBtn = mobileDock ? mobileDock.querySelector('[data-dock-item="topics"]') : null;
  const tocDockBtn = mobileDock ? mobileDock.querySelector('[data-dock-item="toc"]') : null;

  // On Home: default exclusively to "Beranda". On Article: no permanent active tab by default.
  let activeDockBtn = isArticlePage
    ? null
    : homeDockBtn || (mobileDock && mobileDock.querySelector('.dock-btn[aria-current="page"]')) || null;
  let morphRafId = 0;
  let dockNavLockUntil = 0;

  const clearDockIndicator = () => {
    activeDockBtn = null;
    dockItems.forEach((b) => b.classList.remove("is-active"));
    if (dockIndicator) {
      dockIndicator.classList.remove("is-ready", "is-syncing");
    }
  };

  const syncDockIndicator = (targetBtn, instant = false) => {
    if (!mobileDock || !dockIndicator) return;
    if (!targetBtn) {
      clearDockIndicator();
      return;
    }
    activeDockBtn = targetBtn;
    dockItems.forEach((b) => b.classList.toggle("is-active", b === targetBtn));
    if (window.innerWidth >= 768) return;
    if (instant) {
      dockIndicator.classList.add("is-syncing");
    } else {
      dockIndicator.classList.remove("is-syncing");
    }
    const x = targetBtn.offsetLeft;
    const w = targetBtn.offsetWidth;
    if (w > 0) {
      dockIndicator.style.width = `${w}px`;
      dockIndicator.style.transform = `translate3d(${x}px, 0, 0)`;
      dockIndicator.classList.add("is-ready");
    }
  };

  const trackPillMorph = () => {
    if (morphRafId) cancelAnimationFrame(morphRafId);
    const start = performance.now();
    const step = (now) => {
      if (activeDockBtn) syncDockIndicator(activeDockBtn, true);
      if (now - start < 320) {
        morphRafId = requestAnimationFrame(step);
      } else {
        morphRafId = 0;
        if (dockIndicator) dockIndicator.classList.remove("is-syncing");
      }
    };
    morphRafId = requestAnimationFrame(step);
  };

  const setDockCompact = (compact) => {
    if (!mobileDock) return;
    const wasCompact = mobileDock.classList.contains("is-compact");
    if (wasCompact === compact) return;
    mobileDock.classList.toggle("is-compact", compact);
    trackPillMorph();
  };

  if (activeDockBtn) {
    syncDockIndicator(activeDockBtn, true);
    requestAnimationFrame(() => syncDockIndicator(activeDockBtn, true));
  } else {
    clearDockIndicator();
  }

  if (mobileDock) {
    if ("ResizeObserver" in window) {
      const dockRo = new ResizeObserver(() => {
        if (activeDockBtn) syncDockIndicator(activeDockBtn, true);
      });
      dockRo.observe(mobileDock);
      if (dockTrack) dockRo.observe(dockTrack);
    }

    mobileDock.addEventListener("transitionend", (event) => {
      if (event.propertyName === "width" || event.propertyName === "padding-left") {
        if (activeDockBtn) syncDockIndicator(activeDockBtn, true);
        if (dockIndicator) dockIndicator.classList.remove("is-syncing");
      }
    });
  }

  // Only Home navigation tabs ("home", "search", "topics") switch active tab on click.
  // Article action buttons ("back", "copy", "theme", "top") stay transient; "toc" is controlled by popover state.
  dockItems.forEach((btn) => {
    btn.addEventListener("click", (event) => {
      const itemKey = btn.dataset.dockItem || "";
      if (!isArticlePage && (itemKey === "home" || itemKey === "search" || itemKey === "topics")) {
        dockNavLockUntil = performance.now() + 650;
        syncDockIndicator(btn, false);
        if (itemKey === "home") {
          event.preventDefault();
          if (searchInput && document.activeElement === searchInput) {
            searchInput.blur();
          }
          setDockCompact(false);
          window.scrollTo({ top: 0, behavior: scrollBehavior() });
        }
      }
    });
  });

  // =========================================================================
  // 5. Article TOC Popover + Scroll-Spy + Reading Percentage
  // =========================================================================
  const tocPopover = document.querySelector("[data-toc-popover]");
  const tocToggles = Array.from(document.querySelectorAll("[data-toc-toggle]"));
  const tocCloseBtn = document.querySelector("[data-toc-close]");
  const tocDetails = document.querySelector("[data-toc-details]");
  const tocLinks = Array.from(document.querySelectorAll("[data-toc-link]"));
  const tocProgressEls = Array.from(document.querySelectorAll("[data-toc-progress]"));
  const articleProse = document.querySelector("[data-article-prose]");
  const articleHeadings = articleProse
    ? Array.from(articleProse.querySelectorAll("h2[id], h3[id]"))
    : [];

  const setTocPopoverOpen = (open) => {
    if (!tocPopover) return;
    tocPopover.hidden = !open;
    tocToggles.forEach((btn) => btn.setAttribute("aria-expanded", String(open)));
    if (isArticlePage) {
      if (open && tocDockBtn) {
        syncDockIndicator(tocDockBtn, false);
      } else {
        clearDockIndicator();
      }
    }
  };

  tocToggles.forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      if (tocPopover) {
        setTocPopoverOpen(tocPopover.hidden);
      } else if (tocDetails) {
        tocDetails.open = true;
        tocDetails.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
      }
    });
  });

  if (tocCloseBtn) {
    tocCloseBtn.addEventListener("click", () => setTocPopoverOpen(false));
  }

  tocLinks.forEach((link) => {
    link.addEventListener("click", () => {
      setTocPopoverOpen(false);
      if (tocDetails && window.innerWidth < 1024) {
        tocDetails.open = false;
      }
    });
  });

  document.addEventListener("click", (event) => {
    if (!tocPopover || tocPopover.hidden) return;
    if (tocPopover.contains(event.target)) return;
    if (tocToggles.some((btn) => btn.contains(event.target))) return;
    setTocPopoverOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && tocPopover && !tocPopover.hidden) {
      setTocPopoverOpen(false);
    }
  });

  // =========================================================================
  // 6. Unified Passive Scroll Controller
  //    (Sticky Header + Mobile Pill Scroll-Shrink + Floating Toolbar +
  //     Back-to-Top + TOC Scroll-Spy + Reading Percentage)
  // =========================================================================
  const siteHeader = document.querySelector("[data-site-header]") || document.querySelector(".site-header");
  const siteFooter = document.querySelector(".site-footer");
  const articleHeader = document.querySelector("[data-article-header]");
  const articleToolbar = document.querySelector("[data-article-toolbar]");
  const backToTopBtn = document.querySelector(".back-to-top[data-back-to-top]");
  const progressBar = document.querySelector("[data-reading-progress]");
  const needsProgressFallback = Boolean(progressBar && !CSS.supports("animation-timeline", "scroll()"));
  const daftarArtikelSection = document.getElementById("daftar-artikel");

  let lastScrollY = Math.max(0, window.scrollY);
  let pillAnchorY = lastScrollY;
  let scrollTicking = false;

  const syncScrollUI = () => {
    scrollTicking = false;
    const y = Math.max(0, window.scrollY);
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
    const pct = Math.round(ratio * 100);

    // A. Sticky Header (scrolled frost + mobile auto-hide)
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

    // B. Mobile Floating Pill Scroll-Shrink (> 18px safe threshold) & Home Section Sync
    if (mobileDock && window.innerWidth < 768) {
      const pillDelta = y - pillAnchorY;
      const nearEdges = y <= 48 || (maxScroll > 0 && y >= maxScroll - 48);

      if (nearEdges) {
        setDockCompact(false);
        pillAnchorY = y;
      } else if (!prefersReducedMotion() && pillDelta > 18 && y > 72) {
        setDockCompact(true);
        pillAnchorY = y;
      } else if (pillDelta < -18) {
        setDockCompact(false);
        pillAnchorY = y;
      }

      if (
        !isArticlePage &&
        daftarArtikelSection &&
        document.activeElement !== searchInput &&
        performance.now() > dockNavLockUntil
      ) {
        const rect = daftarArtikelSection.getBoundingClientRect();
        const targetKey = y > 72 && rect.top <= window.innerHeight * 0.45 ? "topics" : "home";
        const targetBtn = mobileDock.querySelector(`[data-dock-item="${targetKey}"]`);
        if (targetBtn && targetBtn !== activeDockBtn) {
          syncDockIndicator(targetBtn, false);
        }
      }
    }

    // C. Desktop & Tablet Floating Article Toolbar (>= 768px, shown after passing article header)
    if (articleToolbar) {
      const passedHeader = articleHeader
        ? articleHeader.getBoundingClientRect().bottom < 64
        : y > 260;
      articleToolbar.classList.toggle("is-visible", passedHeader);
    }

    // D. Home Floating Back to Top Button (> 360px + auto-hide before footer + SVG progress ring)
    if (backToTopBtn) {
      const footerVisible = siteFooter
        ? siteFooter.getBoundingClientRect().top < window.innerHeight - 24
        : false;
      const showBackTop = y > 360 && !footerVisible;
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

    // E. TOC Percentage & Active Heading Scroll-Spy
    if (tocProgressEls.length > 0) {
      const label = `${pct}%`;
      tocProgressEls.forEach((el) => {
        el.textContent = label;
      });
    }

    if (articleHeadings.length > 0 && tocLinks.length > 0) {
      let activeId = articleHeadings[0].id;
      for (const h of articleHeadings) {
        if (h.getBoundingClientRect().top <= 128) {
          activeId = h.id;
        } else {
          break;
        }
      }
      tocLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.tocLink === activeId);
      });
    }

    // F. Reading Progress Bar Fallback
    if (needsProgressFallback && progressBar) {
      progressBar.style.setProperty("--read-progress", ratio.toFixed(4));
    }

    lastScrollY = y;
  };

  const onScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(syncScrollUI);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      onScroll();
      if (activeDockBtn) syncDockIndicator(activeDockBtn, true);
    },
    { passive: true },
  );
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

  // =========================================================================
  // 7. Copy Article Link Micro-Interaction (icon link -> check + status toast)
  // =========================================================================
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

  // =========================================================================
  // 8. Mobile Pill Actions & Desktop "/" Search Shortcut
  // =========================================================================
  const focusSearchSmooth = () => {
    if (!searchInput) return false;
    setDockCompact(false);
    searchInput.focus({ preventScroll: true });
    searchInput.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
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
    searchInput.addEventListener("focus", () => {
      if (!isArticlePage && searchDockBtn && window.innerWidth < 768) {
        syncDockIndicator(searchDockBtn, false);
      }
    });

    searchInput.addEventListener("blur", () => {
      if (!isArticlePage && window.innerWidth < 768) {
        requestAnimationFrame(() => {
          if (activeDockBtn === searchDockBtn && document.activeElement !== searchInput) {
            const rect = daftarArtikelSection ? daftarArtikelSection.getBoundingClientRect() : null;
            const fallbackBtn =
              window.scrollY > 72 && rect && rect.top <= window.innerHeight * 0.45
                ? topicsDockBtn
                : homeDockBtn;
            if (fallbackBtn) syncDockIndicator(fallbackBtn, false);
          }
        });
      }
    });

    searchInput.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        searchInput.blur();
      }
    });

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

  // =========================================================================
  // 9. Below-the-Fold Scroll Reveal (Progressive Enhancement via .js-reveal)
  // =========================================================================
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
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        return;
      }
      el.classList.add("reveal-item");
      observer.observe(el);
    });
  }

  // =========================================================================
  // 10. Home Search, Category Filter & FLIP Grid Layout Animation
  // =========================================================================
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

    const renderList = (useFlip = false) => {
      // 1. FIRST: record positions of currently visible cards before DOM filter
      const firstRects = new Map();
      if (useFlip && !prefersReducedMotion()) {
        cards.forEach((card) => {
          if (!card.hidden) {
            firstRects.set(card, card.getBoundingClientRect());
          }
        });
      }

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

      // 2. LAST: update DOM visibility
      cards.forEach((card) => {
        card.hidden = true;
      });

      const nowVisible = [];
      matched.forEach((card, idx) => {
        if (idx < limit) {
          card.hidden = false;
          card.classList.add("is-revealed");
          nowVisible.push(card);
        }
      });

      // 3. INVERT & PLAY: animate moved cards and newly entering cards at 60fps
      if (useFlip && !prefersReducedMotion() && typeof Element.prototype.animate === "function") {
        let enterStep = 0;
        nowVisible.forEach((card) => {
          const last = card.getBoundingClientRect();
          const first = firstRects.get(card);
          if (first) {
            const dx = first.left - last.left;
            const dy = first.top - last.top;
            if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
              card.animate(
                [
                  { transform: `translate3d(${dx}px, ${dy}px, 0)` },
                  { transform: "translate3d(0, 0, 0)" },
                ],
                {
                  duration: 260,
                  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                },
              );
            }
          } else {
            const delay = Math.min(enterStep, 4) * 35;
            enterStep++;
            card.animate(
              [
                { opacity: 0, transform: "translate3d(0, 12px, 0) scale(0.97)" },
                { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
              ],
              {
                duration: 260,
                delay,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                fill: "backwards",
              },
            );
          }
        });
      }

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

  // =========================================================================
  // 11. Featured News / Content Slider Carousel (Seamless Infinite Loop + Peek + Autoplay)
  // =========================================================================
  const featuredCarousel = document.querySelector("[data-featured-carousel]");
  if (featuredCarousel) {
    const track = featuredCarousel.querySelector("[data-featured-track]");
    const realSlides = Array.from(featuredCarousel.querySelectorAll("[data-featured-slide]"));
    const dots = Array.from(featuredCarousel.querySelectorAll("[data-featured-dot]"));
    const prevBtn = featuredCarousel.querySelector("[data-featured-prev]");
    const nextBtn = featuredCarousel.querySelector("[data-featured-next]");

    if (track && realSlides.length >= 2) {
      const realCount = realSlides.length;
      const AUTOPLAY_MS = 5500;

      // Clone helper: strips slide semantics & tabstops, binds skeleton loader
      const createCloneSlide = (sourceSlide) => {
        const clone = sourceSlide.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        clone.setAttribute("data-featured-clone", "true");
        clone.removeAttribute("data-featured-slide");
        clone.removeAttribute("role");
        clone.removeAttribute("aria-roledescription");
        clone.removeAttribute("aria-label");
        Array.from(clone.querySelectorAll("a, button, input, [tabindex]")).forEach((el) => {
          el.setAttribute("tabindex", "-1");
        });
        bindMediaSkeleton(clone.querySelector(".featured-card__media"));
        return clone;
      };

      // Track order: [clone-last, real-0 .. real-(N-1), clone-first, clone-second]
      const cloneLast = createCloneSlide(realSlides[realCount - 1]);
      const cloneFirst = createCloneSlide(realSlides[0]);
      const cloneSecond = createCloneSlide(realSlides[1 % realCount]);

      track.insertBefore(cloneLast, realSlides[0]);
      track.appendChild(cloneFirst);
      track.appendChild(cloneSecond);

      const allSlides = [cloneLast, ...realSlides, cloneFirst, cloneSecond];
      const trackIdxToRealIdx = (tIdx) => (((tIdx - 1) % realCount) + realCount) % realCount;

      let currentTrackIndex = 1; // Real slide 0 sits at index 1
      let autoplayTimer = null;
      let scrollSettleTimer = null;
      let isHovered = false;
      let isFocusedInside = false;
      let isPointerDown = false;
      let isSilentJumping = false;
      let trackScrollTicking = false;

      const setActiveDotState = (realIndex) => {
        dots.forEach((dot, idx) => {
          const active = idx === realIndex;
          dot.classList.toggle("is-active", active);
          if (active) {
            dot.setAttribute("aria-current", "true");
          } else {
            dot.removeAttribute("aria-current");
          }
        });
      };

      const findClosestTrackIndex = () => {
        let closestIdx = currentTrackIndex;
        let minDelta = Infinity;
        const currentLeft = track.scrollLeft;
        allSlides.forEach((slide, idx) => {
          const dist = Math.abs(slide.offsetLeft - currentLeft);
          if (dist < minDelta) {
            minDelta = dist;
            closestIdx = idx;
          }
        });
        return closestIdx;
      };

      const jumpToTrackIndexSilently = (targetTrackIdx, immediateRestore = false) => {
        const targetSlide = allSlides[targetTrackIdx];
        if (!targetSlide) return;
        isSilentJumping = true;
        currentTrackIndex = targetTrackIdx;
        setActiveDotState(trackIdxToRealIdx(targetTrackIdx));
        track.classList.add("is-jumping");
        track.scrollTo({ left: targetSlide.offsetLeft, behavior: "auto" });
        track.scrollLeft = targetSlide.offsetLeft;
        void track.offsetWidth;
        if (immediateRestore) {
          track.classList.remove("is-jumping");
          isSilentJumping = false;
        } else {
          window.requestAnimationFrame(() => {
            track.classList.remove("is-jumping");
            isSilentJumping = false;
          });
        }
      };

      const settleIfOnClone = () => {
        if (scrollSettleTimer) {
          clearTimeout(scrollSettleTimer);
          scrollSettleTimer = null;
        }
        if (isPointerDown || isSilentJumping) return;
        const settledIdx = findClosestTrackIndex();
        currentTrackIndex = settledIdx;
        if (settledIdx === 0) {
          jumpToTrackIndexSilently(realCount);
        } else if (settledIdx > realCount) {
          jumpToTrackIndexSilently(settledIdx - realCount);
        } else {
          setActiveDotState(trackIdxToRealIdx(settledIdx));
        }
      };

      const queueCloneSettle = (delayMs = 130) => {
        if (scrollSettleTimer) clearTimeout(scrollSettleTimer);
        scrollSettleTimer = setTimeout(settleIfOnClone, delayMs);
      };

      const scrollToTrackIndex = (targetTrackIdx, smooth = true) => {
        const boundedIdx = Math.max(0, Math.min(allSlides.length - 1, targetTrackIdx));
        const targetSlide = allSlides[boundedIdx];
        if (!targetSlide) return;
        currentTrackIndex = boundedIdx;
        setActiveDotState(trackIdxToRealIdx(boundedIdx));
        const useSmooth = smooth && !prefersReducedMotion();
        track.scrollTo({
          left: targetSlide.offsetLeft,
          behavior: useSmooth ? "smooth" : "auto",
        });
        if (!useSmooth) {
          track.scrollLeft = targetSlide.offsetLeft;
          settleIfOnClone();
        } else if (boundedIdx === 0 || boundedIdx > realCount) {
          queueCloneSettle(360);
        }
      };

      const stepSlide = (delta) => {
        if (currentTrackIndex === 0) {
          jumpToTrackIndexSilently(realCount, true);
        } else if (currentTrackIndex > realCount) {
          jumpToTrackIndexSilently(currentTrackIndex - realCount, true);
        }
        scrollToTrackIndex(currentTrackIndex + delta, true);
      };

      const goToRealSlide = (realIdx, smooth = true) => {
        const normalizedReal = ((realIdx % realCount) + realCount) % realCount;
        if (currentTrackIndex === 0) {
          jumpToTrackIndexSilently(realCount, true);
        } else if (currentTrackIndex > realCount) {
          jumpToTrackIndexSilently(currentTrackIndex - realCount, true);
        }
        scrollToTrackIndex(normalizedReal + 1, smooth);
      };

      // Silent initial positioning onto real slide 0 (track index 1)
      jumpToTrackIndexSilently(1, true);
      window.requestAnimationFrame(() => {
        if (currentTrackIndex === 1) {
          jumpToTrackIndexSilently(1, true);
        }
      });

      const canAutoplay = () =>
        !prefersReducedMotion() &&
        !document.hidden &&
        !isHovered &&
        !isFocusedInside &&
        !isPointerDown;

      const stopAutoplay = () => {
        if (autoplayTimer) {
          clearTimeout(autoplayTimer);
          autoplayTimer = null;
        }
      };

      const scheduleAutoplay = () => {
        stopAutoplay();
        if (!canAutoplay()) return;
        autoplayTimer = setTimeout(() => {
          if (canAutoplay()) {
            stepSlide(1);
          }
          scheduleAutoplay();
        }, AUTOPLAY_MS);
      };

      // Sync active dot during swipe/scroll and schedule silent clone reset when scroll settles
      track.addEventListener(
        "scroll",
        () => {
          if (isSilentJumping) return;
          queueCloneSettle(180);
          if (trackScrollTicking) return;
          trackScrollTicking = true;
          window.requestAnimationFrame(() => {
            trackScrollTicking = false;
            if (isSilentJumping || track.clientWidth <= 0) return;
            const closestIdx = findClosestTrackIndex();
            currentTrackIndex = closestIdx;
            setActiveDotState(trackIdxToRealIdx(closestIdx));
          });
        },
        { passive: true },
      );

      track.addEventListener("scrollend", settleIfOnClone, { passive: true });

      window.addEventListener(
        "resize",
        () => {
          const activeRealIdx = trackIdxToRealIdx(currentTrackIndex);
          jumpToTrackIndexSilently(activeRealIdx + 1, true);
        },
        { passive: true },
      );

      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          stepSlide(-1);
          scheduleAutoplay();
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          stepSlide(1);
          scheduleAutoplay();
        });
      }

      dots.forEach((dot) => {
        dot.addEventListener("click", () => {
          const idx = Number(dot.dataset.featuredDot);
          if (Number.isFinite(idx)) {
            goToRealSlide(idx, true);
            scheduleAutoplay();
          }
        });
      });

      // Keyboard ArrowLeft / ArrowRight when focus is inside carousel
      featuredCarousel.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          stepSlide(-1);
          scheduleAutoplay();
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          stepSlide(1);
          scheduleAutoplay();
        }
      });

      // Smart UX-first pause & resume handlers
      featuredCarousel.addEventListener("mouseenter", () => {
        isHovered = true;
        stopAutoplay();
      });

      featuredCarousel.addEventListener("mouseleave", () => {
        isHovered = false;
        scheduleAutoplay();
      });

      const onPointerHold = () => {
        isPointerDown = true;
        stopAutoplay();
      };

      const onPointerRelease = () => {
        if (!isPointerDown) return;
        isPointerDown = false;
        queueCloneSettle(140);
        scheduleAutoplay();
      };

      featuredCarousel.addEventListener("pointerdown", onPointerHold, { passive: true });
      featuredCarousel.addEventListener("touchstart", onPointerHold, { passive: true });
      window.addEventListener("pointerup", onPointerRelease, { passive: true });
      window.addEventListener("pointercancel", onPointerRelease, { passive: true });
      window.addEventListener("touchend", onPointerRelease, { passive: true });
      window.addEventListener("touchcancel", onPointerRelease, { passive: true });

      featuredCarousel.addEventListener("focusin", () => {
        isFocusedInside = true;
        stopAutoplay();
      });

      featuredCarousel.addEventListener("focusout", (event) => {
        if (!featuredCarousel.contains(event.relatedTarget)) {
          isFocusedInside = false;
          scheduleAutoplay();
        }
      });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          stopAutoplay();
        } else {
          scheduleAutoplay();
        }
      });

      reducedMotionQuery.addEventListener("change", () => {
        if (prefersReducedMotion()) {
          stopAutoplay();
        } else {
          scheduleAutoplay();
        }
      });

      scheduleAutoplay();
    }
  }

  // =========================================================================
  // 12. Lightweight Image & Infographic Zoom Lightbox (.prose img)
  // =========================================================================
  const proseRoot = articleProse || document.querySelector(".prose");
  if (proseRoot) {
    let lightboxEl = null;
    let lightboxImg = null;
    let lightboxCap = null;
    let lightboxClose = null;
    let lastFocusedEl = null;
    let savedBodyOverflow = "";

    const closeLightbox = () => {
      if (!lightboxEl || lightboxEl.hidden) return;
      lightboxEl.hidden = true;
      document.body.classList.remove("is-lightbox-open");
      document.body.style.overflow = savedBodyOverflow;
      if (lightboxImg) lightboxImg.removeAttribute("src");
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus({ preventScroll: true });
      }
    };

    const ensureLightbox = () => {
      if (lightboxEl) return;
      lightboxEl = document.createElement("div");
      lightboxEl.className = "img-lightbox";
      lightboxEl.setAttribute("role", "dialog");
      lightboxEl.setAttribute("aria-modal", "true");
      lightboxEl.setAttribute("aria-label", "Perbesar gambar");
      lightboxEl.hidden = true;

      lightboxClose = document.createElement("button");
      lightboxClose.type = "button";
      lightboxClose.className = "img-lightbox__close";
      lightboxClose.setAttribute("aria-label", "Tutup pratinjau gambar");
      lightboxClose.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

      lightboxImg = document.createElement("img");
      lightboxImg.className = "img-lightbox__img";
      lightboxImg.alt = "";

      lightboxCap = document.createElement("p");
      lightboxCap.className = "img-lightbox__caption";

      lightboxEl.appendChild(lightboxClose);
      lightboxEl.appendChild(lightboxImg);
      lightboxEl.appendChild(lightboxCap);
      document.body.appendChild(lightboxEl);

      lightboxClose.addEventListener("click", closeLightbox);
      lightboxEl.addEventListener("click", (e) => {
        if (e.target === lightboxEl) {
          closeLightbox();
        }
      });
    };

    proseRoot.addEventListener("click", (event) => {
      const target = event.target;
      if (!target || target.tagName !== "IMG") return;
      if (typeof target.closest === "function" && target.closest("a[href]")) return;
      const src = target.currentSrc || target.getAttribute("src");
      if (!src) return;

      ensureLightbox();
      lastFocusedEl = document.activeElement;
      savedBodyOverflow = document.body.style.overflow || "";

      const figure = typeof target.closest === "function" ? target.closest("figure") : null;
      const figCap = figure ? figure.querySelector("figcaption") : null;
      const caption = ((figCap && figCap.textContent) || target.getAttribute("alt") || "").trim();

      lightboxImg.src = src;
      lightboxImg.alt = caption;
      lightboxCap.textContent = caption;
      lightboxCap.hidden = !caption;

      lightboxEl.hidden = false;
      document.body.classList.add("is-lightbox-open");
      document.body.style.overflow = "hidden";
      lightboxClose.focus({ preventScroll: true });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && lightboxEl && !lightboxEl.hidden) {
        closeLightbox();
      }
    });
  }
})();

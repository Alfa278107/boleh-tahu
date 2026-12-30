import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { parseFrontmatter, parseImageDirective, renderMarkdown, renderFeaturedSection, buildSite } from "./build.mjs";

// 1. YAML Frontmatter parsing
const sampleMd = `---
title: "Tes Artikel: Fakta Unik"
date: 2026-12-28
draft: false
featured: true
order: 2
tags: [tech, sains]
---
Halo **dunia**!`;

const parsed = parseFrontmatter(sampleMd);
assert.equal(parsed.data.title, "Tes Artikel: Fakta Unik");
assert.equal(parsed.data.draft, false);
assert.equal(parsed.data.featured, true);
assert.equal(parsed.data.order, 2);
assert.deepEqual(parsed.data.tags, ["tech", "sains"]);
assert.equal(parsed.body, "Halo **dunia**!");

// 2. Image alignment directives (kiri, kanan, tengah, penuh + default)
assert.deepEqual(parseImageDirective("kiri | Kabel USB-C"), { align: "left", caption: "Kabel USB-C" });
assert.deepEqual(parseImageDirective("kanan | Diagram pin"), { align: "right", caption: "Diagram pin" });
assert.deepEqual(parseImageDirective("tengah | Gelombang suara"), { align: "center", caption: "Gelombang suara" });
assert.deepEqual(parseImageDirective("penuh | Pesawat putih"), { align: "full", caption: "Pesawat putih" });
assert.deepEqual(parseImageDirective("Tanpa awalan posisi"), { align: "center", caption: "Tanpa awalan posisi" });

// 3. Markdown rendering + basePath + XSS link blocking
const html = renderMarkdown(
  [
    "![kiri | Foto kiri](/uploads/a.jpg)",
    "",
    '<img src="/uploads/b.jpg" alt="kanan | Foto HTML" />',
    "",
    "Paragraf dengan [aman](https://example.com) dan [bahaya](javascript:alert(1)).",
    "",
    "| Kolom A | Kolom B |",
    "| --- | --- |",
    "| 1 | 2 |",
  ].join("\n"),
  "/blog-boleh-tahu",
);
assert.match(html, /class="article-figure article-figure--left"/);
assert.match(html, /src="\/blog-boleh-tahu\/uploads\/a\.jpg"/);
assert.match(html, /class="article-figure article-figure--right"/);
assert.match(html, /src="\/blog-boleh-tahu\/uploads\/b\.jpg"/);
assert.match(html, /<figcaption>Foto HTML<\/figcaption>/);
assert.match(html, /<figcaption>Foto kiri<\/figcaption>/);
assert.match(html, /href="https:\/\/example\.com"/);
assert.doesNotMatch(html, /javascript:/i);
assert.match(html, /<div class="table-wrap"><table>/);

// 4. Full build test for custom root domain (https://bolehtahu.my.id) + CNAME
const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), "boleh-tahu-test-"));
try {
  const result = buildSite({ distDir: tmpDist, basePath: "", siteUrl: "https://bolehtahu.my.id" });
  assert.ok(result.postCount >= 3, "Minimal 3 artikel contoh harus terbit");
  const indexHtml = fs.readFileSync(path.join(tmpDist, "index.html"), "utf8");
  assert.match(indexHtml, /Boleh_Tahu/);
  assert.match(indexHtml, /href="\/styles\.css"/);
  assert.match(indexHtml, /src="\/app\.js"/);
  assert.match(indexHtml, /<link rel="canonical" href="https:\/\/bolehtahu\.my\.id\/" \/>/);
  assert.match(indexHtml, /<meta property="og:url" content="https:\/\/bolehtahu\.my\.id\/" \/>/);
  assert.match(indexHtml, /<meta property="og:image" content="https:\/\/bolehtahu\.my\.id\/uploads\//);
  assert.match(indexHtml, /https:\/\/youtube\.com\/@boleh_tahu/);
  assert.match(indexHtml, /https:\/\/www\.instagram\.com\/bolehtahu_/);
  assert.match(indexHtml, /https:\/\/www\.facebook\.com\/share\/1Ta6Gi9Ck6\//);
  assert.equal(fs.readFileSync(path.join(tmpDist, "CNAME"), "utf8").trim(), "bolehtahu.my.id");
  const sitemapXml = fs.readFileSync(path.join(tmpDist, "sitemap.xml"), "utf8");
  assert.match(sitemapXml, /<loc>https:\/\/bolehtahu\.my\.id\/<\/loc>/);
  assert.match(sitemapXml, /<loc>https:\/\/bolehtahu\.my\.id\/posts\/kenapa-kabel-usbc-kecepatannya-beda\/<\/loc>/);
  const robotsTxt = fs.readFileSync(path.join(tmpDist, "robots.txt"), "utf8");
  assert.match(robotsTxt, /Allow: \//);
  assert.match(robotsTxt, /Sitemap: https:\/\/bolehtahu\.my\.id\/sitemap\.xml/);
  assert.match(indexHtml, /href="\/favicon\.ico"/);
  assert.match(indexHtml, /href="\/favicon-48x48\.png"/);
  assert.match(indexHtml, /href="\/favicon-96x96\.png"/);
  assert.match(indexHtml, /href="\/apple-touch-icon\.png"/);
  assert.match(indexHtml, /"@type":"WebSite","name":"Boleh_Tahu","url":"https:\/\/bolehtahu\.my\.id\/"/);
  for (const iconFile of ["favicon.ico", "favicon-48x48.png", "favicon-96x96.png", "apple-touch-icon.png"]) {
    assert.ok(fs.existsSync(path.join(tmpDist, iconFile)), `Missing ${iconFile}`);
  }
  assert.ok(fs.existsSync(path.join(tmpDist, ".nojekyll")));
  assert.ok(fs.existsSync(path.join(tmpDist, "404.html")));

  // 5. Featured News / Content Slider Carousel (Overlay Card + Peek + Graceful <= 1 Fallback)
  assert.match(indexHtml, /role="region"\s+aria-roledescription="carousel"\s+aria-label="Artikel Pilihan"/);
  assert.match(indexHtml, /class="featured-carousel-track"/);
  assert.match(indexHtml, /class="featured-slide"[\s\S]*?role="group"[\s\S]*?aria-roledescription="slide"[\s\S]*?aria-label="1 dari \d+"/);
  assert.match(indexHtml, /class="featured-card__overlay"/);
  assert.match(indexHtml, /class="featured-card__badges"/);
  assert.doesNotMatch(indexHtml, /class="featured-card__excerpt"/);
  assert.doesNotMatch(indexHtml, /class="featured-card__cta"/);
  assert.match(indexHtml, /class="featured-nav featured-nav-prev"/);
  assert.match(indexHtml, /class="featured-nav featured-nav-next"/);
  assert.match(indexHtml, /aria-label="Buka sorotan ke-1"\s+aria-current="true"/);
  assert.match(indexHtml, /<p class="footer-brand__name"><span class="brand__wordmark">[\s\S]*?brand__underscore[\s\S]*?<span class="footer-brand__copy">© \d{4}<\/span><\/p>/);

  const singleFeaturedHtml = renderFeaturedSection(
    [
      {
        slug: "contoh-satu",
        title: "Judul Tunggal",
        dateIso: "2026-12-28",
        dateLabel: "28 Desember 2026",
        readingMinutes: 3,
        category: "Teknologi",
        excerpt: "Ringkasan singkat.",
        cover: "/uploads/a.jpg",
      },
    ],
    { featured_title: "Artikel Pilihan" },
    "",
  );
  assert.match(singleFeaturedHtml, /class="featured-static"/);
  assert.doesNotMatch(singleFeaturedHtml, /data-featured-carousel/);
  assert.doesNotMatch(singleFeaturedHtml, /featured-nav-prev/);
  assert.doesNotMatch(singleFeaturedHtml, /featured-dots/);
  assert.equal(renderFeaturedSection([], {}, ""), "");

  // 6. Floating Pill Dock CSS, Responsive 2-Col Grid, Peek & Seamless Infinite Carousel Verification
  const stylesCss = fs.readFileSync(path.join(tmpDist, "styles.css"), "utf8");
  assert.doesNotMatch(stylesCss, /\.dock-btn\[aria-current="page"\]/);
  assert.match(stylesCss, /\.dock-btn\.is-active\s*\{/);
  assert.match(stylesCss, /flex:\s*0 0 86%/);
  assert.match(stylesCss, /flex:\s*0 0 82%/);
  assert.match(stylesCss, /flex:\s*0 0 88%/);
  assert.match(stylesCss, /\.posts-grid\s*\{\s*display:\s*grid;\s*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/);

  const appJs = fs.readFileSync(path.join(tmpDist, "app.js"), "utf8");

  function createEl(tag, attrs = {}, rect = { top: 600, bottom: 900, left: 0, width: 80 }) {
    const classes = new Set((attrs.className || "").split(/\s+/).filter(Boolean));
    const listeners = {};
    const attributes = { ...(attrs.attributes || {}) };
    const children = [];
    const el = {
      tagName: tag.toUpperCase(),
      id: attrs.id || "",
      dataset: { ...(attrs.dataset || {}) },
      hidden: Boolean(attrs.hidden),
      textContent: attrs.textContent || "",
      value: "",
      children,
      offsetLeft: attrs.offsetLeft ?? 0,
      offsetWidth: attrs.offsetWidth ?? 80,
      clientWidth: attrs.clientWidth ?? 360,
      scrollWidth: attrs.scrollWidth ?? 1600,
      scrollLeft: 0,
      style: { setProperty() {} },
      classList: {
        add: (...names) => names.forEach((n) => classes.add(n)),
        remove: (...names) => names.forEach((n) => classes.delete(n)),
        toggle: (n, force) => {
          const next = force === undefined ? !classes.has(n) : Boolean(force);
          if (next) classes.add(n);
          else classes.delete(n);
          return next;
        },
        contains: (n) => classes.has(n),
      },
      setAttribute: (k, v) => {
        attributes[k] = String(v);
      },
      getAttribute: (k) => attributes[k] ?? null,
      removeAttribute: (k) => {
        delete attributes[k];
        if (k.startsWith("data-")) {
          const camel = k
            .slice(5)
            .replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
          delete el.dataset[camel];
        }
      },
      addEventListener: (type, fn) => {
        (listeners[type] ||= []).push(fn);
      },
      dispatch: (type, extra = {}) => {
        (listeners[type] || []).forEach((fn) =>
          fn({
            target: el,
            preventDefault() {},
            stopPropagation() {},
            ...extra,
          }),
        );
      },
      getBoundingClientRect: () => rect,
      scrollIntoView() {},
      scrollTo({ left = 0 } = {}) {
        el.scrollLeft = left;
      },
      appendChild(child) {
        children.push(child);
        if (el._reflow) el._reflow();
        return child;
      },
      insertBefore(child, refNode) {
        const idx = children.indexOf(refNode);
        if (idx === -1) children.push(child);
        else children.splice(idx, 0, child);
        if (el._reflow) el._reflow();
        return child;
      },
      cloneNode() {
        const clonedLink = createEl("a", { attributes: { href: "/posts/contoh/" } });
        const cloned = createEl(tag, {
          className: [...classes].join(" "),
          dataset: { ...el.dataset },
          attributes: { ...attributes },
          offsetWidth: el.offsetWidth,
        });
        cloned._link = clonedLink;
        cloned.querySelectorAll = (sel) => (sel.includes("a") ? [clonedLink] : []);
        return cloned;
      },
      contains: (other) => other === el,
      matches: () => false,
      querySelector: () => null,
      querySelectorAll: () => [],
    };
    return el;
  }

  // 6A. Home Mobile Dock exclusive highlight + Seamless Infinite Carousel (cloning, reset, autoplay, pause)
  {
    const dockIndicator = createEl("span", { className: "dock-indicator" });
    const homeBtn = createEl("a", { className: "dock-btn", dataset: { dockItem: "home" }, attributes: { "aria-current": "page" }, offsetLeft: 6, offsetWidth: 84 });
    const searchBtn = createEl("button", { className: "dock-btn", dataset: { dockItem: "search" }, offsetLeft: 94, offsetWidth: 84 });
    const topicsBtn = createEl("button", { className: "dock-btn", dataset: { dockItem: "topics" }, offsetLeft: 182, offsetWidth: 84 });
    const themeBtn = createEl("button", { className: "dock-btn", dataset: { dockItem: "theme" }, offsetLeft: 270, offsetWidth: 84 });
    const dockBtns = [homeBtn, searchBtn, topicsBtn, themeBtn];
    const searchInput = createEl("input");
    const daftarArtikel = createEl("section", { id: "daftar-artikel" }, { top: 640, bottom: 1400, left: 0, width: 390 });

    const SLIDE_STRIDE = 322; // 86% of 360px (310px) + 12px gap
    const slide0 = createEl("div", {
      dataset: { featuredSlide: "0" },
      attributes: { "data-featured-slide": "0", role: "group", "aria-roledescription": "slide", "aria-label": "1 dari 2" },
      offsetWidth: 310,
    });
    const slide1 = createEl("div", {
      dataset: { featuredSlide: "1" },
      attributes: { "data-featured-slide": "1", role: "group", "aria-roledescription": "slide", "aria-label": "2 dari 2" },
      offsetWidth: 310,
    });
    const dot0 = createEl("button", { className: "featured-dot is-active", dataset: { featuredDot: "0" }, attributes: { "aria-current": "true" } });
    const dot1 = createEl("button", { className: "featured-dot", dataset: { featuredDot: "1" } });
    const prevBtn = createEl("button");
    const nextBtn = createEl("button");
    const track = createEl("div", { clientWidth: 360 });
    track._reflow = () => {
      track.children.forEach((child, idx) => {
        child.offsetLeft = idx * SLIDE_STRIDE;
      });
    };
    track.appendChild(slide0);
    track.appendChild(slide1);

    const carousel = createEl("div");
    const viewport = createEl("div");
    const viewportVars = {};
    viewport.style.setProperty = (k, v) => {
      viewportVars[k] = v;
    };
    carousel.querySelector = (sel) => {
      if (sel === ".featured-carousel__viewport") return viewport;
      if (sel === "[data-featured-track]") return track;
      if (sel === "[data-featured-prev]") return prevBtn;
      if (sel === "[data-featured-next]") return nextBtn;
      return null;
    };
    carousel.querySelectorAll = (sel) => {
      if (sel === "[data-featured-slide]") return [slide0, slide1];
      if (sel === "[data-featured-dot]") return [dot0, dot1];
      return [];
    };

    const mobileDock = createEl("nav", { className: "mobile-dock" });
    mobileDock.querySelectorAll = (sel) => (sel === ".dock-btn" ? dockBtns : []);
    mobileDock.querySelector = (sel) => {
      if (sel === '[data-dock-item="home"]') return homeBtn;
      if (sel === '[data-dock-item="search"]') return searchBtn;
      if (sel === '[data-dock-item="topics"]') return topicsBtn;
      return null;
    };

    let activeEl = null;
    searchInput.focus = () => {
      activeEl = searchInput;
      searchInput.dispatch("focus");
    };
    searchInput.blur = () => {
      activeEl = null;
      searchInput.dispatch("blur");
    };

    const timers = new Map();
    let timerSeq = 1;
    const doc = createEl("document");
    doc.documentElement = createEl("html");
    doc.documentElement.scrollHeight = 2000;
    doc.head = createEl("head");
    doc.body = createEl("body", { className: "page-home" });
    doc.createElement = (t) => createEl(t);
    doc.hidden = false;
    Object.defineProperty(doc, "activeElement", { get: () => activeEl });
    doc.getElementById = (id) => (id === "daftar-artikel" ? daftarArtikel : null);
    doc.querySelector = (sel) => {
      if (sel === "[data-mobile-dock]") return mobileDock;
      if (sel === "[data-dock-indicator]") return dockIndicator;
      if (sel === "[data-search-input]") return searchInput;
      if (sel === "[data-featured-carousel]") return carousel;
      return null;
    };
    doc.querySelectorAll = (sel) => {
      if (sel === "[data-dock-search]") return [searchBtn];
      if (sel === "[data-dock-topics]") return [topicsBtn];
      return [];
    };

    const win = createEl("window");
    win.innerWidth = 390;
    win.innerHeight = 844;
    win.scrollY = 0;
    win.location = { hash: "", href: "https://bolehtahu.my.id/" };
    win.localStorage = { getItem: () => null, setItem() {} };
    win.matchMedia = () => ({ matches: false, addEventListener() {} });
    win.requestAnimationFrame = (cb) => {
      cb(16);
      return 1;
    };
    win.cancelAnimationFrame = () => {};
    win.CSS = { supports: () => true };

    vm.runInNewContext(appJs, {
      window: win,
      document: doc,
      localStorage: win.localStorage,
      CSS: win.CSS,
      performance: { now: () => 1000 },
      requestAnimationFrame: win.requestAnimationFrame,
      cancelAnimationFrame: win.cancelAnimationFrame,
      setTimeout: (fn, ms) => {
        const id = timerSeq++;
        timers.set(id, { fn, ms });
        return id;
      },
      clearTimeout: (id) => timers.delete(id),
    });

    // Default on Home: exclusively Beranda is active
    assert.equal(homeBtn.classList.contains("is-active"), true);
    assert.equal(searchBtn.classList.contains("is-active"), false);
    assert.equal(topicsBtn.classList.contains("is-active"), false);

    // Click Cari -> moves exclusively to Cari (Beranda is NO LONGER active)
    searchBtn.dispatch("click");
    assert.equal(homeBtn.classList.contains("is-active"), false);
    assert.equal(searchBtn.classList.contains("is-active"), true);

    // Closing/blurring search returns active highlight exclusively to Beranda
    searchInput.blur();
    assert.equal(homeBtn.classList.contains("is-active"), true);
    assert.equal(searchBtn.classList.contains("is-active"), false);

    // Click Topik -> moves exclusively to Topik
    topicsBtn.dispatch("click");
    assert.equal(homeBtn.classList.contains("is-active"), false);
    assert.equal(topicsBtn.classList.contains("is-active"), true);

    // Click Beranda -> returns exclusively to Beranda
    homeBtn.dispatch("click");
    assert.equal(homeBtn.classList.contains("is-active"), true);
    assert.equal(topicsBtn.classList.contains("is-active"), false);

    // Seamless Infinite Carousel: [cloneLast, slide0, slide1, cloneFirst, cloneSecond]
    assert.equal(track.children.length, 5, "Harus ada 1 klon awal + 2 slide asli + 2 klon akhir");
    const [cloneLast, , , cloneFirst, cloneSecond] = track.children;
    for (const clone of [cloneLast, cloneFirst, cloneSecond]) {
      assert.equal(clone.getAttribute("aria-hidden"), "true");
      assert.equal(clone.getAttribute("data-featured-clone"), "true");
      assert.equal(clone.getAttribute("role"), null);
      assert.equal(clone._link.getAttribute("tabindex"), "-1");
    }

    // Silent initial position lands directly on real slide 0 (track index 1)
    assert.equal(track.scrollLeft, SLIDE_STRIDE * 1);
    assert.equal(dot0.classList.contains("is-active"), true);

    // Autoplay step 1 -> real slide 1 (track index 2)
    const autoplayEntry = [...timers.values()].find((t) => t.ms === 5500);
    assert.ok(autoplayEntry, "Autoplay 5500ms timer harus terjadwal");
    autoplayEntry.fn();
    assert.equal(dot1.classList.contains("is-active"), true);
    assert.equal(dot1.getAttribute("aria-current"), "true");
    assert.equal(dot0.classList.contains("is-active"), false);
    assert.equal(track.scrollLeft, SLIDE_STRIDE * 2);

    // Next click from last real slide -> glides into clone-first (track index 3), dots show slide 0,
    // then scrollend silently resets track.scrollLeft back to real slide 0 (track index 1)
    nextBtn.dispatch("click");
    assert.equal(track.scrollLeft, SLIDE_STRIDE * 3);
    assert.equal(dot0.classList.contains("is-active"), true);
    track.dispatch("scrollend");
    assert.equal(track.scrollLeft, SLIDE_STRIDE * 1);
    assert.equal(dot0.classList.contains("is-active"), true);

    // Smart pause on hover & resume on mouseleave
    carousel.dispatch("mouseenter");
    assert.equal([...timers.values()].some((t) => t.ms === 5500), false, "Autoplay harus berhenti saat hover");
    carousel.dispatch("mouseleave");
    assert.equal([...timers.values()].some((t) => t.ms === 5500), true, "Autoplay harus lanjut setelah mouseleave");

    // ArrowLeft from real slide 0 -> glides backward into clone-last (track index 0), dots show slide 1,
    // then scrollend silently resets track.scrollLeft to real slide 1 (track index 2)
    carousel.dispatch("keydown", { key: "ArrowLeft" });
    assert.equal(track.scrollLeft, 0);
    assert.equal(dot1.classList.contains("is-active"), true);
    track.dispatch("scrollend");
    assert.equal(track.scrollLeft, SLIDE_STRIDE * 2);
    assert.equal(dot1.classList.contains("is-active"), true);
    assert.equal(viewportVars["--left-fade-opacity"], "0");

    // Progressive left fade appears during mid-scroll (delta > 4) and resets to 0 when settled
    track.scrollLeft = SLIDE_STRIDE * 2 + 22; // delta = 22 -> (22 - 4) / 36 = 0.500
    track.dispatch("scroll");
    assert.equal(viewportVars["--left-fade-opacity"], "0.500");
    track.scrollLeft = SLIDE_STRIDE * 2 + 3; // delta = 3 <= 4 -> 0
    track.dispatch("scroll");
    assert.equal(viewportVars["--left-fade-opacity"], "0");
  }

  // 6B. Article Mobile Dock: Kembali is NOT permanently active; only TOC highlights while popover open
  {
    const dockIndicator = createEl("span", { className: "dock-indicator" });
    const backBtn = createEl("a", { className: "dock-btn", dataset: { dockItem: "back" }, offsetLeft: 6, offsetWidth: 68 });
    const tocBtn = createEl("button", { className: "dock-btn", dataset: { dockItem: "toc" }, offsetLeft: 78, offsetWidth: 68 });
    const copyBtn = createEl("button", { className: "dock-btn", dataset: { dockItem: "copy" }, offsetLeft: 150, offsetWidth: 68 });
    const themeBtn = createEl("button", { className: "dock-btn", dataset: { dockItem: "theme" }, offsetLeft: 222, offsetWidth: 68 });
    const topBtn = createEl("button", { className: "dock-btn", dataset: { dockItem: "top" }, offsetLeft: 294, offsetWidth: 68 });
    const dockBtns = [backBtn, tocBtn, copyBtn, themeBtn, topBtn];
    const tocPopover = createEl("div", { hidden: true });

    const mobileDock = createEl("nav", { className: "mobile-dock" });
    mobileDock.querySelectorAll = (sel) => (sel === ".dock-btn" ? dockBtns : []);
    mobileDock.querySelector = (sel) => (sel === '[data-dock-item="toc"]' ? tocBtn : null);

    const doc = createEl("document");
    doc.documentElement = createEl("html");
    doc.documentElement.scrollHeight = 2400;
    doc.head = createEl("head");
    doc.body = createEl("body", { className: "page-article" });
    doc.createElement = (t) => createEl(t);
    doc.hidden = false;
    doc.getElementById = () => null;
    doc.querySelector = (sel) => {
      if (sel === "[data-mobile-dock]") return mobileDock;
      if (sel === "[data-dock-indicator]") return dockIndicator;
      if (sel === "[data-toc-popover]") return tocPopover;
      return null;
    };
    doc.querySelectorAll = (sel) => {
      if (sel === "[data-toc-toggle]") return [tocBtn];
      return [];
    };

    const win = createEl("window");
    win.innerWidth = 390;
    win.innerHeight = 844;
    win.scrollY = 0;
    win.location = { hash: "", href: "https://bolehtahu.my.id/posts/contoh/" };
    win.localStorage = { getItem: () => null, setItem() {} };
    win.matchMedia = () => ({ matches: false, addEventListener() {} });
    win.requestAnimationFrame = (cb) => {
      cb(16);
      return 1;
    };
    win.cancelAnimationFrame = () => {};
    win.CSS = { supports: () => true };

    vm.runInNewContext(appJs, {
      window: win,
      document: doc,
      localStorage: win.localStorage,
      CSS: win.CSS,
      performance: { now: () => 1000 },
      requestAnimationFrame: win.requestAnimationFrame,
      cancelAnimationFrame: win.cancelAnimationFrame,
      setTimeout: () => 1,
      clearTimeout: () => {},
    });

    // No button (including Kembali) is active on Article page load
    assert.equal(dockBtns.some((b) => b.classList.contains("is-active")), false);
    assert.equal(dockIndicator.classList.contains("is-ready"), false);

    // Clicking transient action buttons (Kembali, Salin, Atas) does NOT make them active tabs
    backBtn.dispatch("click");
    topBtn.dispatch("click");
    assert.equal(backBtn.classList.contains("is-active"), false);
    assert.equal(topBtn.classList.contains("is-active"), false);
    assert.equal(dockIndicator.classList.contains("is-ready"), false);

    // Opening Daftar Isi popover highlights ONLY Daftar Isi; closing it clears highlight
    tocBtn.dispatch("click");
    assert.equal(tocPopover.hidden, false);
    assert.equal(tocBtn.classList.contains("is-active"), true);
    assert.equal(dockIndicator.classList.contains("is-ready"), true);

    tocBtn.dispatch("click");
    assert.equal(tocPopover.hidden, true);
    assert.equal(tocBtn.classList.contains("is-active"), false);
    assert.equal(dockIndicator.classList.contains("is-ready"), false);
  }
} finally {
  fs.rmSync(tmpDist, { recursive: true, force: true });
}

console.log("Semua pengujian lulus (frontmatter, posisi gambar, keamanan URL, dan build GitHub Pages).");

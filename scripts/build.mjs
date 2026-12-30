import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

// Inline crisp SVG icons (no external icon library or emoji needed)
const ICONS = {
  youtube: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg>`,
  instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4Z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z"/></svg>`,
  sun: `<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  search: `<svg class="search-wrap__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  searchDock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>`,
  arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m6 6-6-6 6-6"/></svg>`,
  arrowUp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>`,
  link: `<svg class="icon-link" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  check: `<svg class="icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>`,
  topics: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
  list: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`,
  chevronDown: `<svg class="toc-mobile__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  chevronLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/></svg>`,
  xBrand: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
};

export function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function normalizeBasePath(basePath = "") {
  const cleaned = String(basePath || "").trim().replace(/\/+$/, "");
  if (!cleaned || cleaned === "/") return "";
  return cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
}

export function withBase(assetPath, basePath = "") {
  if (!assetPath) return "";
  const raw = String(assetPath).trim();
  if (/^(https?:|mailto:|#)/i.test(raw)) return raw;
  const clean = raw.startsWith("/") ? raw : `/${raw}`;
  return `${basePath}${clean}`;
}

export function sanitizeUrl(url = "", basePath = "") {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "#";
  if (/^(https?:|mailto:|#)/i.test(trimmed)) return trimmed;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return "#"; // blocks javascript:, data:, vbscript:
  return withBase(trimmed, basePath);
}

// Lightweight YAML frontmatter parser tailored for Pages CMS markdown files
// shortcut: covers flat/list/multiline YAML produced by Pages CMS; upgrade to js-yaml if nested frontmatter objects are added later
function parseYamlScalar(raw) {
  const value = raw.trim();
  if (value === "" || value === "null" || value === "~") return "";
  if (value === "true") return true;
  if (value === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    const inner = value.slice(1, -1);
    return value.startsWith('"')
      ? inner.replace(/\\"/g, '"').replace(/\\n/g, "\n").replace(/\\\\/g, "\\")
      : inner.replace(/''/g, "'");
  }
  if (value.startsWith("[") && value.endsWith("]")) {
    const inner = value.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(",").map((part) => parseYamlScalar(part));
  }
  return value;
}

export function parseFrontmatter(rawText) {
  const text = rawText.replace(/\r\n/g, "\n");
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: text.trim() };

  const [, yamlBlock, body] = match;
  const data = {};
  const lines = yamlBlock.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;

    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, rest] = kv;

    // Multiline block scalar (| or >)
    if (rest === "|" || rest === ">" || rest === "|-" || rest === ">-") {
      const collected = [];
      let baseIndent = null;
      while (i + 1 < lines.length) {
        const nextLine = lines[i + 1];
        if (nextLine.trim() === "") {
          collected.push("");
          i++;
          continue;
        }
        const indentMatch = nextLine.match(/^(\s+)/);
        if (!indentMatch) break;
        if (baseIndent === null) baseIndent = indentMatch[1].length;
        if (indentMatch[1].length < baseIndent) break;
        collected.push(nextLine.slice(baseIndent));
        i++;
      }
      data[key] = rest.startsWith(">")
        ? collected.join(" ").replace(/\s+/g, " ").trim()
        : collected.join("\n").trim();
      continue;
    }

    // Multiline YAML list
    if (rest === "") {
      const items = [];
      while (i + 1 < lines.length && /^\s*-\s+/.test(lines[i + 1])) {
        items.push(parseYamlScalar(lines[i + 1].replace(/^\s*-\s+/, "")));
        i++;
      }
      data[key] = items.length > 0 ? items : "";
      continue;
    }

    data[key] = parseYamlScalar(rest);
  }

  return { data, body: body.trim() };
}

// Parse image alignment & caption from alt text or title:
// e.g. "kiri | Ilustrasi kabel", "kanan | ...", "tengah | ...", "penuh | ..."
export function parseImageDirective(altRaw = "", titleRaw = "") {
  const alignMap = {
    kiri: "left",
    left: "left",
    kanan: "right",
    right: "right",
    tengah: "center",
    center: "center",
    penuh: "full",
    full: "full",
    lebar: "full",
  };

  let align = "center";
  let caption = String(altRaw || "").trim();
  const title = String(titleRaw || "").trim();

  const pipeMatch = caption.match(/^([a-zA-Z]+)\s*\|\s*(.*)$/);
  if (pipeMatch && alignMap[pipeMatch[1].toLowerCase()]) {
    align = alignMap[pipeMatch[1].toLowerCase()];
    caption = pipeMatch[2].trim();
  } else if (title && alignMap[title.toLowerCase()]) {
    align = alignMap[title.toLowerCase()];
  } else if (!caption && title) {
    caption = title;
  }

  return { align, caption };
}

function renderFigure(src, altRaw, titleRaw, basePath) {
  const { align, caption } = parseImageDirective(altRaw, titleRaw);
  const safeSrc = sanitizeUrl(src, basePath);
  const safeAlt = escapeHtml(caption || "Ilustrasi artikel");
  const figcaption = caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : "";
  return `<figure class="article-figure article-figure--${align}"><img src="${escapeHtml(safeSrc)}" alt="${safeAlt}" loading="lazy" decoding="async" />${figcaption}</figure>`;
}

function renderInline(text, basePath) {
  const placeholders = [];
  const hold = (html) => {
    const token = `\u0000HOLD${placeholders.length}\u0000`;
    placeholders.push(html);
    return token;
  };

  let out = String(text || "");

  // Inline code first so markdown inside backticks isn't transformed
  out = out.replace(/`([^`]+)`/g, (_, code) => hold(`<code>${escapeHtml(code)}</code>`));

  // Inline images (if embedded inside a sentence)
  out = out.replace(
    /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
    (_, alt, src, title) => hold(renderFigure(src, alt, title || "", basePath)),
  );

  // Links
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, label, href, title) => {
    const safeHref = sanitizeUrl(href, basePath);
    const isExternal = /^https?:/i.test(safeHref);
    const attrs = isExternal ? ` target="_blank" rel="noopener noreferrer"` : "";
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
    return hold(`<a href="${escapeHtml(safeHref)}"${titleAttr}${attrs}>${escapeHtml(label)}</a>`);
  });

  // Escape remaining raw HTML characters in prose
  out = escapeHtml(out);

  // Emphasis & strikethrough
  out = out.replace(/\*\*\*([^*]+)\*\*\*/g, "<strong><em>$1</em></strong>");
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  out = out.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>");
  out = out.replace(/~~([^~]+)~~/g, "<del>$1</del>");

  return out.replace(/\u0000HOLD(\d+)\u0000/g, (_, idx) => placeholders[Number(idx)]);
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

export function renderMarkdown(markdown, basePath = "") {
  const lines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    const fence = trimmed.match(/^```(\w*)$/);
    if (fence) {
      const lang = fence[1];
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      const langClass = lang ? ` class="language-${escapeHtml(lang)}"` : "";
      html.push(`<pre><code${langClass}>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
      continue;
    }

    // Standalone image line (optionally followed immediately by *italic caption*)
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
    if (imgMatch) {
      let [, alt, src, title] = imgMatch;
      if (!alt && !title && i + 1 < lines.length) {
        const nextCaption = lines[i + 1].trim().match(/^\*([^*]+)\*$/);
        if (nextCaption) {
          alt = nextCaption[1];
          i++;
        }
      }
      html.push(renderFigure(src, alt, title || "", basePath));
      i++;
      continue;
    }

    // Safe raw <img ...> tag if emitted by rich-text editor HTML mode
    if (/^<img\s+[^>]+>$/i.test(trimmed)) {
      const srcM = trimmed.match(/src=["']([^"']+)["']/i);
      const altM = trimmed.match(/alt=["']([^"']*)["']/i);
      const titleM = trimmed.match(/title=["']([^"']*)["']/i);
      if (srcM) {
        html.push(renderFigure(srcM[1], altM ? altM[1] : "", titleM ? titleM[1] : "", basePath));
        i++;
        continue;
      }
    }

    // Safe raw <figure> block if pasted via HTML mode in Pages CMS
    if (/^<figure[\s>]/i.test(trimmed)) {
      const block = [line];
      while (i + 1 < lines.length && !/<\/figure>/i.test(lines[i])) {
        i++;
        block.push(lines[i]);
      }
      i++;
      const rewritten = block
        .join("\n")
        .replace(/src="(\/uploads\/[^"]+)"/gi, (_, p) => `src="${escapeHtml(withBase(p, basePath))}"`);
      html.push(rewritten);
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      html.push("<hr />");
      i++;
      continue;
    }

    // Headings
    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const content = renderInline(heading[2], basePath);
      const id = heading[2]
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-");
      html.push(`<h${level} id="${escapeHtml(id)}">${content}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      html.push(`<blockquote>${renderMarkdown(quoteLines.join("\n"), basePath)}</blockquote>`);
      continue;
    }

    // GFM Table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(lines[i + 1].trim())
    ) {
      const headers = splitTableRow(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h, basePath)}</th>`).join("")}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map((r) => `<tr>${r.map((c) => `<td>${renderInline(c, basePath)}</td>`).join("")}</tr>`)
        .join("")}</tbody>`;
      html.push(`<div class="table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(`<li>${renderInline(lines[i].trim().replace(/^[-*+]\s+/, ""), basePath)}</li>`);
        i++;
      }
      html.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${renderInline(lines[i].trim().replace(/^\d+\.\s+/, ""), basePath)}</li>`);
        i++;
      }
      html.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // Paragraph (stop when another block starts)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,6}\s|```|>|[-*+]\s|\d+\.\s|!\[|<figure|(-{3,}|\*{3,}|_{3,})$)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    html.push(`<p>${renderInline(paraLines.join(" "), basePath)}</p>`);
  }

  return html.join("\n");
}

function slugFromFilename(filename) {
  return filename
    .replace(/\.md$/i, "")
    .replace(/^\d{4}-\d{2}-\d{2}-/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatDateId(dateValue) {
  const str = String(dateValue || "").slice(0, 10);
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return str || "";
  const [, year, month, day] = m;
  return `${Number(day)} ${MONTHS_ID[Number(month) - 1] || month} ${year}`;
}

function estimateReadingMinutes(markdown = "") {
  const words = String(markdown)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[#>*`_\-\[\]()]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function renderSocialButtons(socials = {}, variant = "pill") {
  const platforms = [
    { key: "youtube", label: "YouTube", desc: "Tonton penjelasan singkat & visual" },
    { key: "instagram", label: "Instagram", desc: "Fakta unik & konten harian" },
    { key: "facebook", label: "Facebook", desc: "Ikuti update & diskusi terbaru" },
  ];

  const items = platforms
    .filter(({ key }) => socials[key] && String(socials[key]).trim())
    .map(({ key, label, desc }) => {
      const href = escapeHtml(sanitizeUrl(socials[key]));
      if (variant === "icon") {
        return `<a class="icon-btn" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${label}" title="${label}">${ICONS[key]}</a>`;
      }
      if (variant === "card") {
        return `<a class="follow-card follow-card--${key}" href="${href}" target="_blank" rel="noopener noreferrer"><span class="follow-card__icon">${ICONS[key]}</span><span><span class="follow-card__label">${label}</span><span class="follow-card__sub">${desc}</span></span></a>`;
      }
      return `<a class="social-pill social-pill--${key}" href="${href}" target="_blank" rel="noopener noreferrer">${ICONS[key]}<span>${label}</span></a>`;
    });

  return items.join("");
}

function renderFeaturedCard(post, basePath, index = 0) {
  const postUrl = withBase(`/posts/${post.slug}/`, basePath);
  const coverUrl = post.cover ? withBase(post.cover, basePath) : withBase("/uploads/banner-boleh-tahu.jpg", basePath);
  const imgLoadingAttr = index === 0 ? 'fetchpriority="high"' : 'loading="lazy"';

  return `
    <article class="featured-card">
      <div class="featured-card__media">
        <img src="${escapeHtml(coverUrl)}" alt="${escapeHtml(post.title)}" ${imgLoadingAttr} decoding="async" />
      </div>
      <div class="featured-card__badges">
        <span class="badge badge--featured">Pilihan</span>
        <span class="badge">${escapeHtml(post.category)}</span>
      </div>
      <div class="featured-card__overlay">
        <h3 class="featured-card__title">
          <a class="featured-card__link" href="${escapeHtml(postUrl)}">${escapeHtml(post.title)}</a>
        </h3>
        <div class="featured-card__meta tabular">
          <time datetime="${escapeHtml(post.dateIso)}">${escapeHtml(post.dateLabel)}</time>
          <span aria-hidden="true">·</span>
          <span>${post.readingMinutes} menit baca</span>
        </div>
      </div>
    </article>`;
}

export function renderFeaturedSection(featuredPosts, settings, basePath) {
  if (!featuredPosts || featuredPosts.length === 0) return "";
  const sectionTitle = settings.featured_title || "Artikel Pilihan";
  const total = featuredPosts.length;

  // Graceful fallback when <= 1 featured post: static spotlight card without arrows, dots, or autoplay
  if (total === 1) {
    return `
      <section class="featured-section" aria-labelledby="judul-pilihan">
        <div class="section-head">
          <h2 id="judul-pilihan" class="section-title">
            <span class="section-mark" aria-hidden="true"></span>
            ${escapeHtml(sectionTitle)}
          </h2>
          <span class="section-count">1 sorotan</span>
        </div>
        <div class="featured-static">
          ${renderFeaturedCard(featuredPosts[0], basePath, 0)}
        </div>
      </section>`;
  }

  const slidesHtml = featuredPosts
    .map(
      (post, idx) => `
            <div
              class="featured-slide"
              role="group"
              aria-roledescription="slide"
              aria-label="${idx + 1} dari ${total}"
              data-featured-slide="${idx}"
            >
              ${renderFeaturedCard(post, basePath, idx)}
            </div>`,
    )
    .join("");

  const dotsHtml = featuredPosts
    .map(
      (_, idx) => `
            <button
              class="featured-dot${idx === 0 ? " is-active" : ""}"
              type="button"
              data-featured-dot="${idx}"
              aria-label="Buka sorotan ke-${idx + 1}"
              ${idx === 0 ? 'aria-current="true"' : ""}
            >
              <span class="featured-dot__pill" aria-hidden="true"></span>
            </button>`,
    )
    .join("");

  return `
      <section class="featured-section" aria-labelledby="judul-pilihan">
        <div class="section-head">
          <h2 id="judul-pilihan" class="section-title">
            <span class="section-mark" aria-hidden="true"></span>
            ${escapeHtml(sectionTitle)}
          </h2>
          <span class="section-count">${total} sorotan</span>
        </div>

        <div
          class="featured-carousel"
          role="region"
          aria-roledescription="carousel"
          aria-label="${escapeHtml(sectionTitle)}"
          data-featured-carousel
        >
          <div class="featured-carousel__viewport">
            <div class="featured-carousel-track" data-featured-track>
              ${slidesHtml}
            </div>
            <button
              class="featured-nav featured-nav-prev"
              type="button"
              data-featured-prev
              aria-label="Sorotan sebelumnya"
              title="Sorotan sebelumnya"
            >
              ${ICONS.chevronLeft}
            </button>
            <button
              class="featured-nav featured-nav-next"
              type="button"
              data-featured-next
              aria-label="Sorotan berikutnya"
              title="Sorotan berikutnya"
            >
              ${ICONS.chevronRight}
            </button>
          </div>

          <div class="featured-dots" role="group" aria-label="Navigasi slide artikel pilihan" data-featured-dots>
            ${dotsHtml}
          </div>
        </div>
      </section>`;
}

function renderPostCard(post, basePath, index, showFeaturedBadge = false, isLead = false) {
  const postUrl = withBase(`/posts/${post.slug}/`, basePath);
  const coverUrl = post.cover ? withBase(post.cover, basePath) : withBase("/uploads/banner-boleh-tahu.jpg", basePath);
  const searchBlob = `${post.title} ${post.excerpt} ${post.category}`.toLowerCase();
  const leadClass = isLead ? " post-card--lead" : "";

  return `
    <article class="post-card${leadClass}" data-post-card data-reveal data-category="${escapeHtml(post.category.toLowerCase())}" data-search="${escapeHtml(searchBlob)}" style="--stagger-index: ${Math.min(index, 4)}">
      <div class="post-card__media">
        <img src="${escapeHtml(coverUrl)}" alt="${escapeHtml(post.title)}" loading="lazy" decoding="async" />
        <div class="post-card__badges">
          ${showFeaturedBadge ? `<span class="badge badge--featured">Pilihan</span>` : ""}
          <span class="badge">${escapeHtml(post.category)}</span>
        </div>
      </div>
      <div class="post-card__body">
        <div class="post-card__meta">
          <time datetime="${escapeHtml(post.dateIso)}">${escapeHtml(post.dateLabel)}</time>
          <span aria-hidden="true">·</span>
          <span>${post.readingMinutes} menit baca</span>
        </div>
        <h3 class="post-card__title">
          <a class="post-card__link" href="${escapeHtml(postUrl)}">${escapeHtml(post.title)}</a>
        </h3>
        <p class="post-card__excerpt">${escapeHtml(post.excerpt)}</p>
        <span class="post-card__cta" aria-hidden="true"><span class="post-card__cta-label">Baca selengkapnya</span> ${ICONS.arrowRight}</span>
      </div>
    </article>`;
}

function renderWordmark(blogName = "Boleh_Tahu") {
  const raw = String(blogName || "Boleh_Tahu").trim();
  if (!raw.includes("_")) {
    return `<span class="brand__wordmark"><span class="brand__word">${escapeHtml(raw)}</span></span>`;
  }
  const parts = raw.split("_");
  const htmlParts = parts.map((p) => `<span class="brand__word">${escapeHtml(p)}</span>`);
  return `<span class="brand__wordmark">${htmlParts.join('<span class="brand__underscore" aria-hidden="true">_</span>')}</span>`;
}

function stripHtmlTags(html = "") {
  return String(html)
    .replace(/<[^>]+>/g, "")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .trim();
}

function prepareArticleToc(rawHtml = "") {
  const usedIds = new Map();
  const toc = [];
  const html = String(rawHtml).replace(/<h([23])\s+id="([^"]*)">([\s\S]*?)<\/h\1>/gi, (full, lvl, rawId, inner) => {
    const level = Number(lvl);
    const baseId = rawId || `bagian-${toc.length + 1}`;
    const count = usedIds.get(baseId) || 0;
    usedIds.set(baseId, count + 1);
    const finalId = count === 0 ? baseId : `${baseId}-${count + 1}`;
    const text = stripHtmlTags(inner);
    if (text) {
      toc.push({ level, id: finalId, text });
    }
    return `<h${level} id="${escapeHtml(finalId)}">${inner}</h${level}>`;
  });
  return { html, toc };
}

function renderMobileDock({ homeUrl, activeNav, isArticle, hasToc = false }) {
  if (isArticle) {
    return `
  <nav class="mobile-dock" data-mobile-dock aria-label="Aksi cepat artikel">
    <div class="mobile-dock__track" data-dock-track>
      <span class="dock-indicator" data-dock-indicator aria-hidden="true"></span>
      <a class="dock-btn" href="${escapeHtml(homeUrl)}" data-dock-item="back">
        ${ICONS.arrowLeft}
        <span class="dock-btn__label">Kembali</span>
      </a>
      ${
        hasToc
          ? `<button class="dock-btn" type="button" data-dock-item="toc" data-toc-toggle aria-expanded="false" aria-controls="toc-popover" aria-label="Buka daftar isi">
              ${ICONS.list}
              <span class="dock-btn__label">Daftar Isi</span>
            </button>`
          : ""
      }
      <button class="dock-btn" type="button" data-dock-item="copy" data-copy-link aria-label="Salin tautan artikel">
        <span class="copy-icon-stack">${ICONS.link}${ICONS.check}</span>
        <span class="dock-btn__label" data-copy-label data-short-label="true">Salin</span>
      </button>
      <button class="dock-btn" type="button" data-dock-item="theme" data-theme-toggle aria-label="Ganti tema warna">
        <span class="theme-icon-stack">${ICONS.sun}${ICONS.moon}</span>
        <span class="dock-btn__label">Tema</span>
      </button>
      <button class="dock-btn" type="button" data-dock-item="top" data-scroll-top aria-label="Kembali ke atas halaman">
        ${ICONS.arrowUp}
        <span class="dock-btn__label">Atas</span>
      </button>
    </div>
  </nav>`;
  }

  return `
  <nav class="mobile-dock" data-mobile-dock aria-label="Navigasi cepat beranda">
    <div class="mobile-dock__track" data-dock-track>
      <span class="dock-indicator" data-dock-indicator aria-hidden="true"></span>
      <a class="dock-btn" href="${escapeHtml(homeUrl)}" data-dock-item="home" ${activeNav === "home" ? 'aria-current="page"' : ""}>
        ${ICONS.home}
        <span class="dock-btn__label">Beranda</span>
      </a>
      <button class="dock-btn" type="button" data-dock-item="search" data-dock-search data-home-url="${escapeHtml(homeUrl)}">
        ${ICONS.searchDock}
        <span class="dock-btn__label">Cari</span>
      </button>
      <button class="dock-btn" type="button" data-dock-item="topics" data-dock-topics data-home-url="${escapeHtml(homeUrl)}">
        ${ICONS.topics}
        <span class="dock-btn__label">Topik</span>
      </button>
      <button class="dock-btn" type="button" data-dock-item="theme" data-theme-toggle aria-label="Ganti tema warna">
        <span class="theme-icon-stack">${ICONS.sun}${ICONS.moon}</span>
        <span class="dock-btn__label">Tema</span>
      </button>
    </div>
  </nav>`;
}

function renderLayout({ title, description, ogImage, pagePath = "/", siteUrl, basePath, cssHash = "", jsHash = "", settings, activeNav, isArticle = false, hasToc = false, extraOverlayHtml = "", bodyHtml }) {
  const homeUrl = withBase("/", basePath) || "/";
  const avatarUrl = withBase(settings.avatar || "/uploads/avatar-boleh-tahu.jpg", basePath);
  const cssUrl = `${withBase("/styles.css", basePath)}${cssHash ? `?v=${cssHash}` : ""}`;
  const jsUrl = `${withBase("/app.js", basePath)}${jsHash ? `?v=${jsHash}` : ""}`;
  const fullTitle = title ? `${title} — ${settings.blog_name}` : settings.blog_name;
  const desc = description || settings.bio;
  const year = new Date().getFullYear();
  const cleanSiteUrl = String(siteUrl || "https://bolehtahu.my.id").replace(/\/+$/, "");
  const canonicalUrl = `${cleanSiteUrl}${withBase(pagePath, basePath) || "/"}`;
  const absoluteOgImage = ogImage
    ? (/^https?:/i.test(ogImage) ? ogImage : `${cleanSiteUrl}${ogImage.startsWith("/") ? ogImage : `/${ogImage}`}`)
    : "";

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="${isArticle ? "#FFFFFF" : "#F8F9FA"}" />
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(desc)}" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:title" content="${escapeHtml(fullTitle)}" />
  <meta property="og:description" content="${escapeHtml(desc)}" />
  <meta property="og:type" content="${isArticle ? "article" : "website"}" />
  ${absoluteOgImage ? `<meta property="og:image" content="${escapeHtml(absoluteOgImage)}" />` : ""}
  <link rel="icon" href="${escapeHtml(withBase("/favicon.ico", basePath))}" sizes="any" />
  <link rel="icon" type="image/png" sizes="48x48" href="${escapeHtml(withBase("/favicon-48x48.png", basePath))}" />
  <link rel="icon" type="image/png" sizes="96x96" href="${escapeHtml(withBase("/favicon-96x96.png", basePath))}" />
  <link rel="apple-touch-icon" sizes="180x180" href="${escapeHtml(withBase("/apple-touch-icon.png", basePath))}" />
  ${
    activeNav === "home"
      ? `<script type="application/ld+json">${JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: settings.blog_name,
          url: `${cleanSiteUrl}/`,
        }).replaceAll("<", "\\u003c")}</script>`
      : ""
  }
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700;1,9..40,400&family=Space+Grotesk:wght@600;700;800&display=swap" rel="stylesheet" />
  <script>
    (() => {
      try {
        const t = localStorage.getItem("boleh-tahu-theme");
        if (t === "dark" || t === "light") document.documentElement.dataset.theme = t;
        const dark = t === "dark" || (!t && window.matchMedia("(prefers-color-scheme: dark)").matches);
        const m = document.querySelector('meta[name="theme-color"]');
        if (m) m.setAttribute("content", dark ? "#000000" : "${isArticle ? "#FFFFFF" : "#F8F9FA"}");
      } catch {}
    })();
  </script>
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6183198300052447"
       crossorigin="anonymous">
  </script>
  <link rel="stylesheet" href="${escapeHtml(cssUrl)}" />
</head>
<body class="${isArticle ? "page-article" : "page-home"}">
  <a class="skip-link" href="#konten-utama">Lewati ke konten utama</a>
  ${isArticle ? `<div class="reading-progress" aria-hidden="true"><div class="reading-progress__bar" data-reading-progress></div></div>` : ""}

  <header class="site-header" data-site-header>
    <div class="container">
      <nav class="nav-bar" aria-label="Navigasi utama">
        <a class="brand" href="${escapeHtml(homeUrl)}" aria-label="${escapeHtml(settings.blog_name)}">
          <img class="brand__avatar" src="${escapeHtml(avatarUrl)}" alt="" width="30" height="30" />
          ${renderWordmark(settings.blog_name)}
        </a>
        <div class="nav-actions">
          <div class="nav-links">
            <a class="nav-link" href="${escapeHtml(homeUrl)}" ${activeNav === "home" ? 'aria-current="page"' : ""}>Beranda</a>
            <a class="nav-link" href="${escapeHtml(homeUrl)}#daftar-artikel">Artikel</a>
          </div>
          <div class="nav-socials" aria-label="Media sosial">
            ${renderSocialButtons(settings.socials, "icon")}
          </div>
          <button class="icon-btn theme-toggle" type="button" data-theme-toggle aria-label="Ganti tema warna" title="Ganti tema warna">
            <span class="theme-icon-stack">${ICONS.sun}${ICONS.moon}</span>
          </button>
        </div>
      </nav>
    </div>
  </header>

  <main id="konten-utama" class="site-main">
    ${bodyHtml}
  </main>

  <footer class="site-footer" data-reveal>
    <div class="container">
      <div class="footer-panel">
        <div class="footer-brand">
          <img src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(settings.blog_name)}" width="40" height="40" loading="lazy" />
          <div>
            <p class="footer-brand__name">${renderWordmark(settings.blog_name)} <span class="footer-brand__copy">© ${year}</span></p>
            <p class="footer-brand__note">${escapeHtml(settings.footer_note || "Ditulis singkat, ringan, dan nggak ribet.")}</p>
          </div>
        </div>
        <div class="social-list" aria-label="Tautan media sosial">
          ${renderSocialButtons(settings.socials, "pill")}
        </div>
      </div>
    </div>
  </footer>

  ${extraOverlayHtml}
  ${renderMobileDock({ homeUrl, activeNav, isArticle, hasToc })}

  ${
    !isArticle
      ? `<button class="back-to-top" type="button" data-back-to-top aria-label="Kembali ke atas" title="Kembali ke atas" tabindex="-1" aria-hidden="true">
          <svg class="back-to-top__ring" viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="22" cy="22" r="20" pathLength="100" />
          </svg>
          <span class="back-to-top__arrow">${ICONS.arrowUp}</span>
        </button>`
      : ""
  }

  <div class="toast" role="status" aria-live="polite" aria-atomic="true" data-toast>
    <span class="toast__icon">${ICONS.check}</span>
    <span data-toast-message>Tautan artikel disalin</span>
  </div>

  <script src="${escapeHtml(jsUrl)}" defer></script>
</body>
</html>`;
}

function shortHash(content) {
  return crypto.createHash("sha256").update(content).digest("hex").slice(0, 8);
}

export function minifyCss(css) {
  const tokens = [];
  let stripped = "";
  let i = 0;
  const len = css.length;

  // 1. Strip /* ... */ comments while protecting quoted strings and url(...) values
  while (i < len) {
    const ch = css[i];
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end === -1 ? len : end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < len) {
        if (css[j] === "\\") {
          j += 2;
          continue;
        }
        if (css[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      const idx = tokens.push(css.slice(i, j)) - 1;
      stripped += `\x00${idx}\x00`;
      i = j;
      continue;
    }
    if (css.slice(i, i + 4).toLowerCase() === "url(") {
      let j = i + 4;
      while (j < len && /\s/.test(css[j])) j++;
      if (css[j] !== '"' && css[j] !== "'") {
        const closeIdx = css.indexOf(")", j);
        if (closeIdx !== -1) {
          const idx = tokens.push(css.slice(i, closeIdx + 1)) - 1;
          stripped += `\x00${idx}\x00`;
          i = closeIdx + 1;
          continue;
        }
      }
    }
    stripped += ch;
    i++;
  }

  // 2. Collapse whitespace & tighten safe punctuation without touching calc(+/-), var(), or descendant :pseudo
  const compact = stripped
    .replace(/\s+/g, " ")
    .replace(/\s*([{};,])\s*/g, "$1")
    .replace(/:\s+/g, ":")
    .replace(/;}/g, "}")
    .trim();

  return compact.replace(/\x00(\d+)\x00/g, (_, idx) => tokens[Number(idx)]);
}

export function minifyJsSafe(js) {
  const outLines = [];
  let inTemplate = false;

  for (const rawLine of js.split(/\r?\n/)) {
    if (!inTemplate) {
      const trimmed = rawLine.trim();
      if (!trimmed || trimmed.startsWith("//")) continue;
      outLines.push(trimmed);
      // Track if this line opens an unclosed multi-line template literal
      for (let i = 0; i < trimmed.length; i++) {
        const c = trimmed[i];
        if (c === "\\") {
          i++;
          continue;
        }
        if (!inTemplate && (c === '"' || c === "'")) {
          const q = c;
          i++;
          while (i < trimmed.length && trimmed[i] !== q) {
            if (trimmed[i] === "\\") i++;
            i++;
          }
        } else if (!inTemplate && c === "/" && trimmed[i + 1] === "/") {
          break;
        } else if (c === "`") {
          inTemplate = !inTemplate;
        }
      }
    } else {
      outLines.push(rawLine);
      for (let i = 0; i < rawLine.length; i++) {
        const c = rawLine[i];
        if (c === "\\") {
          i++;
          continue;
        }
        if (c === "`") {
          inTemplate = !inTemplate;
        }
      }
    }
  }

  return `${outLines.join("\n")}\n`;
}

function copyDirRecursive(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function buildSite(options = {}) {
  const rootDir = options.rootDir || ROOT;
  const distDir = options.distDir || path.join(rootDir, "dist");
  const basePath = normalizeBasePath(options.basePath ?? process.env.BASE_PATH ?? "");
  const siteUrl = String(options.siteUrl ?? process.env.SITE_URL ?? "https://bolehtahu.my.id").replace(/\/+$/, "");

  const settingsPath = path.join(rootDir, "content", "settings.json");
  const settings = JSON.parse(fs.readFileSync(settingsPath, "utf8"));

  const postsDir = path.join(rootDir, "content", "posts");
  const rawFiles = fs.existsSync(postsDir)
    ? fs.readdirSync(postsDir).filter((f) => f.endsWith(".md"))
    : [];

  const posts = rawFiles
    .map((filename) => {
      const fullPath = path.join(postsDir, filename);
      const raw = fs.readFileSync(fullPath, "utf8");
      const { data, body } = parseFrontmatter(raw);
      const dateIso = String(data.date || "2026-01-01").slice(0, 10);
      return {
        filename,
        slug: slugFromFilename(filename),
        title: String(data.title || filename.replace(/\.md$/i, "")),
        dateIso,
        dateLabel: formatDateId(dateIso),
        draft: data.draft === true || data.draft === "true",
        featured: data.featured === true || data.featured === "true",
        order: Number.isFinite(Number(data.order)) ? Number(data.order) : 999,
        category: String(data.category || "Fakta Unik"),
        excerpt: String(data.excerpt || ""),
        cover: String(data.cover || ""),
        coverCaption: String(data.cover_caption || ""),
        readingMinutes: estimateReadingMinutes(body),
        html: renderMarkdown(body, basePath),
      };
    })
    .filter((post) => !post.draft);

  // Sort posts according to CMS home_sort setting
  const sortMode = settings.home_sort || "newest";
  posts.sort((a, b) => {
    if (sortMode === "oldest") return a.dateIso.localeCompare(b.dateIso);
    if (sortMode === "priority") {
      return a.order - b.order || b.dateIso.localeCompare(a.dateIso);
    }
    return b.dateIso.localeCompare(a.dateIso);
  });

  // Resolve featured posts: explicit settings.featured_posts order takes precedence, else featured: true
  let featuredPosts = [];
  if (settings.show_featured !== false) {
    if (Array.isArray(settings.featured_posts) && settings.featured_posts.length > 0) {
      const byFilename = new Map(posts.map((p) => [p.filename, p]));
      featuredPosts = settings.featured_posts
        .map((ref) => byFilename.get(path.basename(String(ref))))
        .filter(Boolean);
    }
    if (featuredPosts.length === 0) {
      featuredPosts = posts
        .filter((p) => p.featured)
        .sort((a, b) => a.order - b.order || b.dateIso.localeCompare(a.dateIso));
    }
  }

  const categories = Array.from(new Set(posts.map((p) => p.category)));
  const homeLimit = Math.max(1, Number(settings.home_post_limit) || 6);

  // Clean & recreate dist/
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(distDir, { recursive: true });
  fs.writeFileSync(path.join(distDir, ".nojekyll"), "");
  const cnamePath = path.join(rootDir, "CNAME");
  if (fs.existsSync(cnamePath)) {
    fs.copyFileSync(cnamePath, path.join(distDir, "CNAME"));
  }
  const adsTxtPath = path.join(rootDir, "ads.txt");
  if (fs.existsSync(adsTxtPath)) {
    fs.copyFileSync(adsTxtPath, path.join(distDir, "ads.txt"));
  }

  // Minify CSS & safely clean JS into dist/, compute 8-char SHA-256 hashes, and copy favicons + uploads
  const rawCss = fs.readFileSync(path.join(rootDir, "src", "styles.css"), "utf8");
  const builtCss = minifyCss(rawCss);
  fs.writeFileSync(path.join(distDir, "styles.css"), builtCss, "utf8");
  const cssHash = shortHash(builtCss);

  const rawJs = fs.readFileSync(path.join(rootDir, "src", "app.js"), "utf8");
  const builtJs = minifyJsSafe(rawJs);
  fs.writeFileSync(path.join(distDir, "app.js"), builtJs, "utf8");
  const jsHash = shortHash(builtJs);
  for (const iconFile of ["favicon.ico", "favicon-48x48.png", "favicon-96x96.png", "apple-touch-icon.png"]) {
    const iconSrc = path.join(rootDir, "src", iconFile);
    if (fs.existsSync(iconSrc)) {
      fs.copyFileSync(iconSrc, path.join(distDir, iconFile));
    }
  }
  copyDirRecursive(path.join(rootDir, "content", "uploads"), path.join(distDir, "uploads"));

  // Render Home Page
  const avatarUrl = withBase(settings.avatar || "/uploads/avatar-boleh-tahu.jpg", basePath);
  const bannerUrl = settings.banner ? withBase(settings.banner, basePath) : "";

  const featuredSectionHtml = renderFeaturedSection(featuredPosts, settings, basePath);

  const categoryCounts = categories.map((cat) => ({
    name: cat,
    count: posts.filter((p) => p.category === cat).length,
  }));

  const quickReads = posts.slice(0, 4);
  const socialCardsHtml = renderSocialButtons(settings.socials, "card");

  const homeBody = `
    <div class="container">
      <section class="masthead" aria-label="Masthead publikasi">
        <div class="masthead__lead">
          <img class="masthead__avatar" src="${escapeHtml(avatarUrl)}" alt="Logo ${escapeHtml(settings.blog_name)}" width="64" height="64" />
          <div class="masthead__content">
            <div class="masthead__eyebrow">
              <span class="masthead__dot" aria-hidden="true"></span>
              <span>Catatan Teknis &amp; Fakta Unik${settings.handle ? ` · ${escapeHtml(settings.handle)}` : ""}</span>
            </div>
            <h1 class="masthead__title">${escapeHtml(settings.blog_name)}</h1>
            <p class="masthead__bio">${escapeHtml(settings.bio)}</p>
          </div>
        </div>
        <div class="masthead__stats" aria-label="Ringkasan publikasi">
          <div class="stat-item">
            <span class="stat-item__value">${posts.length}</span>
            <span class="stat-item__label">Artikel</span>
          </div>
          <div class="stat-item">
            <span class="stat-item__value">${categories.length}</span>
            <span class="stat-item__label">Topik</span>
          </div>
        </div>
      </section>

      <div class="home-layout">
        <div class="home-main">
          ${featuredSectionHtml}

          <section id="daftar-artikel" aria-labelledby="judul-semua-artikel">
            <div class="section-head">
              <h2 id="judul-semua-artikel" class="section-title">Semua Artikel</h2>
              <span class="section-count" data-posts-count aria-live="polite">${posts.length} artikel</span>
            </div>

            <div class="filter-bar">
              <div class="search-wrap" data-search-wrap>
                ${ICONS.search}
                <label class="sr-only" for="cari-artikel">Cari artikel</label>
                <input id="cari-artikel" class="search-input" type="search" placeholder="Cari topik atau kata kunci..." autocomplete="off" data-search-input />
                <kbd class="search-kbd" aria-hidden="true">/</kbd>
                <button class="search-clear" type="button" data-search-clear hidden aria-label="Hapus pencarian">
                  ${ICONS.close}
                </button>
              </div>
              <div class="category-chips-wrap" id="filter-kategori" data-chips-wrap>
                <div class="category-chips" role="group" aria-label="Filter kategori">
                  <button class="chip" type="button" data-category-chip="all" aria-pressed="true">Semua</button>
                  ${categories
                    .map(
                      (cat) =>
                        `<button class="chip" type="button" data-category-chip="${escapeHtml(cat.toLowerCase())}" aria-pressed="false">${escapeHtml(cat)}</button>`,
                    )
                    .join("")}
                </div>
              </div>
            </div>

            <div class="posts-grid" data-posts-grid data-limit="${homeLimit}">
              ${posts.map((post, idx) => renderPostCard(post, basePath, idx, post.featured, false)).join("")}
            </div>

            <div class="empty-state" data-empty-state hidden>
              <p>Belum ada artikel yang cocok dengan pencarian atau kategori tersebut.</p>
            </div>

            <div class="load-more-wrap">
              <button class="btn" type="button" data-load-more hidden>Lihat artikel lainnya</button>
            </div>
          </section>
        </div>

        <aside class="sidebar" aria-label="Navigasi cepat dan tautan">
          <section class="widget" data-reveal aria-labelledby="widget-topik">
            <h2 id="widget-topik" class="widget__title">
              <span class="section-mark" aria-hidden="true"></span>
              Jelajahi Topik
            </h2>
            <div class="topic-list" role="group" aria-label="Filter berdasarkan topik">
              <button class="topic-item" type="button" data-category-chip="all" data-scroll-to-posts="true" aria-pressed="true">
                <span>Semua Topik</span>
                <span class="topic-item__count">${posts.length}</span>
              </button>
              ${categoryCounts
                .map(
                  (c) => `
                  <button class="topic-item" type="button" data-category-chip="${escapeHtml(c.name.toLowerCase())}" data-scroll-to-posts="true" aria-pressed="false">
                    <span>${escapeHtml(c.name)}</span>
                    <span class="topic-item__count">${c.count}</span>
                  </button>`,
                )
                .join("")}
            </div>
          </section>

          ${
            quickReads.length > 0
              ? `
          <section class="widget" data-reveal aria-labelledby="widget-bacaan">
            <h2 id="widget-bacaan" class="widget__title">Indeks Terbaru</h2>
            <div class="mini-post-list">
              ${quickReads
                .map(
                  (post, idx) => `
                  <a class="mini-post" href="${escapeHtml(withBase(`/posts/${post.slug}/`, basePath))}">
                    <span class="mini-post__num">0${idx + 1}</span>
                    <span>
                      <span class="mini-post__title">${escapeHtml(post.title)}</span>
                      <span class="mini-post__meta">${escapeHtml(post.category)} · ${post.readingMinutes} menit baca</span>
                    </span>
                  </a>`,
                )
                .join("")}
            </div>
          </section>`
              : ""
          }

          ${
            socialCardsHtml
              ? `
          <section class="widget" data-reveal aria-labelledby="widget-sosmed">
            <h2 id="widget-sosmed" class="widget__title">Ikuti ${escapeHtml(settings.blog_name)}</h2>
            <div class="follow-stack">
              ${socialCardsHtml}
            </div>
          </section>`
              : ""
          }
        </aside>
      </div>
    </div>`;

  const indexHtml = renderLayout({
    title: "",
    description: settings.bio,
    ogImage: bannerUrl || avatarUrl,
    pagePath: "/",
    siteUrl,
    basePath,
    cssHash,
    jsHash,
    settings,
    activeNav: "home",
    bodyHtml: homeBody,
  });
  fs.writeFileSync(path.join(distDir, "index.html"), indexHtml, "utf8");

  // Render Each Article Page (Frameless Editorial Layout + Auto TOC + Floating Toolbar)
  const homeUrl = withBase("/", basePath) || "/";
  posts.forEach((post, idx) => {
    const prevPost = posts[idx + 1] || null;
    const nextPost = posts[idx - 1] || null;
    const coverUrl = post.cover ? withBase(post.cover, basePath) : "";
    const { html: preparedHtml, toc } = prepareArticleToc(post.html);
    const hasToc = toc.length > 0;
    const postFullUrl = `${siteUrl}${withBase(`/posts/${post.slug}/`, basePath)}`;
    const waShareUrl = `https://wa.me/?text=${encodeURIComponent(`${post.title} — ${postFullUrl}`)}`;
    const xShareUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(postFullUrl)}`;

    const tocLinksHtml = toc
      .map(
        (item) =>
          `<li class="toc-list__item toc-list__item--h${item.level}"><a class="toc-list__link" href="#${escapeHtml(item.id)}" data-toc-link="${escapeHtml(item.id)}">${escapeHtml(item.text)}</a></li>`,
      )
      .join("");

    const mobileTocHtml = hasToc
      ? `
            <details class="toc-mobile" data-toc-details>
              <summary class="toc-mobile__summary">
                <span class="toc-mobile__label">${ICONS.list}<span>Daftar Isi</span><span class="toc-mobile__count">${toc.length}</span></span>
                ${ICONS.chevronDown}
              </summary>
              <ol class="toc-list toc-list--mobile">
                ${tocLinksHtml}
              </ol>
            </details>`
      : "";

    const otherPosts = posts.filter((p) => p.slug !== post.slug);
    const sameCatPosts = otherPosts.filter(
      (p) => p.category.toLowerCase() === post.category.toLowerCase(),
    );
    const diffCatPosts = otherPosts
      .filter((p) => p.category.toLowerCase() !== post.category.toLowerCase())
      .sort((a, b) => Number(b.featured) - Number(a.featured) || b.dateIso.localeCompare(a.dateIso));
    const recommendedPosts = [...sameCatPosts, ...diffCatPosts].slice(0, 3);
    const hasSidebar = recommendedPosts.length > 0 || hasToc;

    const recommendedHtml =
      recommendedPosts.length > 0
        ? `
            <section class="rec-card" aria-labelledby="judul-rekomendasi">
              <h2 id="judul-rekomendasi" class="rec-card__heading">
                <span class="section-mark" aria-hidden="true"></span>
                <span>Artikel Rekomendasi</span>
              </h2>
              <div class="rec-list">
                ${recommendedPosts
                  .map((rec) => {
                    const recUrl = withBase(`/posts/${rec.slug}/`, basePath);
                    const recCover = rec.cover
                      ? withBase(rec.cover, basePath)
                      : withBase("/uploads/banner-boleh-tahu.jpg", basePath);
                    return `
                    <a class="rec-item" href="${escapeHtml(recUrl)}">
                      <span class="rec-item__thumb">
                        <img src="${escapeHtml(recCover)}" alt="${escapeHtml(rec.title)}" loading="lazy" decoding="async" />
                      </span>
                      <span class="rec-item__body">
                        <span class="rec-item__cat">${escapeHtml(rec.category)}</span>
                        <span class="rec-item__title">${escapeHtml(rec.title)}</span>
                        <span class="rec-item__meta tabular">${rec.readingMinutes} menit baca</span>
                      </span>
                    </a>`;
                  })
                  .join("")}
              </div>
            </section>`
        : "";

    const stickyTocHtml = hasToc
      ? `
            <div class="toc-sticky-wrap" aria-label="Daftar isi artikel">
              <div class="toc-aside__head">
                <span class="toc-aside__title">Daftar Isi</span>
                <span class="toc-aside__pct tabular" data-toc-progress>0%</span>
              </div>
              <ol class="toc-list toc-list--desktop">
                ${tocLinksHtml}
              </ol>
            </div>`
      : "";

    const articleSidebarHtml = hasSidebar
      ? `
            <aside class="article-sidebar" aria-label="Artikel rekomendasi dan daftar isi">
              ${recommendedHtml}
              ${stickyTocHtml}
            </aside>`
      : "";

    const pagerHtml =
      prevPost || nextPost
        ? `
            <nav class="post-pager" data-reveal aria-label="Navigasi antar artikel">
              ${
                prevPost
                  ? `<a class="pager-link" href="${escapeHtml(withBase(`/posts/${prevPost.slug}/`, basePath))}">
                      <span class="pager-link__label">← Artikel sebelumnya</span>
                      <span class="pager-link__title">${escapeHtml(prevPost.title)}</span>
                    </a>`
                  : `<div></div>`
              }
              ${
                nextPost
                  ? `<a class="pager-link pager-link--next" href="${escapeHtml(withBase(`/posts/${nextPost.slug}/`, basePath))}">
                      <span class="pager-link__label">Artikel berikutnya →</span>
                      <span class="pager-link__title">${escapeHtml(nextPost.title)}</span>
                    </a>`
                  : ""
              }
            </nav>`
        : "";

    const articleToolbarHtml = `
  <aside class="article-toolbar" data-article-toolbar aria-label="Toolbar baca artikel">
    ${
      hasToc
        ? `<button class="toolbar-btn" type="button" data-toc-toggle aria-expanded="false" aria-controls="toc-popover">
            ${ICONS.list}
            <span>Daftar Isi</span>
          </button>
          <span class="toolbar-sep" aria-hidden="true"></span>`
        : ""
    }
    <button class="toolbar-btn" type="button" data-copy-link>
      <span class="copy-icon-stack">${ICONS.link}${ICONS.check}</span>
      <span data-copy-label>Salin Tautan</span>
    </button>
    <span class="toolbar-sep" aria-hidden="true"></span>
    <button class="toolbar-btn toolbar-btn--icon" type="button" data-theme-toggle aria-label="Ganti tema warna" title="Ganti tema warna">
      <span class="theme-icon-stack">${ICONS.sun}${ICONS.moon}</span>
    </button>
    <button class="toolbar-btn toolbar-btn--icon" type="button" data-scroll-top data-back-to-top aria-label="Kembali ke atas" title="Kembali ke atas">
      ${ICONS.arrowUp}
    </button>
  </aside>
  ${
    hasToc
      ? `<div class="toc-popover" id="toc-popover" data-toc-popover hidden role="dialog" aria-label="Daftar isi cepat">
          <div class="toc-popover__head">
            <span class="toc-popover__title">Daftar Isi <span class="toc-popover__pct tabular" data-toc-progress>0%</span></span>
            <button class="toc-popover__close" type="button" data-toc-close aria-label="Tutup daftar isi">${ICONS.close}</button>
          </div>
          <ol class="toc-list toc-list--popover">
            ${tocLinksHtml}
          </ol>
        </div>`
      : ""
  }`;

    const articleBody = `
      <div class="container container--article-layout${hasSidebar ? " container--has-sidebar" : ""}">
        <article class="article-frameless">
          <div class="article-body-grid${hasSidebar ? " article-body-grid--has-sidebar" : ""}">
            <div class="article-main-col">
              <header class="article-header" data-article-header>
                <nav class="article-breadcrumb" aria-label="Breadcrumb">
                  <a href="${escapeHtml(homeUrl)}">Beranda</a>
                  <span aria-hidden="true">/</span>
                  <a href="${escapeHtml(homeUrl)}#daftar-artikel">${escapeHtml(post.category)}</a>
                </nav>

                <h1 class="article-title">${escapeHtml(post.title)}</h1>
                ${post.excerpt ? `<p class="article-excerpt">${escapeHtml(post.excerpt)}</p>` : ""}

                <div class="article-byline">
                  <div class="article-byline__meta">
                    <img class="article-byline__avatar" src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(settings.blog_name)}" width="32" height="32" />
                    <div class="article-byline__info">
                      <span class="article-byline__author">${escapeHtml(settings.blog_name)}</span>
                      <span class="article-byline__dot" aria-hidden="true">·</span>
                      <time datetime="${escapeHtml(post.dateIso)}">${escapeHtml(post.dateLabel)}</time>
                      <span class="article-byline__dot" aria-hidden="true">·</span>
                      <span>${post.readingMinutes} menit baca</span>
                    </div>
                  </div>
                  <button class="byline-share-btn" type="button" data-copy-link aria-label="Salin tautan artikel">
                    <span class="copy-icon-stack">${ICONS.link}${ICONS.check}</span>
                    <span data-copy-label data-short-label="true">Salin</span>
                  </button>
                </div>
              </header>

              ${
                coverUrl
                  ? `<figure class="article-cover">
                      <img src="${escapeHtml(coverUrl)}" alt="${escapeHtml(post.title)}" />
                      ${post.coverCaption ? `<figcaption>${escapeHtml(post.coverCaption)}</figcaption>` : ""}
                    </figure>`
                  : ""
              }

              ${mobileTocHtml}

              <div class="prose" data-article-prose>
                ${preparedHtml}
              </div>

              <footer class="article-closing" data-reveal>
                <div class="share-strip" aria-label="Bagikan artikel">
                  <span class="share-strip__label">Bagikan artikel</span>
                  <div class="share-strip__actions">
                    <button class="share-pill" type="button" data-copy-link>
                      <span class="copy-icon-stack">${ICONS.link}${ICONS.check}</span>
                      <span data-copy-label>Salin Tautan</span>
                    </button>
                    <a class="share-pill" href="${escapeHtml(waShareUrl)}" target="_blank" rel="noopener noreferrer">
                      ${ICONS.whatsapp}
                      <span>WhatsApp</span>
                    </a>
                    <a class="share-pill" href="${escapeHtml(xShareUrl)}" target="_blank" rel="noopener noreferrer">
                      ${ICONS.xBrand}
                      <span>Post di X</span>
                    </a>
                  </div>
                </div>

                <div class="author-strip">
                  <img src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(settings.blog_name)}" width="44" height="44" loading="lazy" />
                  <div>
                    <p class="author-strip__name">${escapeHtml(settings.blog_name)} ${settings.handle ? `<span class="author-strip__handle">${escapeHtml(settings.handle)}</span>` : ""}</p>
                    <p class="author-strip__bio">${escapeHtml(settings.bio)}</p>
                  </div>
                </div>

                ${pagerHtml}
              </footer>
            </div>

            ${articleSidebarHtml}
          </div>
        </article>
      </div>`;

    const postDir = path.join(distDir, "posts", post.slug);
    fs.mkdirSync(postDir, { recursive: true });
    fs.writeFileSync(
      path.join(postDir, "index.html"),
      renderLayout({
        title: post.title,
        description: post.excerpt || settings.bio,
        ogImage: coverUrl || avatarUrl,
        pagePath: `/posts/${post.slug}/`,
        siteUrl,
        basePath,
        cssHash,
        jsHash,
        settings,
        activeNav: "article",
        isArticle: true,
        hasToc,
        extraOverlayHtml: articleToolbarHtml,
        bodyHtml: articleBody,
      }),
      "utf8",
    );
  });

  // Render 404 Page
  const notFoundHtml = renderLayout({
    title: "Halaman Tidak Ditemukan",
    description: "Halaman yang kamu cari tidak tersedia.",
    ogImage: avatarUrl,
    pagePath: "/404.html",
    siteUrl,
    basePath,
    cssHash,
    jsHash,
    settings,
    activeNav: "",
    bodyHtml: `
      <div class="container container--article">
        <section class="not-found-box">
          <h1 class="article-title">404 — Halaman Tidak Ditemukan</h1>
          <p class="article-excerpt" style="margin-bottom: var(--space-6);">Artikel atau alamat yang kamu buka mungkin sudah dipindahkan atau belum terbit.</p>
          <a class="btn" href="${escapeHtml(homeUrl)}">Kembali ke Beranda</a>
        </section>
      </div>`,
  });
  fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf8");

  // Generate sitemap.xml and robots.txt automatically on every build
  const homeFullUrl = `${siteUrl}${withBase("/", basePath) || "/"}`;
  const latestDate = posts.reduce((max, p) => (p.dateIso > max ? p.dateIso : max), "") || new Date().toISOString().slice(0, 10);
  const sitemapEntries = [
    { loc: homeFullUrl, lastmod: latestDate },
    ...posts.map((post) => ({
      loc: `${siteUrl}${withBase(`/posts/${post.slug}/`, basePath)}`,
      lastmod: post.dateIso,
    })),
  ];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries
    .map((u) => `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>\n    <lastmod>${escapeHtml(u.lastmod)}</lastmod>\n  </url>`)
    .join("\n")}\n</urlset>\n`;
  fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf8");

  const sitemapUrl = `${siteUrl}${withBase("/sitemap.xml", basePath)}`;
  fs.writeFileSync(
    path.join(distDir, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`,
    "utf8",
  );

  return { postCount: posts.length, featuredCount: featuredPosts.length, distDir, basePath };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = buildSite();
  console.log(
    `Build selesai: ${result.postCount} artikel (${result.featuredCount} pilihan) -> ${result.distDir} (basePath: "${result.basePath || "/"}")`,
  );
}

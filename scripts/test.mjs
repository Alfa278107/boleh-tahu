import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseFrontmatter, parseImageDirective, renderMarkdown, buildSite } from "./build.mjs";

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
} finally {
  fs.rmSync(tmpDist, { recursive: true, force: true });
}

console.log("Semua pengujian lulus (frontmatter, posisi gambar, keamanan URL, dan build GitHub Pages).");

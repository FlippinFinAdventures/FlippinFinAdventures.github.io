#!/usr/bin/env node
// Flippin Fin Adventures — Articles builder
// Builds /articles/index.html and /articles/<slug>/index.html from
// articles/_content/articles.json + articles/_content/<slug>.md
// Usage: node articles/build_articles.mjs [--check]
//   --check  rebuild in memory and fail if generated files are out of date (no writes)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SITE = resolve(HERE, "..");
const CONTENT = join(HERE, "_content");
const CHECK = process.argv.includes("--check");

const BASE = "https://flippinfinadventures.com";
const OG_IMAGE = BASE + "/assets/og-image.jpg";
const OG_ALT = "Flippin' Fins banner with Fin the cartoon fish at an alpine lake";
const AUTHOR = "Rich Fisch";
const PUBLISHER = "Flippin Fin Adventures";
const BEACON = "<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{\"token\": \"196da2d0b7604292bf527c5672e22771\"}'><\/script><!-- End Cloudflare Web Analytics -->";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slugify = (s) => s.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, "").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");

function fmtDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

// ---------- inline markdown ----------
function inline(src) {
  const codes = [];
  let s = src.replace(/\x60([^\x60]+)\x60/g, (_, c) => { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, href) => {
    const ext = /^https?:\/\//.test(href) && !href.startsWith(BASE);
    return '<a href="' + href + '"' + (ext ? ' rel="noopener"' : "") + ">" + t + "</a>";
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, "$1<em>$2</em>");
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => "<code>" + esc(codes[Number(i)]) + "</code>");
  return s;
}

// ---------- block markdown ----------
function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  const toc = [];
  const ids = new Set();
  let i = 0;
  let title = null;
  const uniq = (base) => { let id = base || "section"; let n = 2; while (ids.has(id)) id = base + "-" + n++; ids.add(id); return id; };

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    // fenced code
    const fence = line.match(/^\x60\x60\x60\s*([\w-]*)\s*$/);
    if (fence) {
      const buf = [];
      i++;
      while (i < lines.length && !/^\x60\x60\x60\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++;
      const lang = fence[1] ? ' class="language-' + esc(fence[1]) + '"' : "";
      out.push('<pre class="article-code"><code' + lang + ">" + esc(buf.join("\n")).replace(/\//g, "/<wbr>") + "</code></pre>");
      continue;
    }

    // headings
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      const text = h[2].trim();
      if (level === 1 && title === null) { title = text; i++; continue; }
      const id = uniq(slugify(text));
      const tag = "h" + Math.max(2, level);
      if (level === 2) toc.push({ id, text });
      out.push("<" + tag + ' id="' + id + '">' + inline(text) + "</" + tag + ">");
      i++;
      continue;
    }

    // blockquote -> callout
    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
      out.push('<aside class="callout"><p>' + inline(buf.join(" ")) + "</p></aside>");
      continue;
    }

    // lists
    const isUl = (l) => /^\s*[-*]\s+/.test(l);
    const isOl = (l) => /^\s*\d+\.\s+/.test(l);
    if (isUl(line) || isOl(line)) {
      const ordered = isOl(line);
      const items = [];
      while (i < lines.length && (ordered ? isOl(lines[i]) : isUl(lines[i]))) {
        let item = lines[i].replace(ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/, "");
        i++;
        // continuation lines (indented)
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !isUl(lines[i]) && !isOl(lines[i])) item += " " + lines[i++].trim();
        items.push(item);
      }
      const checklist = !ordered && items.every((it) => /^\[[ xX]\]\s+/.test(it));
      if (checklist) {
        out.push('<ul class="checklist">' + items.map((it) => {
          const done = /^\[[xX]\]/.test(it);
          return '<li class="' + (done ? "done" : "todo") + '"><span class="check-box" aria-hidden="true"></span><span>' + inline(it.replace(/^\[[ xX]\]\s+/, "")) + "</span></li>";
        }).join("") + "</ul>");
      } else {
        const tag = ordered ? "ol" : "ul";
        out.push("<" + tag + ">" + items.map((it) => "<li>" + inline(it) + "</li>").join("") + "</" + tag + ">");
      }
      continue;
    }

    // paragraph
    const buf = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !/^(#{1,4})\s+/.test(lines[i]) && !/^\x60\x60\x60/.test(lines[i]) && !isUl(lines[i]) && !isOl(lines[i]) && !/^>\s?/.test(lines[i])) buf.push(lines[i++].trim());
    out.push("<p>" + inline(buf.join(" ")) + "</p>");
  }
  return { title, html: out.join("\n"), toc };
}

function readingTime(md) {
  const words = md.replace(/\x60\x60\x60[\s\S]*?\x60\x60\x60/g, " ").replace(/[#>*_\x60\[\]()-]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

// ---------- shared chrome ----------
function head({ title, description, canonical, ogType, jsonLd, extraMeta = "" }) {
  const ld = JSON.stringify(jsonLd, null, 2).replace(/</g, "\\u003c");
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n' +
    '  <meta charset="utf-8">\n' +
    '  <meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    "  <title>" + esc(title) + "</title>\n" +
    '  <meta name="description" content="' + esc(description) + '">\n' +
    '  <meta name="theme-color" content="#0f2a33">\n' +
    '  <link rel="canonical" href="' + canonical + '">\n\n' +
    '  <meta property="og:type" content="' + ogType + '">\n' +
    '  <meta property="og:site_name" content="FlippinFinAdventures">\n' +
    '  <meta property="og:title" content="' + esc(title) + '">\n' +
    '  <meta property="og:description" content="' + esc(description) + '">\n' +
    '  <meta property="og:url" content="' + canonical + '">\n' +
    '  <meta property="og:image" content="' + OG_IMAGE + '">\n' +
    '  <meta property="og:image:width" content="1200">\n' +
    '  <meta property="og:image:height" content="630">\n' +
    '  <meta property="og:image:alt" content="' + esc(OG_ALT) + '">\n' +
    extraMeta +
    '  <meta name="twitter:card" content="summary_large_image">\n' +
    '  <meta name="twitter:site" content="@FlippinFinAdv">\n' +
    '  <meta name="twitter:title" content="' + esc(title) + '">\n' +
    '  <meta name="twitter:description" content="' + esc(description) + '">\n' +
    '  <meta name="twitter:image" content="' + OG_IMAGE + '">\n\n' +
    '  <script type="application/ld+json">\n' + ld + "\n  <\/script>\n\n" +
    '  <link rel="icon" href="/favicon.ico" sizes="any">\n' +
    '  <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">\n' +
    '  <link rel="icon" type="image/png" sizes="192x192" href="/assets/favicon-192.png">\n' +
    '  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">\n' +
    '  <link rel="stylesheet" href="/styles.css">\n' +
    '  <link rel="stylesheet" href="/articles/articles.css">\n' +
    "</head>\n<body>\n" +
    '  <a class="skip" href="#main">Skip to content</a>\n\n' +
    '  <header class="site-header">\n    <div class="wrap header-inner">\n' +
    '      <a class="brand" href="/" aria-label="FlippinFinAdventures home">\n' +
    '        <img src="/assets/favicon-192.png" alt="" width="36" height="36">\n' +
    '        <span>FlippinFin<span class="brand-accent">Adventures</span></span>\n' +
    "      </a>\n" +
    '      <nav class="nav" aria-label="Primary">\n' +
    '        <a href="/">Home</a>\n' +
    '        <a href="/games/">Games</a>\n' +
    '        <a href="/sound-generator/">Creator Tools</a>\n' +
    '        <a href="/articles/" aria-current="page">Articles</a>\n' +
    '        <a href="/links/">Links</a>\n' +
    "      </nav>\n    </div>\n  </header>\n\n";
}

const FOOTER =
  '\n  <footer class="site-footer">\n    <div class="wrap footer-inner">\n' +
  "      <p>© 2026 FlippinFinAdventures · Colorado Front Range</p>\n" +
  '      <p class="footer-links">\n' +
  '        <a href="/">Home</a> ·\n' +
  '        <a href="/games/">Games</a> ·\n' +
  '        <a href="/sound-generator/">Creator Tools</a> ·\n' +
  '        <a href="/articles/">Articles</a> ·\n' +
  '        <a href="/links/">Links</a>\n' +
  "      </p>\n    </div>\n  </footer>\n\n" +
  BEACON + "\n</body>\n</html>\n";

const tagList = (tags) => '<ul class="article-tags">' + tags.map((t) => "<li>" + esc(t) + "</li>").join("") + "</ul>";

// ---------- load ----------
const meta = JSON.parse(readFileSync(join(CONTENT, "articles.json"), "utf8"));
const articles = meta.articles.map((a) => {
  const md = readFileSync(join(CONTENT, a.source), "utf8");
  const rendered = renderMarkdown(md);
  if (!rendered.title) throw new Error("Missing '# Title' heading in " + a.source);
  if (!a.seoTitle.endsWith("| Flippin Fin Adventures")) throw new Error("seoTitle must end with '| Flippin Fin Adventures': " + a.slug);
  return { ...a, md, ...rendered, minutes: readingTime(md), url: BASE + "/articles/" + a.slug + "/" };
}).sort((x, y) => (y.datePublished + y.slug).localeCompare(x.datePublished + x.slug));

const outputs = new Map();

// ---------- hub ----------
{
  const canonical = BASE + "/articles/";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": canonical,
    name: "Field Notes & Build Logs",
    url: canonical,
    description: meta.hub.description,
    image: OG_IMAGE,
    inLanguage: "en",
    isPartOf: { "@type": "WebSite", name: "FlippinFinAdventures", url: BASE + "/" },
    publisher: { "@type": "Organization", name: PUBLISHER, url: BASE + "/" },
    mainEntity: {
      "@type": "ItemList",
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      numberOfItems: articles.length,
      itemListElement: articles.map((a, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: a.url,
        item: {
          "@type": "Article",
          headline: a.title,
          url: a.url,
          description: a.summary,
          datePublished: a.datePublished,
          author: { "@type": "Person", name: AUTHOR }
        }
      }))
    }
  };
  const cards = articles.map((a) =>
    '        <article class="card article-card">\n' +
    '          <div class="article-card-meta"><span class="badge">' + esc(a.category) + '</span><span>' + fmtDate(a.datePublished) + "</span><span aria-hidden=\"true\">·</span><span>" + a.minutes + " min read</span></div>\n" +
    '          <h2><a href="/articles/' + a.slug + '/">' + esc(a.title) + "</a></h2>\n" +
    "          <p>" + esc(a.summary) + "</p>\n" +
    "          " + tagList(a.tags) + "\n" +
    '          <a class="card-link" href="/articles/' + a.slug + '/">Read the article <span aria-hidden="true">→</span></a>\n' +
    "        </article>").join("\n");

  const html = head({ title: meta.hub.seoTitle, description: meta.hub.description, canonical, ogType: "website", jsonLd }) +
    '  <main id="main">\n' +
    '    <section class="articles-hero" aria-labelledby="articles-title">\n      <div class="wrap">\n' +
    '        <p class="eyebrow">Articles · Flippin Fin Adventures</p>\n' +
    '        <h1 id="articles-title">Field Notes &amp; Build Logs</h1>\n' +
    "        <p class=\"articles-hero-lead\">Practical lessons from building Flippin Fin Adventures in public: DIY and privacy tips, Creator Tools, and the behind-the-scenes work that helps our games and tools get found.</p>\n" +
    '        <p class="byline-hero">By ' + AUTHOR + " · " + PUBLISHER + "</p>\n" +
    "      </div>\n    </section>\n\n" +
    '    <section class="section" aria-labelledby="latest-title">\n      <div class="wrap">\n' +
    '        <div class="section-head articles-list-head"><h2 id="latest-title">Latest articles</h2><span class="games-note">' + articles.length + " article" + (articles.length === 1 ? "" : "s") + "</span></div>\n" +
    '        <div class="article-grid">\n' + cards + "\n        </div>\n" +
    "      </div>\n    </section>\n\n" +
    '    <section class="section section-alt" aria-labelledby="explore-title">\n      <div class="wrap articles-explore">\n' +
    '        <div><p class="eyebrow">Keep exploring</p><h2 id="explore-title">More from Flippin Fin Adventures</h2></div>\n' +
    '        <div class="btn-row left">\n' +
    '          <a class="btn btn-dark" href="/sound-generator/">Creator Tools <span aria-hidden="true">→</span></a>\n' +
    '          <a class="btn btn-outline" href="/games/">Flippin Fin Games <span aria-hidden="true">→</span></a>\n' +
    "        </div>\n      </div>\n    </section>\n  </main>\n" +
    FOOTER;
  outputs.set(join(HERE, "index.html"), html);
}

// ---------- articles ----------
for (const a of articles) {
  const related = articles.filter((o) => o.slug !== a.slug);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    author: { "@type": "Person", name: AUTHOR },
    publisher: {
      "@type": "Organization",
      name: PUBLISHER,
      url: BASE + "/",
      logo: { "@type": "ImageObject", url: BASE + "/assets/favicon-192.png" }
    },
    datePublished: a.datePublished,
    dateModified: a.dateModified,
    mainEntityOfPage: { "@type": "WebPage", "@id": a.url },
    url: a.url,
    image: OG_IMAGE,
    articleSection: a.category,
    keywords: a.tags.join(", "),
    inLanguage: "en"
  };
  const extraMeta =
    '  <meta property="article:published_time" content="' + a.datePublished + '">\n' +
    '  <meta property="article:modified_time" content="' + a.dateModified + '">\n' +
    '  <meta property="article:author" content="' + AUTHOR + '">\n' +
    '  <meta property="article:section" content="' + esc(a.category) + '">\n';

  const toc = a.toc.length > 1
    ? '        <nav class="article-toc" aria-labelledby="toc-title">\n          <p id="toc-title" class="toc-title">In this article</p>\n          <ol>' +
      a.toc.map((t) => '<li><a href="#' + t.id + '">' + inline(t.text) + "</a></li>").join("") +
      "</ol>\n        </nav>\n"
    : "";

  const ctaLinks = (a.cta?.links || []).map((l) => '<a class="btn ' + (l.style || "btn-dark") + '" href="' + l.href + '"' + (l.external ? ' rel="noopener"' : "") + ">" + esc(l.label) + ' <span aria-hidden="true">→</span></a>').join("\n            ");
  const cta = a.cta
    ? '        <aside class="article-cta" aria-labelledby="cta-title">\n          <p class="eyebrow">' + esc(a.cta.eyebrow) + '</p>\n          <h2 id="cta-title">' + esc(a.cta.title) + "</h2>\n          <p>" + esc(a.cta.text) + '</p>\n          <div class="btn-row left">\n            ' + ctaLinks + "\n          </div>\n        </aside>\n"
    : "";

  const relatedHtml = related.length
    ? '        <section class="related" aria-labelledby="related-title">\n          <h2 id="related-title">Related article' + (related.length > 1 ? "s" : "") + "</h2>\n" +
      related.map((o) => '          <a class="card related-card" href="/articles/' + o.slug + '/"><span class="badge">' + esc(o.category) + "</span><strong>" + esc(o.title) + "</strong><span>" + o.minutes + ' min read <span aria-hidden="true">→</span></span></a>').join("\n") +
      "\n        </section>\n"
    : "";

  const html = head({ title: a.seoTitle, description: a.description, canonical: a.url, ogType: "article", jsonLd, extraMeta }) +
    '  <main id="main">\n' +
    '    <article class="article">\n' +
    '      <header class="article-hero">\n        <div class="wrap article-measure">\n' +
    '          <p class="breadcrumb"><a href="/articles/"><span aria-hidden="true">←</span> All Articles</a></p>\n' +
    '          <p class="eyebrow">' + esc(a.category) + "</p>\n" +
    "          <h1>" + esc(a.title) + "</h1>\n" +
    '          <p class="article-byline"><span>By <strong>' + AUTHOR + "</strong> · " + PUBLISHER + '</span><span><time datetime="' + a.datePublished + '">' + fmtDate(a.datePublished) + "</time> · " + a.minutes + " min read</span></p>\n" +
    "        </div>\n      </header>\n\n" +
    '      <div class="wrap article-measure article-body">\n' +
    toc +
    '        <div class="article-content">\n' + a.html + "\n        </div>\n\n" +
    cta +
    relatedHtml +
    '        <p class="back-link"><a href="/articles/"><span aria-hidden="true">←</span> Back to Articles</a></p>\n' +
    "      </div>\n    </article>\n  </main>\n" +
    FOOTER;
  outputs.set(join(HERE, a.slug, "index.html"), html);
}

// ---------- write / check ----------
let stale = 0;
for (const [path, html] of outputs) {
  const current = existsSync(path) ? readFileSync(path, "utf8") : null;
  if (current === html) continue;
  stale++;
  if (CHECK) { console.error("OUT OF DATE: " + path.replace(SITE + "/", "")); continue; }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
  console.log("wrote " + path.replace(SITE + "/", ""));
}
if (CHECK && stale) process.exit(1);
console.log((CHECK ? "check ok: " : "done: ") + outputs.size + " pages, " + stale + " changed");

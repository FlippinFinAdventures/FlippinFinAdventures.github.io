# Articles · Flippin Fin Adventures

Field notes and build logs from Flippin Fin Adventures. This folder holds the Articles hub (`/articles/`) and each article page (`/articles/<slug>/`).

**Status: live** at https://flippinfinadventures.com/articles/

## Pages

| URL | Source |
| --- | --- |
| `/articles/` | generated hub |
| `/articles/github-clones-pre-push-privacy/` | `_content/github-clones-pre-push-privacy.md` |
| `/articles/creator-tools-seo-search-console/` | `_content/creator-tools-seo-search-console.md` |

## Add a new article

1. Write the article as Markdown in `articles/_content/<slug>.md`. Start with a single `# Title` line (it becomes the page headline). Supported Markdown: `##` / `###` headings, paragraphs, **bold**, *italic*, `inline code`, links, bullet and numbered lists, task lists (`- [ ]`, shown as a checklist), fenced code blocks, and `>` quotes (shown as callout boxes).
2. Add an entry to `articles/_content/articles.json` under `articles`:
   - `slug` — folder name; the canonical URL is `https://flippinfinadventures.com/articles/<slug>/`
   - `source` — the Markdown file name in `_content/`
   - `seoTitle` — search-intent title, must end with `| Flippin Fin Adventures`
   - `description` — meta description
   - `category`, `tags` — shown on the hub card
   - `datePublished`, `dateModified` — `YYYY-MM-DD`
   - `summary` — short hub-card summary
   - `cta` — optional end-of-article callout (`eyebrow`, `title`, `text`, `links`)
3. Build from the site root:
   ```
   node articles/build_articles.mjs
   node articles/build_articles.mjs --check   # fails if generated HTML is stale
   ```
   The builder writes `articles/index.html` and `articles/<slug>/index.html` with the shared header/footer, canonical URL, Open Graph and Twitter tags, `Article` JSON-LD (hub: `CollectionPage`), reading time, table of contents, related-article links, and the Cloudflare Web Analytics beacon.
4. Add the new URL to `sitemap.xml` with a `lastmod` date.
5. Before publishing, run the privacy check: no personal names, emails, local file paths, or photo location metadata. Byline is always **Rich Fisch · Flippin Fin Adventures**.

## Files

- `build_articles.mjs` — static builder (Node.js, no dependencies)
- `articles.css` — article styles on top of the shared `/styles.css` palette
- `_content/` — Markdown sources and `articles.json` metadata
- `_template/article-template.html` — reference copy of the generated article layout

Generated HTML files should not be hand-edited; change the Markdown or JSON and rebuild.

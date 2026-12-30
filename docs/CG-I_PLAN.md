# CG-I — Search engines and AI tools (SEO and AIO)

**Asked (2026-12-30):** "this guide is now live on production, is it seo and aio friendly?"

**Status:** checked and planned 2026-12-30; answered 2026-12-30: Q1 `https://guide.saleswim.com`; Q2 (a) own script; Q3 (a) all the structured data; Q4 (a) allow all crawlers; Q5 (a) a share picture from the hero; approved 2026-12-30; implemented 2026-12-30 ([CG-I_LOG.md](CG-I_LOG.md)).

## What the guide has today (checked in `dist/`)

Good:
- Static HTML pages: fast, and every crawler reads them without running scripts.
- Every page has its own `<title>` ("… | eCommerce Guide") and a `<meta name="description">` (0 pages without one).
- One `<h1>` per page, headings in order, short paragraphs, numbered steps and tables: easy for people, search engines and AI tools to read.
- Screenshots have alt text and are served as small WebP files in several sizes.
- Works on phones; `og:title`, `og:description`, `og:site_name` and a Twitter card are set.

Missing:
1. **No site address** in `astro.config.mjs` (`site`), so the pages have **no canonical link** and **no `og:url`**, and Starlight's **sitemap is skipped** (the build warns about it).
2. **No `robots.txt`.** Crawlers still come, but nothing points them to a sitemap.
3. **No `sitemap.xml`** (follows from 1).
4. **No share picture** (`og:image`): a link shared in WhatsApp, LinkedIn or X shows no image.
5. **No structured data** (JSON-LD): nothing tells search engines this is a website by a publisher, where a page sits (breadcrumbs), or that the FAQ holds questions and answers.
6. **No `llms.txt`:** the file AI tools (ChatGPT, Claude, Perplexity and others) can read for a map of the guide, and `llms-full.txt` with the whole guide as plain text.

## The plan

1. `site: '<the guide's address>'` (Q1) in `astro.config.mjs`. That gives every page a canonical link and `og:url`, and turns on the sitemap (`sitemap-index.xml`).
2. `public/robots.txt`: allow crawling, point to the sitemap, with the AI crawlers as Q4 says.
3. A share picture, 1200 × 630, in the guide's look (Q5), as `og:image` on every page.
4. JSON-LD (Q3), added through Starlight's `head` setting and a small route component:
   - every page: `WebSite` (name, address, the search box) and `BreadcrumbList` (Home → section → page);
   - the FAQ page: `FAQPage` with its questions and answers;
   - the "Get started" page: `HowTo` with its 5 steps.
5. `llms.txt` and `llms-full.txt` (Q2), made at build time from the pages' titles, descriptions and text.
6. `docs/DEPLOY.md`: after deploying, add the site to **Google Search Console** and **Bing Webmaster Tools** and submit the sitemap (your accounts; I can't do that).
7. Checks: build, `check:links`, `check:pages`, the sitemap and robots files in `dist/`, the JSON-LD parsed and checked for each page type. Records: `docs/CG-I_LOG.md`, PLAN.md row, `dist/` rebuilt and committed, not pushed until asked.

Note: Google shows FAQ and HowTo **rich results** only for a few kinds of sites now, so they may not appear as extra lines in Google. The structured data still tells search engines and AI tools what each page is.

## Questions

- **Q1. The guide's address on production** (needed for 1–3 and 5), for example `https://guide.yourdomain.com`. What is it?
- **Q2. `llms.txt`:** (a) a small script in `tools/` that writes both files at build time (no new package); (b) install the `starlight-llms-txt` plugin (a new package).
- **Q3. Structured data:** (a) all of point 4; (b) only `WebSite` and breadcrumbs.
- **Q4. AI crawlers in `robots.txt`:** (a) allow all, search engines and AI tools alike (the guide is public and helps people find your platform); (b) allow search engines, block AI training crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot) but allow AI search tools.
- **Q5. Share picture:** (a) make one from the home page's hero (headline and the dashboard screen); (b) none for now.

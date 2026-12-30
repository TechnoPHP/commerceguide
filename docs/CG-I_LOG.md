# CG-I log — search engines and AI tools

Plan: [CG-I_PLAN.md](CG-I_PLAN.md). Answered 2026-12-30: Q1 `https://guide.saleswim.com`, Q2–Q5 all (a); approved 2026-12-30.

## 2026-12-30

**Built:**
- `astro.config.mjs`: `site: 'https://guide.saleswim.com'`. Every page now has `<link rel="canonical">` and `og:url`, and Starlight's sitemap is made (`sitemap-index.xml`, `sitemap-0.xml`: 174 pages; the build no longer warns).
- `public/robots.txt`: `User-agent: *` / `Allow: /`, and the sitemap's address (Q4 (a): every crawler, AI tools included).
- `public/og-image.png`, 1200 × 630 (Q5 (a)): the headline, the guide's name and address, and the store dashboard in a browser frame. Made by `tools/og-image.mjs` (`npm run og-image`) from local files only; run it again after retaking `store/home-dashboard.png`.
- `src/components/SeoHead.astro` replaces Starlight's Head (`components.Head`) and keeps all it outputs, then adds:
  - `og:image` (with width, height and alt) and `twitter:image`;
  - JSON-LD (Q3 (a)): on every page a `WebSite`, a `WebPage` and a `BreadcrumbList` (Home → the section's own page, such as *About the eCommerce Store* → the page); `FAQPage` on *Questions and problems* (15 questions, read from the page's `###` headings); `HowTo` on *Get started* (its 5 steps, each linked to its heading: `#1-sign-up` … `#5-go-live`).
  - The `WebSite` has no search action: the guide's search (Pagefind) has no search address to point to.
- `tools/llms-txt.mjs` (Q2 (a), no new package), run by `npm run build` after `astro build`:
  - `dist/llms.txt`: what the guide is, then every page's title, address and description, by section (Start here, Guides by role, Enroll, eCommerce Store, Help);
  - `dist/llms-full.txt` (about 395 KB): every page's text as Markdown, pictures as their description, the screen box as "Where / Who / Time". The hidden role pages are left out.
- `package.json`: `build` runs the script; new `og-image` and `llms-txt`.
- `docs/DEPLOY.md`: a new section 5 (what the build makes; Search Console and Bing Webmaster Tools, once, with the user's accounts) and a note that production serves the committed `dist/` with `git pull`.

**Fixed on the way:** the HowTo step links first lost the step number (`#sign-up`); the page's anchors are `#1-sign-up` and so on. The callout lists in `llms-full.txt` came out indented; they are plain list items now.

**Checked:**
- Build: 175 pages, `llms.txt` 174 pages. `check:links` 0 missing, `check:pages` 0 problems.
- Canonical, `og:url` and `og:image` on the home page, a store page, an Enroll page, the FAQ and Get started; their JSON-LD parses, with the types and breadcrumbs above.

**Seen, not changed:** some page descriptions still say "CommerceGuide" (the role pages, for example "Where to start in CommerceGuide if you are a store owner."), the guide's old name. Search results show these descriptions.

**The old name (asked 2026-12-30: "yes change"):** "CommerceGuide" became "the eCommerce Guide" in the role pages' descriptions and text (cashier, dealer buyer, shopper, store owner, store staff, warehouse worker), and in the screen-reader label of the logo and the tab icon. Not changed: the hidden Enroll team role page (`roles/enroll-team.mdx`), because team pages are left to the user. The built site (`dist/`) no longer contains "CommerceGuide".

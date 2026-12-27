# CG-G log

Plan: [CG-G_PLAN.md](CG-G_PLAN.md). The apps' side is the store app's CR-24, approved 2026-12-27 with Q1 (b), Q2 (b), Q3 (b) and Q4 (b).

## G1 — 2026-12-27/28: the Help map, the link check, the pages

- **`tools/help-links.mjs`** (`npm run help-links`; `-- --check` only compares) reads `tools/shots/store-admin.mjs` and the store app's `frontend/src/app/routes.tsx` as text. Nothing is run and nothing signs in.
  - **Fixed addresses** (`${A}/x`) become their own pattern.
  - **A record's address** (`firstLink(list, pattern)`) is matched to the route that starts like the list's and fits the pattern. Each `:name` is tried as a uuid, a word and a channel, and a route with a `:name` beats a fixed one that happens to fit. For example:
    - `/reports/:key`, not `/reports/builder`;
    - `/notifications/templates/:key/:channel`.
  - **The page** for each screen is the first visible page that shows `store/<name>.png`. Entry pages are used only when no screen page does.
  - **Added by hand** (`EXTRA`): `/credit-requests`, `/forms/subscribers`, `/settings`, `/settings/b2b`, `/settings/approvals`, and `/reports/custom/:uuid`, a saved report, which opens in the builder.
  - **Result:** 138 addresses. The routes that use the nearest address are `/purchasing/orders/:uuid/edit`, `/discounts/new`, `/automations/new`, `/settings/addresses` (a redirect) and `/settings/integrations/:code`. The till and the warehouse screens have no top bar.
- **`tools/check-links.mjs`** also checks the targets in the store app's `helpLinks.ts` and Enroll's `config/guide_links.php`. The result: 135 and 21 pages, none missing. It skips them, and says so, when the apps aren't next to the guide.
- **Pages:**
  - Get started: a tip about **?**;
  - FAQ: "How do I find help for the screen I'm on?";
  - What's new: Version 1.1.
- **`docs/DEPLOY.md`:**
  - the release checks gain `help-links --check`;
  - "After the copy" gains turning on the apps' Help buttons with `GUIDE_URL`.
- **Not done (Q4 b):** no picture was retaken. Pictures taken from now on show the **?** in the top bar.
- **Checks:**
  - build: 175 pages;
  - check:links: 0 broken;
  - check:pages: 0 problems;
  - `help-links --check`: up to date;
  - 0 "shopify" in dist.
- **In the browser:** the store admin's **?** opened the right page on 6 screens (see the store app's `CR_24_IMPLEMENTATION_LOG.md`).

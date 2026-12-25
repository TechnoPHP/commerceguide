# CG-A — Completion Record: the site, the home page, and Enroll's sign-up

**Status:** implemented 2026-12-25; approved by the user ("approved", 2026-12-25). Committed as it was done ("keep committing"); the user pushes the repository later. Plan: [PLAN.md](PLAN.md). Log: [CG-A_LOG.md](CG-A_LOG.md).

## Delivered

- **The site** in `htdocs/commerceguide`, next to `shopify`: Astro Starlight, English only, no fixed domain.
  - Search works offline, with light and dark themes and a phone layout.
  - Each page prints cleanly.
- **The home page:**
  - a hero with two buttons;
  - Enroll and eCommerce Store cards;
  - "I am a…" with 6 roles;
  - Get started in 5 steps, popular tasks, and help.
- **The page layout** for every screen: the info box (where, who, permission, add-on, time), the screenshot with numbered markers, fields with examples, steps, the example record, where it is useful, good to know, and related screens.
- **Enroll's sign-up guide:** 9 pages, from Create your account to Store created, with 8 screenshots of the local Enroll.
- **Start and help pages:** Get started, 6 role pages, About Enroll, About the eCommerce Store, Glossary, and Questions and problems.
- **Tools:**
  - `npm run shots:enroll`: screenshots, local only, with no payment;
  - `npm run check:links`.
- **Docs:** README, the plan (moved here), this log and record.

## Differences from the plan

- **The demo store data script** moves to CG-C, where it is first needed.
- **"Store created" (step 7) has no picture yet.** It needs a payment; it comes in CG-B through the staff path.
- **The role pages** start short. Each lists the first steps, and gets its screens as CG-C to CG-F add them.
- **Chromium is installed in Playwright's per-user folder** (`%LOCALAPPDATA%\ms-playwright`), not inside `commerceguide`. Playwright itself is inside.

## Checks

- **Build:** 22 pages, search index built, no errors.
- **Links:** 0 broken.
- **Looked at in a browser:** the home page (computer and phone) and a sign-up page.
- **Every screenshot reviewed:** example values, no local host names, no debug tools.
- **`npm audit`:** advisories only in build-time packages, not in the built site (see the log).

## To publish later

Run `npm run build`, copy `dist/` to the server, and point the subdomain at it (README). Nothing has been deployed.

## Git

Its own repository (Q4): created with `git init` on branch `main`. The user creates the remote and pushes later.

# CG-A — Implementation Log: the site, the home page, and Enroll's sign-up

Plan: [PLAN.md](PLAN.md), approved 2026-12-25. Answers:
- Q1 (a) Astro Starlight;
- Q2 (a) Playwright;
- Q3 (a) a separate staff guide;
- Q4 (a) its own folder and repository;
- Q5 "Enroll" and "eCommerce Store";
- Q6 the subdomain mapped later;
- Q7 English only.

## 2026-12-25

**The site:**
- **Created** with `npm create astro -- --template starlight` (Astro 7.3, Starlight 0.43) in `htdocs/commerceguide`, next to `shopify`; the template's sample pages were removed.
- **`astro.config.mjs`:**
  - title CommerceGuide, logo and favicon;
  - `src/styles/guide.css`;
  - sidebar groups: Start here (Get started, Guides by role), Enroll (About, Sign up), eCommerce Store (About), Help (Glossary, Questions and problems).
  - Starlight 0.39+ no longer accepts `label` on an `autogenerate` item, so each one sits inside a group's `items`.
- **Components:**
  - `ScreenInfo.astro`: where, who, permission, add-on, time;
  - `Shot.astro`: a screenshot from `src/assets/shots/`, optimised to WebP at 3 widths. A missing picture shows a placeholder naming the file.
- **`guide.css`:**
  - teal accent, with light and dark themes;
  - screenshot frame, info box and numbered callouts;
  - the role buttons on the home page;
  - a print layout.
  - Fixed: Starlight's list margins pushed the info box's rows and the first role button out of line; reset with `margin: 0`.

**Pages (22):**
- home (splash: two guide cards, "I am a…", 5 steps, popular tasks, help);
- Get started in 5 steps;
- 6 role pages;
- About Enroll, and the 9 sign-up pages;
- About the eCommerce Store;
- Glossary, Questions and problems.

**Every sign-up page has the same layout:** what the screen is for, the screenshot, numbered callouts, the fields with an example, steps, the example record, where it is useful, good to know, and related screens.

**Checked against Enroll's code** (`OnboardingController`, `templates/Onboarding/*`, `OtpService`, `User/StoreController`):
- the field rules (password ≥ 8 and matching; subdomain pattern; domain pattern);
- the error messages;
- the code valid for 10 minutes;
- step 7 refreshing every 10 seconds, its "We hit a snag" message, and the "Go to my dashboard" button;
- add-ons can be added and removed later (`addModule`, `removeModule`).
- **Corrected after the first screenshots:** the real questions, store types (Furniture Store, Home Appliances), add-ons (POS is an add-on) and plan (Growth) replaced the first guesses.
- **Removed,** because the code doesn't confirm them: invoice e-mails, the payment methods in Razorpay's window, and Enroll showing payment status.

**Screenshots** (`tools/shots/enroll-signup.mjs`, `npm run shots:enroll`):
- **Install:** Playwright 1.66 (dev dependency) and Chromium. Chromium went to Playwright's per-user folder `%LOCALAPPDATA%\ms-playwright`, not inside `commerceguide`.
- **Safety:**
  - the script refuses any non-local address;
  - each run signs up a new demo owner, `asha.owner+<run>@example.com`;
  - it reads the verification code from the local Enroll log (`OTP for user …`, logged by `OtpService`);
  - it stops at "Review & pay" and never selects the payment button.
- **What the pictures show:**
  - the guide's example values (the run's unique email and subdomain are swapped back);
  - `yourplatform.example` instead of the local host name (`*.shopify.local`), so the guide never shows "Shopify";
  - no DebugKit icon;
  - no "Could not check availability" note: the local availability check fails, and production readers won't see that note.
- **Markers:** amber numbers placed left of, right of, or on the corner of each element, so no text is covered. The two small forms are cropped to the form card.
- **Fixed:** an earlier edit had put invisible backspace characters into the host-name pattern, so it never matched; they were removed.
- **Not taken:** step 7, "Store created" (it needs a payment). It will come in CG-B through the staff "create on behalf of a client" path. Until then the page shows a placeholder naming the file.

**Checks:**
- `npm run build`: 22 pages, search index (Pagefind) built.
- `npm run check:links` (new, `tools/check-links.mjs`): 0 broken links.
- Looked at the home page (light, phone) and a sign-up page in Chromium.
- `npm audit`: 7 advisories (5 moderate, 2 high) in build-time packages (`css-what`/`svgo`, `domutils`) used by Astro while building. They aren't in the built site. The suggested fix downgrades Astro to 5.x, so it wasn't applied.

**Not done in CG-A (moved):**
- **The store demo data script:** it comes at the start of CG-C, where the store screens need it. The Enroll pages didn't need it.
- **The staff guide build:** in CG-B, with the staff pages.

**Local address (asked by the user):** `guide.shopify.local`.
- `deploy/apache/guide.shopify.local.conf` serves `dist/` with Starlight's 404 page and the `.wasm` type for search.
- The user adds `127.0.0.1 guide.shopify.local` to the hosts file, appends the block to `httpd-vhosts.conf`, and restarts Apache. Both need administrator rights.
- **Changed by the user** to `guide.shopify.local`: their hosts line is `127.0.0.1 guide.shopify.local`, and the file was renamed to match. The store app's site has `ServerAlias *.shopify.local`, so the guide's block must come **above** it in `httpd-vhosts.conf`; Apache uses the first block that matches.

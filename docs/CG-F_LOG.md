# CG-F — Log

Plan: [CG-F_PLAN.md](CG-F_PLAN.md).

## F1-0 — 2026-12-27: the guide is for retailers; shopper pages hidden

- The user approved the plan and said the guide is for retailers, not storefront customers. The storefront is left out. Shopper content is kept but hidden. Store app CR-21 seeds only records the owner and staff see in the admin. The plan was rewritten to match.
- `roles/shopper.mdx` and `roles/dealer-buyer.mdx` got `draft: true`. Their two links on the home page are commented out, not deleted.
- Sweep: no other page is written for shoppers. The other pages that mention shoppers explain an admin setting (what a customer sees after it).
- Build: 173 pages (the two hidden pages left). check:links: 0 broken. 0 "shopify" in dist.

## F1-1 — 2026-12-27: the held dealer order and the quote request

- Store app CR-21 (built, waiting for the user's "commit") made order 2026-000012 and quote request Q-00002. The order is Kabir Rao's, on hold for the company's approval; the quote request is Arjun's.
- Shots, with one sign-in at 17:20 IST:
  - new: `sales-order-held` (2026-000012) and `b2b-quote-request` (Q-00002);
  - retaken: `sales-orders`, `sales-order`, `b2b-quotes` and `b2b-quote`.
  - `b2b-quote` now picks Q-00001 by number, because the list's first quote is now the request.
  - An `--outline` run first used one more sign-in.
- New page: `store/b2b/08-orders-waiting-for-approval.mdx`. Staff **Approve** or **Reject** only when the company asks, because it is recorded as an override (`OrderService::approve()` and `reject()`, `orders.manage`).
- Changed pages:
  - Orders: the example now has 12 orders, and a new section "Steps: orders on hold";
  - Quotes: the alt text and the example;
  - A quote: a new section "A quote request" with its picture;
  - links to the new page from An order, A dealer company, B2B approvals, the store index and the common-tasks recipe.
- Left as is: the `settings-stores` picture says "11 orders". Its alt text matches the picture, and nothing on that page depends on the count.
- Build: 174 pages. check:links: 0 broken. 0 "shopify" in dist. Every new or retaken picture was looked at.

## F1-2 — 2026-12-27: gap check (admin screens without a guide page)

- **Menu:** all 73 items in the store app's admin menu (`frontend/src/app/navigation.ts`) have a picture in `tools/shots/store-admin.mjs`. The dashboard is taken from the admin's root address.
- **Routes:** the 142 paths in `frontend/src/app/routes.tsx` were checked against the shot paths. Those without a picture of their own:
  - **Settings tabs** (general, locations, regional, currencies, languages, stores, B2B approvals, approvals, storefront, integrations, notifications, history, security, audit): each has its page under `store/settings/`, `store/b2b/07-b2b-approvals` or `store/approvals/02-approval-settings`.
  - **Sign-in pages** (login, forgot and reset password, accept invitation, SSO from Enroll): `store/getting-in/`.
  - **Redirects:** `credit-requests` (to Approvals, credit requests) and `forms/subscribers` (to Marketing → Subscribers).
  - **The same editor as a page already shown:** `discounts/new` (A discount), `automations/new` (An automation) and `reports/custom/:uuid` (Report builder).
- **Result:** no admin screen is missing from the guide. No new pages.

## F2-0 — 2026-12-27: FAQ, What's new, the page check, the read-through

- **FAQ** (`help/faq.mdx`): 8 questions from owners and staff. Every answer comes from an existing page or the store app's own labels, such as the hold reasons in `frontend/src/modules/sales/api.ts` `HOLD`, and the maintenance bar from `docs/STOREFRONT.md`. The questions:
  - an invitation link that doesn't work;
  - no reset email;
  - a lost two-step login phone;
  - why an order is on hold;
  - available is less than on the shelf;
  - a customer didn't get the email;
  - closing the shop for a while.
- **What's new** (`help/whats-new.mdx`): version 1.0 of 27 December 2026, what the guide covers. Added to the Help sidebar.
- **`tools/check-pages.mjs`** (`npm run check:pages`). It checks:
  - the screen box on every screen page;
  - each picture: it exists and has an alt text;
  - no unused pictures, except `store/store-home.png`, which `store-owner.mjs` saves as a check of where sign-in lands and no page shows;
  - for each store admin picture, the number of markers against the numbered notes;
  - no local host, code name or secret-looking value on a visible page (example values are allowed).
  - Hidden pages are skipped, but their pictures count as used.
- **Two marker mismatches found and fixed in the shot script**, with no change to any picture: `home-modules` had an "Available as an add-on" marker, but every module is in the plan now; `notifications-templates` had a "To suppliers" marker below the picture's cut.
- **Read-through** of the entry pages: home, Get started, the store and Enroll indexes, the four visible role pages, and the Help pages.
  - Fixed: Get started step 3 still said "The eCommerce Store guide will cover this screen by screen". Steps 3 to 5 now link the store pages.
  - Fixed: the store staff description said "a store staff".
  - Added: the new dealer-approval page on the owner and staff role pages.
  - The screen pages were each read and their pictures looked at when they were written (CG-C to CG-F1). This time they were checked by the scripts and by searching for leftover "later part" notes: only the two hidden pages have them.
- Build: 175 HTML pages (174 visible content pages and the 404 page). check:links: 0 broken. check:pages: 0 problems. 0 "shopify" in dist.

## F2-1 — 2026-12-27: deploy steps and the record

- `docs/DEPLOY.md`: covers the address and `site` in `astro.config.mjs` (Starlight then writes the sitemap), the build and its three checks, a copy to a new folder with a folder swap (with a way back), the checks after the copy, search and caching. Nothing was deployed.
- `deploy/apache/guide.production.example.conf`: HTTPS with an HTTP redirect, the 404 page, the `.wasm` type, one-year caching for `/_astro/`, `no-cache` for HTML, and security headers. The address is the example `guide.yourplatform.example`.
- `CG-F_RECORD.md` written. CG-F_PLAN is marked implemented, and PLAN.md C8 has CG-F done.

## After CG-F — 2026-12-27: pictures retaken for store app CR-22

- Store app **CR-22** fixed issues 1 to 11 from the CG-E log; see the store app's `CR_22_IMPLEMENTATION_LOG.md`.
- **Retaken:** 32 pictures, in two runs with one sign-in each (17:48 and 18:21 IST). They show:
  - one highlighted menu item;
  - "1 condition", "1 order", "Open" badges;
  - the self-approval note, "Walk-in", the contracts table inside its box;
  - "8 % off the selling price" with the contract's own days;
  - days as 27/12/2026;
  - all five connections in the call log filter.
- **`pricing-price-list`** now picks "Trade prices" by name, because the contract's list is now first in Price lists.
- **Alt texts and examples updated:**
  - A dealer company (Kabir Rao, the approval level), Quotes, Price lists, Tax rates;
  - Supplier invoices, A supplier invoice;
  - Registered products, A warranty claim;
  - Pick lists, Pick and pack;
  - the dashboard (an order on hold, Walk-in), Approvals (the note), Call log.
- **Not changed:** date boxes still show mm/dd/yyyy. On Windows, Chromium's date boxes follow the computer's region format; `--lang`, `locale`, full Chromium (`channel: 'chromium'`) and `LANG` were tried and none changed it.
- **Two new store issues seen:**
  - the dashboard's payment and fulfilment badges are in lower case;
  - the dealer page's Company box says "Orders above: No approval needed" although the company has an approval level.
- Build: 175 pages. check:links: 0 broken. check:pages: 0 problems. 0 "shopify" in dist.

## After CR-23 — 2026-12-27: the two store issues fixed

- **Store app:** CR-23 (`f58c1b9`, pushed) fixed both issues listed above.
  - The dashboard's Recent orders now uses the Orders list's words ("Unpaid", "Not shipped").
  - The dealer page's Company box reads the company's approval levels ("25000.00 need approval (Orders from 25,000)").
- **Pictures retaken** (one `shots:store` run at about 23:35, `--only=home-dashboard,b2b-dealer`, which also retook `b2b-dealers`):
  - `home-dashboard`;
  - `b2b-dealer`;
  - `b2b-dealers`, no visible change.
- **Text updated:**
  - the dashboard's alt text names the badges;
  - the dealer page's alt text and its Company callout describe the Orders above row.


# CG-D — Log: the store's admin, part 2

Plan: [CG-D_PLAN.md](CG-D_PLAN.md).

## 2026-12-27

**Approved.** "approved" means the (a) answer to every question: Q1 to Q4 are all (a).

### D-1: demo records (store app CR-17)

`bin/cake demo seed` has a second part in the store app (CR-17, plan and log in `shopify/docs/IMPLEMENTATION/CR_17_*`). It ran on the local demo store. What the pictures will show:

| Area | Records |
|---|---|
| Tax | GST 18% for India, shipping included; India registered with the test GSTIN 27AAAAA0000A1Z5; prices include tax |
| Orders | A ninth order with GST: Meera Kapoor, a Sheesham Bed (Queen), paid by bank transfer |
| Pricing | Customer group *Trade* (Arjun Mehta); price list *Trade prices* with 3 products, the cane chair cheaper from 6 |
| Discounts | *Cushion week 15%* (automatic, Cushions) and the code *WELCOME5* (5%, once per shopper) |
| Promotions | *Cushion week*: live for 30 days from 26/12/2026, banner and badge, running the cushion discount |
| Content | *About us* and *Contact us* published; header and footer menus; redirect `/about`; one message from Ananya Iyer |
| Marketing | Segment *Repeat buyers*; Priya, Ananya and Meera subscribed |
| Purchasing | Jaipur Textile Works and Teak Craft Industries; a purchase order received in part (40 of 60 cushion covers) at the Bhiwandi warehouse; a draft for 2 dining tables; invoice JTW/2026/0412; a return of 2 covers; a requisition for 30 velvet cushions, waiting for approval |

- **No markups.** The demo products have costs, so a markup would reprice them and change what CG-C's pictures show. The Markups page describes the screen with no rules.
- **The owner approves the purchase order.** The store needs an approver for every purchase order, so the seed asks and approves as the owner, as a one-person store does.

### D-2: the Procurement add-on

- `npm run shots:enroll-staff -- --addons-only` (new option: the add-ons, no pictures) ticked *Procurement and suppliers* on the demo store's Modules tab in the local Enroll. No invoice was made.
- Enroll's `registry resync` sent it to the store app; then the seed's purchasing step ran.

**Knock-on for CG-C:** the new records change some CG-C pictures and examples: the dashboard's figures, the Orders list (9 orders), Plan and modules (Procurement now in the plan), Customers and Arjun Mehta's page (now in *Trade*), and the sidebar (a Purchasing menu). They are retaken with CG-D's run and their pages checked.

### D-3: the pictures

- **Script:** 50 new screens in `tools/shots/store-admin.mjs`, each with numbered markers. `--only` now takes a comma list. The tour opens screens, tabs and "New …" forms only. It never presses save, delete, send, publish, approve or receive.
- **Runs:** an outline run, then one full `npm run shots:store`, then one retake of four screens. That is three staff sign-ins, the hour's limit of the forgot-password mail (3 per email). The only API errors were the expected ones: 400 for the used invitation, 403 from the Integrations hub.
- **Changed from the plan:** "Check tax", "Price check" and "Discount test" are shown empty, not with an example filled in. Their pages describe what to fill in.

**Found and fixed while checking the pictures:**

- **The purchase order screen crashed.** The store's admin makes request keys with `crypto.randomUUID()`, which browsers give only to secure (https) pages. The local store runs on plain http, so the procurement screens failed. Production runs on https, so it isn't affected there. A Chromium flag to treat the local address as secure didn't help. Instead the script adds a small stand-in for `randomUUID` (built on `getRandomValues`) to each page, `asOnHttps()` in `store-lib.mjs`. The store app is unchanged; the same code is in the inventory, POS, sales and warehouse screens (reported to the user as a possible store CR).
- **The product feed address showed the local host and the real secret key.** `exampleValues` in `lib.mjs` now turns `http://…yourplatform.example` into `https://` and replaces `token=`, `key=` and `secret=` values in addresses with `example-secret-key`. This applies to text and to input boxes.
- **"Requested by —" on the requisition and no name on the goods receipt.** The demo seed did the buying as the system actor. CR-17 now does it as the owner, and the local demo records were set to the owner. The requisition picture was retaken. The purchase order picture still shows the empty receiver and is retaken with the next run.

**Store app wording seen in the pictures (not changed, reported to the user):** the page builder's Text widget summary shows `&amp;` for "&"; the Reports page says "(the purchasing report of Phase 17)"; some labels say "Location" with a capital L mid-sentence ("Default delivery Location", "From Location").

Committed: `2a492ff`.

### D-4: the pages

- **50 screen pages** in five new sidebar groups after Customers: Pricing and tax (12), Promotions and marketing (14), Content and design (7), Reports (4), Purchasing (13). They have the CG-C layout: the info box, the picture, the numbered callouts, steps, an example from the demo store, where it's useful, good to know, related screens.
- **Recipes** added to the store's Common tasks: give dealers their own prices, make a coupon code, run a sale campaign, add a page to the storefront menu, download a report, order stock from a supplier.
- **Glossary:** Campaign, Coupon code, Markup, Purchase order, Requisition, Segment, Supplier invoice, Where you collect tax (nexus).
- **Role pages:** Store owner and Store staff link to the new areas. Warehouse worker links to receiving a delivery on a purchase order (*Receive goods*).
- **The store's landing page** lists the new groups. What's left for later parts is now B2B, the warehouse screens, POS, integrations and automations.
- **CG-C knock-on:** the examples were made to match the new pictures. The dashboard now shows 4 of 9 steps done, 8 orders in the last 7 days and 1 open purchase order, and its callout mentions open purchase orders. Plan and modules now lists three add-ons. Customers and Arjun Mehta's page put him in *Trade*. Orders counts 9 orders. The stock pages stay as they were: the purchase order's delivery went to Bhiwandi, and the counts are at the Main showroom.

**Claims corrected against the store app's code before they went in:**

- The discount statuses (Active, Scheduled, Ended, Used up, Off, Archived) and the page statuses (Published, Changes not published, Scheduled, Draft, Archived).
- SEO: running the checks needs `seo.view`; the product feed screen needs `seo.manage`.
- A campaign's announcement bar replaces the layout's own while it's live; its landing page and banner text are as the form has them.
- Tax calculations: checkout can work out a cart's tax at more than one step, so one cart can have several lines.
- Tax settings: with no backup rate, checkout is blocked when no rate applies.
- A requisition becomes draft purchase orders, one per supplier and delivery location.
- Form messages: **Reply by email** and **Archive**. The email goes to the contact email, or to the support email when that's empty.
- Supplier invoices: the purchase orders are ticked under **Purchase orders it covers**. A return leaves stock with **Send back (stock leaves)**.
- The design page's note on where media is kept.

**Build fix:** six page descriptions had a ": " inside and broke the YAML frontmatter. They are now quoted.

**Checks:** build 128 pages, no errors; `npm run check:links` 0 broken; no "Shopify" in `src` or `dist`.

**More store app wording seen (reported to the user):** the dashboard's "Today" card says "1 orders"; the Tax calculations empty state says "(Phase 13)"; the discount's Usage box says "(cart and checkout come in a later phase)"; Check tax starts on the country *US*, not the store's country.

Committed: `1981c1c` (pages and sidebar), `994b54f` (recipes, glossary, roles, landing page, CG-C examples).

### After store app CR-18 (same day)

- The store app fixed what the pictures showed (CR-18): the http request keys, "&amp;" in the page builder, the phase numbers, Check tax's starting country, "1 orders".
- **One retake run** at 09:18, after the hour's password-reset limit: `--only=purchasing-order,home-dashboard,tax-check,discounts-discount,content-page,reports-list` (9 pictures with the prefixes). The purchase order now shows the goods receipt by Asha Demo. Check tax starts on *India*. The page builder shows "Demo Home & Living". The dashboard says "1 order". The discount's Usage box and Reports have no phase numbers. The only API error was the expected 400 for the used invitation.
- **Check tax page:** the note now says the test starts on the store's country.

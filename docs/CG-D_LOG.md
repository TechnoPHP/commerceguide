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

# CG-C — Plan: the store's admin, part 1 (catalog, inventory, sales, customers, settings)

**Status:** planned 2026-12-25. **Approved 2026-12-25**. **Done 2026-12-26:** [CG-C_RECORD.md](CG-C_RECORD.md). ("approved": the (a) answer to every question: Q1 (a) a demo data command, CR-10; Q2 (a) through the invitation and forgot-password emails; Q3 (a) the address mapped in the browser; Q4 (a) one part; Q5 (a) Staff and Roles in CG-C). Work is logged in [CG-C_LOG.md](CG-C_LOG.md). Part of [PLAN.md](PLAN.md) §C8. CG-B is done ([CG-B_RECORD.md](CG-B_RECORD.md)).

## 1. What CG-C covers (found in the store app's admin, `frontend/src/app/routes.tsx`)

The guide's **eCommerce Store** section starts here. Every page uses the same layout as the Enroll pages: the info box (where, who, permission, add-on), a picture with numbered markers, fields with examples, steps, an example record, where it is useful, good to know and related screens.

| Area | Screens | Count |
|---|---|---|
| **Getting in** | Sign in (with two-step login), Forgot / reset password, Accept the invitation, Open from Enroll, Change password, Two-step login | 6 |
| **Home** | Dashboard, Modules (what the store has switched on), System status | 3 |
| **Catalog** | Products, the product editor (details, variants, prices, pictures, stock, SEO), Categories, Brands, Attributes, Collections, Import and export | 7 |
| **Inventory** | Stock levels, Transfers and a transfer, Stock counts and a count | 5 |
| **Sales** | Orders, an order (payment, shipping, invoice, refund), Shipping, Checkout settings, Returns, a return, Return settings, Warranty claims, a claim, Warranty registrations | 10 |
| **Customers** | Customers and a customer | 2 |
| **Settings** | General, Regional, Storefront, Locations, Currencies, Languages, Security, Change history, Audit log, Notification settings, Staff, Roles | 12 |

That is about **45 screens**. Plus:
- recipes: "Add your first product", "Receive stock at a Location", "Fulfil an order", "Handle a return and refund", "Invite your staff";
- the role pages "Store owner" and "Store staff" with their screens;
- the glossary's new words: SKU, variant, Location, transfer, stock count, fulfilment, RMA.

**Left for later parts** (PLAN.md §C8):
- **CG-D:** purchasing, pricing, tax, marketing, promotions, content and design, reports.
- **CG-E:** dealers, quotes and B2B, approvals, the warehouse screens (bins, lots, pick lists, handheld), POS, integrations, automations, the assistant, several stores.

## 2. What has to be ready first

1. **The owner's store admin account is still "invited".** Every picture needs a signed-in owner, and so does Enroll's "Open store admin". The invitation email is in the store app's local mail folder (`tmp/mail/`, written at the store's creation).
2. **The store's local address** (`demohome-my2xxdq4.shopify.local`) has no hosts-file line. Apache already answers `*.shopify.local`.
3. **Demo data.** The demo store is empty. The pictures and example records need the PLAN.md §C4 data:
   - about 20 products with variants, in categories, brands and collections;
   - 3 Locations with stock;
   - customers;
   - orders in every state: new, paid, shipped, delivered, cancelled and refunded;
   - a return and a warranty claim;
   - 2 currencies and 2 languages.

   The supplier, purchase order, price list, discount and campaign come in CG-D.

## 3. Proposal

- **C-1. Demo data: a development command in the store app** (PLAN.md §C4). Proposed: `bin/cake demo seed --tenant <uuid>`.
  - It refuses to run unless the app is in debug mode, and only for a store whose name starts with "Demo".
  - It makes the records through the app's own services, so they follow the same rules as records made on screen (stock movements, order totals, tax, audit).
  - It can run again safely: what already exists is left alone.
  - Every name, email, phone number and GSTIN is clearly fake (`example.com`, test numbers).
  - It sends no email and calls no outside service. Payments are recorded offline ("cash" or "bank transfer"), never through a gateway.

  This is store app code. It is planned and logged as a store app change request (CR-10), committed only on "commit".
- **C-2. Getting the owner in.** A script opens the invitation link from the local mail file in Chromium, on the store's own "Accept invitation" screen, and sets a new random password.
  - That password is never shown or saved. Later runs sign in through the forgot-password email in the same way.
  - The script also photographs those screens.
  - Afterwards, Enroll's "Open store admin" works too, so its last step can be checked.
- **C-3. The store's address:** the screenshot browser maps `demohome-my2xxdq4.shopify.local` to 127.0.0.1 itself (Chromium's host-resolver rule), so no hosts-file change is needed. For your own browser you'd still add the line.
- **C-4. The screenshot script** `tools/shots/store-admin.mjs` (`npm run shots:store`):
  - local only, like the Enroll scripts;
  - it opens screens, tabs and "New …" forms without saving;
  - it never presses save, delete, refund, ship or send;
  - in the pictures, the address shows as `demohome.yourplatform.example`, and secrets and keys show as example values.
- **C-5. Pages** in `src/content/docs/store/`, one per screen, grouped in the sidebar as the table above.
- **C-6. Docs:** CG-C log and record. The store app's CR-10 gets its plan and log in the store app's `docs/IMPLEMENTATION/`.

## 4. Questions

| # | Question | Options |
|---|---|---|
| Q1 | How is the demo data made? | (a) **A development command in the store app, through its own services** (recommended; CR-10, local only, safe to re-run). (b) A screenshot script that fills in and saves the admin's own forms (slow; it presses save buttons, against the scripts' rule). (c) You enter it by hand. |
| Q2 | How does the script get the owner signed in? | (a) **Through the invitation, then the forgot-password email, from the local mail folder, with a random password never shown** (recommended; it also photographs those screens). (b) A store app helper that sets the owner's password directly (quicker, but skips the real screens). |
| Q3 | The store's local address | (a) **Mapped inside the screenshot browser** (recommended; no hosts-file change). (b) You add `127.0.0.1 demohome-my2xxdq4.shopify.local` to the hosts file. |
| Q4 | How big is CG-C? | (a) **All 45 screens in one part** (recommended; committed page by page). (b) Two parts: CG-C1 (getting in, home, catalog, inventory) and CG-C2 (sales, customers, settings), each approved separately. |
| Q5 | Staff and Roles in CG-C? | (a) **Yes, under Settings** (recommended; "Invite your staff" is a first-day task). (b) Later, with security in CG-E. |

# CG-D — Plan: the store's admin, part 2 (pricing, tax, promotions, marketing, content and design, reports, purchasing)

**Status:** planned 2026-12-27. **Implemented 2026-12-27**: see [CG-D_RECORD.md](CG-D_RECORD.md). **Approved 2026-12-27** ("approved": the (a) answer to every question: Q1 (a) the Procurement add-on and purchasing in CG-D; Q2 (a) GST in the demo store; Q3 (a) demo data through store app CR-17; Q4 (a) one part). Work is logged in [CG-D_LOG.md](CG-D_LOG.md). Part of [PLAN.md](PLAN.md) §C8. CG-C is done ([CG-C_RECORD.md](CG-C_RECORD.md)).

## 1. What CG-D covers (found in the store app's admin, `frontend/src/app/routes.tsx` and `navigation.ts`)

Every page uses the CG-C layout: the info box, a picture with numbered markers, callouts, steps, an example from the demo store, where it's useful, good to know and related screens.

| Area | Screens | Count | Module (demo store) |
|---|---|---|---|
| **Pricing** | Price lists, a price list, Markups, Customer groups, Price check, Pricing settings | 6 | Pricing: on |
| **Tax** | Tax rates, Where you collect tax, Tax categories, Check tax, Tax calculations, Tax settings | 6 | Tax: on |
| **Discounts** | Discounts, a discount, Discount test | 3 | Discounts: on |
| **Promotions** | Campaigns, a campaign, a campaign's report | 3 | Promotions: on |
| **Marketing** | SEO report, SEO settings, Store facts, Product feed, Segments, a segment, Subscribers, Marketing settings | 8 | SEO and Customers: on |
| **Content and design** | Design, Pages, a page, Menus, Media, Redirects, Form messages | 7 | Design and Content: on |
| **Reports** | Reports, a report, Report builder, Downloads | 4 | always on |
| **Purchasing** | Purchase orders, a purchase order, New / edit purchase order, Requisitions, a requisition, Suppliers, a supplier, Supplier invoices, an invoice, Returns to suppliers, a return, Purchasing reports, Procurement settings | 13 | **Procurement: off** (an add-on; see Q1) |

That is **37 screens**, or **50 with purchasing**. Plus:
- recipes on the store's Common tasks page: "Give dealers their own prices", "Make a coupon code", "Run a sale campaign", "Add a page to the storefront menu", "Download a report" (and "Order stock from a supplier" with purchasing);
- the role pages and the glossary's new words: markup, coupon code, campaign, segment, nexus / where you collect tax, HSN (if the tax screens use it), purchase order, requisition, supplier invoice.

**Left for CG-E** (PLAN.md §C8): tax certificates and the rest of B2B (dealers, quotes, contracts, credit), approvals, the warehouse screens, POS, integrations (with Mailchimp, the *Email marketing* add-on), notifications and automations, the shop assistant, several stores, and warranty.

## 2. What has to be ready first

**Demo data.** The demo store has none of these records. Counted on the local demo store:
- no price lists, customer groups or markups;
- no discounts or campaigns;
- no tax rates, nexus or registrations (2 tax categories only; the 8 orders carry no tax);
- no pages, menus, redirects, saved designs or form messages;
- no segments or subscribers;
- no suppliers or purchase records.

Reports already have the orders, returns and stock from CR-10.

## 3. Proposal

- **D-1. Demo data: more steps in `bin/cake demo seed`** (the CR-10 command), as store app **CR-17**. Same rules as CR-10: debug mode and a "Demo…" store only, through the app's own services, safe to run again (step markers, as CR-13), fake names and `example.com`, no outside service. The new steps:
  - **Pricing:** a customer group *Trade*, a price list *Trade prices* for it with a few products, one markup rule.
  - **Discounts:** an automatic discount (for example 10% off a category) and a coupon code.
  - **Promotions:** a sale campaign with dates, its products and a banner.
  - **Tax (Q2):** GST rates, India as where the store collects tax, a registration with a test GSTIN, then one more demo order so Tax calculations show real GST.
  - **Content:** an "About us" page, the storefront's main menu with it, a redirect, and one contact form message from a demo shopper.
  - **Marketing:** a segment (for example "Bought twice or more") and confirmed demo subscribers, without sending an opt-in email.
  - **Purchasing (only with Q1 (a)):** a supplier with its products and costs, a requisition, an approved purchase order received in part at the Bhiwandi warehouse, a supplier invoice and a return to the supplier.

  It is planned, logged and committed in the store app like CR-10, only on "commit".
- **D-2. The Procurement add-on (only with Q1 (a)):** switched on for the demo store from Enroll, the way CG-B added its two add-ons (`shots:enroll-staff --addons`). Any invoice that makes is marked paid with no charge by the helper (`demo-no-charge`, extended to that invoice if needed). No payment is opened.
- **D-3. The screenshot script:** the new screens are added to `tools/shots/store-admin.mjs` (`npm run shots:store`), with the same rules: it opens screens, tabs and "New …" forms, never presses save, delete, send, publish, approve or receive. "Check tax", "Price check" and "Discount test" are shown with an example filled in but not run, unless their button only calculates (checked in the code first).
- **D-4. Pages** in `src/content/docs/store/`, new sidebar groups Pricing and tax, Promotions and marketing, Content and design, Reports (and Purchasing). Each claim is checked in the store app's code before it goes in, as in CG-C.
- **D-5. Docs:** CG-D log and record; the store app's CR-17 plan and log.

## 4. Questions

| # | Question | Options |
|---|---|---|
| Q1 | Purchasing is an add-on the demo store doesn't have | (a) **Add the Procurement add-on to the demo store, no charge, and cover purchasing in CG-D** (recommended; it's a first-month task for a store that buys stock). (b) Move purchasing to CG-E with the other add-ons, as warranty was. |
| Q2 | Tax in the demo store | (a) **Seed GST rates, India and a test registration, then one more order with GST** (recommended; the tax screens and the example show real figures; the 8 earlier orders stay without tax). (b) Leave tax empty and describe empty screens. |
| Q3 | How is the demo data made? | (a) **More steps in `bin/cake demo seed`, store app CR-17** (recommended; the same rules as CR-10). (b) You enter it by hand. |
| Q4 | How big is CG-D? | (a) **One part, committed page by page** (recommended). (b) Two parts: CG-D1 (pricing, tax, discounts, promotions, purchasing) and CG-D2 (marketing, content and design, reports). |

# CG-D — Completion Record: the store's admin, part 2

**Status:** implemented 2026-12-27. Approved with the (a) answer to every question. Each piece was committed as it was done; the user pushes the repository later. Plan: [CG-D_PLAN.md](CG-D_PLAN.md). Log: [CG-D_LOG.md](CG-D_LOG.md).

## Delivered

- **50 screen pages** in `src/content/docs/store/`, in five new sidebar groups:

  | Group | Pages |
  |---|---|
  | Pricing and tax | 12: price lists, a price list, markups, customer groups, price check, pricing settings, tax rates, where you collect tax, tax categories, check tax, tax calculations, tax settings |
  | Promotions and marketing | 14: discounts, a discount, discount test, campaigns, a campaign, campaign report, SEO report, SEO settings, store facts, product feed, segments, a segment, subscribers, marketing settings |
  | Content and design | 7: design, pages, a page, menus, media, redirects, messages |
  | Reports | 4: reports, a report, report builder, downloads |
  | Purchasing | 13: purchase orders, a purchase order, new purchase order, requisitions, a requisition, suppliers, a supplier, supplier invoices, a supplier invoice, returns, a return, purchasing reports, procurement settings |

  Each page has the CG-C layout: the info box (where, who, permission, module, time), a picture with numbered markers, the callouts, steps, an example from the demo store, where it's useful, good-to-know notes and related screens.
- **Common tasks:** six more recipes: dealer prices, a coupon code, a sale campaign, a page in the menu, downloading a report, ordering stock from a supplier.
- **Glossary:** Campaign, Coupon code, Markup, Purchase order, Requisition, Segment, Supplier invoice, Where you collect tax (nexus).
- **Role pages and the store's landing page** link to the new areas.
- **CG-C pages** whose examples the new demo records changed: dashboard, plan and modules, customers, a customer, orders.
- **Pictures:** 50 new in `src/assets/shots/store/`, and the CG-C ones retaken with the same run, all from the local demo store *Demo Home & Living*.
- **Demo records:** the store app's CR-17 adds a second part to `bin/cake demo seed`: tax with GST, a ninth order, pricing, discounts, a campaign, content, marketing and purchasing. The Procurement add-on was switched on for the demo store from the local Enroll, with no invoice.
- **Tools:**
  - `store-admin.mjs`: 50 more screens; `--only` takes a comma list.
  - `store-lib.mjs` `asOnHttps()`: a stand-in for `crypto.randomUUID` on the local http store.
  - `lib.mjs` `exampleValues`: local addresses shown as `https://`, secrets in addresses as `example-secret-key`.
  - `shots:enroll-staff --addons-only`: the add-ons, without the pictures.

## Differences from the plan

- **No markup rule** in the demo records. A markup would reprice the demo products and change CG-C's pictures. The Markups page shows the screen with no rules.
- **Check tax, Price check and Discount test** are shown empty, not with an example filled in. Their pages say what to fill in.
- **The demo's buying is done as the owner**, so the requisition and the goods receipt show who did them (CR-17, the same day).

## Checks

- **Build:** 128 pages, no errors.
- **Links:** 0 broken.
- **No "Shopify"** in the pages or the built site.
- **Claims checked against the store app's code** before they went in; the corrections are in the log (D-4).
- **Every picture reviewed:** example values only, the store's address as `demohome.yourplatform.example`, no secret key, no other local accounts, markers matching their lists.
- **The scripts pressed nothing that changes data** apart from getting the owner in (one password reset per run). No payment was opened.

## Left on the local apps

- The demo store's CR-17 records and the Procurement add-on.
- The owner's store password is whatever the last run set: random and never saved.

## Found in the store app

Fixed the same day by the store app's **CR-18**, and the pictures retaken:

- `newKey()` in the inventory, POS, procurement, sales and warehouse screens used `crypto.randomUUID`, which a plain-http page doesn't have.
- The page builder's Text widget summary showed `&amp;` for "&".
- Phase numbers on screens: Reports, Tax calculations, the discount's Usage box (and Integrations and the design settings).
- Check tax started on the country *US*; it now starts on the store's country.
- The dashboard's "1 orders" (and "1 orders recovered" on Orders).

Not changed: "Location" with a capital L. The admin writes it that way in about 40 places and the guide follows it, so it's left as the app's own word.

## For CG-E

- B2B (dealers, applications, quotes, contracts, credit), warranty, the warehouse screens, POS, integrations, automations and notifications.

## Git

Commits on `main` in CommerceGuide's own repository, with no remote. The user creates the remote and pushes later.

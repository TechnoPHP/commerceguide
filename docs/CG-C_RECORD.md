# CG-C — Completion Record: the store's admin, part 1

**Status:** implemented 2026-12-26. The user asked to carry on with CG-C. Each piece was committed as it was done; the user pushes the repository later. Plan: [CG-C_PLAN.md](CG-C_PLAN.md). Log: [CG-C_LOG.md](CG-C_LOG.md).

## Delivered

- **The eCommerce Store section:** 42 screen pages in `src/content/docs/store/`, one per screen, in sidebar groups.

  | Group | Pages |
  |---|---|
  | Getting in | 6: sign in, forgot password, accept an invitation, open from Enroll, change password, two-step login |
  | Home | 3: dashboard, plan and modules, system status |
  | Catalog | 7: products, a product, categories, brands, attributes, collections, import and export |
  | Inventory | 5: stock levels, transfers, a transfer, stock counts, a count |
  | Sales | 7: orders, an order, shipping, checkout settings, returns, a return, return settings |
  | Customers | 2: customers, a customer |
  | Settings and team | 12: general, regional, storefront, Locations, currencies, languages, security, history, audit log, notifications, store admins, roles |

  Each page has the info box (where, who, permission, time, add-on), a picture with numbered markers, the callouts, steps, an example from the demo store, where it's useful, good-to-know notes and related screens.
- **Common tasks:** the plan's five recipes (add your first product, receive stock at a Location, fulfil an order, handle a return and refund, invite your staff).
- **The store's landing page** lists the sections so far. The role pages "Store owner" and "Store staff" link to the store pages.
- **Glossary:** Audit log, Customer group, Fulfilment, Maintenance, RMA / return, Shipping zone, Stock count and Transfer added; Location and Collection made accurate. SKU and Variant were there already.
- **Pictures:** 44 in `src/assets/shots/store/`, all from the local demo store *Demo Home & Living*.
- **Tools:**
  - `npm run shots:store-owner`: the getting-in screens. The owner really gets in through the store's own emails.
  - `npm run shots:store`: the admin screens, with `--only=` and `--outline`.
  - `tools/shots/store-lib.mjs`: the mapped store address, the sign-in, `settled()`.
  - `lib.mjs` `mark()`: markers placed where they cover no words, fields or other markers.
- **Docs:** README, the plan, the log and this record.

## Differences from the plan

- **Warranty** (claims, a claim and registrations, 3 screens) moved to CG-E: it is a separate add-on the demo store doesn't have. That is why the section has 42 pages, not 45.
- **Store app changes found by the guide work**, each planned, approved and logged in the store app:

  | CR | What | State |
  |---|---|---|
  | CR-10 | `bin/cake demo seed`: the demo store's records, through the app's own services | done |
  | CR-11 | Reports, POS receipts and Mailchimp used USD while the store sells in INR | done |
  | CR-12 | Apache's threads raced over the local `config/.env`: about one admin call in four failed | done |
  | CR-13 | Seed steps safe to run again (two "India" zones); Settings → General filled | done |
  | CR-14 | History showed change codes; now plain words | done |
  | CR-15 | One store time zone everywhere | done |
  | CR-16 | Each request keeps its own development settings: Enroll's "Open store admin" landed on the sign-in page | implemented, waiting for its commit |

- **Pictures retaken** after CR-11, CR-13 and CR-14, and checked against their pages.
- **The recipes** were found missing at the close-out and written then.

## Checks

- **Build:** 78 pages, search index built, no errors.
- **Links:** 0 broken.
- **No "Shopify"** on any page.
- **Claims checked against the store app's code** before they went in; the corrections are listed in the log (C-5).
- **Every picture reviewed:** example values only, the store's address as `demohome.yourplatform.example`, numbered markers matching their lists, no marker missing.
- **The scripts pressed nothing that changes data,** apart from getting the owner in (accepting the invitation, then a password reset per run). No payment was opened.
- **Enroll's "Open store admin":** after CR-16, 3 runs out of 3 land on the store's dashboard, signed in.

## Left on the local apps

- **The demo store's records** from CR-10's seed, in its database on the local MySQL.
- **The owner's store password** is whatever the last run set: random and never saved. The next run resets it again through the forgot-password email (3 allowed an hour).
- **Sign-ins and password resets** from the runs, in the store's audit log and in the store app's local mail folder (`tmp/mail/`).

## Known, not fixed

- **The audit log picture's date boxes** show `mm/dd/yyyy`. Headless Chromium takes a date field's format from the Windows locale. The page doesn't describe the format.

## For CG-D

- Purchasing, pricing and tax, marketing and promotions, content and design, and reports.
- **Demo data:** CG-D needs a supplier, a purchase order, a price list, a discount and a campaign. They'd be added to `bin/cake demo seed` as a new store app CR.
- **The same scripts** can take its pictures: add screens to `store-admin.mjs`.

## Git

Commits on `main` in CommerceGuide's own repository, with no remote. The user creates the remote and pushes later.

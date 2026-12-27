# CG-E2 — Completion Record: the store's admin, part 3b (the add-ons)

**Status:** implemented 2026-12-27. Part 2 of CG-E, after [CG-E1](CG-E1_RECORD.md). Each piece was committed as it was done; the user pushes the repository later. Plan: [CG-E2_PLAN.md](CG-E2_PLAN.md). Log: [CG-E_LOG.md](CG-E_LOG.md).

## Delivered

- **22 screen pages** in `src/content/docs/store/`:

  | Group | Pages |
  |---|---|
  | Warehouse (new) | 8: bins and zones, pick lists, the warehouse dashboard, lots and serials, the warehouse screens, pick and pack, putaway and moves, counts and lookups |
  | Sales | 3: warranty claims, a warranty claim, registered products |
  | Integrations hub (new) | 9: the hub, the call log, Zoho Books, Tally, Zoho CRM, Amazon.in, Flipkart, imports, API keys |
  | Settings and team | 3: stores, Mailchimp, shipping carriers |

- **Common tasks:** put stock away in bins; handle a warranty claim.
- **Role pages:** warehouse worker (its screens); store owner and store staff (the "later parts" note replaced by their new areas). **Glossary:** 5 new words, 3 linked. **Store index** updated.
- **Knock-on edits:** Integrations (the add-on cards), Plan and modules (every module in the plan).
- **Pictures:** 23 new (4 of the warehouse app at phone size, 390 × 844) and 6 retaken, from the local demo store *Demo Home & Living*.
- **Demo records:** store app CR-20 adds a fourth part to `bin/cake demo seed` (warehouse bins and putaway, lots, a pick list, a warranty registration and claim, a read-only API key, a saved column mapping). The six add-ons were switched on in the local Enroll, with no charge.

## Differences from the plan

- **Zones:** Receiving, Quarantine, Pick and Bulk. The shipping zone's PACKING bin is made by the app when the first order is picked, so it isn't in the pictures; the page says so.
- **Phone screens:** the menu, Pick, Put away and Look up are pictured; Pack, Move, Count and Replenish are described on the same pages.
- **One carrier page** (Shiprocket); EasyPost is described there.
- **Never called:** Zoho, Tally, Amazon, Flipkart, Mailchimp, Shiprocket and EasyPost. Their screens show as the owner first sees them.

## Checks

- **Build:** 175 pages, no errors.
- **Links:** 0 broken.
- **No "Shopify"** in the built site.
- **Pictures:** each one looked at; the start of the API key shown as an example value.

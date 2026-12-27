# CG-E2 — Plan: the store's admin, part 3b (the add-ons)

**Status:** planned 2026-12-27. **Approved 2026-12-27**; **implemented 2026-12-27** ([CG-E2_RECORD.md](CG-E2_RECORD.md)) ("approved": the (a) answer to every question: Q1 bins at the Bhiwandi warehouse only; Q2 lots on the Block-Print Cushion Cover, serials explained without a record; Q3 the warranty claim requested, waiting). Part 2 of CG-E ([CG-E_PLAN.md](CG-E_PLAN.md), Q1 (a): the six add-ons on for the demo store, no charge; Q4 (a): CG-E2 after CG-E1). CG-E1 is done ([CG-E1_RECORD.md](CG-E1_RECORD.md)). Work is logged in [CG-E_LOG.md](CG-E_LOG.md).

## 1. The screens (found in the store app's `routes.tsx` and `navigation.ts`)

| Area | Screens | Count | Add-on (Enroll name) |
|---|---|---|---|
| **Warehouse** | Bins and zones, Pick lists, Warehouse dashboard, Lots and serials; on a phone or scanner (`/admin/warehouse`): the menu, pick and pack, putaway and move, count and look up | 8 | Warehouse bins |
| **Warranty** | Warranty claims, a claim, Registrations | 3 | Warranty |
| **Integrations hub** | The hub, its log, Zoho Books, Tally, Zoho CRM, Amazon, Flipkart, Imports, API keys | 9 | Integrations hub |
| **Several stores** | Settings → Stores (the main store only: a second storefront needs a real domain) | 1 | Several stores |
| **Email marketing, Shipping carriers** | Their cards on Settings → Integrations (Mailchimp; Shiprocket, EasyPost), and the Mailchimp and one carrier page | 2 | Email marketing, Shipping carriers |

That is **23 screens**. Plus: the recipes "Put stock away in bins" and "Handle a warranty claim"; the **Warehouse worker** role page; glossary words (bin, zone, pick list, lot, serial number made exact, warranty registration, API key); the store index.

## 2. What has to be ready first

- **The add-ons.** `shots:enroll-staff --addons-only` ticks the six add-ons on the demo store's Edit store → Modules tab in the local Enroll, as it did for Procurement in CG-D. No invoice and no payment.
- **Demo records:** store app **CR-20**, a fourth part of `bin/cake demo seed` with CR-10's rules (debug mode, a "Demo…" store, the app's own services, safe to run again, `example.com`, no outside service):

| Step | Records |
|---|---|
| `warehouse` | Bins switched on at the **Bhiwandi warehouse** (Q1), with zones Receiving, Pick, Bulk, Packing, Shipping and Quarantine and a few bins in each; the stock there put away into bins, with one delivery left in Receiving so Putaway has work; a pick list for an open order sent from Bhiwandi |
| `lots` | Lot tracking for one product (Q2), with two lots received at Bhiwandi |
| `warranty` | A 12-month warranty on the Cloud Memory Foam Mattress; Vikram Nair's delivered mattress registered; a claim from him (Q3) |
| `hub` | One API key, *Reporting tool (example)*, read only (its secret is never shown or saved anywhere); one saved column mapping for a supplier's price file, with nothing imported. Zoho, Tally, Amazon and Flipkart stay not connected. |

- **Never called:** Zoho, Tally, Amazon, Flipkart, Mailchimp, Shiprocket and EasyPost. Their screens are shown as the owner first sees them.

## 3. The screenshot script

The 23 screens in `tools/shots/store-admin.mjs`, with the same rules: screens, tabs and "New …" forms are opened, nothing is saved, approved, picked, packed, shipped, received or synced. The phone screens are taken at a phone's size (390 × 844).

**Knock-on:** bins at Bhiwandi and a pick list may change CG-C's stock, transfer and order pictures, and the cards on Settings → Integrations change. Those are retaken with the same run, and their pages checked.

## 4. Questions

| # | Question | Options |
|---|---|---|
| Q1 | Which Location gets bins? | (a) **Only the Bhiwandi warehouse** (recommended: a warehouse is where bins belong; the shops keep simple stock, and CG-C's shop examples stay true). (b) Bhiwandi and the Main showroom. |
| Q2 | Lots and serial numbers | (a) **Lots on the Block-Print Cushion Cover** (print batches, no expiry): its stock goes into the lot *UNKNOWN* when tracking is switched on, then two lots are received at Bhiwandi; serial numbers are explained on the page without a record (recommended: switching a product with stock to serials is refused by the app, as serials can't be made up). (b) Also a new demo product tracked by serial number, received with its serials through a purchase order (one more product in the catalog pictures). |
| Q3 | The warranty claim | (a) **Requested, waiting for your decision** (recommended: the claim page shows Approve and Reject, and the tour presses neither). (b) Approved and received, so the page shows the resolve choices (repair, replacement, refund). |

# CG-E — Plan: the store's admin, part 3 (B2B, approvals, POS, notifications and automations, the assistant, integrations, warehouse, warranty, several stores)

**Status:** planned 2026-12-27. **Approved 2026-12-27** ("approved": the (a) answer to every question: Q1 (a) the six add-ons on, no charge; Q2 (a) demo data through store app CR-19; Q3 (a) one written assistant conversation, no AI; Q4 (a) two parts, CG-E1 then CG-E2). Work is logged in [CG-E_LOG.md](CG-E_LOG.md). **CG-E1 implemented 2026-12-27** ([CG-E1_RECORD.md](CG-E1_RECORD.md)); **CG-E2 implemented 2026-12-27** ([CG-E2_RECORD.md](CG-E2_RECORD.md)): CG-E is done. Part of [PLAN.md](PLAN.md) §C8. CG-D is done ([CG-D_RECORD.md](CG-D_RECORD.md)).

## 1. What CG-E covers (found in the store app's admin, `frontend/src/app/routes.tsx` and `navigation.ts`)

Every page uses the CG-C layout: the info box, a picture with numbered markers, callouts, steps, an example from the demo store, where it's useful, good to know and related screens.

**In the demo store's plan already:**

| Area | Screens | Count | Module |
|---|---|---|---|
| **B2B** | Dealers, a dealer company, Dealer applications, Credit requests, Quotes, a quote, Tax certificates, Settings → B2B | 8 | Customers and B2B: on |
| **Approvals** | Approvals (the inbox), Settings → Approvals | 2 | always on |
| **Point of sale** | The POS register, Shifts, a shift, Registers and settings | 4 | Point of sale: on |
| **Notifications and automations** | Messages, Templates, a template, Automations, an automation, Scheduled tasks | 6 | always on |
| **Shop assistant** | Assistant settings, Conversations, a conversation | 3 | RAG Chatbot: on |
| **Store settings left from CG-C** | Settings → Integrations, an integration (for example the store email), Settings → Addresses, Newsletter sign-ups (Forms → Subscribers) | 4 | always on |

That is **27 screens**.

**Add-ons the demo store doesn't have (see Q1):**

| Area | Screens | Count | Add-on |
|---|---|---|---|
| **Warehouse** | Bins and zones, Pick lists, Warehouse dashboard, Lots and serials; the warehouse screens on a phone or scanner (menu, pick and pack, putaway and move, count and look up) | 8 | Warehouse bins |
| **Warranty** | Warranty claims, a claim, Registrations | 3 | Warranty |
| **Integrations hub** | Integrations hub, its log, Zoho Books, Tally, Zoho CRM, Amazon, Flipkart, Imports, API keys | 9 | Integrations hub |
| **Several stores** | Settings → Stores | 1 | Several stores |
| **Email marketing, Shipping carriers** | Their settings on Settings → Integrations (Mailchimp; Shiprocket, EasyPost) | in the 4 above | Email marketing, Shipping carriers |

That is **21 screens**, **48** in all. Plus:
- recipes on Common tasks: "Make a dealer account", "Send a quote", "Sell at the counter and close the shift", "Have a big order approved", "Send an email when …" (an automation); with the add-ons, "Put stock away in bins" and "Handle a warranty claim";
- the role pages: **Cashier** and **Warehouse worker** get their screens; **Dealer buyer** gets the admin side of dealers (the storefront side is CG-F);
- glossary words: dealer company, credit terms, quote, contract price, tax certificate, approval level, register, shift, float, automation, template, bin, zone, pick list, lot, serial number (made exact), warranty registration, API key.

**Left for CG-F** (PLAN.md §C8): the storefront itself, the shopper's and the dealer buyer's guides, the FAQ, and the final review.

## 2. What has to be ready first

**Demo data.** Counted on the local demo store: no companies, dealer applications, credit requests, quotes or tax certificates; no POS registers or shifts; no automations, notification messages or assistant conversations; no API keys or integrations; no warranty or bin records. There are 2 approval requests, from CG-D's purchasing.

**Outside services.** The integrations (Zoho, Tally, Amazon, Flipkart, Mailchimp, Shiprocket, EasyPost, payment providers) and the assistant's AI provider are never connected or called. Their screens are shown as the store owner first sees them: not connected, the form empty or with example values.

## 3. Proposal

- **E-1. Demo data: more steps in `bin/cake demo seed`**, as store app **CR-19**, with CR-10's rules: debug mode and a "Demo…" store only, through the app's own services, safe to run again, fake names and `example.com`, no outside service, mail only to the local mail folder. The new steps:
  - **B2B:** a dealer company, *Kaveri Interiors (example)*, with Arjun Mehta as its buyer, credit terms (30 days, a credit limit) and a contract with prices for some products; a quote for it, sent; a dealer application waiting for review; a credit request; a tax certificate waiting for review (a small example PDF made by the seed).
  - **Approvals:** approval levels for one flow other than purchase orders (for example refunds above an amount), so CG-D's purchasing pictures stay as they are; one request from it waiting in the inbox.
  - **POS:** a register at the Main showroom; one shift opened by the owner with a float, two counter sales (cash and card) and closed with its count; a second shift open.
  - **Notifications and automations:** one automation (for example "Big order: email the owner" for orders above 40,000), and the order emails the earlier steps sent, logged as messages.
  - **Assistant (Q3):** one conversation from a demo shopper.
  - **With the add-ons (Q1):** zones and bins at the Bhiwandi warehouse with stock put away in them; a pick list for an open order; lots on one product not shown in CG-C's or CG-D's pictures; a warranty period on one product, a registration from a delivered order and an open claim; one API key (its secret never shown) and one saved import column mapping, with nothing imported.

  It is planned, logged and committed in the store app like CR-17, only on "commit".
- **E-2. The add-ons (Q1):** switched on for the demo store from the local Enroll with `shots:enroll-staff --addons-only`, as CG-D added Procurement. Any invoice that makes is marked paid with no charge by the helper. No payment is opened.
- **E-3. The screenshot script:** the new screens in `tools/shots/store-admin.mjs`, with the same rules. It opens screens, tabs and "New …" forms only. It never presses save, delete, send, publish, approve, receive, sell or close. The POS and the warehouse screens are taken at a phone's or a counter's size.
- **E-4. Pages** in `src/content/docs/store/`, with new sidebar groups B2B, Approvals, Point of sale, Notifications and automations, Shop assistant, Integrations (and Warehouse, Warranty with Q1 (a)). Each claim is checked in the store app's code before it goes in, as in CG-C and CG-D.
- **E-5. Docs:** the CG-E log and record, and the store app's CR-19 plan and log.

## 4. Questions

| # | Question | Options |
|---|---|---|
| Q1 | Six add-ons the demo store doesn't have (Warehouse bins, Warranty, Integrations hub, Several stores, Email marketing, Shipping carriers) | (a) **Switch them on for the demo store, no charge, and cover all 21 screens in CG-E** (recommended; the guide then describes every screen). For *Several stores*, only the main store is shown: a second storefront needs a real domain. (b) Only Warehouse bins and Warranty; the rest get short pages without pictures. (c) Leave the add-ons for a later part. |
| Q2 | How is the demo data made? | (a) **More steps in `bin/cake demo seed`, store app CR-19** (recommended; CR-10's rules). (b) You enter it by hand. |
| Q3 | The shop assistant's conversations need an AI provider, which the guide never calls | (a) **The seed records one example conversation with a written answer, through the app's own conversation service, without calling any AI** (recommended; the Conversations screens show a real record). (b) Show the Conversations screen empty. |
| Q4 | How big is CG-E? | (a) **Two parts: CG-E1 (the 27 screens already in the plan) and then CG-E2 (the add-ons)**, each committed page by page (recommended; about 48 screens is more than CG-D). (b) One part. |

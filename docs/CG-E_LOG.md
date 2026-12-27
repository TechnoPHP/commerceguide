# CG-E — Log

Plan: [CG-E_PLAN.md](CG-E_PLAN.md).

## 2026-12-27

**Approved** with the (a) answer to every question. CG-E1 (the 27 screens in the demo store's plan) comes first, then CG-E2 (the add-ons).

### E1-1: demo records (store app CR-19)

`bin/cake demo seed` has a third part in the store app (CR-19, plan and log in `shopify/docs/IMPLEMENTATION/CR_19_*`). It ran on the local demo store. What the pictures will show:

| Area | Records |
|---|---|
| B2B | *Kaveri Interiors (example)*: Arjun Mehta's company, a dealer in Trade; contract *KI-2027-01* (a year, 8% off, 30 days to pay, a 150,000 limit), active; its credit request waiting for approval; a quote for a dining set, sent; Vikram Nair's dealer application waiting |
| Approvals | Credit requests have two levels (anyone who may approve credit; the owner above 300,000); the credit request waits in the inbox |
| Point of sale | *Counter 1* at the Main showroom: a shift with a cash and a card sale, closed and counted; the next shift open |
| Automations | *Big order: tell the team*: orders above 40,000 e-mail the order team and get the tag *big order* |
| Shop assistant | One conversation from Priya Sharma about the Aria sofa, with a written answer (no AI called) |

- **No tax certificate.** Certificates are uploaded files, and the local demo store has no file storage, so the app refuses uploads. The Tax certificates page describes the screen empty.
- **Knock-on for CG-C and CG-D:** two more orders (from the POS), Arjun now a dealer, a second price list (the contract's). The Orders, Customers, a customer, the dashboard and Price lists pictures are retaken with CG-E1's run, and their pages checked.

### E1-2 and E1-3: the screenshot script and the pictures

- `tools/shots/store-admin.mjs`: 24 CG-E1 screens with their markers, after `purchasing-settings`. A helper, `choosePosRegister()`, chooses *Counter 1* on the till (a setting kept in the browser, nothing saved in the store). The script only opens screens; nothing is pressed.
- **Not taken, as planned:**
  - *Credit requests*: `/credit-requests` opens the Approvals inbox filtered to credit, shown on the Approvals page.
  - *Settings → Addresses*: the same screen as Locations (CG-C).
  - *Forms → Subscribers*: the address opens Marketing → Subscribers (CG-D). The picture was taken and then removed.
- **Retaken** with the same run: the dashboard, orders, customers, a customer and price lists (the CR-19 records show on them). On *a customer*, marker 6 now points at the *Dealer company* card: Arjun is a dealer, so *Make this customer a dealer* is gone.
- Every picture was looked at. The only API errors in the run were the expected ones: the used invitation (400) and the Integrations hub (403, an add-on the demo store doesn't have).

### E1-4: the pages

- **24 screen pages** in six places: B2B (7), Approvals (2), Point of sale (4), Notifications and automations (6), Shop assistant (3), and Settings and team (Integrations, the store email). Claims were checked in the store app's code; the ones corrected on the way:
  - an accepted quote puts its lines in the dealer's cart at the quoted prices, locked (not "the lower price wins");
  - the POS demo sales are the Floating Wall Shelf and the Metro Bar Stool;
  - sent messages are kept 180 days; *Held back* means three failures in a row;
  - an old template version is put back with **Load**; **Use the default wording** removes your versions;
  - an archived register can't sell.
- **Knock-on edits:** customers, a customer, orders, the dashboard and price lists.
- **Common tasks:** five recipes: make a dealer account, send a quote, make dealers' big orders wait for approval, sell at the counter and close the shift, get an email when a big order comes in.
- **Role pages:** cashier (its screens) and dealer buyer (the admin side). The warehouse worker's page waits for CG-E2.
- **Glossary:** 11 words. **Store index:** the new sections.
- **Checks:** build, 152 pages; links, 0 broken; no "Shopify" in the built site.

**Store issues seen in the pictures** (for a possible store app change request; nothing changed in the store app):
1. The dealer page's contracts table runs past its card.
2. In a one-person store, a credit request shows "waiting: Asha Demo" with Approve and Reject for the person who asked. The rule allows it ("unless nobody else can"), but the screen doesn't say why.
3. Notifications: on Templates and Scheduled tasks, both *Messages* and the open item are highlighted in the menu.
4. Automations list: "1 conditions, 2 actions" (singular).
5. Price lists: the contract's list shows "5:30:00 am" times and ends 27/12/2027 while the contract ends 26/12/2027 (dates kept as midnight UTC, shown in IST). The rule reads "% off the selling price: 8.00 %".
6. A customer's orders show "Processing" where the orders list says "Open".
7. The dashboard's recent orders show no customer for counter sales (they are walk-in); "Walk-in" would be clearer.

### E2-0: the add-ons and the demo records (store app CR-20)

- The six add-ons were ticked on the demo store's Edit store → Modules tab in the local Enroll with `shots:enroll-staff --addons-only`, then the store app's registry was resynced. The first run timed out: the script picked a newer local owner from the mail folder. It worked with the demo owner named: `$env:OWNER_EMAIL='asha.owner+my2xxdq4@example.com'` ("Add-ons: 6 added").
- Store app **CR-20** (committed `8b179a8`, pushed): a fourth part of `bin/cake demo seed`. Bins at the Bhiwandi warehouse (zones A Pick shelves, 32 bins, and B Bulk racks, 8 bins), its stock put away; lots on the Block-Print Cushion Cover (UNKNOWN for each colour, BP-2612 and BP-2701 received and left in Receiving); pick list P-000001 for Arjun's order; 12 months' warranty on the mattress, Vikram's registered, claim WC-000001 requested; a read-only API key whose secret was dropped, and one saved column mapping.

### E2-1 and E2-2: the screenshot script and the pictures

- `tools/shots/store-admin.mjs`: 23 CG-E2 screens with their markers. A new option, `phone`, takes a screen at 390 × 844; the four warehouse-app pictures use it. The script only opens screens; nothing is pressed.
- `tools/shots/lib.mjs`: the start of a store API key (`sk_…`, which the admin shows to tell keys apart) becomes `sk_Ex4mple7` in pictures.
- Three runs (an outline pass, the pictures, four retakes), one reset email each.
- **Markers moved after a look:** the hub's *Off* badge and Lots and serials (the two find boxes).
- **Retaken knock-on pictures:** stock, transfers, orders and Plan and modules (every module is now in the plan). The order picture took the newest order (a counter sale) instead of 2026-000008: the script now finds that order by its number. That picture and the integrations cards (whose badge marker still lands on the next card; now asked *before* the badge) are retaken in the next hour's run.
- The only API error in the runs was the expected used invitation (400).

### E2-3: the pages

- **22 screen pages:** Warehouse (8: bins and zones, pick lists, the dashboard, lots and serials, the warehouse screens, pick and pack, putaway and moves, counts and lookups), Sales (3: warranty claims, a claim, registered products), Integrations hub (9) and Settings and team (3: stores, Mailchimp, shipping carriers). Facts come from the store app's own docs (`WAREHOUSE.md`, `RETURNS.md`, `INTEGRATIONS.md`, `STORES.md`) and its screens' code. Button names were checked in the code: *Start the next orders* (makes a list and starts it), *Product received*, *Resolve claim*, *Check for orders now*, *Match listings*, *Make the key*; the API key choices use the app's own names.
- **Knock-on edits:** Integrations (the add-on cards), Plan and modules (every module in the plan), the store owner and store staff role pages (their "later parts" note was out of date since CG-E1).
- **Warehouse worker** role page: its screens. **Common tasks:** put stock away in bins; handle a warranty claim. **Glossary:** API key, pick list, putaway, warranty registration, zone; bin, lot and serial number now link to their pages. **Store index:** the new sections; "later part" removed.
- **Sidebar:** Warehouse after Inventory, Integrations hub after Purchasing.
- **Checks:** build, 175 pages; links, 0 broken; no "Shopify" in the built site.

**More store issues seen in the pictures** (nothing changed in the store app):

8. Pick lists: a list's status shows as "open" in lower case.
9. The warehouse app's Pick screen: "1 order(s)".
10. Registered products: dates are shown as 2026-12-27 while other screens show 27/12/2026, and the *Bought on* box shows mm/dd/yyyy.
11. The hub's Call log: the Connection filter offers only Zoho Books and Tally, not Zoho CRM, Amazon.in or Flipkart.

### E2-4: the last retakes and the record

- **The order picture** is 2026-000008 again (the script finds it by its number).
- **The integrations cards:** the status badge has no free spot beside it for a marker, so its marker was dropped. The page explains the badge under the list, and the callouts are now 1 to 5.
- Two more runs, one reset email each (15:17 and 15:2x).
- [CG-E2_RECORD.md](CG-E2_RECORD.md) written; CG-E2 and CG-E marked done in their plans and in PLAN.md.

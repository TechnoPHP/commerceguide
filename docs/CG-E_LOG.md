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

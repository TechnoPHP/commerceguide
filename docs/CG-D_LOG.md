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

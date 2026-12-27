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

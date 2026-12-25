# CG-C — Log: the store's admin, part 1

Plan: [CG-C_PLAN.md](CG-C_PLAN.md).

## 2026-12-25

**Approved.** "approved" means the (a) answer to every question: Q1 to Q5 are all (a).

### Before the work: what the demo store needed

- **Add-ons.** The demo store's add-ons had been chosen in Onboarding but hadn't reached the store app yet. Onboarding's `registry resync` for the demo store sent them (the local background job doesn't run on its own). The store app now lists Inventory and Point of sale for it.
- **Warranty.** Warranty is a separate add-on the demo store doesn't have, so its screens move to CG-E with the other add-ons.

### C-1: demo records (store app CR-10)

`bin/cake demo seed --tenant <uuid>` was built in the store app and run on the local demo store *Demo Home & Living*. It fills the store through the app's own services (the CSV import, the storefront checkout, orders, returns), so every number on the pictures is one the app worked out itself.

The store app's CR-10 log has the details: `shopify/docs/IMPLEMENTATION/CR_10_IMPLEMENTATION_LOG.md`.

What the pictures will show:

| Area | Records |
|---|---|
| Catalog | 20 products (30 variants), brands Nest & Nook, Teakwood Studio and Urban Loom; one draft (Ceramic planter set); a "New arrivals" collection |
| Locations | Main showroom, Bhiwandi warehouse, Bengaluru store |
| Stock | Received at each location; one transfer in transit, one waiting to be sent, one stock count open |
| Shipping and payment | Zone India with Standard delivery; bank transfer and cash on delivery |
| Customers | 6 shoppers, all `@example.com` |
| Orders | 8: completed, cash on delivery, cancelled, partly refunded, paid, two new |
| Returns | One the shopper asked for (waiting for the store), one refunded |
| Other | US dollar and Hindi added to the store |

**For the pages:**
- A paid and fully shipped order shows as "completed"; the app has no separate "shipped" status.
- A refunded order shows "partially refunded".
- The local demo store also has one cancelled return (R-0001), left from a run before a fix. The pictures can use it as an example of a cancelled return.

**Next:** C-2, getting the owner into the store's admin.

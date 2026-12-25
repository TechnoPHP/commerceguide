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

### C-2 and C-3: getting the owner in (2026-12-26)

- **Mapped address (C-3).** `tools/shots/store-lib.mjs` opens Chromium with a host-resolver rule for the demo store's host, so no hosts-file change is needed.
- **Reading the links.** The helper reads the invitation or reset link from the store app's local mail folder. Links are never printed.
- **Password.** Each run sets a new random password, never printed or saved.
- **First run.** The owner accepted the invitation (valid 72 hours) and signed in. The admin's home page opened as "Asha Demo, Super Admin (Owner)".
- **Later runs.** The invitation is used, so a later run goes through forgot password and the reset email. This was tested on the second run.
- **Pictures** (`npm run shots:store-owner`, in `src/assets/shots/store/`): sign in, forgot password, accept the invitation (form and done), reset the password, the admin's home.
- **Waiting for a screen.** Screens load their data after the page opens. `settled()` waits until no loading placeholder (`.adm-skeleton`) is left.

**Found in the pictures: store-app CR-11.** The dashboard's sales cards say "USD" while the store sells in INR. A store that hasn't saved its Regional settings gets INR for prices and orders, but USD in reports, POS receipts and the Mailchimp sync. The plan is in the store app (`docs/IMPLEMENTATION/CR_11_PLAN.md`) and waits for approval. The dashboard picture is taken again after the fix.

**Next:** C-4, the screenshot script for the admin's screens.

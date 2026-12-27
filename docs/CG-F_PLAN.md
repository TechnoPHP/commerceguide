# CG-F — Plan: the storefront, the shoppers' and dealer buyers' guides, the final review and the deploy steps

**Status:** planned 2026-12-27, waiting for approval. The last part of [PLAN.md](PLAN.md) §C8. CG-E is done ([CG-E1_RECORD.md](CG-E1_RECORD.md), [CG-E2_RECORD.md](CG-E2_RECORD.md)). Work will be logged in `CG-F_LOG.md`.

## 1. What CG-F covers

| Area | Screens or pages | Count |
|---|---|---|
| **The storefront** (anyone) | Home, a page, a category or collection listing, search, a product, Our stores, the cart, checkout (details, delivery, payment, review), the order-received page, the contact form and newsletter, the shop assistant chat, language and currency | about 14 |
| **The shopper's account** | Sign in, create an account, verify the email, forgot and reset password; the account home, profile, password, preferences, addresses; orders, an order (pay, invoice, order again); wishlist, recently viewed, price and stock alerts; returns (start one, the list, one return); warranty (the list, a claim) | about 20 |
| **Guest returns** | Find an order, a guest's return | 2 |
| **The dealer buyer** | Accept the invitation, the company, purchasing settings, the contract, quotes (ask for one, a quote), orders waiting for approval, an approval, a stand-in, applying to be a dealer | about 9 |
| **Help** | FAQ (added to), What's new | 2 pages |
| **Role pages** | Shopper and dealer buyer: their screens (today they say "later parts") | 2 |
| **Final review** | Every page of the guide | — |
| **Deploy steps** | How to build the site and put it online | 1 doc |

These are found in the store app's storefront controllers (`src/Controller/Storefront/`) and `docs/STOREFRONT.md`. The exact list is fixed in CG-F1's first step, as in earlier parts.

## 2. What has to be ready first

- **Demo records:** store app **CR-21**, a fifth part of `bin/cake demo seed` with CR-10's rules: for one demo shopper (Priya Sharma), two products on her wishlist, a few recently viewed products, a price-drop alert and a back-in-stock alert, and a second saved address. For the dealer buyer (Arjun Mehta, Kaveri Interiors), one company order waiting for approval and a quote he asked for. Nothing is sent outside; mail goes to the local mail folder.
- **Signing in as a shopper:** the screenshot script signs in as the demo shopper through a password reset email from the local mail folder, with a random password that is never printed or saved, as for the owner. The reset limit is checked before the run.
- **Checkout:** pictures go as far as **Review**. The order is never placed and payment is never opened. The order-received page is shown for an existing demo order.

## 3. Two parts

- **CG-F1:** the storefront, the shopper's account, guest returns, the dealer buyer's pages, the two role pages, recipes.
- **CG-F2:** FAQ, What's new, the final review of the whole guide, the deploy steps, and the closing record.

## 4. Questions

| # | Question | Options |
|---|---|---|
| Q1 | Demo records for the shopper and dealer pages | (a) **Store app CR-21**, a fifth part of the demo seed, as above (recommended: the pages need a wishlist, alerts and a waiting approval to show). (b) Show those screens empty. |
| Q2 | Phone pictures of the storefront | (a) **Desktop for every screen, plus phone pictures (390 × 844) of the home page, a product, the cart and checkout** (recommended: most shoppers use phones). (b) Desktop only. |
| Q3 | Checkout | (a) **Pictures up to Review, never placing the order or opening payment; the order-received page from an existing demo order** (recommended; it keeps the rule that tours never pay or place orders). (b) Place a real local order with cash on delivery, to picture the whole flow. |
| Q4 | What's new | (a) **A page listing what each version of the guide covers, starting with this first complete version**, updated with each later change (recommended). (b) No What's new page. |
| Q5 | Deploy steps | (a) **A document in `docs/` with the steps: build, check, copy `dist/` to a static host on its own subdomain (an Apache virtual host), and what to change in `astro.config.mjs` (the `site` address)**. I don't deploy anything (recommended: hosting and DNS need you). (b) Also a script that copies `dist/` to a folder you name. |
| Q6 | The final review | (a) **A script that checks every page (it has its screen box, its pictures exist and are used, no picture is unused, alt texts are there, no local host or secret in any page) plus a read-through in sidebar order, fixing what is found** (recommended). (b) The read-through only. |

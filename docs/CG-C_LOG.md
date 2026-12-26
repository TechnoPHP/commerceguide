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

### C-4: the store admin pictures (2026-12-26)

- **Script.** `tools/shots/store-admin.mjs` (`npm run shots:store`) takes 36 screens: home, catalog, inventory, sales, customers, settings, staff and roles.
  - It signs in once per run, opens each screen by its address, and finds a record through its list.
  - It presses nothing but links and tabs.
  - `--only=<name start>` takes some of the screens. `--outline` takes no pictures: it prints each screen's headings, buttons, filters and columns, to choose the markers from.
- **Found while taking them: store-app CR-12.** About one admin call in four came back as a PHP error page ("APP_NAME has already been defined"): Apache's threads raced over the local `config/.env`. The script now logs every API reply that fails or isn't JSON. After CR-12, the only failed replies left are two expected ones: the used invitation (400), and the Integrations hub (403), which the demo store doesn't have and the screens handle quietly.
- **Numbered markers** (`lib.mjs` `mark()`):
  - **Finding the element.** A marker finds its element by CSS, or by CSS plus the words it starts with (`button{Add product}`). A trailing `$` takes the last match, such as the bottom row of a list.
  - **Placing the marker.** It tries the asked-for spot first, then the others in turn: left, right, after the words, before them, the corner, inside, below, above. It takes the first spot that covers no words, no form field and no other marker. If none is free, it searches outward for the nearest free place. So a marker never hides what the picture shows.
  - **Missing markers.** The script names any marker that found nothing.
- **The window.** The browser runs in English (India) and Asia/Kolkata (`--lang=en-IN`), the demo store's own settings, so dates read 25/12/2026.
- **The picture.** The admin's sidebar is stretched down the full page. Very long pages keep only their top part: Plan and modules, and the Languages list of storefront texts.
- **Picture review.** Every picture was looked at. Notes for the pages:
  - The built-in "Featured" collection has no Delete.
  - A customer's page lists their orders in the shopper's own words ("Processing"); the Orders list says "Open".
  - The Customers list's Company column says "Retail" for a shopper without a dealer company.
  - Checkout settings shows "Pay online" ticked while no payment gateway is set up.
  - The audit log shows the pictures' own sign-ins (password reset, sign-in, customer viewed).
- **Found: store-app CR-13** (waiting for answers): Shipping shows two "India" zones. The seed's shipping step was run again after the first run stopped part-way, and three more steps could do the same. Settings → General is empty in the demo store.
- **Found: store-app CR-14** (waiting for answers): Settings → History shows `settings.languages_updated` as its code; the page has words for only 8 kinds of change.
- **Taken again after CR-13:** `sales-shipping.png`, `settings-general.png`, and the dashboard (its setup list).

### C-5: the store screen pages (2026-12-26)

- **Pages.** 42 pages in `src/content/docs/store/`, one per screen. Each one has where the screen is, who uses it, the permission and the time it takes, the picture, numbered callouts matching its markers, steps, an example from the demo store, where it's useful, good-to-know notes and related screens.

  | Section | Pages |
  |---|---|
  | Getting in | 6 |
  | Home | 3 |
  | Catalog | 7 |
  | Inventory | 5 |
  | Sales | 7 |
  | Customers | 2 |
  | Settings and team | 12 |

- **Sidebar.** "eCommerce Store" now has a group per section, autogenerated from its folder.
- **Checked against the code.** Each claim was checked in the store app's screens and services before it went in. Corrected or removed on the way:
  - the business name prints on invoices, receipts and purchase orders, not in emails, and the store's legal name isn't printed yet;
  - marketing consent is changed in the customer's Edit dialog;
  - Edit details on an order changes the contact, addresses and tags, and asks for a reason;
  - a few lines that couldn't be backed up (a price conversion example, "orders stay in your currency").
  - Confirmed: a return staff start is approved at once; a Location with stock history can't be deleted; store admins, roles and the audit log stay with the Super Admin (Owner).
- **Front matter.** A description with ": " must be quoted, or the YAML breaks the build (5 pages fixed).
- **Role pages and glossary.** "Store owner" and "Store staff" link to the store pages. The glossary gained Audit log, Customer group, Fulfilment, Maintenance, RMA / return, Shipping zone, Stock count and Transfer; Location and Collection were made accurate.
- **Marker tweak.** Security's "Required for all staff" marker now aims at the label, not the full-width row.
- **Still to do:** the account pictures (`account-password.png`, `account-two-step.png`) and the retakes after CR-13/CR-14, then a review of every retaken picture against its page.
- **Retaken 2026-12-26 10:00** (after the sign-in limit cleared): all 38 store admin pictures, including the new `account-password.png` and `account-two-step.png`. Checked: General shows the seeded details (CR-13), one India zone (CR-13), History says "Settings changed" / "Languages changed" (CR-14), the dashboard says 3 of 9 done, and the Security marker sits next to its words. No marker was missing. The dashboard and History examples were updated to match.
- **Known:** the audit log's date boxes show `mm/dd/yyyy`. Headless Chromium takes a date field's format from the Windows locale, not from `--lang`. To be looked at later; the page doesn't describe the format.

### C-6: close-out checks (2026-12-26)

- **Enroll's "Open store admin" (plan C-2's last step), checked with a one-off script.** The script signs in to the local Enroll as the demo owner and presses only "Open store admin". It prints where the browser lands, never the one-time link.
  - The button shows, and the browser reaches the demo store.
  - The store accepts the token (`/auth/sso` 200), but the owner ends up on "Sign in to the store admin": 5 runs out of 5.
  - The session cookie came back `secure`, which the browser drops on `http://`. A password sign-in's cookie isn't `secure`.
- **Found: store-app CR-16** (waiting for answers). The development `.env` loader skips the file when another Apache thread already put the values in the shared environment. PHP removes them when that other request ends, so `/auth/sso` lost `APP_ENV` and took itself for production. It's the same family as CR-12.
- The guide's page [Open from Enroll](../src/content/docs/store/getting-in/04-open-from-enroll.mdx) describes the intended behaviour. It's checked again after CR-16, before the CG-C record.
- **After CR-16** (approved Q1 (a), implemented in the store app; waiting for its commit): the same check, 3 runs out of 3. The SSO cookie is no longer `secure`, and the owner lands on the store's dashboard (*Demo Home & Living*), signed in.
  - The page now says the store admin opens **in the same tab**: Enroll's form has no `target`, and the check stayed in one tab. Its two-step note is right: `/auth/sso` asks for the code when two-step login is on.
- **Recipes.** The plan's five recipes had not been written. They are now the store's [Common tasks](../src/content/docs/store/common-tasks.mdx) page, made from the steps already checked on each screen's page: add your first product, receive stock at a Location, fulfil an order, handle a return and refund, invite your staff. The "Store owner" role page links to it.
- **The store's landing page** said the screens came in later parts. It now lists the sections written so far and what comes later.
- **README:** the `shots:store-owner` and `shots:store` commands, their options and settings, and what the store scripts may press.
- **Checks:** build 78 pages, 0 broken links, no "Shopify" on any page.

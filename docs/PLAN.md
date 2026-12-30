# CommerceGuide — Plan: user manuals for Enroll and the store app

**Status:** planned 2026-12-25. Answers (2026-12-25), all four recommended:
- Q1 (a) Astro Starlight;
- Q2 (a) automatic screenshots with Playwright;
- Q3 (a) a separate staff guide, not on the public site. **Changed at CG-B (2026-12-25): every page public, the staff pages included** (CG-B_PLAN.md Q1). **Changed again (2026-12-25): no super admin content for Enroll.** The staff pages are hidden drafts (CG-B_LOG.md);
- Q4 (a) its own folder and git repository.

Q7 answered by the user (2026-12-25): **English only for now.**
The folder is confirmed: `htdocs/commerceguide`, next to `shopify` ("make this site folder parallel to this").
Q5 answered: the guides say **"Enroll"** and **"eCommerce Store"**.
Q6 answered: the user will map the subdomain later. The site uses relative links and no fixed domain.
**Approved** ("approved", 2026-12-25). CG-A: [CG-A_LOG.md](CG-A_LOG.md), [CG-A_RECORD.md](CG-A_RECORD.md).
The plan moved here from the store app's `docs/IMPLEMENTATION/` (user: "keep all the commerceguide documents in the separate folder").

**Asked by the user (2026-12-25):**
- a user manual website for each application (Enroll and the store app);
- in a separate folder `commerceguide`, served on its own subdomain;
- for every screen users work with: what it is for, the screen itself, how to fill it in with an example record, and where it is useful;
- a home page;
- suggestions from Claude.

## 1. What there is to document (found)

| Application | Who uses it | Screens |
|---|---|---|
| **Enroll** (Onboarding, `onboardai-cake`) | **Store owners:** sign-up steps 1–9 with OTP, paying the subscription, their account and stores | about 15 |
| | **Platform staff:** stores, plans, modules and features, store types, payments and transactions, costs, reports, roles, pages, tooltips, onboarding questions, store jobs and domains | about 15 |
| **Store app, admin** (React, `frontend/src`) | Store owners and staff, by permission | about 140 routes in 20 areas: catalog, inventory and warehouse, sales, returns and warranty, POS, customers and B2B, dealers, contracts and quotes, purchasing, pricing, tax, marketing and SEO, promotions, content and design, media, reports, integrations, automations and notifications, the assistant, settings, security and stores |
| **Store app, storefront** | Shoppers, dealer buyers | about 20: home, category, product, search, cart, checkout, account, orders, returns, warranty, purchasing and approvals for company buyers |
| **Store app, other screens** | Cashiers, warehouse workers | POS register; warehouse handheld screens (putaway, move, pick, pack, count, assemble) |

## 2. Proposal

### C1. The folder and the site

- **Location:** `d:\Installations\Apache24\htdocs\commerceguide`, next to `shopify` and `onboardai-cake`, with its own git repository (Q4, confirmed).
- **What it is:** a static website (HTML, CSS, a little JavaScript) built from Markdown pages with a documentation tool (Q1). It needs no database and no PHP.
- **Served:** the built `dist/` folder on its own subdomain, for example `guide.<platform domain>`. An Apache virtual host points there; you set that up.
- **Two guides in one site:** `/enroll/` and `/store/`, sharing one home page, search, glossary and look.

### C2. A page for every screen, all in the same layout

1. **What this screen is for:** one or two sentences.
2. **Who can use it:**
   - the permission it needs (for example `orders.view`);
   - the add-on module it needs (for example `warehouse`);
   - where to find it in the menu.
3. **The screen:** a screenshot with numbered callouts (1, 2, 3 …) explaining each part.
4. **Fields:** a table with the field, what it means, an example value, whether it is required, and its rules (length, format, unique).
5. **Step by step:** the common tasks on the screen, for example "Add a product", "Edit", "Delete", "Export".
6. **Example record:** a complete dummy record filled in (the Demo Store's, C4).
7. **Where it is useful:** two or three real situations, for example "Before a festival sale, set…".
8. **Good to know:** tips, common mistakes, what happens after saving (e-mails sent, stock reserved …).
9. **Related screens:** links.

### C3. Screenshots

- **Taken from the real apps**, running locally with the Demo Store's data, at one window size (1440 × 900), plus phone size for the storefront and the handheld screens.
- **Automatic** (Q2): a script signs in, opens each screen and saves the picture. When a screen changes, one command takes them all again.
- **Never real data:** only the demo tenant. No real customers, keys or addresses.

### C4. Demo data (the example records)

- **A demo store, "Demo Home & Living"** (furniture and home goods, close to the real stores). It has:
  - about 20 products with variants;
  - 3 Locations with bins;
  - customers, a dealer company, orders in every state, a return, a purchase order, a supplier;
  - a price list, a discount, a campaign, 2 currencies, 2 languages and a second store.
- **Made by a script**, run on the local database only (a development command in the store app), so screenshots and examples always match.
- **Every name, phone number, e-mail and GSTIN is clearly fake:** `example.com` addresses, test phone numbers, a sample GSTIN format.
- **For Enroll:** a demo store owner going through sign-up, and demo plans.

### C5. The home page

```
+------------------------------------------------------------------+
|  CommerceGuide                         [ Search the guides... ]  |
+------------------------------------------------------------------+
|        Everything you need to set up and run your online store   |
|                     [ Search: "add a product", "GST" ]           |
+-------------------------------+----------------------------------+
|  ENROLL                       |  STORE                           |
|  Sign up, choose a plan,      |  Products, orders, customers,    |
|  pay, manage your stores      |  POS, warehouse, reports         |
|  [ Open the Enroll guide ]    |  [ Open the Store guide ]        |
+-------------------------------+----------------------------------+
|  I am a ...                                                      |
|  [Store owner] [Store staff] [Cashier] [Warehouse] [Dealer]      |
|  [Shopper] [Platform staff]                                      |
+------------------------------------------------------------------+
|  Get started in 5 steps                                          |
|  1 Sign up  2 Pay  3 Add products  4 Set shipping & tax  5 Go live|
+------------------------------------------------------------------+
|  Popular tasks              |  What's new                        |
|  - Add your first product   |  - Several stores in one account   |
|  - Process a return         |  - Lots, expiry and serials        |
|  - Run a festival sale      |  - Multi-currency                  |
+------------------------------------------------------------------+
|  Glossary · FAQ · Contact support                                |
+------------------------------------------------------------------+
```

- **Look:** clean and light, with a dark mode. Readable on a phone. Accessible: contrast, keyboard use, alt text on every screenshot.
- **The "I am a…" buttons** open a short starting page per role, listing only the screens that role uses.

### C6. Also included (Claude's suggestions)

- **Quick-start guides per role:**
  - the store owner's first day;
  - a cashier's shift;
  - a warehouse worker's day;
  - a dealer buyer's order.
- **"How do I…" recipes across screens:**
  - launch the store;
  - run a sale;
  - handle a return and refund;
  - receive stock from a supplier;
  - recall a lot;
  - open a second store;
  - connect Zoho Books or Tally;
  - sell on Amazon or Flipkart.
- **Glossary:** SKU, variant, Location, bin, lot, price list, dealer, approval chain, and so on.
- **FAQ and troubleshooting:**
  - "I can't see a menu" (permission or module);
  - "An e-mail didn't arrive";
  - "Stock doesn't match".
- **Add-on and permission badges** on every page, so readers know why a screen may be missing for them.
- **What's new:** a page per release, written from the phase records.
- **Search** over every page, working offline (built into the site).
- **Print or save as PDF:** a clean print layout for every page.
- **Links from the apps (later, optional):** a "?" in each admin screen opening its guide page. That needs a small change in each app, planned separately.

### C7. What is left out

- **No developer or server documentation:** that stays in each app's `docs/`.
- **Platform staff pages** in Enroll's admin are handled by Q3.
- **No videos** in the first version.

### C8. Order of work

The guide is large (about 200 screens), so it is done in parts. Each part is approved, committed and pushed, like the phases.

| Part | What |
|---|---|
| **CG-A** | The site, the home page, the page layout, search, the demo data script, the screenshot script, the glossary and "Get started"; Enroll's sign-up steps as the first complete example |
| **CG-B** | The rest of Enroll (the store owner's account; the platform staff pages per Q3, later hidden: no super admin content). **Done:** [CG-B_RECORD.md](CG-B_RECORD.md) |
| **CG-C** | Store: catalog, inventory, sales, customers, settings. **Done:** [CG-C_RECORD.md](CG-C_RECORD.md) |
| **CG-D** | Store: purchasing, pricing, tax, marketing, promotions, content and design, reports. **Done:** [CG-D_RECORD.md](CG-D_RECORD.md) |
| **CG-E** | Store: B2B, dealers, contracts, approvals, warehouse, POS, integrations, automations, the assistant, stores. **Done:** [CG-E1_RECORD.md](CG-E1_RECORD.md), [CG-E2_RECORD.md](CG-E2_RECORD.md) |
| **CG-F** | ~~The storefront, the shopper's and dealer buyer's guides~~ (left out on 2026-12-27: the guide is for retailers; the shopper pages are kept, hidden); dealer orders waiting for approval and quote requests; FAQ, what's new; a final review; the deploy steps. **Done:** [CG-F_RECORD.md](CG-F_RECORD.md) |
| **CG-G** | Help links from the apps (PLAN's optional item): a **?** in the store admin's and Enroll's top bar that opens the screen's page; the map generated by `tools/help-links.mjs`; store app CR-24. Log: [CG-G_LOG.md](CG-G_LOG.md) |
| **CG-H** | A new home page: a hero with real screens, what the guide is for, the 6 steps to start selling online with a "Get ready" checklist, 8 feature tiles, guides by role, popular tasks and help. Log: [CG-H_LOG.md](CG-H_LOG.md) |
| **CG-I** | Search engines and AI tools: the site address (canonical links, sitemap), robots.txt, a share picture, JSON-LD (WebSite, breadcrumbs, FAQPage, HowTo), llms.txt and llms-full.txt. Log: [CG-I_LOG.md](CG-I_LOG.md) |

## 3. Questions

| # | Question | Options |
|---|---|---|
| Q1 | The documentation tool | (a) **Astro Starlight** (recommended): Markdown pages, sidebar, offline search, dark mode, accessible, fast. (b) VitePress: similar, simpler. (c) Hand-written HTML: no tool, but no search and more work for every change. |
| Q2 | Screenshots | (a) **Automatic with Playwright** (recommended; needs Playwright and Chromium installed locally, about 150 MB, as a development tool of the guide only). (b) You take them by hand and I place them. |
| Q3 | Enroll's platform staff screens | (a) **A separate staff guide not on the public site** (recommended; it is built separately, or behind a password on the subdomain). (b) On the public site. (c) Left out. |
| Q4 | Folder and repository | (a) **`htdocs/commerceguide` with its own git repository** (recommended; you create the GitHub remote). (b) Inside the store app's repository. |
| Q5 | Names shown to readers | The guide must not say "Shopify" (PHASE_TRACKER: the public product name is open). What should it call the store app and Enroll? Until you decide, "the Store app" and "Enroll". |
| Q6 | Subdomain | For example `guide.<platform domain>`; used only for links and the deploy steps. |
| Q7 | Language | (a) **English first** (recommended); the tool can add Hindi later. (b) English and Hindi from the start. **Decided 2026-12-28: English only. No Hindi version.** |

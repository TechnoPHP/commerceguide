# CG-H — A new home page

**Asked (2026-12-30):** "I want to create a homepage for the commerceguide which explains what is it guide for and how a person who want to start the online selling business can do. Make a home page a modern look and professional."

**Status:** planned 2026-12-30; approved 2026-12-30 (all (a): the 6 steps and the tiles, real pictures in the hero, the India "Get ready" checklist); implemented 2026-12-30 ([CG-H_LOG.md](CG-H_LOG.md)).

## Today

`src/content/docs/index.mdx` is Starlight's plain splash page: a title, two buttons, two cards (Enroll, eCommerce Store), the role list, five link cards and "Need help?". It doesn't say who the guide is for, or what starting to sell online involves.

## The new page

A full-width home page in the guide's own look (teal and amber, light and dark themes, readable on a phone), built as one Astro component (`src/components/Home.astro`) used by `index.mdx`, with its styles in `src/styles/home.css`. The rest of the guide is unchanged: its top bar, search and sidebar pages stay as they are.

Sections, top to bottom:

1. **Hero.** A clear headline, for example "Start selling online, step by step", a one-line promise ("Everything you need to open and run your online store, explained screen by screen"), two buttons (**Start here: 6 steps** and **Browse the guides**), and a visual (Q2).
2. **What this guide is for.** Three short points: who it's for (people starting or running an online shop, and their staff), what it covers (Enroll, where you open your store, and the eCommerce Store, where you run it), and how it helps (every screen with a picture, the fields explained, an example to copy).
3. **Start your online business in 6 steps.** A numbered path, each step with a sentence and a link:
   1. Get ready (Q3): what to have before you start.
   2. Create your account in Enroll.
   3. Choose your store type, add-ons and plan, and your web address.
   4. Add your products, prices and stock.
   5. Set up shipping, tax and payments.
   6. Open your store, take orders and grow (marketing, reports).
4. **What you can do with your store.** A grid of 8 feature tiles with icons: Products and catalog, Orders and returns, Stock and warehouses, Point of sale, Customers and dealers, Marketing and discounts, Reports, Online store design. Each links to its guide section.
5. **Guides for your role.** Store owner, Store staff, Cashier, Warehouse worker (as today).
6. **Popular tasks** (as today, restyled) and **Need help?** with links to Questions and problems and the Glossary.

## Records

- `docs/CG-H_LOG.md` as the work goes; PLAN.md's table gains a CG-H row.
- Checks: build, `check:links`, `check:pages`, a look at the page in light and dark and at phone width (pictures in the scratchpad, not in the guide).
- `dist/` rebuilt and committed with it (production serves `dist/`). Not pushed until asked.

## Questions

- **Q1. The 6 steps and the tiles:** (a) as above; (b) shorter: only the 6 steps, no feature tiles.
- **Q2. The hero's visual:** (a) real pictures from the guide (the store dashboard and Enroll's store page) shown in a tidy browser frame; (b) icons and shapes only, no screenshots; (c) no visual, text only, centred.
- **Q3. "Get ready" (step 1):** (a) a short checklist of what a new seller needs before starting, for India: a business name and email, GST registration if you need it, a bank account for payments (Razorpay), product photos and prices, and how you'll ship; (b) leave it out and start at "Create your account".

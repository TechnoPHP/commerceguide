# CG-H log — the new home page

Plan: [CG-H_PLAN.md](CG-H_PLAN.md). Approved 2026-12-30 with all (a).

## 2026-12-30

**Built:**
- `src/components/HomeHero.astro` replaces Starlight's Hero (`astro.config.mjs` → `components.Hero`). Only the home page has a `hero`, so no other page changes. It shows the eyebrow, the title and tagline from `index.mdx`, two buttons (**Start here: 6 steps** → `#start`, **Browse the guides** → `#guides`), three short facts, and two real screens from the guide in browser frames: the store dashboard (`store/home-dashboard.png`) in front and Enroll's store page (`enroll/account-store.png`) behind. Phones show only the dashboard.
- `src/components/HomeSections.astro`, used by `index.mdx`:
  - **What this guide is for:** who it's for, what it covers, how it helps.
  - **Start your online business in 6 steps** (`#start`): Get ready, Create your account, Choose your store, Add your products, Shipping tax and payments, Open and grow; each with links into the guide.
  - **What to have before you start** (`#get-ready`, Q3 (a)): a name and an email, your products, GST (your accountant can tell you whether you must register), how you get paid (a bank account; Razorpay for card and UPI, with KYC such as your PAN; cash on delivery and bank transfer need no account), how you deliver, and an optional own domain.
  - **What you can do with your store** (`#guides`): 8 tiles, then the Enroll and eCommerce Store guides as two banners.
  - **Guides by role:** Store owner, Store staff, Cashier, Warehouse worker.
  - **Popular tasks** and **Need help?** (Questions and problems, What's new, the **?** tip).
- Icons are simple line drawings made for this page (Starlight's icon set has no shop icons). Colours come from Starlight's variables and the guide's teal and amber, so light and dark both work.
- `index.mdx`: title "Start selling online" (the browser tab), no table of contents or pagination.

**Fixed on the way:** the hero's background glow first ran wider than the page and added a sideways scroll at 1440 px; it now stays inside the page, and its edge was softened for dark mode.

**Checked:**
- Build: 175 pages. `check:links`: 0 missing. `check:pages`: 0 problems.
- Every link on the home page goes to a page that exists.
- Looked at in light and dark at 1440 px and at 390 px (phone): pictures in the session scratchpad only.

## 2026-12-30 · Bigger text in the boxes

Asked: "I want to increase the font size of the text in the html blocks", for every guide page, "only for text not the headers, or titles".
- The screen box at the top of every screen page (`.cg-info` in `src/styles/guide.css`): its text from 14 px (`--sl-text-sm`) to 16 px (`--sl-text-base`); its labels (Where, Who uses it, Permission, Takes about) stay 14 px.
- The home page's boxes (`HomeSections.astro`): the text of the "what this guide is for" cards, the 6 steps (with their links), the "Get ready" items, the feature tiles, the role cards and the help tip from 14 px to 16 px. Titles, headings, the small section labels and the "Get ready" item titles keep their sizes.
- Not changed: Starlight's own notes and cards (already 16 px) and the picture captions.
- Build and `check:pages`: 0 problems.

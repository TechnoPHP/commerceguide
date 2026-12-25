# CG-B — Plan: the rest of Enroll (the owner's account and the staff guide)

**Status:** planned 2026-12-25. Answers (2026-12-25):
- **Q1: every page public.** In the user's words: "keep all the pages open to see by visitors. they can browse this website even they are not user of this site." The staff pages go on the same public site, so there is no second build. This replaces Q3 (a) of the main plan.
- **Q2 (b):** a new demo staff account, created by the user in Enroll's staff area for the guide and given to the script in environment variables.
- **Q3 (a):** create *Demo Home & Living* locally through the staff path.

**Approved 2026-12-25.** Work is logged in [CG-B_LOG.md](CG-B_LOG.md). Part of [PLAN.md](PLAN.md) §C8.

## 1. What CG-B covers (found in Enroll)

**The store owner's account** (public guide), about 14 screens:

| Screen | What it is for |
|---|---|
| Sign in, Forgot / reset password | Getting back in |
| Dashboard | The owner's start page after sign-up |
| My Stores | Every store of the account, with its state |
| A store | Its plan, add-ons (add or remove), domain, and "open the store's admin" (single sign-on) |
| Edit a store | Its name and details |
| A store's billing | Change plan or cycle, cancel the subscription, invoices |
| Pay an invoice / Payment | Paying an open invoice (stops before the payment window) |
| Provisioning | A store still being set up |
| Billing (account) | All invoices and payments |
| Notifications | Messages from Enroll |
| Settings | The owner's name, email, phone and password |
| Support | Asking the Enroll team for help |
| Step 7 · Store created | The picture missing from CG-A |

**The Enroll team's screens** (public, like every page: Q1), about 30 screens:
- the dashboard and settings (including single sign-on);
- stores: list, a store, edit, deleted stores, stores without a database, create a store for a client (spin-up), store admins, domains and jobs;
- transactions and payment logs;
- plans and plan types;
- store types, modules and features;
- onboarding questions and tooltips;
- pages;
- costs and reports;
- staff users and roles.

## 2. Proposal

- **B1. The owner's account pages:** one page per screen, in the CG-A layout, under Enroll → "Your account and stores". Recipes:
  - "Add or remove an add-on";
  - "Change your plan";
  - "Pay an open invoice";
  - "Open your store's admin".
- **B2. The Enroll team's guide:** a section "Enroll for the Enroll team" on the same public site (Q1). The pages show screens and how to use them, never real data, secrets or server addresses.
  - **Changed 2026-12-25:** the guide covers no super admin use cases for Enroll (the user's rule). The 12 team pages and the "The Enroll team" role guide are kept in the repo as drafts (`draft: true`), off the site. See `CG-B_LOG.md`.
- **B3. Screenshots of staff screens:** taken with a new local demo staff account that you create in Enroll's staff area (Q2 b). You give its email and password to the script in environment variables (`ENROLL_STAFF_EMAIL`, `ENROLL_STAFF_PASSWORD`), never in a file or in git.
- **B4. A demo store, created through the staff path:** "Create a store for a client" makes *Demo Home & Living* on the local Enroll with no payment. That gives:
  - the missing "Store created" picture;
  - pictures of the owner's screens with a real store;
  - the demo store that CG-C to CG-F document (Q3).

  It only runs against the local apps.
- **B5. Payment screens stop before Razorpay,** as in CG-A.
- **B6. Docs:** CG-B log and record, and the role page "Store owner" gains the account screens.

## 3. Questions

| # | Question | Options |
|---|---|---|
| Q1 | How is the staff guide kept private? | (a) **A second build at its own address with an Apache password** (recommended; for example `staff-guide.saleswim.local` locally). (b) Built only as a PDF for the team. (c) Not built yet; pages written and kept in the repository. |
| Q2 | Staff screenshots: which login? | (a) **Your local staff account, given to the script in environment variables** (recommended; never saved). (b) A new local demo staff account that you create in Enroll's staff area for the guide. |
| Q3 | Create *Demo Home & Living* through the staff "create for a client" path locally? | (a) **Yes** (recommended): it provisions a real local store database through the store app's local provisioning, and becomes the demo store of CG-C to CG-F. (b) No: keep step 7 as a placeholder and use an existing local store later. |

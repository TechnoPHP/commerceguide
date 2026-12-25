# CG-B — Log

Part of [CG-B_PLAN.md](CG-B_PLAN.md). Approved 2026-12-25.

## 2026-12-25 · B1, the owner's account pages

**Read in Enroll:**
- the owner's routes (`/user/...` in `config/routes.php`);
- the templates in `templates/User/User/`, `templates/User/Store/`, `templates/Auth/` and `templates/ForgotPassword/`;
- the controller actions each page describes: `updateProfile`, `addModule` / `removeModule`, `updatePlan`, `cancelSubscription`, and `OtpService` (a code lasts 10 minutes).

**Pages written** in `src/content/docs/enroll/account/` (sidebar: Enroll → "Your account and stores"):

| Page | Screenshot |
|---|---|
| 01 Sign in and reset your password (4 screens) | Taken |
| 02 Your dashboard | Taken |
| 03 My Stores | Taken (no store yet) |
| 04 A store | Waits for the demo store (B4) |
| 05 Edit a store and its add-ons (Details and Modules) | Waits for B4 |
| 06 A store's billing | Waits for B4 |
| 07 Pay an invoice | Waits for B4 |
| 08 Setup progress | Waits for B4 |
| 09 Billing for all your stores | Taken (no store yet); to retake after B4 |
| 10 Notifications | Taken |
| 11 Support | Taken |
| 12 Settings (Profile, Password, verifying the email) | Taken |
| 13 Common tasks (the recipes) | No screenshot |

Updated alongside:
- "About Enroll", with a card for each account page;
- the "Store owner" role page, which lists the account screens.

**Script:**
- `tools/shots/lib.mjs`: the shared helpers (local-only check, markers, example values, cropping, the log's codes), moved out of `enroll-signup.mjs`.
- `tools/shots/enroll-owner.mjs` (`npm run shots:enroll-owner`):
  - signs in as the newest demo owner;
  - takes the reset-password screens, stopping before the new password is saved;
  - takes the store screens only when the owner has a store.
- `enroll-signup.mjs` now uses `lib.mjs`. It passed a syntax check but wasn't re-run, because a run adds one more demo owner to the local Enroll; the first CG-C run will exercise it.

**Checks:**
- `npm run build`: 35 pages.
- `check:links`: 0 broken.
- The six `#section` links resolve.
- The dashboard and "Edit a store" pages were viewed in Chromium.

**Changed from the plan:**
- **Recipe "Open your store's admin" dropped.** Enroll has the route (`user.stores.sso`), but no owner screen has a button for it. The "A store" page says instead to open the store's admin at its domain.
- **Plan changes are explained as Enroll does them.** `updatePlan`:
  - starts a new period that day;
  - invoices the new plan's full price, with no credit for unused time;
  - closes the store's unpaid invoices, including an add-on's.

  The page says so in a caution.

### Found in Enroll (not changed; for the user to decide)

1. **Raw ids in the owner's addresses (CR-05).**
   - `/user/stores/{store}` and every route under it use the store's numeric id.
   - The billing form sends `plan_id`.
   - The staff "create for a client" route passes the user's numeric id.
2. **No "open my store's admin" button for owners.** The single sign-on route exists, but no screen uses it.
3. **Currency mismatch.**
   - The owner's screens show amounts with ₹: My Stores, A store, Billing, Pay invoice, and the store's billing plan cards.
   - The sign-up and the add-on prices show $.
   - The guide avoids naming a currency.
4. **"Past_due" label.** A subscription that is past due is shown as "Past_due": `ucfirst` of the raw status.
5. **A plan change cancels an add-on's open invoice.** The add-on can then stay "Waiting for payment" with no invoice of its own left to pay. Not tried; seen in the code.
6. **Staff confirming a store contacts a real cloud service.** The staff "Create store" (`postStep8AdminConfirm`) provisions at once:
   - `TenantCdnService` writes a folder to Enroll's configured S3 bucket. That is a real cloud service, even locally.
   - `TenantDatabaseService` creates the store's database in the local MySQL.
   - In debug mode, `TenantDnsService` appends the domain to the Windows hosts file. This fails silently without admin rights.

   The CG-B plan said B4 used "local provisioning" only, and that was wrong. **B4 waits for the user's decision.**

## 2026-12-25 · B4 decision: a test bucket first (option b)

The user chose (b): point the local Enroll's S3 settings at an empty test bucket, then create the demo store.

Checked in the code:
- `S3Service::ensureBucketExists()` (create a bucket, open public access, set a public-read policy) is called nowhere.
- Provisioning only calls `createFolder()`: one `headObject` and one empty `putObject` (`<store uuid>/`) in the configured bucket. So the test bucket must already exist.
- Enroll reads the settings from the database first (Admin → Settings → S3, table `system_settings`), then from `config/app_local.php`.

The user changes the settings in Enroll's staff area. The values are never read or written by Claude.

## 2026-12-25 · B4, the demo store

**Test bucket (option b, way 1.B):** `enroll-guide-test-cefb87` in `us-west-2`.
- Created by `tools/shots/enroll-helper.php bucket-create` with the local Enroll's own S3 key, which was never displayed.
- Private: all public access blocked, owner-enforced objects.
- The local Enroll pointed at it (`setting-set`) and was **restored afterwards to `vacdobucket`, `us-west-2`**.
- The bucket holds one empty folder, `7f46501690a4451eaa65dafbc279c02e/`. You can delete it, or keep it for later runs.

**Paused for CR-08.** Before running the store creation, the setup was checked for outside calls. The staff "Edit store" screen called `api.b3c2.com` on every visit, so the user asked to remove it from Enroll first: CR-08 (store app docs `docs/IMPLEMENTATION/CR_08_*`, Enroll commit `e4edb21`).

**Store creation:**
- `npm run shots:enroll-staff -- --create-store` ran "Create a store for a client" for the newest demo owner (`asha.owner+my2xxdq4@example.com`) and confirmed it.
- Store `7f46501690a4451eaa65dafbc279c02e`: *Demo Home & Living*, Furniture Store, Growth yearly, `demohome-my2xxdq4.shopify.local`.
- **The first setup failed** with "Ecommerce tenant setup failed (HTTP 0)". The store app finished the setup with HTTP 200, but it took 22.4 s, and Enroll gives up after 15 s (finding 8).
- Running provisioning again (`AdminStoreController::runProvisioning`, what the staff "Run provisioning" button does) finished in 1.5 s: CDN, database and DNS active.
- The hosts-file line was not added (no admin rights). It's only needed to open the store locally (CG-C).

**Pictures:**
- `signup-09-created.png` (the owner's Step 7).
- The five store screens.
- The other owner screens retaken with the store.
- Staff: `staff-create-review.png`, `staff-create-done.png`.

Picture fixes on the way:
- `lib.mjs`'s address swap kept only "yourplatform.example" and dropped the subdomain; now only the local host part changes.
- Some markers were moved off text.
- **The owner's Step 7** shows "Amount charged $0.00", because the store was created at no charge. That row is left out of the picture; the page explains what a paid sign-up shows.

**Not as planned:**
- **The add-ons weren't saved.** The demo owner's sign-up has `modules: []`: the script's add-on clicks in Step 3 didn't register (the same code as `enroll-signup.mjs`). So the demo store has the plan's modules only. **To fix before CG-C**, which needs Inventory and warehouses and Point of sale in the demo store: either fix the clicks and add them, or have the Enroll team add them to the store.
- The staff "Edit store" screen and the rest of the Enroll team's screens are B2, still to do.

### More found in Enroll (not changed)

7. **A "no charge" store gets an open invoice.** `StoreProvisioningService::createInitialInvoice()` marks the first invoice paid only when the payment status is `paid`. The staff path records `admin_confirmed`, so the owner of a store created "Admin Created — No Charge" is asked to pay the full plan (₹988 here).
8. **Tenant setup times out after 15 s.** `EcommerceRegistryClient` uses a 15 s timeout for `setup`. A first setup ran 22.4 s locally, so the store shows "We hit a snag" and needs "Run provisioning" again, even though the store app finished.
9. **Step 7 and Setup progress show the domain as "—"**, while the dashboard shows it.
10. **Billing shows "Demo Home &amp;amp; Living"**: `templates/User/User/billing.php` escapes the name twice (`Html->link(h(...))`).
11. **Step 7 says 100%, while Setup progress says 83%** for the same store. Locally the SSL certificate stays Waiting; the two pages count it differently.
12. **The owner's Step 7 for a staff-created store** shows "Payment received" and a Payment box (invoice, Razorpay, $0.00), not "Payment Successful" or "Admin Created".

## 2026-12-25 · B2, the Enroll team's pages

12 pages in `src/content/docs/enroll/team/`, with the sidebar group "The Enroll team", the Enroll index cards and a role page `roles/enroll-team.mdx`:

| Page | Screens |
|---|---|
| 01 Sign in | `/admin/login` |
| 02 Dashboard | Figure cards, charts, in-progress onboarding, latest onboardings |
| 03 All stores | The list, filtered to the demo owner |
| 04 A store | The store's own page |
| 05 Edit a store | All 9 tabs: Basic Info, Billing Plan, Modules, Domains, Server Config, Pipeline, Store admins, Store roles, Scheduled jobs |
| 06 Create a store for a client | The two pictures from B4 |
| 07 Provisioning | Spinup Queue, Trashed, Orphaned Tenants |
| 08 The catalogue | Store types, modules, features, plan types, plans, and the forms for a new store type, module and plan |
| 09 Reports and costs | The list, Revenue over time (this year, by month), Costs and Add a cost |
| 10 Content | Pages, Tooltips, Onboarding Questions and their forms |
| 11 Roles and team accounts | Roles, Admin Users and their forms |
| 12 Settings | All 9 tabs |

Pictures: 46, taken by `npm run shots:enroll-staff` (the read-only tour, now in `tools/shots/enroll-staff.mjs`).

- The tour only opens screens and tabs. It never presses a save, delete, retry, run or send button.
- On Server Config and the platform Settings tabs, every filled field shows an example value before the picture. Saved secrets are never on the page; Enroll only says whether one is saved.
- Lists that show people (dashboard, Spinup Queue, Trashed, Admin Users) keep only the demo rows: the guide staff account, the demo owner and *Demo Home & Living*. The local database has other test accounts.
- `--explore` takes plain pictures into `tools/shots/.explore/` (ignored by git) for checking.
- `mark()` now skips an element that isn't visible (a hidden tab), instead of putting its marker in the page's corner.

Checks: the build passes (48 pages), the link check finds 0 broken links, the 3 `#anchors` exist, no page shows "Screenshot to be taken", and no team page mentions "Shopify".

Transactions and Payment Logs are not given pages: they have no screen yet (finding 14). Page 09 says so.

### More found in Enroll (not changed)

13. **The dashboard shows "Demo Home &amp;amp; Living" too** (the same as 10): `templates/Admin/Admin/dashboard.php` line 192, `Html->link(h(...))`.
14. **Transactions and Payment Logs are empty.** The menu shows both, but their templates are placeholders ("real UI is Phase 7").
15. **The module icons show as empty boxes.** The modules use Font Awesome 4 names (`fa fa-exchange`); the control panel loads Font Awesome 6.
16. **The store page shows "Tenant status 4"**, a raw number; the Pipeline tab shows it as "4 — Demo Mode".
17. **"Create a store for a client" has no button or menu item.** It opens only from `/admin/stores/create-for/{user id}`, which also uses a raw id (CR-05). The admin store pages use the store's raw id too (`/admin/stores/{id}`).
18. **The team's review step still says "Review & pay" and "Total due today $997.00"**, in dollars, above the note that no payment will be charged.
19. **Clicking an add-on card in Step 3 doesn't choose it.** `webroot/js/onboarding.js` toggles the card's checkbox, then the browser's own `<label>` click toggles it back. The card looks selected, but the add-on isn't sent. This is why the demo store has no add-ons, so the guide scripts are not at fault.

Findings 1–19 go to the user as CR-09 (plan in `shopify/docs/IMPLEMENTATION/CR_09_PLAN.md`).

## 2026-12-25 · CR-09: the guide after the Enroll fixes

CR-09 fixed findings 1–19 in Enroll, except the raw ids in findings 1 and 17, which wait for their own CR (CR-09 Q3 (a)). The plan is `shopify/docs/IMPLEMENTATION/CR_09_PLAN.md`; the Enroll side is in `CR_09_IMPLEMENTATION_LOG.md`. This entry covers plan item 13, the guide.

### Findings 1–19: fixed

| # | Now |
|---|---|
| 1 | Raw ids: **still open**, kept for a later CR. |
| 2 | **Open store admin** on Dashboard, My Stores and A store. It signs the owner in to their store's admin with a one-minute, one-use link. |
| 3 | All amounts in ₹, the sign-up and add-ons included. |
| 4 | Status labels come from one helper ("Past due"). |
| 5 | A plan change keeps the add-ons' own invoices. |
| 6 | Decided in B4 (a test bucket). Not a code change. |
| 7 | A no-charge store's first invoice is marked **Paid**, with *Admin created - no charge*. |
| 8 | The setup timeout is 120 s. |
| 9 | The domain shows on Step 7 and Setup progress. |
| 10, 13 | The names are escaped once. |
| 11 | Step 7 and Setup progress count six steps the same way (83% here, with SSL waiting). |
| 12 | A staff-created store's Step 7 shows **Created by admin**. |
| 14 | **Transactions** and **Payment Logs** are real screens. |
| 15 | The module icons show. The Font Awesome 4 shims didn't fix it, so it was fixed again (see below). |
| 16 | The store page shows "4 — Demo Mode". |
| 17 | **Create a store** on a client's row in Admin Users. The raw id is still open (as 1). |
| 18 | The team's review says "Review" and "Total (not charged)", in ₹. |
| 19 | Clicking an add-on card chooses it. |

### The scripts

- `enroll-staff.mjs`:
  - **`--addons`** (CR-09 Q5 (a)) adds *Inventory and warehouses* and *Point of sale* to the demo store on Edit store → Modules, ticks their features and selects **Save modules & features**. This is the one save the staff tour may press, with `--create-store`. The feature boxes are ticked in the page, because Playwright's `check()` left them disabled.
  - **`--review-only`** walks "Create a store for a client" up to the review and takes `staff-create-review.png`. It never confirms, so it creates no store.
  - New pictures `staff-transactions.png` and `staff-payment-logs.png` (rows limited to the demo store). `staff-users.png` gets marker 4, **Create a store**. Its selector is `a[title^="Create a store"]`, because `mark()` uses plain CSS and `:has-text()` is Playwright-only.
- `enroll-owner.mjs`: the dashboard card is now `.card > a[href*="/user/stores/"]`.
- `enroll-helper.php`: **`demo-no-charge <email>`** marks a staff-created store's first invoice paid if it is still open (the fix in 7 only covers new stores). Run once: `INV-1F27A1CC06`.
- **`OWNER_EMAIL` is now needed** for the owner and staff scripts: `OWNER_EMAIL=asha.owner+my2xxdq4@example.com`. The sign-up script was re-run for its pictures and left a newer demo owner, so `latestDemoOwner()` no longer finds the demo store's owner. That newer owner is a local test account; it isn't shown in any picture.

### Pictures and pages

- Re-taken:
  - all staff pictures;
  - all owner pictures except `account-store-pay.png` (the invoice is paid now; the old picture is still a correct Pay invoice screen, already in ₹);
  - the sign-up pictures 01–08 and 09;
  - the staff review.
- Pages changed:
  - account 02, 03, 04 (new section "Open your store's admin"), 07, 08 and 09;
  - sign-up 09;
  - team 04, 05, 06, 09 (new sections Transactions and Payment Logs) and 11.
- `npm run build`: complete. `npm run check:links`: 48 pages, 0 broken links. No "Shopify" in `dist/`.

### More found in Enroll (not changed)

20. **The team's store page shows "Progress 100%"** while the owner's pages show 83% for the same store. `store_show.php` prints the stored `progress` column, not `Store::setupProgress()`.
21. **The Modules tab's hint says features are "enabled automatically when the module is checked."** The script only makes them tickable; unticking a module clears them.

## 2026-12-25 · Findings 20 and 21 fixed, and 15 again

The user asked for 20 and 21 to be fixed (in Enroll, as part of CR-09).

- **20.** The team's store page, the Spinup Queue and the Pipeline tab now show `Store::setupProgress()`, the same figure as the owner's pages: 83% for the demo store. Saving the Pipeline tab stores that figure too.
- **21.** The hint now says: "checking a module lets you choose its features, and unchecking it clears them."
- **15, again.** The re-taken Modules tab still showed empty boxes for the icons. The icons are stored as bare Font Awesome 6 names (`fa-sliders`), which draw only with a style class. The owner's screens add `fa-solid`; three team screens didn't (Modules, Store Types, the store's Modules tab). They do now. The v4 shims from CR-09 didn't cause this and didn't fix it.

Pictures re-taken (the staff tour, read-only): `staff-store`, `staff-spinup`, `staff-edit-pipeline`, `staff-edit-modules`, `staff-modules`, `staff-module-form` and `staff-store-type-form`. Team pages 04, 05 and 07 now give the figure and say it is the owner's.

## 2026-12-25 · No super admin content: the team pages hidden

The user: "for onboarding app, you do not need to create any content for the super admin use cases." Asked what to do with the existing pages, the user chose **hide, don't delete**.

- `draft: true` on the 12 pages in `enroll/team/` and on `roles/enroll-team.mdx`. Starlight leaves drafts out of the built site. The files, and the staff pictures they use, stay in the repo so the pages can come back.
- The sidebar group "The Enroll team" is removed from `astro.config.mjs` (a comment marks its place).
- The "The Enroll team" cards on the Enroll overview (`enroll/index.mdx`) are removed (an MDX comment marks the place).
- No page left on the site linked to the team pages. Owner-facing lines that name "the Enroll team" (Support, a store made by the team) stay: they are about the owner's own use.
- `npm run build`: complete. `npm run check:links`: 35 pages, 0 broken links. No `dist/enroll/team/` or `dist/roles/enroll-team/`. No "Shopify".
- From now on: no new Enroll super admin or team pages. The staff screenshot script (`enroll-staff.mjs`) is kept. Its `--create-store`, `--review-only` and `--addons` modes still serve the owner pages' demo store, and its pictures feed only the hidden pages.

## 2026-12-25 · B6, the close-out

- **The "Open your store's admin" recipe** is back in Common tasks. B1 dropped it because Enroll had no button; CR-09 added one.
- **The "Store owner" role page** now also lists Open your store's admin, Setup progress and Notifications.
- **README:**
  - the staff script and its options;
  - the helper;
  - that `OWNER_EMAIL` must name the demo store's owner;
  - the two approved exceptions to "the tour only looks";
  - the staff login through the helper;
  - what `--create-store` leaves behind.
- **PLAN.md:** Q3's second change, and CG-B marked done.
- **The record:** [CG-B_RECORD.md](CG-B_RECORD.md).
- **Checks:**
  - `npm run build`: 35 pages.
  - `check:links`: 0 broken.
  - The `#open-your-stores-admin` anchor resolves.
  - No "Shopify", and no "Screenshot to be taken".
  - The dashboard, My Stores and A store pictures were viewed again.

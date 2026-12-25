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

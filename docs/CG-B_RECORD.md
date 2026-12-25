# CG-B — Completion Record: the rest of Enroll

**Status:** implemented 2026-12-25. The user asked for the close-out ("carry on with the CG-B close-out"). Each piece was committed as it was done; the user pushes the repository later. Plan: [CG-B_PLAN.md](CG-B_PLAN.md). Log: [CG-B_LOG.md](CG-B_LOG.md).

## Delivered

- **The store owner's account (B1):** 13 pages under Enroll → "Your account and stores".
  - The pages:
    - sign in and reset the password;
    - the dashboard and My Stores;
    - a store, with **Open your store's admin**;
    - editing a store and its add-ons;
    - a store's billing;
    - paying an invoice;
    - setup progress;
    - billing for all stores;
    - notifications, support and settings;
    - common tasks.
  - Common tasks has seven recipes: add an add-on, remove one, change the plan, pay an open invoice, open the store's admin, open another store and cancel a subscription.
- **"Store created" (step 7)**, the picture CG-A couldn't take, now shows a store the Enroll team created.
- **The demo store (B4):** *Demo Home & Living* (Furniture Store, Growth yearly, store `7f46501690a4451eaa65dafbc279c02e`) on the local apps.
  - It has the two add-ons *Inventory and warehouses* and *Point of sale*.
  - Its first invoice is paid with no charge.
  - Setup is at 83%: the SSL certificate stays waiting locally.
  - It is the demo store for CG-C to CG-F.
- **The role page "Store owner"** lists every account screen.
- **Tools:**
  - `npm run shots:enroll-owner`;
  - `npm run shots:enroll-staff`, with the options `--create-store`, `--addons`, `--review-only` and `--explore`;
  - the shared `tools/shots/lib.mjs`;
  - `tools/shots/enroll-helper.php`, which runs inside the local Enroll so no secret leaves it. Its commands are a test bucket, the S3 setting, the staff login and `demo-no-charge`.
- **Docs:** README (the new commands, what the scripts may press, what a run leaves behind), the plan, the log and this record.

## Differences from the plan

- **The Enroll team's pages (B2) are hidden.** They were written: 12 pages and a role page, with 46 pictures. Then the user ruled that the guide covers no super admin use cases for Enroll, and chose to hide them rather than delete them. They are drafts (`draft: true`), off the site and the sidebar, and still in the repository.
- **Staff login (B3).** Instead of a password in environment variables, the helper gives the local account `guide.staff@example.com` a new random password on each run. The password passes only through a pipe and is never shown or saved. The environment variables still work.
- **The demo store needed fixes in Enroll first.**
  - The guide work found 19 problems in Enroll. They became the store app's **CR-09**, with 2 more found while checking the fixes (findings 20 and 21) and finding 15 fixed a second time.
  - **CR-08** removed an outside service that the staff screens called.
  - After the fixes, the pictures were taken again and the pages corrected. All amounts are in ₹.
- **A private test bucket (B4 option b)** held the store's one empty folder. The local Enroll's S3 setting was put back afterwards.
- **The "Pay invoice" picture** shows the demo invoice from before it was marked paid. It is still a correct picture of that screen.

## Checks

- **Build:** 35 pages, search index built, no errors. The Enroll section has 23 pages.
- **Links:** 0 broken. The `#section` links resolve.
- **No "Shopify"** on any page, and no "Screenshot to be taken".
- **Every picture reviewed:**
  - example values only;
  - the platform's address shown as `yourplatform.example`;
  - only demo rows (other local test accounts kept out);
  - secrets shown as example values;
  - numbered markers matching their lists, with "(not in this picture)" where an item doesn't show.
- **No payment was opened.** The scripts pressed nothing that changes data except the two approved options for the demo store.

## Left on the local apps

- **Demo owners** from the sign-up runs. The demo store's owner is `asha.owner+my2xxdq4@example.com`; a later run made a newer owner with no store. Set `OWNER_EMAIL` to the demo store's owner when you re-take the owner pictures.
- **The demo store** itself: its database on the local MySQL and its folder in the test bucket `enroll-guide-test-cefb87` (`us-west-2`, private). You can delete the bucket, or keep it for later runs.
- **The store's hosts-file line** was not added (it needs admin rights). It's needed in CG-C to open the store locally.

## For CG-C

- **The owner's store account must be active** before "Open store admin" can sign in, and before the store's own screens can be photographed. It is still at "invited".
- **The hosts line** for the demo store's local address.
- **Raw ids in Enroll's URLs** wait for their own CR (CR-09 Q3 (a)). They don't affect the guide.

## Git

Commits on `main` in CommerceGuide's own repository, with no remote. The user creates the remote and pushes later.

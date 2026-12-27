# CG-F — Completion Record: the guide for retailers, finished

**Status:** implemented 2026-12-27. The last part of [PLAN.md](PLAN.md) §C8. Each piece was committed as it was done; the user pushes the repository later. Plan: [CG-F_PLAN.md](CG-F_PLAN.md). Log: [CG-F_LOG.md](CG-F_LOG.md).

## The user's change to the plan

"This user guide is not for the store front customers, it is for the admins who are retailers." So the storefront, shopper and dealer buyer guides were left out. Shopper content is "kept, not visible right now".

## Delivered

- **Hidden, kept:** the Shopper and Dealer buyer role pages (`draft: true`). Their links on the home page are commented out. A sweep found no other page written for shoppers.
- **Demo records:** store app CR-21 adds a fifth part to `bin/cake demo seed`. It holds only records staff see in the admin:
  - Kabir Rao, a Buyer at Kaveri Interiors;
  - the company's approval level (orders from 25,000);
  - his order 2026-000012, on hold for the company's approval;
  - Arjun's quote request Q-00002.
- **New page:** *Orders waiting for a dealer's approval* (`store/b2b/08-orders-waiting-for-approval`).
- **New section:** *A quote request*, on the A quote page.
- **Pictures:** 2 new and 4 retaken.
- **Changed pages:** Orders (a "Steps: orders on hold" section), Quotes, the links from five pages, the owner and staff role pages, and Get started (steps 3 to 5 now link the store pages; a stale "will cover" note removed).
- **Gap check:** every admin menu item and route is covered. No admin screen is missing.
- **Help:** 8 new FAQ questions for owners and staff, and a new *What's new* page (version 1.0).
- **Review:** `npm run check:pages`, a new script, plus a read-through of the entry pages.
- **Deploy:** [DEPLOY.md](DEPLOY.md) and `deploy/apache/guide.production.example.conf`. Nothing was deployed.

## Differences from the plan

- **The read-through** covered the entry pages. The screen pages, each read and pictured when it was written in CG-C to CG-F1, were checked by the scripts and by a search for leftover notes.
- **`store/store-home.png`** is kept unused: the sign-in script saves it as a check. The page check skips it.
- **The `settings-stores` picture** still says "11 orders". Its alt text matches the picture, and that page doesn't depend on the count.

## Checks

- Build: 175 HTML pages (174 visible content pages and the 404 page).
- `check:links`: 0 broken.
- `check:pages`: 0 problems.
- 0 "shopify" in dist.
- Every new or retaken picture was looked at.

## The guide at the end of CG-F

The site has 174 visible pages, with 218 pictures in use, for:
- store owners and staff in Enroll and the store admin;
- cashiers;
- warehouse workers.

The pictures come from the local demo store *Demo Home & Living*.

## Waiting on the user

- **Push** the CommerceGuide repository.
- **Commit and push** store app CR-21, which waits for "commit".
- **Deploy:** choose the guide's address, set `site`, and follow [DEPLOY.md](DEPLOY.md).

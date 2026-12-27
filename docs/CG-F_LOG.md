# CG-F — Log

Plan: [CG-F_PLAN.md](CG-F_PLAN.md).

## F1-0 — 2026-12-27: the guide is for retailers; shopper pages hidden

- The user approved the plan and said the guide is for retailers, not storefront customers. The storefront is left out. Shopper content is kept but hidden. Store app CR-21 seeds only records the owner and staff see in the admin. The plan was rewritten to match.
- `roles/shopper.mdx` and `roles/dealer-buyer.mdx` got `draft: true`. Their two links on the home page are commented out, not deleted.
- Sweep: no other page is written for shoppers. The other pages that mention shoppers explain an admin setting (what a customer sees after it).
- Build: 173 pages (the two hidden pages left). check:links: 0 broken. 0 "shopify" in dist.

## F1-1 — 2026-12-27: the held dealer order and the quote request

- Store app CR-21 (built, waiting for the user's "commit") made order 2026-000012 and quote request Q-00002. The order is Kabir Rao's, on hold for the company's approval; the quote request is Arjun's.
- Shots, with one sign-in at 17:20 IST:
  - new: `sales-order-held` (2026-000012) and `b2b-quote-request` (Q-00002);
  - retaken: `sales-orders`, `sales-order`, `b2b-quotes` and `b2b-quote`.
  - `b2b-quote` now picks Q-00001 by number, because the list's first quote is now the request.
  - An `--outline` run first used one more sign-in.
- New page: `store/b2b/08-orders-waiting-for-approval.mdx`. Staff **Approve** or **Reject** only when the company asks, because it is recorded as an override (`OrderService::approve()` and `reject()`, `orders.manage`).
- Changed pages:
  - Orders: the example now has 12 orders, and a new section "Steps: orders on hold";
  - Quotes: the alt text and the example;
  - A quote: a new section "A quote request" with its picture;
  - links to the new page from An order, A dealer company, B2B approvals, the store index and the common-tasks recipe.
- Left as is: the `settings-stores` picture says "11 orders". Its alt text matches the picture, and nothing on that page depends on the count.
- Build: 174 pages. check:links: 0 broken. 0 "shopify" in dist. Every new or retaken picture was looked at.

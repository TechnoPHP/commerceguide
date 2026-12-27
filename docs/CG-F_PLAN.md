# CG-F — Plan: hide the shopper pages, two admin records, FAQ, What's new, the final review and the deploy steps

**Status:** planned 2026-12-27; approved 2026-12-27; implemented 2026-12-27 ([CG-F_RECORD.md](CG-F_RECORD.md)). Approved with these changes from the user:

- "this user guide is not for the store front customers, it is for the admins who are retailers."
- The storefront is left out of the guide.
- "if anything is created for the shoppers, keep it. do not make it visible right now."
- Store app CR-21 seeds only records that the store's owner and staff see in the store admin.

This is the last part of [PLAN.md](PLAN.md) §C8. CG-E is done ([CG-E1_RECORD.md](CG-E1_RECORD.md), [CG-E2_RECORD.md](CG-E2_RECORD.md)). Work will be logged in `CG-F_LOG.md`.

## 1. Who the guide is for

The guide is for retailers: the store owner and the store's staff (cashier and warehouse worker included), working in Enroll and the store admin. Shoppers and dealer buyers are not readers of the guide.

Admin pages may still say what a customer sees, when that explains a setting. Examples: what the storefront shows after a design change, or what a dealer sees when a quote is sent.

## 2. What CG-F covers

| Area | What is done |
|---|---|
| **Shopper content hidden, kept** | `roles/shopper.mdx` and `roles/dealer-buyer.mdx` get `draft: true`, as the Enroll team page did. The two links on the home page are commented out, not deleted. A sweep finds any other page written for shoppers; each one found is hidden the same way and listed in the log. |
| **Two admin records (store app CR-21)** | (1) A dealer company order that is **on hold, waiting for the dealer company's approval**, as it shows in the admin's Orders. (2) A **quote request** from Arjun Mehta (Kaveri Interiors), as it shows in the admin's Quotes with the status *Requested*. |
| **Pages that use them** | The Orders, Order, Quotes and Quote pages: the pictures are retaken and a few lines added, covering an order held for the company's approval and a quote request waiting for you. |
| **Gap check** | Admin screens in the store app's menu that have no guide page yet. Any found are listed and written in CG-F1. |
| **Help** | FAQ (more questions from owners and staff); What's new |
| **Final review** | Every visible page of the guide |
| **Deploy steps** | How to build the site and put it online (1 doc) |

## 3. Two parts

- **CG-F1:**
  - hide the shopper pages;
  - store app CR-21 (its own plan, which waits for "approved" under the store app's workflow);
  - the pictures and pages for its two records;
  - the gap check and any pages it finds.
- **CG-F2:**
  - FAQ and What's new;
  - the review script and the read-through;
  - the deploy steps;
  - the closing record.

## 4. Answers

The plan was approved with the (a) answers. Q2 (phone pictures of the storefront) and Q3 (checkout) are dropped with the storefront.

| # | Question | Answer |
|---|---|---|
| Q1 | Demo records | Store app CR-21, limited to the two admin records above. |
| Q4 | What's new | A page listing what each version of the guide covers, starting with this first complete version. |
| Q5 | Deploy steps | A document in `docs/`: build, check, copy `dist/` to a static host on its own subdomain (an Apache virtual host), and what to change in `astro.config.mjs` (the `site` address). Nothing is deployed. |
| Q6 | The final review | A script that checks every visible page: it has its screen box, its pictures exist and are used, no picture is unused, the alt texts are there, and no local host or secret appears. Then a read-through in sidebar order, fixing what is found. |

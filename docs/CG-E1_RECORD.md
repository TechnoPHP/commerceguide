# CG-E1 — Completion Record: the store's admin, part 3a

**Status:** implemented 2026-12-27. Part 1 of CG-E (Q4 (a)); CG-E2, the add-ons, follows. Each piece was committed as it was done; the user pushes the repository later. Plan: [CG-E_PLAN.md](CG-E_PLAN.md). Log: [CG-E_LOG.md](CG-E_LOG.md).

## Delivered

- **24 screen pages** in `src/content/docs/store/`:

  | Group | Pages |
  |---|---|
  | B2B (new) | 7: dealers, a dealer company, dealer applications, quotes, a quote, tax certificates, B2B approvals |
  | Approvals (new) | 2: the inbox, approval settings |
  | Point of sale (new) | 4: the till, shifts, a shift, registers and settings |
  | Notifications and automations (new) | 6: messages, templates, a template, automations, an automation, scheduled tasks |
  | Shop assistant (new) | 3: RAG Chatbot settings, conversations and usage, a conversation |
  | Settings and team | 2: integrations, the store email (SMTP) |

  Each page has the CG-C layout.
- **Common tasks:** five recipes (a dealer account, a quote, dealers' approvals, a counter sale and its shift, a big-order email).
- **Role pages:** cashier and dealer buyer. **Glossary:** 11 words. **Store index** updated.
- **CG-C and CG-D pages** whose examples the new records changed: customers, a customer, orders, the dashboard, price lists.
- **Pictures:** 24 new and 5 retaken in `src/assets/shots/store/`, from the local demo store *Demo Home & Living*.
- **Demo records:** store app CR-19 adds a third part to `bin/cake demo seed`: a dealer company with a contract, credit request, quote and a second company's application; credit approval levels; a register with a closed and an open shift; an automation; one assistant conversation written without AI.

## Differences from the plan

- **24 screens, not 27.** *Credit requests* is the Approvals inbox filtered to credit; *Settings → Addresses* is the Locations screen; *Forms → Subscribers* opens Marketing → Subscribers. All three already have pages.
- **No tax certificate** in the demo records: uploads need file storage, which the local demo store doesn't have. The page shows the screen empty.
- **No notification messages:** the demo store's log is empty, and the page says so.

## Checks

- **Build:** 152 pages, no errors.
- **Links:** 0 broken.
- **No "Shopify"** in the built site.

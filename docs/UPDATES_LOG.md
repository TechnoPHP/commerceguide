# Updates from changes in the apps

The guide pages and pictures changed because a screen in Enroll or the store app changed, newest first.

## 2027-01-01 — delete a store permanently (store app CR-66)

- **Enroll change:** a store's Billing page has a **Delete this store** box. Its form asks for two ticks (a backup first; the name and address become free for someone else), the store's name and the owner's password. The store closes at once and is deleted after 7 days, and the owner can cancel until then. The super admin's own form is a team screen and isn't in the guide.
- **New page:** [Delete your store](../src/content/docs/enroll/account/14-delete-store.mdx).
- **Pages changed:**
  - [A store's billing](../src/content/docs/enroll/account/06-store-billing.mdx): marker 7, a *Delete the store* section, and a related link;
  - [Common tasks](../src/content/docs/enroll/account/13-common-tasks.mdx): *Delete a store permanently*;
  - What's new 1.9.
- **Pictures** (`OWNER_EMAIL=asha.owner+my9z197k@example.com ONLY=pick PICTURES=account-store-billing,account-store-delete npm run shots:enroll-owner`):
  - `enroll/account-store-delete.png` is new. The script only opens the form and never sends it.
  - `enroll/account-store-billing.png` was retaken with the new box (marker 7).
- **Help link:** Enroll's `config/guide_links.php` maps `user.stores.delete` to the new page.
- Team pages not changed.

## 2027-01-01 — pictures for the social media pages (store app CR-65)

- **Demo store:** local Enroll gave *Demo Home & Living* the Social media add-on (free, as a super admin does on the store's Modules tab), and the store has one draft post, *Velvet cushions, back in six colours*, for the Facebook Page, X and Reddit. No account is connected. The demo products have no pictures, so the draft has none and Instagram can't be ticked.
- **New pictures** (`STORE_HOST=demohome-my9z197k.shopify.local npm run shots:store -- --only=…`): `store/marketing-social-posts.png`, `store/marketing-social-post.png`, `store/settings-integration-facebook.png`, `store/settings-integration-instagram.png`, `store/settings-integration-x.png`, `store/settings-integration-reddit.png`, each with numbered notes on its page.
- **Picture retaken:** `store/settings-integrations.png`, which now shows the four social cards; its description on [Integrations](../src/content/docs/store/settings/13-integrations.mdx) names them.
- **Example record** on [A social post](../src/content/docs/store/promotions-marketing/16-social-post.mdx): now the demo's draft, with X's count (45 + 2 + 23 = 70 of 280).
- **Help links:** `npm run help-links` added the six screens to the store admin's Help map (144 addresses).
- Team pages not changed.

## 2026-12-31 — social media posts (store app CR-65)

- **Store app change:** a new add-on, **Social media**. It adds Marketing → Social posts (a list, and a post with text, title, link, picture, accounts, Post now / Schedule / Save as draft, the result per account, Send again and the Share buttons), **Share on social media** on an active product's page, and four cards in Settings → Integrations: Facebook Page, Instagram, X and Reddit.
- **New pages:**
  - [Social posts](../src/content/docs/store/promotions-marketing/15-social-posts.mdx) and [A social post](../src/content/docs/store/promotions-marketing/16-social-post.mdx);
  - [Facebook Page](../src/content/docs/store/settings/18-facebook.mdx), [Instagram](../src/content/docs/store/settings/19-instagram.mdx), [X](../src/content/docs/store/settings/20-x.mdx) and [Reddit](../src/content/docs/store/settings/21-reddit.mdx): how to make each app or key, and what each platform asks for and costs.
- **Pages changed:** Integrations (the four cards), the store start page (Marketing and Settings lines), What's new 1.8.
- **Pictures:** none yet. The local demo store doesn't have the Social media add-on, so its screens can't be photographed. The new screens aren't in the store admin's Help map until they have pictures.
- Team pages not changed.

## 2026-12-31 — Contact phone is required (store app CR-62)

- **Store app change:** Settings → General can't be saved without a **Contact phone** ("This field is required."); the field shows the required mark.
- **Page:** [General](../src/content/docs/store/settings/01-general.mdx), a line under *Good to know*. Picture not retaken.

## 2026-12-31 — the Website setting's https:// hint (store app CR-61)

- **Store app change:** Settings → General, the Website field says *Start with https://, for example https://www.example.com*.
- **Page:** [General](../src/content/docs/store/settings/01-general.mdx), a line under *Good to know*.
- **Picture:** `store/settings-general.png` not retaken (the hint is a small line under the field).

## 2026-12-31 — packages: "What will your website do?" (store app CR-59)

- **Enroll change:** sign-up has a new Step 2, the package (Website, Catalog or Online store); the later steps are one number higher (Store created is Step 8). The package decides the modules and the plans offered, and the review shows it. A store's billing page has **Package** cards and the button **Save package and plan**.
- **New page:** [What will your website do?](../src/content/docs/enroll/sign-up/03b-website-package.mdx), at `/enroll/sign-up/03b-website-package/`. The name keeps every other page's address.
- **Pages changed:**
  - About your business (8 steps), Choose your website type (modules only with Online store), Configure your store (the Website and Catalog modules), Choose your plan (the package's plans and the "not offered with" message), Review and pay (the Package line, new marker 1), Store created: step numbers;
  - A store's billing: the package cards (new marker 2), *Change your package*, the new button name;
  - the Enroll start page, Get started, Edit a store, Setup progress, Support: step numbers and the new step;
  - Glossary: **Package**; What's new: version 1.7.
- **Pictures:**
  - new `enroll/signup-03b-package.png`; retaken: `signup-01` to `signup-08` (the step bar now has 8 steps), with `npm run shots:enroll` (one more demo owner, as every run);
  - `enroll/account-store-billing.png`, with `OWNER_EMAIL=asha.owner+my9z197k@example.com ONLY=pick PICTURES=account-store-billing npm run shots:enroll-owner`.
- **Scripts:** `enroll-signup.mjs` and `enroll-staff.mjs` choose **Online store** at the package step; `enroll-owner.mjs` marks the current package on the billing picture.
- **Not retaken:** `enroll/signup-09-created.png` still shows "Step 7 · Store Created": the demo owner's sign-up is not open, so the script skipped it.
- **Enroll:** `config/guide_links.php` gives the package step its Help link; Enroll's `GuideLinkTest` accepts page names such as `03b-…`.
- Team pages not changed.

## 2026-12-31 — the legal pages and "Not refundable" (store app CR-57)

- **Enroll change:** Terms of Use, Privacy Policy and Disclaimer pages (linked in the footers); a line under **Create account** about agreeing to them; *Not refundable* next to the one-time setup fee at checkout, on the pay-invoice page and in the invoice lines.
- **Pictures retaken:**
  - `enroll/signup-01-account.png`, with the agreement line under the button as new marker 6 (`ONLY=account npm run shots:enroll`; the script has the new marker);
  - `enroll/signup-08-review.png`, with the setup fee marked Not refundable (`ONLY=signup-08 npm run shots:enroll`; it signs up one more demo owner, as every run does).
- **Text:**
  - Create your account: callout 6 and a note on the three pages.
  - Review and pay: callout 2, the example table, and a note that payments to Enroll are not refundable.
  - A store, Pay an invoice, and Billing (cancelling): the setup fee is marked Not refundable, and a paid period is not refunded.
  - FAQ: *Can I get a refund?*
  - What's new: version 1.6.
- **Not retaken:** `enroll/account-store.png` and `enroll/account-store-pay.png`. The demo store was created by the Enroll team with no setup fee, so neither screen shows the badge.

## 2026-12-30 — the demo store's data; the dashboard picture (store app CR-56)

- **Demo data:** the store app's seed now skips a currency or language the platform doesn't allow (store app CR-56), so `bin/cake demo seed --tenant 5e8c8f193a8c401ab97ce5393dacd53a` filled the remade demo store: 20 products, orders, customers, returns, purchasing, B2B, POS, warehouse and the rest. US dollar and Hindi were skipped: the local Enroll allows the stores only INR and English.
- **Pictures retaken:**
  - `store/home-dashboard.png`: the checklist in Required, Recommended and Optional groups, and the essential-settings notice (CR-51), now with one setting left (the store email); the figures come from the seed, all dated today.
  - `store/home-modules.png` again, after the seed, so its notice matches.
- **Still not retaken:** `store/settings-languages.png`. Without Hindi allowed by the platform, the screen shows no language list. It needs Hindi allowed in the local Enroll's platform languages.

## 2026-12-30 — the demo store remade; three more pictures

- **Demo store remade** (the local wipe had removed it): *Demo Home & Living*, Furniture Store, Growth yearly, store `5e8c8f193a8c401ab97ce5393dacd53a`, `demohome-my9z197k.shopify.local`, owner `asha.owner+my9z197k@example.com`.
  - Local Enroll's S3 setting pointed at the test bucket `enroll-guide-test-cefb87` for the creation, then **set back to `vacdobucket`**.
  - Created with `NO_PICTURES=1 npm run shots:enroll-staff -- --create-store --addons-only` (new `NO_PICTURES` switch: the team's pictures are not changed). The first run created the store and stopped at the add-ons; a second run stopped at Step 4 (the subdomain was taken) and created nothing.
  - Edit store → Modules picture taken **before** the add-ons, so it shows **Add with Catalog**. Then every add-on was given with `--addons-only` (the list now has all 18) and sent to the store app with `bin/cake registry resync --store …`: 21 modules.
- **Pictures retaken:**
  - `enroll/account-store-edit-modules.png`: **Add with Catalog** on Cart and checkout (new marker 5; the page lists it). Markers 3 and 5 use the `{words}` form.
  - `enroll/account-store.png`: the three rows of two boxes, one marker per box (9, as the page lists). The page's "picture shows the page before this change" note is removed.
  - `store/home-modules.png`: **Needs Inventory and warehouses.** on Warehouse bins.
- **Store sign-in for the scripts:** `store-lib.mjs` first signs in with the demo password, which is the owner's Enroll password (store app CR-51). A new store sends no email without its own SMTP, so the old invitation / reset-email way no longer works for a new store.
- **Not retaken:**
  - `store/home-dashboard.png`: needs the demo data, and `bin/cake demo seed` stops: it adds USD as a second currency, and the local Enroll lets stores use only INR (and only English).
  - `store/settings-languages.png`: for the same reason the screen shows no language list (no Hindi). A picture taken on the way is **not committed**.
  - The essential-settings notice (CR-51) now shows at the top of the store app pictures of this new store, as it does for every store without email, payment and business details.

## 2026-12-30 — pictures retaken after the last two days' Enroll changes

- **Checked:** every owner-facing Enroll change of 29–30 December (CR-42, 47, 48, 49, 51, 52, 53, 55) already had its text in the guide. Team-only changes (CR-37, 38, 40, 41, 44, 45, 54) are not in the guide.
- **Picture:** `enroll/signup-05-store-setup.png` retaken from the local Enroll with `ONLY=store-setup npm run shots:enroll`. The script now also ticks **Cart and checkout**, so the picture shows its **Needs Catalog** line (marker 5) and the note "Catalog was added too: Cart and checkout needs it." (marker 6). The page lists the two new markers.
- **New script option:** `ONLY=pick PICTURES=account-store,account-store-edit-modules npm run shots:enroll-owner` saves only the named pictures and emails no codes.
- **Not retaken yet:** `enroll/account-store.png`, `enroll/account-store-edit-modules.png`, `store/home-modules.png`, `store/home-dashboard.png` and `store/settings-languages.png`. They need the demo owner's store (`demohome-…`), which the local wipe removed: local Enroll and the store app hold only the store "signature".

## 2026-12-30 — modules that need another module (store app CR-55)

- **Pages:**
  - [Step 3 · Configure your store](../src/content/docs/enroll/sign-up/05-store-setup.mdx): the "Needs …" line on add-on cards, the notes when one is added or removed with another, and the two messages;
  - [Edit a store and its add-ons](../src/content/docs/enroll/account/05-edit-store.mdx): **Add with …**, the "Remove both?" question, "Stops working on …", Keep it keeping both, and the caution with both pairs;
  - [Plan and modules](../src/content/docs/store/home/02-modules.mdx): **Needs …**, **Off: needs …** and the screen's explanation.
- **Pictures:** not retaken (`enroll/signup-05-store-setup.png`, `enroll/account-store-edit-modules.png`, `store/home-modules.png`). They wait for the guide's scripts.
- **What's new:** version 1.5.
- Team pages not changed (the guide covers owners).

## 2026-12-30 — top bar title and shipping the built site

- The top bar and browser tab now read **eCommerce Guide** (`astro.config.mjs`). First renamed CBfyCommerce Guide (`5b25a88`), then eCommerce Guide the same day.
- `dist/` is committed (`b79d8f8`): production's document root is `commerceguide/dist` and `git pull` updates it, with no build on the server. Every guide commit includes a fresh `npm run build`.

## 2026-12-30 — the store page in three rows of two boxes (store app CR-53)

- **Page:** [A store](../src/content/docs/enroll/account/04-store.mdx): no text change. The callouts already list the boxes in their new order (Store owner after What you pay, then Modules).
- **Picture:** `enroll/account-store.png` not retaken (the page already notes it).
- **What's new:** not added.

## 2026-12-30 — the store owner's details on the store page (store app CR-52)

- **Page:** [A store](../src/content/docs/enroll/account/04-store.mdx): the new Store owner box (name, email, phone, how you sign in, Owner since, Store contact email, Change in Settings).
- **Picture:** `enroll/account-store.png` not retaken yet (the page already notes it). It waits for the guide's scripts.
- **What's new:** not added. No owner task changes.

## 2026-12-29 — the owner's Enroll password opens the store admin; store email only through the store's own SMTP (store app CR-51)

- **Pages:**
  - [Sign in to the store admin](../src/content/docs/store/getting-in/01-sign-in.mdx): the owner's email and password are their Enroll ones; Good to know on changing it;
  - [Accept your invitation](../src/content/docs/store/getting-in/03-accept-invitation.mdx): for staff only now; new example (Ravi); invitations need the store email;
  - [Forgot your password](../src/content/docs/store/getting-in/02-forgot-password.mdx) and [Change your password](../src/content/docs/store/getting-in/05-change-password.mdx): no email without the store's own SMTP; the owner's first sign-in;
  - [Dashboard](../src/content/docs/store/home/01-dashboard.mdx): the checklist in Required, Recommended and Optional with reasons, and the notice on every page;
  - [Integrations](../src/content/docs/store/settings/13-integrations.mdx) and [The store email](../src/content/docs/store/settings/14-integration.mdx): without it the store sends no email;
  - [FAQ](../src/content/docs/help/faq.mdx): "Which password do I use for the store admin?", and the email answers;
  - [A store](../src/content/docs/enroll/account/04-store.mdx): the Store admin line in About this store; the "Accept the invitation" message.
  - Team page [Settings](../src/content/docs/enroll/team/12-settings.mdx): the Mail row no longer says stores use it (factual fix).
- **Pictures:** not retaken. `store/home-dashboard.png` shows the old ungrouped checklist and no notice; `enroll/account-store.png` lacks the Store admin line; `store/store-accept-invitation*.png` are unchanged screens. They wait for the guide's scripts.
- **What's new:** added to version 1.4.

## 2026-12-29 — Hindi the only Indian regional language (store app CR-49)

- **Page:** [Languages](../src/content/docs/store/settings/06-languages.mdx): alt text no longer counts the languages; Good to know lists the 11 a store can offer.
- **Picture:** `store/settings-languages.png` not retaken yet: it still shows the 8 removed languages (Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi). The guide's scripts wait until the guide's team account may come back in local Enroll.
- **What's new:** not added. No owner task changes.

## 2026-12-29 — the store page breaks the price down (store app CR-48)

- **Page:** [A store](../src/content/docs/enroll/account/04-store.mdx): the new boxes (About this store, What you pay, Modules in groups, First payment, invoices that open to their lines), a second example with the setup fee.
- **Picture:** `enroll/account-store.png` not retaken yet: the page notes it. It needs the demo store, and the guide's scripts wait until the guide's team account may come back in local Enroll.
- **What's new:** added to version 1.4 (the owner's side).

## 2026-12-29 — straight to the dashboard after paying (store app CR-47)

- **Pages:**
  - [Review and pay](../src/content/docs/enroll/sign-up/08-review-and-pay.mdx): step 4 (the dashboard with the message, the store **Setting up**, **View progress**), the caution (paid but didn't come back: open the dashboard), Next;
  - [Store created](../src/content/docs/enroll/sign-up/09-store-created.mdx): now for a store the Enroll team creates, or when setup couldn't start after paying;
  - [Your dashboard](../src/content/docs/enroll/account/02-dashboard.mdx): the message after paying and the **Setting up** card;
  - [Setup progress](../src/content/docs/enroll/account/08-provisioning.mdx): reached from **View progress** too;
  - [FAQ](../src/content/docs/help/faq.mdx), "I paid, but my store isn't ready".
- **Pictures:** not retaken. A **Setting up** card needs a store just paid for, and local Enroll has none since the local wipe; `enroll/account-dashboard.png` (an active store) is still right.
- **What's new:** added as version 1.4 (the owner's side).

## 2026-12-29 — "Is demo store" and "Is under maintenance" (store app CR-42)

- **Picture:** `enroll/staff-edit-basic.png` retaken from the local Enroll with the two new boxes and a new marker for them (marker 3; Save is now 4). Taken with a new option, `ONLY=staff-edit-basic npm run shots:enroll-staff` (any `staff-edit-<tab>` works): it walks to the demo store's Edit store page and takes only that tab. Run with `OWNER_EMAIL=asha.owner+my2xxdq4@example.com` (the owner of the demo store).
- **Pages:**
  - [Edit a store](../src/content/docs/enroll/team/05-edit-store.mdx), Basic Info: alt text, and a callout for the two flags and their badges;
  - [Storefront](../src/content/docs/store/settings/03-storefront.mdx), Good to know: maintenance set by the platform, and a demo store.
- **Not retaken:** the store app's pictures. The flags are off in the demo store, so its screens look the same.
- **What's new:** added as version 1.3 (the owner's side).

## 2026-12-29 — no tabs on Enroll's Plan Types and Plans pages (store app CR-41)

- **Pictures:** `enroll/staff-plan-types.png` and `enroll/staff-plans.png` retaken from the local Enroll, without the Plan Types / Plans tabs above the title (the sidebar links to both). Taken with `ONLY=staff-plan-types` and `ONLY=staff-plans npm run shots:enroll-staff`.
- **Page:** [Catalogue](../src/content/docs/enroll/team/08-catalogue.mdx): no text change (it never mentioned the tabs).
- **What's new:** not added. It is a team screen.

## 2026-12-29 — a Price column on Enroll's Modules list (store app CR-39)

- **Picture:** `enroll/staff-modules.png` retaken from the local Enroll. It shows the new Price column: "Included" for core modules, the monthly and yearly prices for a priced addon (Tax), "Free" for the rest. Taken with a new option, `ONLY=staff-modules npm run shots:enroll-staff`: it signs in and takes only the list and form pictures whose name contains the text.
- **Page:** [Catalogue](../src/content/docs/enroll/team/08-catalogue.mdx), the Modules list: alt text, and what the Price column shows.
- **Script:** after store app CR-37 (no ids in Enroll's URLs), `enroll-helper.php` gives the demo owner's uuid (`owner-key`, was `owner-id`), which the "create for a client" address and the Stores filter now need.
- **What's new:** not added. It is a team screen, and What's new is for store owners.

## 2026-12-28 — Enroll's setup reaches 100% (store app CR-36)

- **Pictures:** `enroll/account-store-provisioning.png` and `enroll/signup-09-created.png` retaken at 100% (they showed 83%, the SSL step waiting). Taken with a new option, `ONLY=progress npm run shots:enroll-owner`: it signs in and takes only these two (no codes are emailed). The store belongs to `asha.owner+my2xxdq4@example.com`, not the newest demo owner, so it was run with `OWNER_EMAIL` set to that address.
- **Pages:**
  - [Setup progress](../src/content/docs/enroll/account/08-provisioning.mdx): the figure at 100% ("All done!"), and how the SSL step completes, own domains included;
  - [Step 7](../src/content/docs/enroll/sign-up/09-store-created.mdx): alt text and caption.
- **Not changed:** the team page `enroll/team/05-edit-store` still says 83% with SSL waiting. The guide doesn't cover the team's pages, so it is left for the user to decide.
- **What's new:** added to version 1.2.

## 2026-12-28 — the store's first letter as its tab icon (store app CR-32)

- **Page:** [Store design](../src/content/docs/store/content/01-design.mdx), a line under Good to know: the letter until a favicon is uploaded, and always in the admin's tab.
- **Pictures:** none (a tab icon isn't in any picture).
- **What's new:** added to version 1.2.

## 2026-12-28 — Enroll's new sign-in and Create your account pages (store app CR-31)

- **Pictures:** `enroll/account-sign-in.png` and `enroll/signup-01-account.png` retaken from the local Enroll, as whole pages (the pitch beside the form). Taken with two new options:
  - `ONLY=sign-in npm run shots:enroll-owner`: no forgot-password codes are emailed and nobody signs in;
  - `ONLY=account npm run shots:enroll`: the form is filled in and never sent, so no demo user is created.
- **Pages:**
  - [Sign in](../src/content/docs/enroll/account/01-sign-in.mdx): Show, and the link's new name, Create your account;
  - [Create your account](../src/content/docs/enroll/sign-up/01-create-account.mdx): Show, the two live ticks, and the errors under each field (the old single message is gone).
- **Unchanged:** the forgot-password and Verify your email pictures (those pages kept their card).
- **What's new:** added to version 1.2.

## 2026-12-28 — the store admin's new sign-in page (store app CR-30)

- **Picture:** `store/store-sign-in.png` retaken from the local demo store. It now shows the whole page, because the sign-in has two panels (the store's brand and the form) instead of a card. Taken with `ONLY=sign-in npm run shots:store-owner`, a new option that takes only this picture: no one signs in and no password is reset.
- **Page:** [Sign in to the store admin](../src/content/docs/store/getting-in/01-sign-in.mdx) explains:
  - the brand panel (logo or initials and name, from Design; a band on phones);
  - the **Show** / **Hide** button;
  - the Caps Lock warning.
- **What's new:** version 1.2.
- **Not in the guide:** the storefront's customer pages (registration and sign-in) changed too, but the guide is for retailer admins only, so nothing changes for them.

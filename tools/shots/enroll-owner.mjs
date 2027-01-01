// Screenshots of the store owner's Enroll account (CG-B), taken from the LOCAL Enroll only.
//
//   npm run shots:enroll-owner      (ENROLL_URL defaults to http://enrollnow.local)
//   ONLY=sign-in npm run shots:enroll-owner   (just the sign-in picture, filled in; nobody signs in)
//   ONLY=progress npm run shots:enroll-owner  (just Step 8 and Setup progress; signs in, sends no codes)
//   ONLY=pick PICTURES=account-store,account-store-edit-modules npm run shots:enroll-owner
//                                             (just these pictures, exact names; signs in, sends no codes)
//
// - Signs in as the newest demo owner that `npm run shots:enroll` created (asha.owner+<run>@example.com,
//   the demo password), or as OWNER_EMAIL if it is set. Every picture shows asha.owner@example.com.
// - Forgot password: sends a code to the demo owner, reads it from the local Enroll log, and stops on
//   "Set a new password" without saving, so the password never changes.
// - The store's own screens (a store, edit, billing, pay, provisioning) are taken only when the demo owner
//   has a store (made through the Enroll team's "create a store for a client", CG-B B4); otherwise they
//   are skipped and the guide shows "Screenshot to be taken".
// - Never selects a payment, plan-change, cancel, add or remove button: nothing is changed or charged.
import { chromium } from 'playwright';
import { demo, localBase, outDir, shot as take, next, latestCode, latestDemoOwner } from './lib.mjs';

const OUT = outDir('enroll');
const BASE = localBase('ENROLL_URL', 'http://enrollnow.local');
const owner = process.env.OWNER_EMAIL || latestDemoOwner();
if (!owner) throw new Error('No demo owner found: run `npm run shots:enroll` first, or set OWNER_EMAIL.');
const password = process.env.OWNER_PASSWORD || demo.password;
// The demo store's subdomain is unique per run (demohome-<run>); pictures show "demohome".
const run = owner.match(/\+([a-z0-9]+)@/)?.[1];
const swaps = [[owner, demo.email], ...(run ? [[`demohome-${run}`, demo.subdomain]] : [])];

// PICTURES=account-store,account-store-edit-modules: save only the pictures whose name contains one of these
// (with any ONLY value, so no codes are emailed). The others are walked past but not saved.
const pictures = (process.env.PICTURES ?? '').split(',').filter(Boolean);
const shot = (page, name, marks = [], clip = null) => (pictures.length && !pictures.some((p) => name === `${p}.png`)
	? Promise.resolve()
	: take(page, OUT, name, marks, { clip, swaps }));
const open = (page, path) => page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
try {
	// Forgot password: the three screens (the last one is filled in but never saved).
	// Any ONLY option skips them (they email codes); ONLY=sign-in stops after the sign-in picture.
	if (!process.env.ONLY) {
		await open(page, '/forgot-password');
		await page.fill('input[name=email]', demo.email);
		await shot(page, 'account-forgot-1-email.png', ['input[name=email]', 'form button.btn-primary@corner', '.auth-links a@right'], '.card');
		await page.fill('input[name=email]', owner);
		await next(page);
		await page.fill('input[name=otp]', '482915');
		await shot(page, 'account-forgot-2-code.png', ['input[name=otp]', 'form button.btn-primary@corner', '.auth-links button@right'], '.card');
		await page.fill('input[name=otp]', latestCode(owner));
		await next(page);
		if (page.url().includes('/forgot-password/reset')) {
			await page.fill('input[name=password]', demo.password);
			await page.fill('#password_confirmation', demo.password);
			await shot(page, 'account-forgot-3-new-password.png', ['input[name=password]', '#password_confirmation', 'form button.btn-primary@corner'], '.card');
		} else {
			console.warn('skipped account-forgot-3-new-password.png: the code was not accepted');
		}
	}

	// Sign in.
	await open(page, '/login');
	await page.fill('input[name=email]', demo.email);
	await page.fill('input[name=password]', password);
	// Store app CR-31: the whole page (the pitch beside the form).
	if (!process.env.ONLY || process.env.ONLY === 'sign-in') await shot(page, 'account-sign-in.png', ['input[name=email]', 'input[name=password]', 'form button.btn-primary@corner', 'a[href$="/forgot-password"]@right']);
	if (process.env.ONLY === 'sign-in') {
		await browser.close();
		process.exit(0);
	}
	await page.fill('input[name=email]', owner);
	await next(page);
	if (!page.url().includes('/user')) throw new Error(`Sign-in failed for the demo owner (now at ${page.url()}).`);

	// The account's own pages.
	await open(page, '/user/dashboard');
	const store = await page.locator('.card > a[href*="/user/stores/"]').first().getAttribute('href').catch(() => null);
	// Store app CR-36: ONLY=progress takes just Step 8 and Setup progress (the setup figure).
	const all = process.env.ONLY !== 'progress';
	if (all) {
		await shot(page, 'account-dashboard.png', ['.admin-nav-link.is-active@right', '.admin-page-header h1@right', '.card .eyebrow', 'h3', '.admin-topbar .btn-primary']);

		await open(page, '/user/stores');
		await shot(page, 'account-my-stores.png', ['.page-actions .btn-primary', '.option-cards-grid .card, .empty-state']);

		await open(page, '/user/billing');
		await shot(page, 'account-billing.png', ['.card-header a, .empty-state', '.card-header .btn-secondary@right', '.flash-warning', '.data-table']);

		await open(page, '/user/notifications');
		await shot(page, 'account-notifications.png', ['.empty-state']);

		await open(page, '/user/support');
		await shot(page, 'account-support.png', ['.card-body .btn-primary@corner']);

		await open(page, '/user/settings');
		await shot(page, 'account-settings-profile.png', ['.tab-link[data-tab=profile]', '#first_name', 'input[name=email]', 'input[name=phone]', '#tab-profile .btn-primary@corner']);
		await page.click('.tab-link[data-tab=password]');
		await page.fill('#current_password', demo.password);
		await page.fill('#tab-password input[name=password]', demo.password);
		await page.fill('#tab-password #password_confirmation', demo.password);
		await shot(page, 'account-settings-password.png', ['.tab-link[data-tab=password]@right', '#current_password', '#tab-password input[name=password]', '#tab-password #password_confirmation', '#tab-password .btn-primary@corner']);
	}

	// Step 8 · Store created, as the owner sees it (after the store is set up).
	await open(page, '/onboarding/confirmed');
	if (page.url().includes('/onboarding/confirmed')) {
		// The demo store was created by the Enroll team at no charge; a paying owner sees their amount here.
		// The picture leaves out the "Amount charged" row rather than show $0.00 (CG-B log).
		await page.evaluate(() => document.querySelectorAll('.details-list li').forEach((li) => { if (/Amount charged/.test(li.textContent)) li.remove(); }));
		await shot(page, 'signup-09-created.png', ['.success-icon@right', '.two-col .card', '.two-col .card:nth-child(2)', '.provision-summary', '.checklist', 'a.btn-primary:has(.fa-arrow-right)@right']);
	} else {
		console.warn('skipped signup-09-created.png: the demo owner has no finished sign-up');
	}

	// A store's screens: only when the demo owner has a store.
	if (!store) {
		console.warn('The demo owner has no store yet: the store screens are skipped (see CG-B B4).');
	} else {
		const s = store.replace(/\/$/, '');
		if (all) {
			await open(page, s);
			await shot(page, 'account-store.png', ['.page-actions .btn-secondary', '.page-actions .btn-primary@right', '.flex.flex-gap-sm.mb-3',
				// Store app CR-48, CR-52, CR-53: three rows of two boxes, one marker on each box's title.
				'.store-about .card-header', '.store-charges .card-header@right', '.store-owner .card-header', '.store-modules .card-header@right', '.store-first-payment .card-header', '.store-invoices .card-header@right']);
			await open(page, `${s}/edit`);
			await shot(page, 'account-store-edit-details.png', ['.tab-link[data-tab=details]', '#name', 'input[name=email]', '#tab-details .btn-primary@corner']);
			await page.click('.tab-link[data-tab=modules]');
			await shot(page, 'account-store-edit-modules.png', ['.tab-link[data-tab=modules]@right', '#tab-modules .eyebrow', '#tab-modules .eyebrow{Add-ons}', '#tab-modules form button@right', '#tab-modules button{Add with}@right']);
			await open(page, `${s}/billing`);
			await shot(page, 'account-store-billing.png', ['.card.mb-3 .card-body@corner', '.package-card.is-selected', '.billing-toggle', '.plan-card.is-selected', '#billingPlanForm > button.btn-primary@corner', '.card.mb-3 .btn-secondary@right', '.card.mt-3 .btn-danger@right']);
			// Store app CR-66: the form to delete the store. Only opened, never sent.
			await open(page, `${s}/delete`);
			await shot(page, 'account-store-delete.png', ['.card-header', 'ol', 'input[name=backup]@right', 'input[name=consent]@right', '#confirm-name', '#confirm-password', '#storeDeletionForm .btn-danger@corner']);
			await open(page, `${s}/pay`);
			if (page.url().endsWith('/pay')) {
				await shot(page, 'account-store-pay.png', ['.card-header', '.details-list li:last-child', 'form button.btn-primary@corner']);
			} else {
				console.warn('skipped account-store-pay.png: the store has no open invoice');
			}
		}
		await open(page, `${s}/provisioning`);
		await shot(page, 'account-store-provisioning.png', ['.provision-summary', '.checklist', '.details-list']);
	}
} finally {
	await browser.close();
}

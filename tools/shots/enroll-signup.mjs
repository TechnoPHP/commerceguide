// Screenshots of Enroll's sign-up (CG-A), taken from the LOCAL Enroll only.
//
//   npm run shots:enroll            (ENROLL_URL defaults to http://enrollnow.local)
//   ONLY=account npm run shots:enroll   (just Create your account, filled in; nothing is sent)
//   ONLY=store-setup npm run shots:enroll   (store app CR-43: signs up as usual, takes only Step 4, stops there)
//
// - Signs up a demo owner ("Asha Demo") with a new example.com address each run, reads the
//   verification code from the local Enroll log, then walks steps 1–7 with demo answers.
// - Stops at "Review & pay": it never opens the payment window (Step 8 is taken in CG-B through
//   the staff "create on behalf of a client" path, which needs no payment).
// - Every picture shows the example record from the guide; the run's unique address and
//   subdomain are replaced with the example values before each picture.
// - Leaves one demo user and its unfinished sign-up in the local Enroll database (the owner
//   screenshots, shots:enroll-owner, sign in as the newest of them).
import { chromium } from 'playwright';
import { demo as base, localBase, outDir, shot as take, next, latestCode } from './lib.mjs';

const OUT = outDir('enroll');
const BASE = localBase('ENROLL_URL', 'http://enrollnow.local');

const run = Date.now().toString(36);
const demo = { ...base, runEmail: `asha.owner+${run}@example.com`, runSubdomain: `demohome-${run}` };
const swaps = [[demo.runEmail, demo.email], [demo.runSubdomain, demo.subdomain]];

/** A picture with this run's address and subdomain shown as the guide's example values. */
const ONLY = process.env.ONLY || '';
const shot = (page, name, marks = [], clip = null) => (ONLY && ONLY !== 'account' && !name.includes(ONLY)
	? Promise.resolve()
	: take(page, OUT, name, marks, { clip, swaps }));

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
try {
	// Create your account (filled in, before sending).
	await page.goto(`${BASE}/onboarding/register`, { waitUntil: 'networkidle' });
	await page.fill('#first_name', demo.first);
	await page.fill('#last_name', demo.last);
	await page.fill('input[name=email]', demo.email);
	await page.fill('input[name=phone]', demo.phone);
	await page.fill('input[name=password]', demo.password);
	await page.fill('#password_confirmation', demo.password);
	// Store app CR-31: the whole page (the pitch beside the form).
	await shot(page, 'signup-01-account.png', ['#first_name', 'input[name=email]', 'input[name=phone]', 'input[name=password]', 'form button.btn-primary@corner', '.auth-split__terms']);
	if (process.env.ONLY === 'account') {
		await browser.close();
		process.exit(0);
	}
	await page.fill('input[name=email]', demo.runEmail);
	await next(page);

	// Verify your email.
	await page.fill('input[name=otp]', '482915');
	await shot(page, 'signup-02-verify.png', ['.subtitle strong', 'input[name=otp]', 'form button.btn-primary', '.auth-links button@right'], '.card');
	await page.fill('input[name=otp]', latestCode(demo.runEmail));
	await next(page);

	// Step 1 · About your business: the first card of each question, the second option of each list.
	await page.evaluate(() => {
		const groups = new Set([...document.querySelectorAll('input[type=radio]')].map((r) => r.name));
		groups.forEach((g) => document.querySelector(`input[type=radio][name="${g}"]`)?.closest('label')?.click());
		document.querySelectorAll('form select').forEach((s) => {
			const yes = [...s.options].findIndex((o) => /^yes/i.test(o.text));
			s.selectedIndex = yes > 0 ? yes : Math.min(1, s.options.length - 1);
			s.dispatchEvent(new Event('change', { bubbles: true }));
		});
	});
	await shot(page, 'signup-03-business.png', ['.badge-primary', '.option-card', '.onb-actions .btn-primary@right']);
	await next(page);

	// Step 2 · Package (store app CR-59): Online store, whose modules follow the store type.
	await page.locator('label.option-card:has(input[value="online-store"])').click();
	await shot(page, 'signup-03b-package.png', ['.badge-primary', '.option-card__title', '.option-card .eyebrow{Included}', '.option-card .eyebrow{Add-ons}', 'label.option-card:has(input[value="online-store"]) p.text-muted', '.onb-actions .btn-primary@right']);
	await next(page);

	// Step 3 · Store type: Furniture Store (or the first type).
	const furniture = page.locator('label.option-card:has-text("Furniture")');
	await ((await furniture.count()) ? furniture.first() : page.locator('label.option-card').first()).click();
	await shot(page, 'signup-04-store-type.png', ['.option-card__title', '.option-card .eyebrow', '.option-card ul + .eyebrow', '.onb-actions .btn-primary@right']);
	await next(page);

	// Step 4 · Store setup: name, email and the first add-on.
	await page.fill('#store_name', demo.store);
	await page.fill('#store_email', demo.storeEmail);
	// Store app CR-55: Cart and checkout needs Catalog, so ticking it ticks Catalog too, with a note.
	for (const name of ['Inventory and warehouses', 'Point of sale', 'Cart and checkout']) {
		const card = page.locator(`label.option-card:has(input[name="modules[]"]):has-text("${name}")`);
		if (await card.count()) await card.first().click();
	}
	await shot(page, 'signup-05-store-setup.png', ['#store_name', '#store_email', 'div.option-card.is-selected', 'label.option-card:has(input[name="modules[]"])', '.addon-needs@right', '#addon_needs_note@corner']);
	if (ONLY === 'store-setup') {
		await browser.close();
		process.exit(0);
	}
	await next(page);

	// Step 5 · Domain: the free subdomain.
	await page.fill('#subdomain_input', demo.subdomain);
	await page.waitForTimeout(800);
	await shot(page, 'signup-06-domain.png', ['label.option-card', '.option-cards-grid label.option-card:nth-child(2)@corner', '#subdomain_input']);
	await page.fill('#subdomain_input', demo.runSubdomain);
	await page.waitForTimeout(800);
	await next(page);

	// Step 6 · Plan: yearly, the popular plan (or the first).
	await page.click('button[data-cycle=yearly]');
	const popular = page.locator('label.plan-card:has(.plan-card__ribbon)');
	await ((await popular.count()) ? popular.first() : page.locator('label.plan-card').first()).click();
	await shot(page, 'signup-07-plan.png', ['.billing-toggle', 'label.plan-card.is-selected', '.onb-actions .btn-primary@right']);
	await next(page);

	// Step 7 · Review & pay: the summary only. The payment button is never selected.
	// Store app CR-59: the package is the first line.
	await shot(page, 'signup-08-review.png', ['.details-list li:nth-child(1)', '.details-list li:nth-child(2)', '.details-list li:nth-child(3)', '.details-list li:last-child', '.onb-actions .btn-primary@right']);
} finally {
	await browser.close();
}

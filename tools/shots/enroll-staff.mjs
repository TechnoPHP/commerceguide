// Screenshots of the Enroll team's screens (CG-B), taken from the LOCAL Enroll only.
//
//   npm run shots:enroll-staff -- --create-store     create the demo store, then the pictures
//   npm run shots:enroll-staff                       the pictures only
//
// - Signs in as the local guide staff account (guide.staff@example.com, super-admin). The helper
//   enroll-helper.php gives it a NEW random password each run, passed only through a pipe: it is never
//   printed or saved. ENROLL_STAFF_EMAIL / ENROLL_STAFF_PASSWORD, if set, are used instead.
// - --create-store: "Create a store for a client" for the newest demo owner (from `npm run shots:enroll`),
//   with the guide's answers, then "Confirm & create store". No payment is taken. This provisions the store:
//   one empty folder in the S3 bucket the local Enroll is set to (CG-B: a private test bucket), a store
//   database on the local MySQL, and an attempt to add its address to the hosts file.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { demo, localBase, outDir, shot as take, next, latestDemoOwner, ROOT } from './lib.mjs';

const OUT = outDir('enroll');
const BASE = localBase('ENROLL_URL', 'http://enrollnow.local');
const ENROLL_ROOT = process.env.ENROLL_ROOT || join(ROOT, '..', 'onboardai-cake');
const helper = (...args) => execFileSync('php', [join(ROOT, 'tools', 'shots', 'enroll-helper.php'), ENROLL_ROOT, ...args], { encoding: 'utf8' }).trim();

const staff = process.env.ENROLL_STAFF_EMAIL && process.env.ENROLL_STAFF_PASSWORD
	? { email: process.env.ENROLL_STAFF_EMAIL, password: process.env.ENROLL_STAFF_PASSWORD }
	: JSON.parse(helper('staff-login'));

const owner = process.env.OWNER_EMAIL || latestDemoOwner();
if (!owner) throw new Error('No demo owner found: run `npm run shots:enroll` first, or set OWNER_EMAIL.');
const run = owner.match(/\+([a-z0-9]+)@/)?.[1] ?? 'demo';
const runSubdomain = `demohome-${run}`;
const swaps = [[owner, demo.email], [runSubdomain, demo.subdomain], [staff.email, 'guide.staff@example.com']];
const shot = (page, name, marks = [], clip = null) => take(page, OUT, name, marks, { clip, swaps });
const open = (page, path) => page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
page.setDefaultNavigationTimeout(240000);
try {
	await open(page, '/admin/login');
	await page.fill('input[name=email]', staff.email);
	await page.fill('input[name=password]', staff.password);
	await next(page);
	if (!page.url().includes('/admin')) throw new Error('Staff sign-in failed.');
	if (page.url().includes('/admin/login')) throw new Error('Staff sign-in failed.');

	if (process.argv.includes('--create-store')) {
		await open(page, `/admin/stores/create-for/${helper('owner-id', owner)}`);
		if (!page.url().includes('/onboarding/purpose')) throw new Error(`"Create for a client" did not open Step 1 (now at ${page.url()}).`);

		// Step 1 · About the business: the first card of each question, "Yes" (or the second option) in each list.
		await page.evaluate(() => {
			const groups = new Set([...document.querySelectorAll('input[type=radio]')].map((r) => r.name));
			groups.forEach((g) => document.querySelector(`input[type=radio][name="${g}"]`)?.closest('label')?.click());
			document.querySelectorAll('form select').forEach((s) => {
				const yes = [...s.options].findIndex((o) => /^yes/i.test(o.text));
				s.selectedIndex = yes > 0 ? yes : Math.min(1, s.options.length - 1);
				s.dispatchEvent(new Event('change', { bubbles: true }));
			});
		});
		await next(page);

		// Step 2 · Furniture Store.
		const furniture = page.locator('label.option-card:has-text("Furniture")');
		await ((await furniture.count()) ? furniture.first() : page.locator('label.option-card').first()).click();
		await next(page);

		// Step 3 · Name, email, two add-ons.
		await page.fill('#store_name', demo.store);
		await page.fill('#store_email', demo.storeEmail);
		for (const name of ['Inventory and warehouses', 'Point of sale']) {
			const card = page.locator(`label.option-card:has(input[name="modules[]"]):has-text("${name}")`);
			if (await card.count()) await card.first().click();
		}
		await next(page);

		// Step 4 · The free subdomain (unique per run; shown as "demohome").
		await page.fill('#subdomain_input', runSubdomain);
		await page.waitForTimeout(800);
		await next(page);

		// Step 5 · Yearly, the popular plan.
		await page.click('button[data-cycle=yearly]');
		const popular = page.locator('label.plan-card:has(.plan-card__ribbon)');
		await ((await popular.count()) ? popular.first() : page.locator('label.plan-card').first()).click();
		await next(page);

		// Step 6 · Review: the staff version (no payment), then confirm.
		if (!(await page.locator('form[action*="confirm-store"]').count())) throw new Error('This is not the staff review (no "Confirm & create store").');
		await shot(page, 'staff-create-review.png', ['.flash-info', '.details-list li:nth-child(1)', 'form[action*="confirm-store"] button.btn-primary@right']);
		console.log('Creating the store (provisioning runs now; this can take a minute)...');
		await Promise.all([page.waitForURL('**/onboarding/confirmed', { timeout: 240000 }), page.locator('form[action*="confirm-store"] button.btn-primary').click()]);
		await page.waitForLoadState('networkidle');
		await shot(page, 'staff-create-done.png', ['.badge-primary', '.two-col .card', '.two-col .card:nth-child(2)', '.timeline']);
	}
} finally {
	await browser.close();
}

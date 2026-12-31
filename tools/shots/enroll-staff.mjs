// Screenshots of the Enroll team's screens (CG-B), taken from the LOCAL Enroll only.
//
//   npm run shots:enroll-staff -- --create-store     create the demo store, then the pictures
//   npm run shots:enroll-staff                       the pictures only
//   npm run shots:enroll-staff -- --explore          plain full-page pictures (no markers) in tools/shots/.explore
//   npm run shots:enroll-staff -- --review-only      the staff review picture only: the create steps up to Review, never confirmed
//   npm run shots:enroll-staff -- --addons           give the demo store its add-ons first (CR-09, CG-D), then the pictures
//   npm run shots:enroll-staff -- --addons-only      the add-ons only, no pictures
//   NO_PICTURES=1 npm run shots:enroll-staff -- --create-store --addons-only   remake the demo store and its add-ons, no pictures
//   ONLY=staff-modules npm run shots:enroll-staff    only the list and form pictures whose name contains the text (CR-39)
//   ONLY=staff-edit-basic npm run shots:enroll-staff only that Edit store tab's picture (CR-42); any staff-edit-<tab> works
//
// - Signs in as the local guide staff account (guide.staff@example.com, super-admin). The helper
//   enroll-helper.php gives it a NEW random password each run, passed only through a pipe: it is never
//   printed or saved. ENROLL_STAFF_EMAIL / ENROLL_STAFF_PASSWORD, if set, are used instead.
// - --create-store: "Create a store for a client" for the newest demo owner (from `npm run shots:enroll`),
//   with the guide's answers, then "Confirm & create store". No payment is taken. This provisions the store:
//   one empty folder in the S3 bucket the local Enroll is set to (CG-B: a private test bucket), a store
//   database on the local MySQL, and an attempt to add its address to the hosts file.
// - --addons: ticks Inventory and warehouses, Point of sale, (CG-D Q1 (a)) Procurement and suppliers and (CG-E Q1 (a))
//   Warehouse bins, Warranty, Integrations hub, Several stores, Email marketing and Shipping carriers, with
//   their features, on the demo store's Edit store -> Modules tab and saves that tab (no invoice; the store app
//   gets the modules with the next push, or Enroll's `bin/cake registry resync --store <uuid>`).
// - The tour only opens screens and tabs: it never presses a save, delete, retry or run button. Every filled field
//   on the Settings and Server Config tabs shows an example value in the picture, never the local value.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { demo, exampleValues, mark, localBase, outDir, shot as take, next, latestDemoOwner, ROOT } from './lib.mjs';

const EXPLORE = process.argv.includes('--explore');
const OUT = EXPLORE ? join(ROOT, 'tools', 'shots', '.explore') : outDir('enroll');
if (EXPLORE) mkdirSync(OUT, { recursive: true });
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
// NO_PICTURES=1: save no pictures (to remake the demo store without changing the team's pictures).
const shot = (page, name, marks = [], clip = null) => (process.env.NO_PICTURES ? Promise.resolve()
	: take(page, OUT, name, EXPLORE ? [] : marks, { clip: EXPLORE ? null : clip, swaps }));
const ONLY = process.env.ONLY || '';
const open = (page, path) => page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });

// Markers for the list and form screens (the default: the header's buttons and the first row).
const MARKS = {
	'staff-spinup.png': ['.data-table thead@corner', '.data-table tbody tr:first-child a:has(.fa-eye)@right'],
	'staff-trashed.png': ['.admin-page-header@corner', '.empty-state, .data-table@corner'],
	'staff-orphaned.png': ['.admin-page-header@corner', '.empty-state, .data-table@corner'],
	'staff-reports.png': ['.page-actions a@corner', '.admin-content .card@corner', '.admin-content form select@right'],
	'staff-report.png': ['.admin-content .card@corner', '.admin-content form button.btn-primary@right', 'a[href*="/download"]@corner', '.data-table thead@corner'],
	'staff-costs.png': ['.page-actions a.btn-primary@corner', '.admin-content .card@corner'],
	'staff-pages.png': ['.page-actions a.btn-primary@corner', '.data-table thead@corner', '.data-table tbody tr:first-child a:has(.fa-eye)@right'],
	// CR-09: real Transactions and Payment logs screens; "Create a store" on a client's row.
	'staff-transactions.png': ['.kpi-grid@corner', '.admin-content form[method=get]@corner', '.data-table thead@corner'],
	'staff-payment-logs.png': ['.kpi-grid@corner', '.admin-content form[method=get]@corner', '.data-table thead@corner, .empty-state@corner'],
	'staff-users.png': ['.page-actions a.btn-primary@corner', '.data-table thead@corner', '.data-table tbody tr:first-child a:has(.fa-pen)@corner', 'a[title^="Create a store"]@corner'],
};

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

	const REVIEW_ONLY = process.argv.includes('--review-only');
	if (process.argv.includes('--create-store') || REVIEW_ONLY) {
		await open(page, `/admin/stores/create-for/${helper('owner-key', owner)}`);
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

		// Step 2 · Package (store app CR-59): Online store.
		await page.locator('label.option-card:has(input[value="online-store"])').click();
		await next(page);

		// Step 3 · Furniture Store.
		const furniture = page.locator('label.option-card:has-text("Furniture")');
		await ((await furniture.count()) ? furniture.first() : page.locator('label.option-card').first()).click();
		await next(page);

		// Step 4 · Name, email, two add-ons.
		await page.fill('#store_name', demo.store);
		await page.fill('#store_email', demo.storeEmail);
		for (const name of ['Inventory and warehouses', 'Point of sale']) {
			const card = page.locator(`label.option-card:has(input[name="modules[]"]):has-text("${name}")`);
			if (await card.count()) await card.first().click();
		}
		await next(page);

		// Step 5 · The free subdomain (unique per run; shown as "demohome").
		await page.fill('#subdomain_input', runSubdomain);
		await page.waitForTimeout(800);
		await next(page);

		// Step 6 · Yearly, the popular plan.
		await page.click('button[data-cycle=yearly]');
		const popular = page.locator('label.plan-card:has(.plan-card__ribbon)');
		await ((await popular.count()) ? popular.first() : page.locator('label.plan-card').first()).click();
		await next(page);

		// Step 7 · Review: the staff version (no payment), then confirm.
		if (!(await page.locator('form[action*="confirm-store"]').count())) throw new Error('This is not the staff review (no "Confirm & create store").');
		await shot(page, 'staff-create-review.png', ['.flash-info', '.details-list li:nth-child(1)', 'form[action*="confirm-store"] button.btn-primary@right']);
		if (REVIEW_ONLY) {
			console.log('--review-only: stopped at the review; no store was created.');
			await browser.close();
			process.exit(0);
		}
		console.log('Creating the store (provisioning runs now; this can take a minute)...');
		await Promise.all([page.waitForURL('**/onboarding/confirmed', { timeout: 240000 }), page.locator('form[action*="confirm-store"] button.btn-primary').click()]);
		await page.waitForLoadState('networkidle');
		await shot(page, 'staff-create-done.png', ['.badge-primary', '.two-col .card', '.two-col .card:nth-child(2)', '.timeline']);
	}

	const ADDONS_ONLY = process.argv.includes('--addons-only');
	if (process.argv.includes('--addons') || ADDONS_ONLY) {
		// CR-09 (Q5 (a)): the demo store gets its two add-ons on the team's Edit store -> Modules tab,
		// with every feature of each, and no invoice. The only save this script presses outside --create-store.
		await open(page, `/admin/stores?user_id=${helper('owner-key', owner)}`);
		const edit = await page.locator('.data-table tbody tr:first-child a[href$="/edit"]').first().getAttribute('href');
		await open(page, edit);
		await page.click('a.tab-link[data-tab="modules"]');
		let added = 0;
		for (const name of ['Inventory and warehouses', 'Point of sale', 'Procurement and suppliers',
			// CG-E2 (CG-E Q1 (a)): the six add-ons the demo store didn't have.
			'Warehouse bins', 'Warranty', 'Integrations hub', 'Several stores', 'Email marketing', 'Shipping carriers',
			// 2026-12-30: the rest, so the remade demo store has every module (Furniture includes only the three core ones).
			'Catalog', 'Pricing', 'Discounts and coupons', 'Customers and B2B', 'Tax', 'Promotions and campaigns', 'Cart and checkout',
			'SEO, AI and answers', 'RAG Chatbot']) {
			const box = page.locator('.tab-panel.is-active label').filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) }).locator('input.module-check');
			if (!(await box.count())) throw new Error(`No module "${name}" on the Modules tab.`);
			if (!(await box.isChecked())) { await box.check(); added++; }
			// Its features: enabled and ticked, as the tab does when a module is ticked by hand.
			const id = await box.getAttribute('data-module-id');
			await page.evaluate((m) => document.querySelectorAll(`.feature-row[data-for-module="${m}"] input.feature-check`)
				.forEach((f) => { f.disabled = false; f.checked = true; }), id);
		}
		await Promise.all([page.waitForLoadState('networkidle'), page.locator('.tab-panel.is-active button.btn-primary:has-text("Save modules")').click()]);
		await page.waitForLoadState('networkidle');
		const msg = (await page.locator('.message').allTextContents()).map((t) => t.trim()).join(' | ');
		console.log(`Add-ons: ${added} added. ${msg}`);
		if (ADDONS_ONLY) {
			await browser.close();
			process.exit(0);
		}
	}

	// ---- The read-only tour of the staff screens ----
	const examples = {
		redis_host: 'redis.example.internal', host: 'smtp.example.com', username: 'mailer@example.com',
		from_address: 'hello@yourplatform.example', from_name: 'Your Platform', key_id: 'rzp_live_EXAMPLE', key: 'AKIAEXAMPLEKEY',
		region: 'ap-south-1', bucket: 'example-store-files', url: 'https://cdn.yourplatform.example', zone_id: 'example-zone-id',
		cname_target: 'stores.yourplatform.example', api_url: 'https://api.example.com', mcp_url: 'https://mcp.example.com',
		account_id: 'example-account', db_write_host: 'db.example.internal', base_domain: 'yourplatform.example',
		front_url: 'https://demohome.yourplatform.example', demo_url: 'https://demohome-demo.yourplatform.example',
		database: 'store_demohome', DB_WRITE_HOST: 'db.example.internal', DB_READ_HOST_1: 'db-read.example.internal',
		DB_READ_HOST_2: 'db-read-2.example.internal', APP_NAME: 'Demo Home & Living', APP_URL: 'https://demohome.yourplatform.example',
		BUCKET_FOLDER: 'demohome',
	};
	// Lists that show people keep only the demo rows: other local test accounts never appear in the guide.
	const demoRows = (table, keep) => page.evaluate(([sel, words]) => {
		document.querySelectorAll(`${sel} tbody tr`).forEach((r) => { if (!words.some((w) => r.textContent.includes(w))) r.remove(); });
	}, [table, keep]);
	const demoOnly = [owner, 'Demo Home', staff.email];
	// Every filled field in the open tab shows an example value (secrets stay as dots of an example text).
	const exampleFields = (panel) => page.evaluate(([sel, ex]) => {
		document.querySelectorAll(`${sel} input, ${sel} textarea`).forEach((i) => {
			if (['hidden', 'checkbox', 'radio', 'submit', 'button', 'number', 'file'].includes(i.type) || !i.value) return;
			const key = (i.name || '').replace(/^.*\[|\]$/g, '');
			i.value = i.type === 'password' ? 'example-secret' : ex[i.name] ?? ex[key] ?? (i.type === 'email' ? 'name@example.com' : i.type === 'url' ? 'https://example.com' : 'example');
		});
	}, [panel, examples]);
	const tab = async (name) => {
		await page.click(`a.tab-link[data-tab="${name}"]`);
		await page.waitForTimeout(300);
	};
	const header = '.admin-page-header';
	const firstRow = '.data-table tbody tr:first-child';

	// With ONLY set, the sign-in, dashboard and store screens are skipped (CR-39).
	// CR-42: ONLY=staff-edit-<tab> walks to the demo store's Edit store page and takes that tab only.
	const EDIT_ONLY = ONLY.startsWith('staff-edit-');
	if (!ONLY || EDIT_ONLY) {
		if (!ONLY) {
			await page.context().clearCookies();
			await open(page, '/admin/login');
			await shot(page, 'staff-login.png', ['input[name=email]', 'input[name=password]', 'form button.btn-primary']);
			await page.fill('input[name=email]', staff.email);
			await page.fill('input[name=password]', staff.password);
			await next(page);

			await open(page, '/admin/dashboard');
			await demoRows('.data-table', ['Demo Home']);
			await shot(page, 'staff-dashboard.png', ['.admin-nav-group@right', '.kpi-grid@corner', '.two-col .card@corner', 'a[href*="export"]@corner']);
		}

		// Stores, for the demo owner only (the list filter), then the demo store itself.
		await open(page, `/admin/stores?user_id=${helper('owner-key', owner)}`);
		if (!ONLY) await shot(page, 'staff-stores.png', ['.page-actions@corner', '.admin-content .card@corner', firstRow + '@corner', firstRow + ' a[href$="/edit"]@right']);
		await Promise.all([page.waitForLoadState('networkidle'), page.locator(`${firstRow} a:has(.fa-eye)`).first().click()]);
		await page.waitForLoadState('networkidle');
		if (!ONLY) await shot(page, 'staff-store.png', [header + ' .page-actions@corner', '.kpi-grid@corner', '.details-list@corner', '.card.mb-3 .card-body@corner']);
		await Promise.all([page.waitForLoadState('networkidle'), page.locator('a:has(.fa-pen)').first().click()]);
		await page.waitForLoadState('networkidle');
		for (const t of ['basic', 'plan', 'modules', 'domains', 'tenant', 'pipeline', 'store-admins', 'store-roles', 'store-jobs']) {
			if (!(await page.locator(`a.tab-link[data-tab="${t}"]`).count())) continue;
			if (EDIT_ONLY && !`staff-edit-${t}.png`.includes(ONLY)) continue;
			await tab(t);
			if (t === 'tenant') await exampleFields(".tab-panel.is-active");
			const tabMark = `a.tab-link[data-tab="${t}"]@corner`;
			const byText = async (text, id) => {
				const el = page.locator('.tab-panel.is-active').getByText(text, { exact: true }).first();
				if (await el.count()) await el.evaluate((e, v) => e.closest('a, button, th, td, h3, label, div')?.setAttribute('data-cg', v), id);
			};
			let marks = [tabMark, '.tab-panel.is-active form', '.tab-panel.is-active button.btn-primary@right'];
			if (t === 'basic') {
				// CR-42: the Demo / Maintenance flags get their own marker, before Save.
				marks = [tabMark, '.tab-panel.is-active form', '.tab-panel.is-active label:has(#is_demo)@right', '.tab-panel.is-active button.btn-primary@right'];
			} else if (t === 'domains') {
				await byText('Add live domain', 'a'); await byText('Edit domain', 'b'); await byText('Deactivate', 'c');
				marks = [tabMark, '[data-cg="a"]@corner', '.tab-panel.is-active .badge@corner', '[data-cg="b"]', '[data-cg="c"]@corner'];
			} else if (t === 'store-jobs') {
				await byText('Run all jobs', 'a');
				marks = [tabMark, '[data-cg="a"]@right', '.tab-panel.is-active .data-table thead@corner', '.tab-panel.is-active .data-table tbody tr:first-child button@corner'];
			} else if (t === 'store-admins' || t === 'store-roles') {
				marks = [tabMark, '.tab-panel.is-active table@corner', '.tab-panel.is-active form:last-of-type button.btn-primary@right'];
			}
			if (t === 'store-roles') {
				// The permission list is very long: the picture shows the window only.
				marks = [tabMark, '.tab-panel.is-active table@corner', '.tab-panel.is-active input[type=text]'];
				await exampleValues(page, swaps); await mark(page, marks);
				await page.screenshot({ path: join(OUT, 'staff-edit-store-roles.png') });
				await page.evaluate(() => document.querySelectorAll('.cg-mark').forEach((n) => n.remove()));
				console.log('saved staff-edit-store-roles.png');
				continue;
			}
			await shot(page, `staff-edit-${t}.png`, marks);
		}
	}

	for (const [path, name] of [
		['/admin/spinup', 'staff-spinup.png'], ['/admin/stores/trashed', 'staff-trashed.png'], ['/admin/tenants/orphaned', 'staff-orphaned.png'],
		['/admin/store-types', 'staff-store-types.png'], ['/admin/store-types/create', 'staff-store-type-form.png'],
		['/admin/modules', 'staff-modules.png'], ['/admin/modules/create', 'staff-module-form.png'],
		['/admin/features', 'staff-features.png'], ['/admin/plan-types', 'staff-plan-types.png'],
		['/admin/plans', 'staff-plans.png'], ['/admin/plans/create', 'staff-plan-form.png'],
		['/admin/reports', 'staff-reports.png'], ['/admin/reports/revenue?preset=this_year&grain=month', 'staff-report.png'],
		['/admin/reports/costs', 'staff-costs.png'], ['/admin/reports/costs/add', 'staff-cost-form.png'],
		['/admin/transactions', 'staff-transactions.png'], ['/admin/payment-logs', 'staff-payment-logs.png'],
		['/admin/pages', 'staff-pages.png'], ['/admin/pages/create', 'staff-page-form.png'],
		['/admin/tooltips', 'staff-tooltips.png'], ['/admin/questions', 'staff-questions.png'], ['/admin/questions/create', 'staff-question-form.png'],
		['/admin/roles', 'staff-roles.png'], ['/admin/roles/create', 'staff-role-form.png'],
		['/admin/users', 'staff-users.png'], ['/admin/users/create', 'staff-user-form.png'],
	]) {
		if (ONLY && !name.includes(ONLY)) continue;
		await open(page, path);
		if (/spinup|trashed|users$/.test(path)) await demoRows('.data-table', demoOnly);
		// Every store's invoices and payment calls: only the demo store's rows stay.
		if (/transactions|payment-logs/.test(path)) await demoRows('.data-table', ['Demo Home']);
		const isForm = /-form\.png$/.test(name);
		const marks = MARKS[name] ?? (isForm
			? ['.admin-content form label', '.admin-content form button.btn-primary@corner']
			: ['.page-actions a.btn-primary@corner', '.data-table thead@corner', firstRow + ' a:has(.fa-pen)@corner']);
		await shot(page, name, marks);
	}

	if (!ONLY) {
		await open(page, '/admin/settings');
		for (const t of ['profile', 'password', 'cache', 'mail', 'razorpay', 's3', 'cloudflare', 'sso', 'provisioning']) {
			if (!(await page.locator(`a.tab-link[data-tab="${t}"]`).count())) continue;
			await tab(t);
			if (!['profile', 'password'].includes(t)) await exampleFields(".tab-panel.is-active");
			await shot(page, `staff-settings-${t}.png`, [`a.tab-link[data-tab="${t}"]@corner`, `.tab-panel.is-active form`, `.tab-panel.is-active button.btn-primary@right`]);
		}
	}
} finally {
	await browser.close();
}

// Screenshots of Enroll's sign-up (CG-A), taken from the LOCAL Enroll only.
//
//   npm run shots:enroll            (ENROLL_URL defaults to http://enrollnow.local)
//
// - Signs up a demo owner ("Asha Demo") with a new example.com address each run, reads the
//   verification code from the local Enroll log, then walks steps 1–6 with demo answers.
// - Stops at "Review & pay": it never opens the payment window (Step 7 is taken in CG-B through
//   the staff "create on behalf of a client" path, which needs no payment).
// - Every picture shows the example record from the guide; the run's unique address and
//   subdomain are replaced with the example values before each picture.
// - Leaves one demo user and its unfinished sign-up in the local Enroll database.
import { chromium } from 'playwright';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, '..', '..', 'src', 'assets', 'shots', 'enroll');
const BASE = (process.env.ENROLL_URL || 'http://enrollnow.local').replace(/\/$/, '');
const LOGS = process.env.ENROLL_LOGS || join(here, '..', '..', '..', 'onboardai-cake', 'logs');
if (!/^https?:\/\/[^/]*(localhost|127\.0\.0\.1|\.local|\.test)(:\d+)?$/.test(BASE)) {
	throw new Error(`Refusing to run against ${BASE}: screenshots are taken from a local Enroll only.`);
}
mkdirSync(OUT, { recursive: true });

const run = Date.now().toString(36);
const demo = {
	first: 'Asha',
	last: 'Demo',
	email: 'asha.owner@example.com',
	runEmail: `asha.owner+${run}@example.com`,
	phone: '+91 98765 43210',
	password: 'Demo-guide-2026!',
	store: 'Demo Home & Living',
	storeEmail: 'hello@demohome.example.com',
	subdomain: 'demohome',
	runSubdomain: `demohome-${run}`,
};

/** Numbered amber markers on the page, matching the guide's numbered list. */
async function mark(page, selectors) {
	await page.evaluate((list) => {
		document.querySelectorAll('.cg-mark').forEach((n) => n.remove());
		list.forEach((entry, i) => {
			// "selector" (marker left of the element), "selector@corner" (on its top-left corner),
			// "selector@right" (right of it): chosen so the marker never covers text.
			const [sel, at = 'left'] = entry.split('@');
			const el = document.querySelector(sel);
			if (!el) return;
			const r = el.getBoundingClientRect();
			const m = document.createElement('div');
			m.className = 'cg-mark';
			m.textContent = String(i + 1);
			const middle = r.top + window.scrollY + Math.min(r.height / 2, 22) - 14;
			const left = at === 'right' ? r.right + window.scrollX + 10 : at === 'corner' ? r.left + window.scrollX - 12 : r.left + window.scrollX - 38;
			const top = at === 'corner' ? r.top + window.scrollY - 12 : middle;
			Object.assign(m.style, {
				position: 'absolute', left: `${Math.max(4, left)}px`, top: `${Math.max(4, top)}px`,
				width: '28px', height: '28px', borderRadius: '50%', background: '#f59e0b', color: '#1f2937',
				font: '700 15px/28px system-ui, sans-serif', textAlign: 'center', zIndex: 99999,
				boxShadow: '0 0 0 3px #fff, 0 2px 6px rgba(0,0,0,.35)', pointerEvents: 'none',
			});
			document.body.appendChild(m);
		});
	}, selectors);
}

/** The platform's address as readers should see it (never the local development host). */
const PLATFORM = 'yourplatform.example';

/** Show the guide's example values instead of this run's unique ones, and hide local tools. */
async function exampleValues(page) {
	await page.evaluate(([runEmail, email, runSub, sub, platform]) => {
		document.querySelectorAll('[id^="__debug_kit"], .debug-kit-toolbar, iframe[src*="debug-kit"], iframe[src*="debug_kit"]').forEach((n) => n.remove());
		document.querySelectorAll('#subdomain_status, #domain_status').forEach((n) => { n.textContent = ''; n.className = 'form-hint'; });
		const local = /[a-z0-9.-]*(shopify|enrollnow)\.local/gi;
		const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
		for (let n = walk.nextNode(); n; n = walk.nextNode()) {
			n.nodeValue = n.nodeValue.split(runEmail).join(email).split(runSub).join(sub).replace(local, (m) => (m.startsWith('.') ? '.' : '') + platform);
		}
		document.querySelectorAll('input').forEach((i) => {
			if (i.value === runEmail) i.value = email;
			if (i.value === runSub) i.value = sub;
		});
	}, [demo.runEmail, demo.email, demo.runSubdomain, demo.subdomain, PLATFORM]);
}

async function shot(page, name, marks = [], clip = null) {
	await exampleValues(page);
	await mark(page, marks);
	if (clip) {
		// Only the part that matters (a small form in the middle of an empty page), with a margin for the markers.
		const box = await page.locator(clip).first().boundingBox();
		const pad = 48;
		await page.screenshot({ path: join(OUT, name), clip: { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: box.width + pad * 2, height: box.height + pad * 2 } });
	} else {
		await page.screenshot({ path: join(OUT, name), fullPage: true });
	}
	await page.evaluate(() => document.querySelectorAll('.cg-mark').forEach((n) => n.remove()));
	console.log('saved', name);
}

async function next(page) {
	await Promise.all([page.waitForLoadState('load'), page.locator('form button.btn-primary').last().click()]);
	await page.waitForLoadState('networkidle');
}

function latestCode(email) {
	for (const file of ['debug.log', 'cli-debug.log']) {
		const p = join(LOGS, file);
		if (!existsSync(p)) continue;
		const found = [...readFileSync(p, 'utf8').matchAll(new RegExp(`OTP for user ${email.replace(/[.+]/g, '\\$&')}: (\\d{6})`, 'g'))];
		if (found.length) return found[found.length - 1][1];
	}
	throw new Error(`No verification code for ${email} in ${LOGS} (is Enroll logging at info level?)`);
}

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
	await shot(page, 'signup-01-account.png', ['#first_name', 'input[name=email]', 'input[name=phone]', 'input[name=password]', 'form button.btn-primary@corner'], '.card');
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

	// Step 2 · Store type: Furniture Store (or the first type).
	const furniture = page.locator('label.option-card:has-text("Furniture")');
	await ((await furniture.count()) ? furniture.first() : page.locator('label.option-card').first()).click();
	await shot(page, 'signup-04-store-type.png', ['.option-card__title', '.option-card .eyebrow', '.option-card ul + .eyebrow', '.onb-actions .btn-primary@right']);
	await next(page);

	// Step 3 · Store setup: name, email and the first add-on.
	await page.fill('#store_name', demo.store);
	await page.fill('#store_email', demo.storeEmail);
	for (const name of ['Inventory and warehouses', 'Point of sale']) {
		const card = page.locator(`label.option-card:has(input[name="modules[]"]):has-text("${name}")`);
		if (await card.count()) await card.first().click();
	}
	await shot(page, 'signup-05-store-setup.png', ['#store_name', '#store_email', 'div.option-card.is-selected', 'label.option-card:has(input[name="modules[]"])']);
	await next(page);

	// Step 4 · Domain: the free subdomain.
	await page.fill('#subdomain_input', demo.subdomain);
	await page.waitForTimeout(800);
	await shot(page, 'signup-06-domain.png', ['label.option-card', '.option-cards-grid label.option-card:nth-child(2)@corner', '#subdomain_input']);
	await page.fill('#subdomain_input', demo.runSubdomain);
	await page.waitForTimeout(800);
	await next(page);

	// Step 5 · Plan: yearly, the popular plan (or the first).
	await page.click('button[data-cycle=yearly]');
	const popular = page.locator('label.plan-card:has(.plan-card__ribbon)');
	await ((await popular.count()) ? popular.first() : page.locator('label.plan-card').first()).click();
	await shot(page, 'signup-07-plan.png', ['.billing-toggle', 'label.plan-card.is-selected', '.onb-actions .btn-primary@right']);
	await next(page);

	// Step 6 · Review & pay: the summary only. The payment button is never selected.
	await shot(page, 'signup-08-review.png', ['.details-list li:nth-child(1)', '.details-list li:nth-child(2)', '.details-list li:last-child', '.onb-actions .btn-primary@right']);
} finally {
	await browser.close();
}

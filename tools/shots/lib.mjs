// Shared helpers of the screenshot scripts. They run against the LOCAL apps only.
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(here, '..', '..');

/** The local Enroll address; refuses anything that is not a local host. */
export function localBase(envName, fallback) {
	const base = (process.env[envName] || fallback).replace(/\/$/, '');
	if (!/^https?:\/\/[^/]*(localhost|127\.0\.0\.1|\.local|\.test)(:\d+)?$/.test(base)) {
		throw new Error(`Refusing to run against ${base}: screenshots are taken from local apps only.`);
	}
	return base;
}

/** The folder a script saves its pictures in (under src/assets/shots/). */
export function outDir(name) {
	const out = join(ROOT, 'src', 'assets', 'shots', name);
	mkdirSync(out, { recursive: true });
	return out;
}

export const LOGS = process.env.ENROLL_LOGS || join(ROOT, '..', 'onboardai-cake', 'logs');

/** The demo record every picture shows. */
export const demo = {
	first: 'Asha',
	last: 'Demo',
	email: 'asha.owner@example.com',
	phone: '+91 98765 43210',
	password: 'Demo-guide-2026!',
	store: 'Demo Home & Living',
	storeEmail: 'hello@demohome.example.com',
	subdomain: 'demohome',
};

/** The platform's address as readers should see it (never the local development host). */
export const PLATFORM = 'yourplatform.example';

/** Numbered amber markers on the page, matching the guide's numbered list. */
export async function mark(page, selectors) {
	await page.evaluate((list) => {
		document.querySelectorAll('.cg-mark').forEach((n) => n.remove());
		list.forEach((entry, i) => {
			// "selector" (marker left of the element), "selector@corner" (on its top-left corner),
			// "selector@right" (right of it): chosen so the marker never covers text.
			const [sel, at = 'left'] = entry.split('@');
			let el = null;
			try { el = document.querySelector(sel); } catch { el = null; } // a bad selector skips its marker only
			if (!el) return;
			const r = el.getBoundingClientRect();
			if (!r.width && !r.height) return; // hidden (another tab): no marker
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

/**
 * Show the guide's example values instead of a run's unique ones, and hide local tools.
 * `swaps` is a list of [run value, example value].
 */
export async function exampleValues(page, swaps = []) {
	await page.evaluate(([pairs, platform]) => {
		document.querySelectorAll('[id^="__debug_kit"], .debug-kit-toolbar, iframe[src*="debug-kit"], iframe[src*="debug_kit"]').forEach((n) => n.remove());
		document.querySelectorAll('#subdomain_status, #domain_status').forEach((n) => { n.textContent = ''; n.className = 'form-hint'; });
		// Only the local host part changes: demohome.shopify.local -> demohome.yourplatform.example.
		const local = /\b(shopify|enrollnow|saleswim)\.local\b/gi;
		const swap = (s) => pairs.reduce((acc, [from, to]) => (from ? acc.split(from).join(to) : acc), s);
		const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
		for (let n = walk.nextNode(); n; n = walk.nextNode()) {
			n.nodeValue = swap(n.nodeValue).replace(local, platform);
		}
		document.querySelectorAll('input').forEach((i) => { if (i.type !== 'hidden' && i.type !== 'password') i.value = swap(i.value); });
	}, [swaps, PLATFORM]);
}

/** One picture: full page, or cropped to `clip` (a small form in an empty page) with room for the markers. */
export async function shot(page, out, name, marks = [], { clip = null, swaps = [] } = {}) {
	await exampleValues(page, swaps);
	await mark(page, marks);
	if (clip) {
		const box = await page.locator(clip).first().boundingBox();
		const pad = 48;
		await page.screenshot({ path: join(out, name), clip: { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: box.width + pad * 2, height: box.height + pad * 2 } });
	} else {
		await page.screenshot({ path: join(out, name), fullPage: true });
	}
	await page.evaluate(() => document.querySelectorAll('.cg-mark').forEach((n) => n.remove()));
	console.log('saved', name);
}

/** Select a page's main (last primary) form button and wait for the next page. */
export async function next(page) {
	await Promise.all([page.waitForLoadState('load'), page.locator('form button.btn-primary').last().click()]);
	await page.waitForLoadState('networkidle');
}

function logText() {
	return ['debug.log', 'cli-debug.log'].map((f) => join(LOGS, f)).filter(existsSync).map((p) => readFileSync(p, 'utf8')).join('\n');
}

/** The latest verification code Enroll logged for an address (local Enroll logs codes at info level). */
export function latestCode(email) {
	const found = [...logText().matchAll(new RegExp(`OTP for user ${email.replace(/[.+]/g, '\\$&')}: (\\d{6})`, 'g'))];
	if (!found.length) throw new Error(`No verification code for ${email} in ${LOGS} (is Enroll logging at info level?)`);
	return found[found.length - 1][1];
}

/** The newest demo owner a sign-up run created (asha.owner+<run>@example.com), or null. */
export function latestDemoOwner() {
	const found = [...logText().matchAll(/OTP for user (asha\.owner\+[a-z0-9]+@example\.com)/g)];
	return found.length ? found[found.length - 1][1] : null;
}

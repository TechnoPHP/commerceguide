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

/**
 * Numbered amber markers on the page, matching the guide's numbered list.
 *
 * Each entry is "selector", "selector{words}" (the first visible match whose words start so; a "$"
 * after it takes the last match instead, such as the bottom row of a list) and an
 * optional "@spot": left (default), right, corner (its top-left corner), inside (just inside its left
 * edge), after (just past its words), before (just ahead of them: a right-aligned column), below, above. The asked-for spot is tried first; if the marker
 * would cover any words, a form field or another marker there, the other spots are tried in turn,
 * so a marker never hides what the picture shows. Returns the entries that found nothing.
 */
export async function mark(page, selectors) {
	return page.evaluate((list) => {
		document.querySelectorAll('.cg-mark').forEach((n) => n.remove());
		const SIZE = 28;
		const sx = window.scrollX, sy = window.scrollY;
		const shown = (b) => b.width > 0 && b.height > 0;
		// What a marker must not cover, in page coordinates: every line of words and every form field.
		const blocked = [];
		const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
		for (let n = walk.nextNode(); n; n = walk.nextNode()) {
			if (!n.nodeValue.trim()) continue;
			const range = document.createRange();
			range.selectNodeContents(n);
			for (const b of range.getClientRects()) if (shown(b)) blocked.push([b.left + sx, b.top + sy, b.right + sx, b.bottom + sy]);
		}
		document.querySelectorAll('input:not([type=hidden]), select, textarea').forEach((f) => {
			const b = f.getBoundingClientRect();
			if (shown(b)) blocked.push([b.left + sx, b.top + sy, b.right + sx, b.bottom + sy]);
		});
		const pageWidth = document.documentElement.clientWidth;
		const free = ([x, y]) => x >= 2 && y >= 2 && x + SIZE <= pageWidth - 2
			&& !blocked.some(([l, t, r, b]) => x < r + 2 && x + SIZE > l - 2 && y < b + 2 && y + SIZE > t - 2);
		const missing = [];
		list.forEach((entry, i) => {
			const [whole, asked = 'left'] = entry.split('@');
			const [, sel, words, last] = whole.match(/^(.*?)(?:\{(.+)\})?(\$)?$/);
			let el = null;
			try {
				const hits = [...document.querySelectorAll(sel)].filter((n) => shown(n.getBoundingClientRect())
					&& (!words || (n.innerText || n.value || '').replace(/\s+/g, ' ').trim().toLowerCase().startsWith(words.toLowerCase())));
				el = (last ? hits.at(-1) : hits[0]) ?? null;
			} catch { el = null; } // a bad selector skips its marker only
			if (!el) { missing.push(`${i + 1} ${entry}`); return; } // not there, or hidden (another tab)
			const b = el.getBoundingClientRect();
			const r = { left: b.left + sx, top: b.top + sy, right: b.right + sx, bottom: b.bottom + sy, width: b.width, height: b.height };
			const range = document.createRange();
			range.selectNodeContents(el);
			const wordsBox = range.getBoundingClientRect();
			const wordsEnd = (wordsBox.right || b.right) + sx;
			const wordsStart = (wordsBox.width ? wordsBox.left : b.left) + sx;
			const middle = r.top + Math.min(r.height / 2, 22) - SIZE / 2;
			const spots = {
				left: [r.left - SIZE - 10, middle],
				right: [r.right + 10, middle],
				after: [wordsEnd + 8, middle],
				before: [wordsStart - SIZE - 6, middle],
				corner: [r.left - 12, r.top - 12],
				inside: [r.left + 6, middle],
				below: [r.left + Math.min(r.width / 2, 40) - SIZE / 2, r.bottom + 4],
				above: [r.left + Math.min(r.width / 2, 40) - SIZE / 2, r.top - SIZE - 4],
			};
			const order = [asked, ...Object.keys(spots).filter((k) => k !== asked)];
			let at = spots[order.find((k) => spots[k] && free(spots[k]))];
			// No spot next to it is free (a packed row): the nearest free place around the asked spot.
			const start = spots[asked] ?? spots.left;
			for (let d = 8; !at && d <= 96; d += 8) {
				for (const [dx, dy] of [[0, -d], [0, d], [-d, 0], [d, 0], [-d, -d], [d, -d], [-d, d], [d, d]]) {
					if (free([start[0] + dx, start[1] + dy])) { at = [start[0] + dx, start[1] + dy]; break; }
				}
			}
			at ??= start;
			const [x, y] = [Math.max(4, at[0]), Math.max(4, at[1])];
			blocked.push([x, y, x + SIZE, y + SIZE]);
			const m = document.createElement('div');
			m.className = 'cg-mark';
			m.textContent = String(i + 1);
			Object.assign(m.style, {
				position: 'absolute', left: `${x}px`, top: `${y}px`,
				width: `${SIZE}px`, height: `${SIZE}px`, borderRadius: '50%', background: '#f59e0b', color: '#1f2937',
				font: '700 15px/28px system-ui, sans-serif', textAlign: 'center', zIndex: 99999,
				boxShadow: '0 0 0 3px #fff, 0 2px 6px rgba(0,0,0,.35)', pointerEvents: 'none',
			});
			document.body.appendChild(m);
		});
		return missing;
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
		// CG-D: the platform's address as a real store shows it (https), and a secret in an address
		// (?token=…, &key=…) as an example value.
		const secure = new RegExp(`http://([a-z0-9.-]+\\.${platform.replace('.', '\\.')})`, 'gi');
		const secret = /([?&](?:token|key|secret)=)[A-Za-z0-9_-]{12,}/gi;
		// CG-E2: the start of a store API key (the admin shows it to tell keys apart) as an example.
		const apiKey = /\bsk_[A-Za-z0-9]{4,}/g;
		const swap = (s) => pairs.reduce((acc, [from, to]) => (from ? acc.split(from).join(to) : acc), s)
			.replace(local, platform).replace(secure, 'https://$1').replace(secret, '$1example-secret-key').replace(apiKey, 'sk_Ex4mple7');
		const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
		for (let n = walk.nextNode(); n; n = walk.nextNode()) {
			n.nodeValue = swap(n.nodeValue);
		}
		document.querySelectorAll('input').forEach((i) => { if (i.type !== 'hidden' && i.type !== 'password') i.value = swap(i.value); });
	}, [swaps, PLATFORM]);
}

/** One picture: full page, or cropped to `clip` (a small form in an empty page) with room for the markers. */
export async function shot(page, out, name, marks = [], { clip = null, swaps = [], maxHeight = 0 } = {}) {
	await exampleValues(page, swaps);
	const missing = await mark(page, marks);
	if (missing.length) console.warn(`${name}: no element for marker ${missing.join(', ')}`);
	if (clip) {
		const box = await page.locator(clip).first().boundingBox();
		const pad = 48;
		await page.screenshot({ path: join(out, name), clip: { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: box.width + pad * 2, height: box.height + pad * 2 } });
	} else if (maxHeight) {
		// A very long page: its top part only (the rest repeats the same kind of rows).
		const [width, height] = await page.evaluate(() => [document.documentElement.clientWidth, document.documentElement.scrollHeight]);
		await page.screenshot({ path: join(out, name), fullPage: true, clip: { x: 0, y: 0, width, height: Math.min(height, maxHeight) } });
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

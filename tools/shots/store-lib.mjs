// Helpers for the store admin's screenshot scripts (CG-C). LOCAL store app only.
//
// - The demo store's address is mapped to 127.0.0.1 inside the browser (Chromium's host-resolver
//   rule), so no hosts-file entry is needed.
// - The owner gets in through the store's own emails, read from the store app's local mail folder
//   (MAIL_TRANSPORT=file): the invitation on the first run, a password reset afterwards. Each run
//   sets a new random password that is never printed or saved, and the links are never printed.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { chromium } from 'playwright';
import { ROOT, localBase, demo } from './lib.mjs';

export const STORE_HOST = process.env.STORE_HOST || 'demohome-my2xxdq4.shopify.local';
export const STORE = localBase('STORE_URL', `http://${STORE_HOST}`);
export const MAIL = process.env.STORE_MAIL || join(ROOT, '..', 'shopify', 'tmp', 'mail');
/** The demo owner's sign-in address in the store (pictures show demo.email). */
export const OWNER = process.env.STORE_OWNER || `asha.owner+${STORE_HOST.match(/demohome-([a-z0-9]+)\./)?.[1] ?? 'demo'}@example.com`;
/** What pictures show instead of this run's unique values. */
export const storeSwaps = [[OWNER, demo.email], [STORE_HOST.split('.')[0], demo.subdomain]];

/** A browser that reaches the demo store's host without a hosts-file entry. */
/** The pictures' browser window: the store's language and time zone (English (India), Asia/Kolkata). */
export const storeWindow = { viewport: { width: 1440, height: 900 }, locale: 'en-IN', timezoneId: 'Asia/Kolkata' };

export async function storeBrowser() {
	const host = new URL(STORE).hostname;
	// --lang: date fields follow the browser's own language (dd/mm/yyyy), not the page's.
	return chromium.launch({ args: [`--host-resolver-rules=MAP ${host} 127.0.0.1`, '--lang=en-IN'] });
}

/**
 * CG-D: the local store is plain http, a real store is always https. Browsers offer crypto.randomUUID only
 * on secure (https) pages, and some admin screens use it (the purchase order page fails without it). This
 * gives the screenshot page what an https page has, from the browser's own random numbers.
 */
export async function asOnHttps(context) {
	await context.addInitScript(() => {
		if (globalThis.crypto && typeof globalThis.crypto.randomUUID !== 'function') {
			globalThis.crypto.randomUUID = () => {
				const b = globalThis.crypto.getRandomValues(new Uint8Array(16));
				b[6] = (b[6] & 0x0f) | 0x40;
				b[8] = (b[8] & 0x3f) | 0x80;
				const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
				return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
			};
		}
	});
	return context;
}

/** A strong random password for this run only (never printed or saved). */
export function oneRunPassword() {
	return `Cg-${randomBytes(18).toString('base64url')}-9a`;
}

/** The newest store email to the owner with a link to `page` (accept-invitation / reset-password), sent after `since`. */
export function latestLink(page, since = 0) {
	const files = readdirSync(MAIL).filter((f) => f.endsWith('.eml'))
		.map((f) => ({ f, t: statSync(join(MAIL, f)).mtimeMs }))
		.filter((x) => x.t >= since)
		.sort((a, b) => b.t - a.t);
	const pattern = new RegExp(`https?://[^\\s"'<>]+/admin/${page}#token=[A-Za-z0-9_-]+`);
	for (const { f } of files) {
		const text = readFileSync(join(MAIL, f), 'utf8');
		const to = text.match(/^To: (.*)$/m)?.[1] ?? '';
		if (!to.includes(OWNER)) continue;
		const link = text.match(pattern)?.[0];
		if (link) return link;
	}
	return null;
}

/** Waits for an email the store sends (the reset link), up to 20 s. */
async function waitForLink(page, since) {
	for (let i = 0; i < 40; i++) {
		const link = latestLink(page, since);
		if (link) return link;
		await new Promise((r) => setTimeout(r, 500));
	}
	throw new Error(`No ${page} email for the demo owner arrived in ${MAIL}. The store sends at most 3 reset emails an hour to one address (and stays silent after that): try again within the hour's limit.`);
}

/**
 * Sets a new password through a link page (accept-invitation or reset-password).
 * `before(page)` runs with the form filled in (to take its picture); returns the success text, or null.
 */
async function setPasswordAt(page, link, password, before = null) {
	if (!link.startsWith(STORE)) throw new Error('The email link is not the local demo store.');
	await page.goto(link, { waitUntil: 'networkidle' });
	const name = page.locator('input[autocomplete=name]');
	if (await name.count()) await name.fill(`${demo.first} ${demo.last}`);
	const fields = page.locator('input[type=password]');
	await fields.nth(0).fill(password);
	await fields.nth(1).fill(password);
	if (before) await before(page);
	await page.locator('form button[type=submit]').click();
	const outcome = await Promise.race([
		page.locator('.alert-success').waitFor({ timeout: 10000 }).then(() => 'ok'),
		page.locator('.alert-danger').waitFor({ timeout: 10000 }).then(() => 'refused'),
	]).catch(() => 'refused');
	return outcome === 'ok' ? (await page.locator('.alert-success').innerText()) : null;
}

/**
 * Gets the owner in with a new random password and signs in. On the first run through the invitation
 * (`hooks.invitation(page)` runs with its form filled in, `hooks.invited(page)` after it worked),
 * afterwards through a password reset. Returns the signed-in page.
 */
export async function signInOwner(page, hooks = {}) {
	// Store app CR-51: the owner's store admin password is their Enroll password (the demo password),
	// so a store made by Enroll lets the owner in with it; no email is needed. Tried first, unless hooks
	// ask for the invitation or reset screens.
	if (!hooks.invitation && !hooks.invited && !hooks.reset && await tryPassword(page, demo.password)) return page;
	const password = oneRunPassword();
	let ready = false;
	const invitation = latestLink('accept-invitation');
	if (invitation) {
		ready = (await setPasswordAt(page, invitation, password, hooks.invitation)) !== null;
		if (ready && hooks.invited) await hooks.invited(page);
	}
	if (!ready) {
		// The invitation was used already: a reset email, as an owner who forgot their password does it.
		const since = Date.now() - 1000;
		await page.goto(`${STORE}/admin/forgot-password`, { waitUntil: 'networkidle' });
		await page.locator('input[type=email]').fill(OWNER);
		await page.locator('form button[type=submit]').click();
		await page.locator('.alert-success').waitFor({ timeout: 10000 });
		const link = await waitForLink('reset-password', since);
		ready = (await setPasswordAt(page, link, password, hooks.reset)) !== null;
		if (!ready) throw new Error('The store refused the new password from the reset email.');
	}
	await page.goto(`${STORE}/admin/login`, { waitUntil: 'networkidle' });
	await page.locator('input[type=email]').fill(OWNER);
	await page.locator('input[type=password]').fill(password);
	await page.locator('form button[type=submit]').click();
	await page.waitForURL((u) => !/\/admin\/(login|two-step)/.test(u.pathname), { timeout: 15000 });
	await page.waitForLoadState('networkidle');
	return page;
}

/** Signs in with this password; true when the store admin opened. */
async function tryPassword(page, password) {
	await page.goto(`${STORE}/admin/login`, { waitUntil: 'networkidle' });
	await page.locator('input[type=email]').fill(OWNER);
	await page.locator('input[type=password]').fill(password);
	await page.locator('form button[type=submit]').click();
	try {
		await page.waitForURL((u) => !/\/admin\/(login|two-step)/.test(u.pathname), { timeout: 8000 });
	} catch {
		return false;
	}
	await page.waitForLoadState('networkidle');
	return true;
}

/** Waits until a screen has loaded: no loading placeholders left, no requests running. */
export async function settled(page) {
	await page.waitForLoadState('networkidle');
	await page.waitForFunction(() => document.querySelectorAll('.adm-skeleton').length === 0, null, { timeout: 30000 });
	await page.waitForTimeout(300);
}

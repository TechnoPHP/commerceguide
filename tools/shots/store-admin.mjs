// Screenshots of the store's admin (CG-C), taken from the LOCAL demo store only.
//
//   npm run shots:store                 every screen
//   npm run shots:store -- --only=sales  only screens whose name starts with "sales"
//
// - Signs in once per run as the demo owner (store-lib.mjs: a reset email from the local mail folder,
//   a random password never printed or saved). The store sends at most 3 reset emails an hour.
// - Only opens screens by their address, follows links to a record, and clicks tabs (role=tab).
//   It never presses save, delete, refund, ship, send or any other button: nothing is changed.
// - Pictures show demohome.yourplatform.example and asha.owner@example.com (lib.mjs example values).
import { outDir, shot as take } from './lib.mjs';
import { STORE, storeSwaps, storeBrowser, signInOwner, settled } from './store-lib.mjs';

const OUT = outDir('store');
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7) ?? '';
const shot = (page, name, marks = []) => take(page, OUT, name, marks, { swaps: storeSwaps });
const A = '/admin';

/**
 * Each screen: [picture name, address, markers]; an address that is a function finds a record's
 * address on the page it returns from (the list's first matching link).
 */
const firstLink = (list, pattern) => async (page) => {
	await open(page, list);
	const hrefs = await page.locator('main a[href]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
	const href = hrefs.find((h) => new RegExp(pattern).test(h ?? ''));
	if (!href) throw new Error(`No record link like ${pattern} on ${list}`);
	return href;
};
const uuid = '[0-9a-f-]{32,36}$';

const screens = [
	['home-dashboard', `${A}`],
	['home-modules', `${A}/modules`],
	['home-system', `${A}/system`],

	['catalog-products', `${A}/catalog/products`],
	['catalog-product', firstLink(`${A}/catalog/products`, `/catalog/products/${uuid}`), { tabs: true }],
	['catalog-categories', `${A}/catalog/categories`],
	['catalog-brands', `${A}/catalog/brands`],
	['catalog-attributes', `${A}/catalog/attributes`],
	['catalog-collections', `${A}/catalog/collections`],
	['catalog-import', `${A}/catalog/import`],

	['inventory-stock', `${A}/catalog/inventory`],
	['inventory-transfers', `${A}/catalog/inventory/transfers`],
	['inventory-transfer', firstLink(`${A}/catalog/inventory/transfers`, `/transfers/${uuid}`)],
	['inventory-counts', `${A}/catalog/inventory/counts`],
	['inventory-count', firstLink(`${A}/catalog/inventory/counts`, `/counts/${uuid}`)],

	['sales-orders', `${A}/sales/orders`],
	['sales-order', firstLink(`${A}/sales/orders`, `/sales/orders/${uuid}`), { tabs: true }],
	['sales-shipping', `${A}/sales/shipping`],
	['sales-checkout-settings', `${A}/sales/checkout-settings`],
	['sales-returns', `${A}/sales/returns`],
	['sales-return', firstLink(`${A}/sales/returns`, `/sales/returns/${uuid}`)],
	['sales-return-settings', `${A}/sales/returns/settings`],

	['customers-list', `${A}/customers`],
	['customers-customer', firstLink(`${A}/customers`, `/customers/${uuid}`), { tabs: true }],

	['settings-general', `${A}/settings/general`],
	['settings-regional', `${A}/settings/regional`],
	['settings-storefront', `${A}/settings/storefront`],
	['settings-locations', `${A}/settings/locations`],
	['settings-currencies', `${A}/settings/currencies`],
	['settings-languages', `${A}/settings/languages`],
	['settings-security', `${A}/settings/security`],
	['settings-history', `${A}/settings/history`],
	['settings-audit', `${A}/settings/audit`],
	['settings-notifications', `${A}/settings/notifications`],
	['settings-staff', `${A}/staff`],
	['settings-roles', `${A}/roles`],
];

let page;
async function open(p, path) {
	await p.goto(`${STORE}${path}`, { waitUntil: 'networkidle' });
	await settled(p);
}

const browser = await storeBrowser();
page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const failed = [];
// A screen that says "Something went wrong" has a request behind it: name it (path and status only).
page.on('response', async (r) => {
	const path = new URL(r.url()).pathname;
	if (!path.startsWith('/api/') || path.endsWith('/auth/me')) return;
	const type = r.headers()['content-type'] ?? '';
	if (r.status() >= 400 || !type.includes('json')) {
		const body = (await r.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160);
		console.warn(`api ${r.status()} ${path} [${type}] ${body}`);
	}
});
try {
	await signInOwner(page);
	for (const [name, where, options = {}] of screens) {
		if (only && !name.startsWith(only)) continue;
		try {
			const path = typeof where === 'function' ? await where(page) : where;
			await open(page, path);
			await shot(page, `${name}.png`, options.marks ?? []);
			if (options.tabs) {
				const tabs = page.locator('main [role=tab]');
				const count = await tabs.count();
				for (let i = 1; i < count; i++) {
					const label = (await tabs.nth(i).innerText()).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
					await tabs.nth(i).click();
					await settled(page);
					await shot(page, `${name}-${label}.png`);
				}
			}
		} catch (e) {
			failed.push(name);
			console.warn(`skipped ${name}: ${e.message.split('\n')[0]}`);
		}
	}
} finally {
	await browser.close();
}
if (failed.length) console.warn('not taken:', failed.join(', '));

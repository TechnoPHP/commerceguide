// Screenshots of the store's admin (CG-C), taken from the LOCAL demo store only.
//
//   npm run shots:store                 every screen
//   npm run shots:store -- --only=sales  only screens whose name starts with "sales"
//   npm run shots:store -- --outline     no pictures: print each screen's headings, buttons, filters
//                                        and columns, to choose the markers from
//
// - Signs in once per run as the demo owner (store-lib.mjs: a reset email from the local mail folder,
//   a random password never printed or saved). The store sends at most 3 reset emails an hour.
// - Only opens screens by their address, follows links to a record, and clicks tabs (role=tab).
//   It never presses save, delete, refund, ship, send or any other button: nothing is changed.
// - Pictures show demohome.yourplatform.example and asha.owner@example.com (lib.mjs example values).
import { outDir, shot as take } from './lib.mjs';
import { STORE, storeSwaps, storeBrowser, storeWindow, signInOwner, settled } from './store-lib.mjs';

const OUT = outDir('store');
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7) ?? '';
const outlineOnly = process.argv.includes('--outline');

/** What a screen shows, one line each: the things a marker can point at. */
async function outline(p, name) {
	const lines = await p.evaluate(() => {
		const main = document.querySelector('main') ?? document.body;
		const text = (el) => (el.innerText || el.value || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 60);
		const seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
		const out = [];
		main.querySelectorAll('h1, h2, h3, [role=tab], button, a.btn, label, th, input[type=search], select, .card-title, .adm-stat, [class*=badge]').forEach((el) => {
			if (!seen(el)) return;
			const cls = (el.className && typeof el.className === 'string') ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.') : '';
			const t = text(el);
			if (t || el.tagName === 'INPUT' || el.tagName === 'SELECT') out.push(`${el.tagName.toLowerCase()}${cls} ${JSON.stringify(t)}`);
		});
		return [...new Set(out)].slice(0, 70);
	});
	console.log(`\n== ${name}\n` + lines.join('\n'));
}
const shot = async (page, name, marks = [], maxHeight = 0) => {
	// The sidebar is fixed to the window: stretch it down the whole page for a full-page picture.
	await page.evaluate(() => {
		const bar = document.querySelector('.adm-sidebar');
		if (bar) Object.assign(bar.style, { position: 'absolute', bottom: 'auto', height: `${document.documentElement.scrollHeight}px` });
	});
	return take(page, OUT, name, marks, { swaps: storeSwaps, maxHeight });
};
const A = '/admin';

/**
 * Each screen: [picture name, address, options]. An address that is a function finds a record's
 * address on the list it opens: the first link like `pattern` (and, if given, whose words start with `words`).
 * options.marks: the numbered markers, in the order the guide's page explains them (lib.mjs mark()):
 *   "css", "css{words}" (the first one whose words start so), then "@right", "@corner", "@before", "@after", "@below".
 * options.maxHeight: keep only the top of a very long page.
 */
const firstLink = (list, pattern, words = '') => async (page) => {
	await open(page, list);
	const links = await page.locator('main a[href]').evaluateAll((as) => as.map((a) => [a.getAttribute('href'), a.innerText.trim()]));
	const hit = links.find(([h, t]) => new RegExp(pattern).test(h ?? '') && t.toLowerCase().startsWith(words.toLowerCase()));
	if (!hit) throw new Error(`No record link like ${pattern} ${words} on ${list}`);
	return hit[0];
};
const uuid = '[0-9a-f-]{32,36}$';
const m = (...marks) => ({ marks });

const screens = [
	// Your own account: only opened, never saved ("Set up two-step login" and "Change password" stay unpressed).
	['account-password', `${A}/account/password`, m('main label{Current password}', 'main label{New password}', 'main button{Change password}')],
	['account-two-step', `${A}/account/two-step`, m('main button{Set up two-step login}')],

	['home-dashboard', `${A}`, m('main a.btn{View store}', 'main h2{Set up your store}', 'main .adm-stat', 'main h2{Net sales}', 'main h2{Waiting for you}', 'main h2{Top products}', 'main h2{Recent orders}')],
	['home-modules', `${A}/modules`, { ...m('main h2{Catalog}', 'main .badge{In your plan}@right', 'main .badge{Available as an add-on}@right'), maxHeight: 1500 }],
	['home-system', `${A}/system`, m('main button{Refresh}', 'main h2{Store}', 'main th{Service}@after', 'main .badge{Operational}@right')],

	['catalog-products', `${A}/catalog/products`, m('main button{Add product}', 'main a.btn{Import CSV}', 'main input.form-control-sm', 'main select', 'main th{Status}@after', 'main .badge{draft}@right')],
	['catalog-product', firstLink(`${A}/catalog/products`, `/catalog/products/${uuid}`, 'Aria'), { ...m('main button.btn-primary{Save}@below', 'main h2{General}', 'main h2{Images}', 'main h2{Prices and variants}', 'main th{SKU}@after', 'main h2{Prices in other currencies}', 'main h2{Search engines}', 'main h2{Status}'), tabs: true }],
	['catalog-categories', `${A}/catalog/categories`, m('main button{Add category}', 'main .badge{In menu}@right', 'main button{↑}$@below', 'main button{→}$@below', 'main button{Edit}$@below')],
	['catalog-brands', `${A}/catalog/brands`, m('main button{Add brand}', 'main th{Products}@after', 'main button{Edit}')],
	['catalog-attributes', `${A}/catalog/attributes`, m('main button{Add attribute}', 'main th{Values}@after', 'main th{Use}@after', 'main button{Edit}')],
	['catalog-collections', `${A}/catalog/collections`, m('main button{Add collection}', 'main th{Kind}@after', 'main .badge{Featured}@right', 'main button{Edit}')],
	['catalog-import', `${A}/catalog/import`, m('main label.btn{Choose a CSV file}', 'main a.btn{Download CSV}', 'main h2{Recent imports}')],

	['inventory-stock', `${A}/catalog/inventory`, m('main a.btn{Transfers}', 'main a.btn{Counts}', 'main input.form-control', 'main select', 'main th{On hand}@before', 'main th{Reserved}@before', 'main th{Available}@before', 'main th{Incoming}@before')],
	['inventory-transfers', `${A}/catalog/inventory/transfers`, m('main h2{New transfer}', 'main label{From}', 'main label{Item 1}', 'main button{Add an item}', 'main button{Create transfer}', 'main th{Status}@after')],
	['inventory-transfer', firstLink(`${A}/catalog/inventory/transfers`, `/transfers/${uuid}`), m('main .badge{Draft}@right', 'main th{Sent}@before', 'main th{Received}@before', 'main button{Send}', 'main button{Cancel transfer}')],
	['inventory-counts', `${A}/catalog/inventory/counts`, m('main label{Location to count}', 'main button{Start a count}', 'main th{Counted}@after', 'main .badge{Open}@right')],
	['inventory-count', firstLink(`${A}/catalog/inventory/counts`, `/counts/${uuid}`), m('main th{Expected}@before', 'main th{Counted}@before', 'main th{Difference}@before', 'main button{Save counts}', 'main button{Complete and post}', 'main button{Cancel count}')],

	['sales-orders', `${A}/sales/orders`, m('main a.btn{Export CSV}', 'main input.form-control', 'main select', 'main select{Any payment}', 'main label{From}', 'main th{Status}@after', 'main th{Payment}@after', 'main th{Shipping}@after')],
	['sales-order', firstLink(`${A}/sales/orders`, `/sales/orders/${uuid}`), { ...m('main .badge{Open}@corner', 'main button{Ship or hand over}', 'main button{Record payment}', 'main button{Adjust}@above', 'main button{Cancel order}@above', 'main a.btn{Invoice}@above', 'main h2{Payments}', 'main h2{Timeline}', 'main h2{Customer}'), tabs: true }],
	['sales-shipping', `${A}/sales/shipping`, m('main button{Add zone}', 'main h2{India}', 'main th{Free from}@after', 'main button{Add a method}', 'main h2{What would an address pay}', 'main h2{Shipping settings}')],
	['sales-checkout-settings', `${A}/sales/checkout-settings`, m('main .form-check{Shoppers can check out}', 'main label{Order number prefix}', 'main .form-check{Bank transfer}', 'main .form-check{Cash on delivery}', 'main .form-check{Offer}', 'main .form-check{Send cart reminders}', 'main button.btn-primary{Save}')],
	['sales-returns', `${A}/sales/returns`, m('main a.btn{Returns settings}', 'main input.form-control', 'main select', 'main th{Status}@after', 'main .badge{Requested}@right')],
	['sales-return', firstLink(`${A}/sales/returns`, `/sales/returns/${uuid}`), m('main .badge{Requested}@right', 'main button{Approve}', 'main button{Reject}', 'main th{Reason}@after', 'main th{Inspection}@after', 'main h2{Shipping back}', 'main h2{History}')],
	['sales-return-settings', `${A}/sales/returns/settings`, m('main label{Return window}', 'main .form-check{Guests can return}', 'main label{Restocking fee}', 'main label{Reason 1}', 'main label{At fault (reason 1)}', 'main button{Add a reason}', 'main label{Who pays}', 'main label{Returns come back to}', 'main button{Save returns settings}')],

	['customers-list', `${A}/customers`, m('main input.form-control', 'main select', 'main select{Retail and dealers}', 'main th{Group}@after', 'main th{Status}@after')],
	['customers-customer', firstLink(`${A}/customers`, `/customers/${uuid}`), { ...m('main button.btn-primary{Edit}', 'main button{Send password reset}', 'main button{Disable}', 'main h2{Addresses}', 'main h2{Marketing consent}', 'main button{Make this customer a dealer}', 'main label{New note}'), tabs: true }],

	['settings-general', `${A}/settings/general`, m('main label{Business name}', 'main label{Legal name}', 'main label{Contact email}', 'main label{Support email}', 'main button.btn-primary{Save}')],
	['settings-regional', `${A}/settings/regional`, m('main label{Language and format}', 'main label{Time zone}', 'main label{Default currency}', 'main label{Weight unit}', 'main label{Dimension unit}', 'main button.btn-primary{Save}')],
	['settings-storefront', `${A}/settings/storefront`, m('main label{Storefront status}', 'main label{Maintenance message}', 'main button.btn-primary{Save}')],
	['settings-locations', `${A}/settings/locations`, m('main button{Add a location}', 'main .badge{Shop / branch}@right', 'main .badge{Primary}@right', 'main .badge{Pick-up}@right', 'main .badge{Stock · online #1}@right', 'main button{Edit}')],
	['settings-currencies', `${A}/settings/currencies`, m('main th{Offered}@after', 'main th{Rate}@after', 'main th{Markup}@after', 'main th{Rounding}@after', 'main label{Add a currency}', 'main button.btn-primary{Save}')],
	['settings-languages', `${A}/settings/languages`, { ...m('main .form-check{Hindi}', 'main .badge{Built in}@right', 'main button.btn-primary{Save}', 'main h2{Storefront text}', 'main label{Language}', 'main th{Your text}@after'), maxHeight: 1300 }],
	['settings-security', `${A}/settings/security`, m('main .form-check{Optional for everyone}', 'main .form-check-label{Required for all staff}@right', 'main .form-check{Required for these roles}', 'main label{Keep the audit log}', 'main button.btn-primary{Save}')],
	['settings-history', `${A}/settings/history`, m('main th{When}@after', 'main th{Change}@after', 'main th{Details}@after', 'main th{By}@after')],
	['settings-audit', `${A}/settings/audit`, m('main label{From}', 'main label{Action starts with}', 'main label{By}', 'main a.btn{Export CSV}', 'main th{Action}@after', 'main button{Details}')],
	['settings-notifications', `${A}/settings/notifications`, m('main label{Store admin e-mail}', 'main .form-check{Send SMS}', 'main .form-check{Send WhatsApp}', 'main label{Quiet hours from}', 'main label{Send staff digests}', 'main button.btn-primary{Save}', 'main h2{Held-back addresses}')],
	['settings-staff', `${A}/staff`, m('main button{Invite a store admin}', 'main input', 'main select@above', 'main select{All roles}@above', 'main th{Role}@after', 'main .badge{active}@right')],
	['settings-roles', `${A}/roles`, m('main button{Create a role}', 'main th{Permissions}@after', 'main th{Admins}@after', 'main .badge{Owner}@right')],
];

let page;
async function open(p, path) {
	await p.goto(`${STORE}${path}`, { waitUntil: 'networkidle' });
	await settled(p);
}

const browser = await storeBrowser();
page = await (await browser.newContext(storeWindow)).newPage();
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
			if (outlineOnly) { await outline(page, name); }
			else await shot(page, `${name}.png`, options.marks ?? [], options.maxHeight ?? 0);
			if (options.tabs) {
				const tabs = page.locator('main [role=tab]');
				const count = await tabs.count();
				for (let i = 1; i < count; i++) {
					const label = (await tabs.nth(i).innerText()).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
					await tabs.nth(i).click();
					await settled(page);
					if (outlineOnly) await outline(page, `${name}-${label}`);
					else await shot(page, `${name}-${label}.png`, options.tabMarks?.[label] ?? []);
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

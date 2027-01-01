// Screenshots of the store's admin (CG-C), taken from the LOCAL demo store only.
//
//   npm run shots:store                 every screen
//   npm run shots:store -- --only=sales  only screens whose name starts with "sales" (a comma list works too)
//   npm run shots:store -- --outline     no pictures: print each screen's headings, buttons, filters
//                                        and columns, to choose the markers from
//
// - Signs in once per run as the demo owner (store-lib.mjs: a reset email from the local mail folder,
//   a random password never printed or saved). The store sends at most 3 reset emails an hour.
// - Only opens screens by their address, follows links to a record, and clicks tabs (role=tab).
//   It never presses save, delete, refund, ship, send or any other button: nothing is changed.
// - Pictures show demohome.yourplatform.example and asha.owner@example.com (lib.mjs example values).
import { outDir, shot as take } from './lib.mjs';
import { STORE, storeSwaps, storeBrowser, storeWindow, signInOwner, settled, asOnHttps } from './store-lib.mjs';

const OUT = outDir('store');
// --only=sales or --only=pricing,tax: the screens whose name starts with one of these.
const only = (process.argv.find((a) => a.startsWith('--only='))?.slice(7) ?? '').split(',').filter(Boolean);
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
/** The till, after choosing its register on this device (a browser setting, not a store change). */
const choosePosRegister = (name) => async (page) => {
	await open(page, `${A}/pos`);
	const use = page.getByRole('button', { name: `Use ${name}` });
	if (await use.count()) await use.click();
	return `${A}/pos`;
};
const m = (...marks) => ({ marks });

const screens = [
	// Your own account: only opened, never saved ("Set up two-step login" and "Change password" stay unpressed).
	['account-password', `${A}/account/password`, m('main label{Current password}', 'main label{New password}', 'main button{Change password}')],
	['account-two-step', `${A}/account/two-step`, m('main button{Set up two-step login}')],

	['home-dashboard', `${A}`, m('main a.btn{View store}', 'main h2{Set up your store}', 'main .adm-stat', 'main h2{Net sales}', 'main h2{Waiting for you}', 'main h2{Top products}', 'main h2{Recent orders}')],
	['home-modules', `${A}/modules`, { ...m('main h2{Catalog}', 'main .badge{In your plan}@right'), maxHeight: 1500 }],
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
	['sales-order', firstLink(`${A}/sales/orders`, `/sales/orders/${uuid}`, '2026-000008'), { ...m('main .badge{Open}@corner', 'main button{Ship or hand over}', 'main button{Record payment}', 'main button{Adjust}@above', 'main button{Cancel order}@above', 'main a.btn{Invoice}@above', 'main h2{Payments}', 'main h2{Timeline}', 'main h2{Customer}'), tabs: true }],
	['sales-order-held', firstLink(`${A}/sales/orders`, `/sales/orders/${uuid}`, '2026-000012'), { ...m('main .badge{On hold}@corner', 'main button{Approve}@above', 'main button{Reject}@above', 'main h2{Approval}', 'main h2{Customer}'), tabs: true }],
	['sales-shipping', `${A}/sales/shipping`, m('main button{Add zone}', 'main h2{India}', 'main th{Free from}@after', 'main button{Add a method}', 'main h2{What would an address pay}', 'main h2{Shipping settings}')],
	['sales-checkout-settings', `${A}/sales/checkout-settings`, m('main .form-check{Shoppers can check out}', 'main label{Order number prefix}', 'main .form-check{Bank transfer}', 'main .form-check{Cash on delivery}', 'main .form-check{Offer}', 'main .form-check{Send cart reminders}', 'main button.btn-primary{Save}')],
	['sales-returns', `${A}/sales/returns`, m('main a.btn{Returns settings}', 'main input.form-control', 'main select', 'main th{Status}@after', 'main .badge{Requested}@right')],
	['sales-return', firstLink(`${A}/sales/returns`, `/sales/returns/${uuid}`), m('main .badge{Requested}@right', 'main button{Approve}', 'main button{Reject}', 'main th{Reason}@after', 'main th{Inspection}@after', 'main h2{Shipping back}', 'main h2{History}')],
	['sales-return-settings', `${A}/sales/returns/settings`, m('main label{Return window}', 'main .form-check{Guests can return}', 'main label{Restocking fee}', 'main label{Reason 1}', 'main label{At fault (reason 1)}', 'main button{Add a reason}', 'main label{Who pays}', 'main label{Returns come back to}', 'main button{Save returns settings}')],

	['customers-list', `${A}/customers`, m('main input.form-control', 'main select', 'main select{Retail and dealers}', 'main th{Group}@after', 'main th{Status}@after')],
	['customers-customer', firstLink(`${A}/customers`, `/customers/${uuid}`), { ...m('main button.btn-primary{Edit}', 'main button{Send password reset}', 'main button{Disable}', 'main h2{Addresses}', 'main h2{Marketing consent}', 'main h2{Dealer company}', 'main label{New note}'), tabs: true }],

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

	// CG-D. "Check" and "test" screens are opened, not run; "New …" forms are opened, not saved.
	['pricing-price-lists', `${A}/pricing/price-lists`, m('main button{Add price list}', 'main th{For}@after', 'main th{Rule}@after', 'main th{Dates}@after', 'main .badge{Live}@right', 'main button{Edit}')],
	['pricing-price-list', firstLink(`${A}/pricing/price-lists`, `/price-lists/${uuid}`, 'Trade prices'), m('main label{Add a product}', 'main th{Selling price}@after', 'main th{Prices in this list}@after', 'main button{Add quantity tier}')],
	['pricing-markups', `${A}/pricing/markups`, m('main label{On}', 'main label{Markup %}', 'main button{Preview}')],
	['pricing-customer-groups', `${A}/pricing/customer-groups`, m('main button{Add group}', 'main th{Code}@after', 'main th{Members}@after', 'main button{Members}')],
	['pricing-check', `${A}/pricing/check`, m('main label{Product}', 'main .form-check{A visitor}', 'main label{Quantity}', 'main label{At (empty = now)}', 'main button{Check price}')],
	['pricing-settings', `${A}/pricing/settings`, m('main label{Rounding of calculated prices}', 'main .form-check{Show the}', 'main .form-check{Show quantity price tiers}', 'main button{Save}', 'main h2{Refresh prices}', 'main button{Refresh prices now}')],

	['tax-rates', `${A}/tax/rates`, m('main button{Add a country}', 'main h2{India}', 'main label{Are there taxes below}', 'main th{Rate}@after', 'main th{Shipping}@after', 'main button{Add a rate to India}')],
	['tax-nexus', `${A}/tax/nexus`, m('main th{Why}@after', 'main th{Registrations}@after', 'main button{Add}', 'main label{Country}', 'main label{Why}', 'main label{Sourcing}')],
	['tax-categories', `${A}/tax/categories`, m('main button{Add category}', 'main .badge{Default}@right', 'main th{Provider codes}@after', 'main th{Products}@after')],
	['tax-check', `${A}/tax/check`, m('main h2{Problems in your tax setup}', 'main h2{Tax test}', 'main label{Country}', 'main label{Line 1 amount}', 'main .form-check{Amounts include tax}', 'main button{Calculate}')],
	['tax-calculations', `${A}/tax/calculations`, m('main select', 'main th{Reference}@after', 'main th{Tax}@before', 'main .badge{Taxed}@right', 'main .badge{No obligation}@right')],
	['tax-settings', `${A}/tax/settings`, m('main .form-check{Your tax rates only}', 'main .form-check{Use approved backup rates}', 'main label{Store location}', 'main label{Default tax category}', 'main .form-check{My prices include tax}', 'main button{Save}')],

	['discounts-list', `${A}/discounts`, m('main a.btn{Add discount}', 'main a.btn{Discount test}', 'main input.form-control', 'main th{How}@after', 'main th{Uses}@after', 'main .badge{Active}@right')],
	['discounts-discount', firstLink(`${A}/discounts`, `/discounts/${uuid}`, 'Cushion'), m('main .badge{Active}@right', 'main h2{Basics}', 'main h2{Value}', 'main h2{Products}', 'main h2{Minimum requirements}', 'main h2{Customers}', 'main h2{Dates and limits}', 'main h2{Combinations and priority}', 'main button{Save}', 'main h2{Usage}')],
	['discounts-test', `${A}/discounts/test`, m('main h2{Cart}', 'main h2{Shopper and checkout}', 'main label{Coupon code}', 'main button{Work out discounts}')],

	['promotions-campaigns', `${A}/promotions/campaigns`, m('main button{Add campaign}', 'main input.form-control', 'main th{Dates}@after', 'main th{Discounts}@after', 'main .badge{Active}@right')],
	['promotions-campaign', firstLink(`${A}/promotions/campaigns`, `/campaigns/${uuid}`), m('main .badge{Active}@right', 'main a.btn{Report}', 'main button{Pause}', 'main label{Starts}', 'main label{Who}', 'main h3{Landing page}', 'main h3{Banner}', 'main h3{Announcement bar}', 'main h3{Product badge}', 'main button{Save campaign}', 'main h2{Discounts}', 'main h2{Preview}')],
	['promotions-report', async (p) => `${await firstLink(`${A}/promotions/campaigns`, `/campaigns/${uuid}`)(p)}/report`, m('main label{From}', 'main button{Download CSV}', 'main th{Impressions}@before', 'main th{Uses}@before', 'main th{Revenue}@before')],

	['marketing-seo', `${A}/marketing/seo`, m('main button{Run the checks}')],
	['marketing-seo-settings', `${A}/marketing/seo/settings`, m('main .form-check{Let AI search}', 'main .form-check{Let AI companies}', 'main .form-check{Publish llms.txt}', 'main .form-check{Publish the sitemap}', 'main label{Extra robots.txt lines}', 'main button{Save}')],
	['marketing-store-facts', `${A}/marketing/seo/store-facts`, m('main label{Returns accepted}', 'main label{Return policy page}', 'main h2{Shipping}', 'main h2{Customer service}', 'main button{Save}')],
	['marketing-feed', `${A}/marketing/seo/feed`, m('main .form-check{Publish a Google Merchant}', 'main label{Feed address}', 'main .form-check{Only with the secret key}', 'main h2{In the feed}')],
	['marketing-segments', `${A}/marketing/segments`, m('main a.btn{New segment}', 'main th{Customers}@before', 'main th{Mailchimp}@after')],
	['marketing-segment', firstLink(`${A}/marketing/segments`, `/segments/${uuid}`), m('main label{Name}', 'main h2{Customers who match}', 'main label{At least}', 'main label{Add a condition}', 'main button{Save segment}', 'main a.btn{Export subscribed}')],
	['marketing-subscribers', `${A}/marketing/subscribers`, m('main a.btn{Export CSV}', 'main label{E-mail}', 'main label{Import CSV}', 'main select', 'main th{Status}@after', 'main th{Source}@after', 'main .badge{Subscribed}@right')],
	['marketing-settings', `${A}/marketing/settings`, m('main label{Consent text}', 'main .form-check{Offer the newsletter}', 'main label{Confirmation e-mail subject}', 'main button{Save marketing settings}', 'main h2{Mailchimp}')],
	// Store app CR-65: the Social media add-on. The demo store has one draft post and no account connected.
	['marketing-social-posts', `${A}/marketing/social`, m('main a.btn{New post}', 'main label{Show}', 'main th{Accounts}@after', 'main .badge{Draft}@right', 'main th{When}@after')],
	['marketing-social-post', firstLink(`${A}/marketing/social`, `/marketing/social/${uuid}`), m('main label{Text}', 'main label{Title (Reddit)}', 'main label{Link to}', 'main button{Choose from the media library}', 'main .form-check{Facebook Page}', 'main label{Instagram}@after', 'main .form-check{Schedule}', 'main button{Save as draft}', 'main h2{Share by hand}')],

	['content-design', `${A}/design`, m('main h2{Live on your storefront}', 'main h2{Draft}', 'main button{Publish}', 'main button.nav-link{Layout}', 'main button.nav-link{Theme}', 'main h2{Classic}', 'main button{Use this layout}')],
	['content-pages', `${A}/pages`, m('main button{New page}', 'main a.btn{Redirects}', 'main select', 'main a.btn{Build the home page}', 'main th{Status}@after', 'main .badge{Published}@right')],
	['content-page', firstLink(`${A}/pages`, `/pages/${uuid}`, 'About'), m('main .badge{Published}@right', 'main button{Build}', 'main button{Preview}', 'main button{Versions}', 'main button{Publish}', 'main h2{Add widgets}', 'main button{+ Add section}', 'main h2{Settings}')],
	['content-menus', `${A}/menus`, m('main button.nav-link{Main menu}', 'main button.nav-link{Footer menu}', 'main button{Edit}', 'main button{Add item}', 'main button{Use the automatic menu}', 'main button{Save menu}')],
	['content-media', `${A}/media`, m('main input.form-control')],
	['content-redirects', `${A}/redirects`, m('main button{Add redirect}', 'main th{From}@after', 'main th{To}@after', 'main th{Type}@after')],
	['content-messages', `${A}/forms/messages`, m('main select', 'main button.btn-link{Ananya}', 'main .badge{New}@right')],

	['reports-list', `${A}/reports`, m('main a.btn{Build a report}', 'main a.btn{Downloads}', 'main h2{Sales}', 'main h2{Procurement}', 'main h2{Custom reports}')],
	['reports-report', firstLink(`${A}/reports`, '/reports/[a-z_-]+$', 'Sales'), m('main label{Date range}', 'main label{Group by}', 'main .form-check{Compare}', 'main button{CSV}', 'main th{Net sales}@before', 'main th{Tax}@before')],
	['reports-builder', `${A}/reports/builder`, m('main label{About}', 'main h2{Group by}', 'main h2{Figures}', 'main h2{Filters}', 'main label{Chart}', 'main button{Show preview}', 'main button{Save report}')],
	['reports-downloads', `${A}/reports/downloads`, m('main button{Refresh}')],

	['purchasing-orders', `${A}/purchasing/orders`, m('main a.btn{New purchase order}', 'main label{Status}', 'main label{Overdue}', 'main th{Expected}@after', 'main .badge{Partly received}@right', 'main .badge{Draft}@right')],
	['purchasing-order', firstLink(`${A}/purchasing/orders`, `/purchasing/orders/${uuid}`, 'PO-000001'), m('main .badge{Partly received}@right', 'main a{Print}', 'main th{Received}@after', 'main th{To come}@after', 'main button{Receive goods}', 'main button{Close short}', 'main h2{Goods receipts}', 'main h2{Supplier invoices}')],
	['purchasing-order-new', `${A}/purchasing/orders/new`, m('main label{Supplier}', 'main label{Deliver to}', 'main label{Expected delivery}', 'main label{Product 1}', 'main label{Unit cost 1}', 'main button{Add a product}', 'main button{Save purchase order}')],
	['purchasing-requisitions', `${A}/purchasing/requisitions`, m('main button{Suggest from low stock}', 'main h2{New requisition}', 'main button{Create requisition}', 'main th{Requested by}@after', 'main .badge{Waiting for approval}@right')],
	['purchasing-requisition', firstLink(`${A}/purchasing/requisitions`, `/requisitions/${uuid}`), m('main .badge{Waiting for approval}@right', 'main th{Needed by}@after', 'main th{Supplier}@after', 'main button{Approve}', 'main button{Reject}')],
	['purchasing-suppliers', `${A}/purchasing/suppliers`, m('main h2{New supplier}', 'main label{Payment terms}', 'main button{Add supplier}', 'main label{Show}', 'main th{Terms}@after')],
	['purchasing-supplier', firstLink(`${A}/purchasing/suppliers`, `/suppliers/${uuid}`, 'Jaipur'), m('main a.btn{Purchase orders}', 'main label{Tax number}', 'main label{Payment terms}', 'main label{Lead time}', 'main h2{Contacts}', 'main button{Save supplier}', 'main h2{Products from this supplier}')],
	['purchasing-invoices', `${A}/purchasing/invoices`, m('main h2{Record an invoice}', 'main label{Due date}', 'main button{Record invoice}', 'main th{Due}@after', 'main .badge{Matched}@right')],
	['purchasing-invoice', firstLink(`${A}/purchasing/invoices`, `/invoices/${uuid}`), m('main .badge{Matched}@right', 'main th{Ordered}@before', 'main th{Received}@before', 'main th{Invoiced}@before', 'main th{Difference}@before', 'main button{Dispute}', 'main button{Mark paid}')],
	['purchasing-returns', `${A}/purchasing/returns`, m('main h2{New return}', 'main label{From Location}', 'main label{From 1}', 'main button{Create return}', 'main th{Credit}@after', 'main .badge{Sent back}@right')],
	['purchasing-return', firstLink(`${A}/purchasing/returns`, `/returns/${uuid}`), m('main .badge{Sent back}@right', 'main th{From}@after', 'main th{Reason}@after', 'main label{Credit note number}', 'main button{Record credit}')],
	['purchasing-reports', `${A}/purchasing/reports`, m('main label{Report}', 'main label{From}', 'main a.btn{Download CSV}', 'main th{Ordered}@before', 'main th{Returned}@before')],
	['purchasing-settings', `${A}/purchasing/settings`, m('main label{Approval limit}', 'main label{Default delivery Location}', 'main button{Save settings}')],
	// CG-E1: B2B, approvals, the point of sale, notifications and automations, the assistant, settings left.
	['b2b-dealers', `${A}/dealers`, m('main a.btn{Applications}', 'main input.form-control', 'main select', 'main th{Credit}@after', 'main .badge{Dealer}@right', 'main .badge{Applied}@right')],
	['b2b-dealer', firstLink(`${A}/dealers`, `/dealers/${uuid}`, 'Kaveri'), m('main .badge{Dealer}@right', 'main h2{Company}', 'main h2{People}', 'main h2{Purchasing and approvals}', 'main h2{Contracts}', 'main button{New quote}', 'main h2{Tax exemption certificates}', 'main h2{Credit}', 'main h2{Notes}')],
	['b2b-applications', `${A}/dealer-applications`, m('main th{Applicant}@after', 'main th{Business}@after', 'main th{Documents}@after', 'main th{Received}@after')],
	['b2b-quotes', `${A}/quotes`, m('main select', 'main th{Dealer}@after', 'main th{Valid until}@after', 'main .badge{Sent}@right')],
	['b2b-quote', firstLink(`${A}/quotes`, `/quotes/${uuid}`, 'Q-00001'), m('main .badge{Sent}@right', 'main th{Their price}@after', 'main th{Cost}@after', 'main th{Quoted price}@after', 'main label{Add a product}', 'main label{Can be ordered until}', 'main label{Message to the dealer}', 'main button{Save and send}')],
	['b2b-quote-request', firstLink(`${A}/quotes`, `/quotes/${uuid}`, 'Q-00002'), m('main .badge{Requested}@right', 'main th{Their price}@after', 'main th{Quoted price}@after', 'main label{Can be ordered until}', 'main label{Message to the dealer}', 'main button{Save and send}')],
	['b2b-tax-certificates', `${A}/tax-exemptions`, m('main select')],
	['b2b-settings', `${A}/settings/b2b`, m('main th{Orders above}@after', 'main th{Approved by}@after', 'main button{Add a level}', 'main button{Save}')],
	['approvals-inbox', `${A}/approvals`, m('main button.nav-link{Waiting for you}', 'main button.nav-link{Your requests}', 'main select', 'main h2{Requisition}', 'main .badge{Waiting for approval}@right', 'main button{Approve}', 'main h2{Your stand-in}')],
	['approvals-settings', `${A}/settings/approvals`, m('main h2{Requisitions}', 'main .badge{Default}@right', 'main h2{Purchase orders}', 'main h2{Credit requests}', 'main label{Level 2}', 'main button{Back to the default}', 'main h2{Refunds}')],
	// Choosing the device's register is kept in this browser only: nothing is saved in the store.
	['pos-register', choosePosRegister('Counter 1'), m('header button{Change register}', 'main label{Scan or search}', 'main aside button{Choose}', 'main input[aria-label="Coupon code"]', 'main aside button.btn-success', 'main aside button{Discount}', 'main aside button{Parked}', 'main aside button{Return}', 'main aside button{Shift}')],
	['pos-shifts', `${A}/pos/shifts`, m('main select', 'main th{Register}@after', 'main th{Closed}@after', 'main th{Difference}@before', 'main .badge{Open}@right')],
	['pos-shift', firstLink(`${A}/pos/shifts`, `/pos/shifts/${uuid}`, 'SH-000001'), m('main button{Print}', 'main th{Sales}@after', 'main th{Opening float}@after', 'main th{Cash sales}@after', 'main th{Expected}@after')],
	['pos-registers', `${A}/pos/registers`, m('main button{New register}', 'main th{Location}@after', 'main th{Walk-in prices}@after', 'main .badge{Open SH}@right', 'main button{Edit Counter 1}', 'main h2{POS settings}', 'main label{Largest manual discount}', 'main .form-check{Card}', 'main label{Receipt paper}', 'main button{Save POS settings}')],
	['notifications-messages', `${A}/notifications`, m('main a.btn{Automations}', 'main label{Status}', 'main label{Channel}', 'main label{Recipient}')],
	['notifications-templates', `${A}/notifications/templates`, { ...m('main h2{To customers}', 'main th{Sent when}@after', 'main th{Channels}@after', 'main h2{To store admins}'), maxHeight: 1600 }],
	['notifications-template', firstLink(`${A}/notifications/templates`, '/notifications/templates/[^/]+/email$'), m('main button.nav-link{English}', 'main .form-check{Send this message}', 'main label{Subject}', 'main label{Message}', 'main button{Preview}', 'main label{Send a test}', 'main h2{Placeholders}', 'main h2{Versions}')],
	['notifications-automations', `${A}/automations`, m('main a.btn{New rule}', 'main th{When}@after', 'main th{Runs}@after', 'main .form-check{On}')],
	['notifications-automation', firstLink(`${A}/automations`, `/automations/${uuid}`, 'Big'), m('main label{When}', 'main label{Field}', 'main label{Value}', 'main label{Wait (minutes)}', 'main label{Action 1}', 'main label{Action 2}', 'main .form-check{Rule is on}', 'main button{Try with the last event}', 'main h2{Recent runs}')],
	['notifications-tasks', `${A}/notifications/tasks`, m('main th{How often}@after', 'main th{Last run}@after', 'main th{Result}@after')],
	['assistant-settings', `${A}/assistant/settings`, m('main .form-check{Chat on the storefront}', 'main .form-check{AI answer above}', 'main .form-check{Admin search assistant}', 'main label{Greeting}', 'main label{Your instructions}', 'main label{Questions per day}', 'main label{Keep conversations for}', 'main button{Save}')],
	['assistant-conversations', `${A}/assistant/conversations`, m('main select', 'main th{Who}@after', 'main th{Channel}@after', 'main th{Messages}@after', 'main h2{Usage}')],
	// CG-E2: the add-ons. The warehouse app is taken at phone size (options.phone), as it is used.
	['inventory-bins', `${A}/catalog/inventory/bins`, { ...m('main a.btn{Open the warehouse screens}', 'main label{Location}', 'main button.nav-link{Stock in bins}', 'main a.btn{Print all bin labels}', 'main button{Stop using bins}', 'main h2{Zones}', 'main button{Add zone}', 'main h2{Bins}', 'main button{Add bins}', 'main th{Capacity}@after'), maxHeight: 1600 }],
	['inventory-pick-lists', `${A}/catalog/inventory/pick-lists`, m('main a.btn{Open the warehouse screens}', 'main h2{To pick}', 'main button{Make a list of the next orders}', 'main th{Waiting since}@after', 'main h2{Lists}', 'main th{Picked}@after', 'main a.btn{Print}')],
	['inventory-warehouse-dashboard', `${A}/catalog/inventory/warehouse-dashboard`, m('main h2{Pickers today}', 'main label{Ship within}', 'main label{Orders per list}', 'main label{Expiry alert}', 'main label{Minimum shelf life}')],
	['inventory-lots', `${A}/catalog/inventory/lots`, m('main input[placeholder^="Find a lot"]', 'main input[placeholder^="Find a serial"]', 'main h2{Expiring within 30 days}', 'main h3{Expired, set aside}')],
	['warehouse-menu', `${A}/warehouse`, { phone: true, ...m('a.btn{Pick}', 'a.btn{Pack}', 'a.btn{Put away}', 'a.btn{Move}', 'a.btn{Replenish}', 'a.btn{Count}', 'a.btn{Look up}') }],
	['warehouse-pick', `${A}/warehouse/pick`, { phone: true, ...m('button{Start the next orders}', '.list-group-item{P-000001}') }],
	['warehouse-putaway', `${A}/warehouse/putaway`, { phone: true, ...m('.list-group-item{Block-Print Cushion Cover — Indigo}') }],
	['warehouse-lookup', `${A}/warehouse/lookup`, { phone: true, ...m('button{OK}') }],
	['sales-warranty', `${A}/sales/warranty`, m('main a.btn{Registered products}', 'main select', 'main .badge{Requested}@right')],
	['sales-warranty-claim', firstLink(`${A}/sales/warranty`, `/sales/warranty/claims/${uuid}`), m('main .badge{Requested}@right', 'main h2{Problem}', 'main button{Approve}', 'main label{Reason (to reject)}', 'main button{Reject}')],
	['sales-warranty-registrations', `${A}/sales/warranty/registrations`, m('main h2{Register a product by hand}', 'main label{Serial number}', 'main button{Register}', 'main button{Search}', 'main th{Warranty until}@after', 'main th{Claim}@after')],
	['hub-home', `${A}/integrations-hub`, m('main a.btn{API keys}', 'main a.btn{Imports}', 'main h2{Zoho Books}', 'main .badge{Off}@below', 'main h2{Records}')],
	['hub-logs', `${A}/integrations-hub/logs`, m('main label{Connection}', 'main label{Result}')],
	['hub-zoho-books', `${A}/integrations-hub/zoho-books`, m('main label{Grant code}', 'main button{Connect}', 'main h2{Mapping}', 'main button{Load taxes and items}', 'main h3{Taxes by GST rate}', 'main h3{Payment modes}', 'main button{Save mapping}')],
	['hub-tally', `${A}/integrations-hub/tally`, m('main button{Export now}')],
	['hub-zoho-crm', `${A}/integrations-hub/zoho-crm`, m('main label{Grant code}', 'main button{Send existing customers}', 'main h2{Mapping}', 'main h3{Store values}', 'main button{Save mapping}')],
	['hub-amazon', `${A}/integrations-hub/amazon`, m('main h2{Amazon.in}', 'main h2{Listings}', 'main label{Show}')],
	['hub-flipkart', `${A}/integrations-hub/flipkart`, m('main h2{Flipkart}', 'main h2{Listings}', 'main label{Show}')],
	['hub-imports', `${A}/imports`, m('main a.btn{Export stock and prices}', 'main label{What the file holds}', 'main label{File (CSV or Excel)}', 'main h2{Saved mappings}', 'main h2{Recent stock and price imports}')],
	['hub-api-keys', `${A}/api-keys`, m('main button{New key}', 'main th{Key}@after', 'main th{May}@after', 'main button{Calls}', 'main button{Revoke}')],
	['settings-stores', `${A}/settings/stores`, m('main h2{Stores}', 'main .badge{Main}@right', 'main button{Open}', 'main h3{New store}', 'main button{Make the store}')],
	['settings-integration-mailchimp', `${A}/settings/integrations/mailchimp`, m('main .badge{Not set up}@right', 'main h3{Provided by the platform}', 'main label{Audience ID}', 'main label{API key}', 'main label{Webhook secret}', 'main button{Test connection}')],
	['settings-integration-shiprocket', `${A}/settings/integrations/shiprocket`, m('main .badge{Not set up}@right', 'main label{API user e-mail}', 'main label{Webhook token}', 'main button{Test connection}')],
	['settings-integration-facebook', `${A}/settings/integrations/facebook_page`, m('main .badge{Not set up}@right', 'main .form-check{Enabled}', 'main label{Page ID}', 'main label{App ID}', 'main label{Page access token}', 'main label{App secret}', 'main button{Save}', 'main button{Test connection}')],
	['settings-integration-instagram', `${A}/settings/integrations/instagram`, m('main .badge{Not set up}@right', 'main .form-check{Enabled}', 'main label{Instagram account ID}', 'main label{Access token}', 'main button{Save}', 'main button{Test connection}')],
	['settings-integration-x', `${A}/settings/integrations/x`, m('main .badge{Not set up}@right', 'main .form-check{Enabled}', 'main label{API key (consumer key)}', 'main label{API key secret}', 'main label{Access token}', 'main label{Access token secret}', 'main button{Save}', 'main button{Test connection}')],
	['settings-integration-reddit', `${A}/settings/integrations/reddit`, m('main .badge{Not set up}@right', 'main .form-check{Enabled}', 'main label{App client ID}', 'main label{Reddit username}', 'main label{Subreddit}', 'main label{App secret}', 'main label{Reddit password}', 'main button{Save}', 'main button{Test connection}')],

	['assistant-conversation', firstLink(`${A}/assistant/conversations`, `/assistant/conversations/${uuid}`), m('main h1', 'main button{Delete conversation}')],
	['settings-integrations', `${A}/settings/integrations`, m('main h2{Media storage}', 'main h2{Email (SMTP)}', 'main h2{AI provider}', 'main h2{Razorpay}', 'main h2{Coming later}')],
	['settings-integration', `${A}/settings/integrations/smtp`, m('main .badge{Not set up}@right', 'main .form-check{Enabled}', 'main label{SMTP host}', 'main label{Encryption}', 'main label{From email}', 'main label{Password}', 'main button{Save}', 'main h3{Test the connection}', 'main button{Test connection}')],
];

let page;
async function open(p, path) {
	await p.goto(`${STORE}${path}`, { waitUntil: 'networkidle' });
	await settled(p);
}

const browser = await storeBrowser();
page = await (await asOnHttps(await browser.newContext(storeWindow))).newPage();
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
		if (only.length && !only.some((o) => name.startsWith(o))) continue;
		try {
			await page.setViewportSize(options.phone ? { width: 390, height: 844 } : storeWindow.viewport);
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

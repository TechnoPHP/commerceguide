// Screenshots of getting into the store's admin (CG-C), taken from the LOCAL store app only.
//
//   npm run shots:store-owner      (STORE_HOST defaults to the local demo store)
//   ONLY=sign-in npm run shots:store-owner   (just the sign-in picture; no one signs in)
//
// - Sign in and forgot password: filled with the example address, never sent from these pictures.
// - The owner then really gets in (store-lib.mjs): through the invitation email on the first run,
//   a password reset afterwards; the new password is random, never printed or saved.
// - Ends on the admin's home page, to show the sign-in worked.
import { demo, outDir, shot as take } from './lib.mjs';
import { STORE, storeSwaps, storeBrowser, storeWindow, signInOwner, settled } from './store-lib.mjs';

const OUT = outDir('store');
const shot = (page, name, marks = [], clip = '.card') => take(page, OUT, name, marks, { clip, swaps: storeSwaps });
const example = 'An-example-password-1';

const browser = await storeBrowser();
const page = await (await browser.newContext(storeWindow)).newPage();
try {
	await page.goto(`${STORE}/admin/login`, { waitUntil: 'networkidle' });
	await page.locator('input[type=email]').fill(demo.email);
	await page.locator('input[type=password]').fill(example);
	// Store app CR-30: the whole page, with the store's brand panel beside the form.
	await shot(page, 'store-sign-in.png', ['input[type=email]', 'input[type=password]', 'form button[type=submit]@corner', 'a[href$="/forgot-password"]@right'], null);

	if (process.env.ONLY !== 'sign-in') {
		await page.goto(`${STORE}/admin/forgot-password`, { waitUntil: 'networkidle' });
		await page.locator('input[type=email]').fill(demo.email);
		await shot(page, 'store-forgot-password.png', ['input[type=email]', 'form button[type=submit]@corner']);

		await signInOwner(page, {
			invitation: (p) => shot(p, 'store-accept-invitation.png', ['input[autocomplete=name]', 'input[type=password]', 'form button[type=submit]@corner']),
			invited: (p) => shot(p, 'store-accept-invitation-done.png', ['.alert-success', '.card a.btn-primary@corner']),
			reset: (p) => shot(p, 'store-reset-password.png', ['input[type=password]', 'form button[type=submit]@corner']),
		});
		console.log('signed in; now at', new URL(page.url()).pathname);
		await settled(page);
		await shot(page, 'store-home.png', [], null);
	}
} finally {
	await browser.close();
}

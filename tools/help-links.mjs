// CG-G (store app CR-24): the store admin's Help button map, from the guide's own screen list.
//
//   npm run help-links            write ../shopify/frontend/src/app/helpLinks.ts
//   npm run help-links -- --check only compare; exit 1 when the store app's map is out of date
//   --out=<path>                  another place for the map
//
// - Reads tools/shots/store-admin.mjs and the store app's frontend/src/app/routes.tsx as text:
//   nothing is run, nothing signs in.
// - Each screen [name, address] becomes an address pattern (a record's address is matched to the
//   store app's route, such as /dealers/:uuid), and its page is the guide page that shows
//   store/<name>.png. Hidden (draft) pages and the entry pages (roles, help, get started,
//   common tasks) are not used when a screen's own page shows the picture.
// - The admin picks the most specific pattern for the screen it is on; nothing matched opens /store/.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const STORE_APP = resolve(ROOT, '..', 'shopify');
const outArg = process.argv.find((a) => a.startsWith('--out='))?.slice(6);
const OUT = outArg ? resolve(outArg) : join(STORE_APP, 'frontend', 'src', 'app', 'helpLinks.ts');
const CHECK = process.argv.includes('--check');

/** Screens without a picture of their own: [address pattern, picture whose page explains it]. */
const EXTRA = [
	['/credit-requests', 'approvals-inbox'],
	['/forms/subscribers', 'marketing-subscribers'],
	['/settings', 'settings-general'],
	['/settings/b2b', 'b2b-settings'],
	['/settings/approvals', 'approvals-settings'],
	// A saved custom report opens in the builder (not the ready-made report at /reports/:key).
	['/reports/custom/:uuid', 'reports-builder'],
];

// ---------------------------------------------------------------- the guide's pages and pictures
const DOCS = join(ROOT, 'src', 'content', 'docs');
const ENTRY = /^(roles|help)\/|^get-started|\/common-tasks$|^store\/index$/;
const pages = [];
const walk = (dir) => {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, e.name);
		if (e.isDirectory()) walk(p);
		else if (/\.mdx?$/.test(e.name)) {
			const text = readFileSync(p, 'utf8');
			if (/^draft:\s*true\s*$/m.test(text.split(/^---\s*$/m)[1] ?? '')) continue;
			const slug = relative(DOCS, p).replace(/\\/g, '/').replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');
			const pictures = [...text.matchAll(/src="store\/([a-z0-9-]+)\.png"/g)].map((x) => x[1]);
			pages.push({ slug, pictures });
		}
	}
};
walk(DOCS);
const pageFor = (picture) => {
	const all = pages.filter((p) => p.pictures.includes(picture));
	const own = all.filter((p) => !ENTRY.test(p.slug));
	const pick = (own.length > 0 ? own : all)[0];
	return pick ? `/${pick.slug}/` : null;
};

// ---------------------------------------------------------------- the store app's routes
const routesText = readFileSync(join(STORE_APP, 'frontend', 'src', 'app', 'routes.tsx'), 'utf8');
const routes = [];
{
	const stack = [];
	let lastPath = '';
	const prefix = () => [...stack].reverse().find((s) => s.children)?.prefix ?? '';
	const join2 = (a, b) => (b.startsWith('/') ? b : `${a.replace(/\/$/, '')}/${b}`).replace(/\/+/g, '/');
	for (const t of routesText.matchAll(/path:\s*'([^']*)'|children:\s*\[|\[|\]|\{|\}/g)) {
		const tok = t[0];
		if (t[1] !== undefined) {
			lastPath = t[1];
			if (t[1] !== '*') routes.push(join2(prefix() || '/', t[1]));
		} else if (tok.startsWith('children')) {
			stack.push({ children: true, prefix: join2(prefix() || '/', lastPath) });
		} else if (tok === '[' || tok === '{') stack.push({ children: false });
		else stack.pop();
		if (tok === '{') lastPath = '';
	}
}
/** Example addresses for a route: each `:name` filled with a uuid, a word or a channel. */
const samples = (route) => ['aaaaaaaa-1111-2222-3333-444444444444', 'sales', 'email'].map((v) => route.replace(/:[a-z]+/gi, v));

// ---------------------------------------------------------------- the guide's screen list
const shotsText = readFileSync(join(ROOT, 'tools', 'shots', 'store-admin.mjs'), 'utf8');
const UUID = '[0-9a-f-]{32,36}$';
const entries = new Map();
const problems = [];
const add = (pattern, picture) => {
	const page = pageFor(picture);
	if (page === null) return problems.push(`no visible page shows store/${picture}.png (${pattern})`);
	if (!entries.has(pattern)) entries.set(pattern, page);
};
for (const [, name, expr] of shotsText.matchAll(/^\s*\['([a-z0-9-]+)',\s*(.+)$/gm)) {
	const plain = /^`\$\{A\}([^`?#]*)[^`]*`\s*,/.exec(expr);
	if (plain) {
		add(plain[1] === '' ? '/' : plain[1], name);
		continue;
	}
	if (expr.startsWith('choosePosRegister')) continue; // the till is full screen: no top bar
	const link = /firstLink\(`\$\{A\}([^`]+)`,\s*(?:`([^`]+)`|'([^']+)')/.exec(expr);
	if (!link) {
		problems.push(`${name}: address not understood`);
		continue;
	}
	const [, list, tpl, rx] = link;
	const after = /\(p\)\}(\/[a-z-]+)`/.exec(expr)?.[1] ?? '';
	const re = new RegExp((tpl ?? rx).replace('${uuid}', UUID));
	const top = `/${list.split('/')[1]}`;
	const all = routes.filter((r) => r.startsWith(top) && samples(r).some((x) => re.test(x)));
	// A record's address: a route with a `:name` part wins over a fixed one that happens to match.
	const hits = all.some((r) => r.includes(':')) ? all.filter((r) => r.includes(':')) : all;
	if (hits.length !== 1) {
		problems.push(`${name}: ${hits.length} routes match (${hits.join(', ')})`);
		continue;
	}
	add(hits[0] + after, name);
}
for (const [pattern, picture] of EXTRA) add(pattern, picture);
if (!entries.has('/')) problems.push('the dashboard has no page');

// ---------------------------------------------------------------- write or check
const sorted = [...entries].sort(([a], [b]) => a.localeCompare(b));
const body = [
	"// Generated by CommerceGuide's tools/help-links.mjs (CR-24, CG-G). Do not edit by hand:",
	'// run `npm run help-links` in the guide after its pages or screens change.',
	'// [admin address pattern, guide page]; `:name` matches one part of the address.',
	'export const HELP_LINKS: ReadonlyArray<readonly [string, string]> = [',
	...sorted.map(([p, g]) => `  ['${p}', '${g}'],`),
	']',
	'',
].join('\n');

if (problems.length > 0) {
	console.error(problems.map((p) => `- ${p}`).join('\n'));
	process.exit(1);
}
const unmatched = routes.filter((r) => !['/login', '/forgot-password', '/reset-password', '/accept-invitation', '/sso', '/pos', '/warehouse', '/warehouse/:screen'].includes(r) && !entries.has(r));
if (CHECK) {
	const now = existsSync(OUT) ? readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
	if (now !== body) {
		console.error(`${OUT} is out of date: run npm run help-links`);
		process.exit(1);
	}
	console.log(`help links up to date: ${sorted.length} addresses.`);
} else {
	writeFileSync(OUT, body);
	console.log(`wrote ${sorted.length} addresses to ${OUT}`);
	if (unmatched.length > 0) console.log(`routes using the nearest address: ${unmatched.join(' ')}`);
}

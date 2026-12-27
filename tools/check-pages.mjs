// CG-F: checks every page of the guide (the .mdx sources), before a release.
//   npm run check:pages
//
// - a screen page (under store/ or enroll/, not an index, recipe or hidden page) has its <ScreenInfo>;
// - every <Shot> has a src that exists and a non-empty alt;
// - every picture in src/assets/shots is used by some page (hidden pages count, so their pictures are kept);
// - a store admin picture's numbered notes (<ol class="cg-callouts">) match its markers in tools/shots/store-admin.mjs;
// - no visible page names a local host, the store app's code name, or looks like it holds a secret.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const docs = join(process.cwd(), 'src', 'content', 'docs');
const shots = join(process.cwd(), 'src', 'assets', 'shots');
const walk = (dir, ext, out = []) => {
	for (const name of readdirSync(dir)) {
		const p = join(dir, name);
		if (statSync(p).isDirectory()) walk(p, ext, out);
		else if (name.endsWith(ext)) out.push(p);
	}
	return out;
};
const rel = (p, base) => relative(base, p).split(sep).join('/');

const problems = [];
// Markers per store admin screen: the m('…', …) list on its line in the shot script.
const markers = {};
for (const line of readFileSync(join(process.cwd(), 'tools', 'shots', 'store-admin.mjs'), 'utf8').split('\n')) {
	const name = line.match(/^\s*\['([\w-]+)',/)?.[1];
	if (!name) continue;
	const call = line.match(/\bm\(((?:'[^']*'(?:,\s*)?)+)\)/);
	markers[name] = call ? (call[1].match(/'[^']*'/g) ?? []).length : 0;
}
const used = new Set();
// Not screen pages: indexes, recipes and role pages.
const notScreen = (r) => /(^|\/)index\.mdx$/.test(r) || /common-tasks\.mdx$/.test(r) || !/^(store|enroll)\//.test(r);
// Local hosts, the code name, secret-looking values. Example values (sk_Ex4mple7, example.com) are fine.
const forbidden = [
	[/\b[\w.-]+\.local\b/i, 'a local host'],
	[/\blocalhost\b|\b127\.0\.0\.1\b/i, 'a local address'],
	[/shopify/i, 'the store app\'s code name'],
	[/\bsk_(?!Ex4mple7\b)[A-Za-z0-9]{6,}/, 'an API key'],
	[/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'a private key'],
	[/\b(password|secret|token)\s*[:=]\s*["']?(?![\w-]*example)[A-Za-z0-9!@#$%^&*_-]{8,}/i, 'a password or secret value'],
];

let pages = 0;
for (const file of walk(docs, '.mdx')) {
	const r = rel(file, docs);
	const text = readFileSync(file, 'utf8');
	const hidden = /^---[\s\S]*?\ndraft:\s*true\b[\s\S]*?\n---/.test(text);
	for (const [, src] of text.matchAll(/<Shot\s[^>]*?src="([^"]+)"/g)) used.add(src);
	if (hidden) continue;
	pages++;
	if (!notScreen(r) && !text.includes('<ScreenInfo')) problems.push(`${r}: no <ScreenInfo> box`);
	for (const [tag] of text.matchAll(/<Shot\s[^>]*?\/>/g)) {
		const src = tag.match(/src="([^"]+)"/)?.[1];
		const alt = tag.match(/alt="([^"]*)"/)?.[1] ?? '';
		if (!src) problems.push(`${r}: a <Shot> without src`);
		else if (!existsSync(join(shots, src))) problems.push(`${r}: picture ${src} doesn't exist`);
		if (alt.trim().length < 10) problems.push(`${r}: ${src ?? 'a picture'} has no proper alt text`);
	}
	for (const [, name, ol, body] of text.matchAll(/<Shot\s[^>]*?src="store\/([\w-]+)\.png"[^>]*\/>\s*(<ol class="cg-callouts">([\s\S]*?)<\/ol>)?/g)) {
		if (!(name in markers)) continue;
		const notes = ol ? (body.match(/<li>/g) ?? []).length : 0;
		if (notes !== markers[name]) problems.push(`${r}: ${name}.png has ${markers[name]} marker(s) but ${notes} numbered note(s)`);
	}
	text.split('\n').forEach((line, i) => {
		for (const [re, what] of forbidden) {
			if (re.test(line)) problems.push(`${r}:${i + 1}: ${what}: ${line.trim().slice(0, 100)}`);
		}
	});
}
// Pictures the shot scripts save as a check and no page shows (Astro ships only the pictures pages use).
const checkOnly = new Set(['store/store-home.png']);
for (const png of walk(shots, '.png')) {
	const r = rel(png, shots);
	if (!used.has(r) && !checkOnly.has(r)) problems.push(`picture ${r} isn't used by any page`);
}

for (const p of problems) console.log(p);
console.log(`${pages} visible pages checked, ${used.size} pictures used, ${problems.length} problem(s).`);
process.exitCode = problems.length ? 1 : 0;

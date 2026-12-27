// Checks that every link inside the built site (dist/) points to a page that exists.
//   npm run check:links   (after npm run build)
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = join(process.cwd(), 'dist');
const files = [];
(function walk(dir) {
	for (const name of readdirSync(dir)) {
		const p = join(dir, name);
		if (statSync(p).isDirectory()) walk(p);
		else if (name.endsWith('.html')) files.push(p);
	}
})(root);

const pages = new Set();
for (const f of files) {
	const url = '/' + relative(root, f).split(sep).join('/');
	pages.add(url);
	if (url.endsWith('index.html')) pages.add(url.slice(0, -'index.html'.length));
}

let broken = 0;
for (const f of files) {
	const html = readFileSync(f, 'utf8');
	for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
		if (/^\/(_astro|pagefind)\//.test(href) || /\.(svg|css|js|webp|png|xml|ico)$/.test(href)) continue;
		if (!pages.has(href) && !pages.has(href.replace(/\/?$/, '/'))) {
			console.log(`BROKEN ${href}  (in ${relative(root, f)})`);
			broken++;
		}
	}
}
console.log(`${files.length} pages checked, ${broken} broken link(s).`);

// CG-G (store app CR-24): the apps' Help buttons must open pages that exist. Checked when the apps
// sit next to the guide, as on the development computer; elsewhere skipped, and it says so.
const maps = [
	['store admin', join(process.cwd(), '..', 'shopify', 'frontend', 'src', 'app', 'helpLinks.ts'), /\['[^']*', '(\/[^']*)'\]/g, '/store/'],
	['Enroll', join(process.cwd(), '..', 'onboardai-cake', 'config', 'guide_links.php'), /=>\s*'(\/[^']*)'/g, '/enroll/'],
];
for (const [app, file, re, start] of maps) {
	if (!existsSync(file)) {
		console.log(`${app} Help links: skipped (${file} not found).`);
		continue;
	}
	const targets = [...new Set([start, ...[...readFileSync(file, 'utf8').matchAll(re)].map((x) => x[1])])];
	const missing = targets.filter((t) => !pages.has(t));
	for (const t of missing) console.log(`BROKEN ${t}  (${app} Help button)`);
	broken += missing.length;
	console.log(`${app} Help links: ${targets.length} pages checked, ${missing.length} missing.`);
}
process.exitCode = broken ? 1 : 0;

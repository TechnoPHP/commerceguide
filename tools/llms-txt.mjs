// CG-I: writes dist/llms.txt (a map of the guide for AI tools: each page's title, address and
// description, by section) and dist/llms-full.txt (every page's text as plain Markdown).
// Runs after `astro build` (npm run build). Reads only src/content/docs; nothing is fetched.
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'src', 'content', 'docs');
const DIST = join(ROOT, 'dist');
const SITE = 'https://guide.saleswim.com';

/** Every .md / .mdx file under a folder. */
const walk = (dir) => readdirSync(dir).flatMap((f) => {
	const p = join(dir, f);
	return statSync(p).isDirectory() ? walk(p) : /\.mdx?$/.test(f) ? [p] : [];
});

/** Frontmatter (the few fields used here) and the body. */
function parse(file) {
	const raw = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
	const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
	const fm = m ? m[1] : '';
	const field = (name) => fm.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^['"]|['"]$/g, '');
	const order = Number(fm.match(/^\s+order:\s*(\d+)/m)?.[1] ?? 999);
	const hero = fm.match(/^hero:\n([\s\S]*?)(?=^\S|$(?![\s\S]))/m)?.[1] ?? '';
	const heroField = (name) => hero.match(new RegExp(`^\\s+${name}:\\s*(.+)$`, 'm'))?.[1].trim();
	return { title: field('title'), description: field('description'), order, heroTitle: heroField('title'), heroTagline: heroField('tagline'), body: m ? m[2] : raw };
}

/** The page's text as plain Markdown: no imports, comments or components; pictures as their description. */
function text(body) {
	return body
		.replace(/^import .*$/gm, '')
		.replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
		.replace(/<ScreenInfo\s+where="([^"]*)"\s+who="([^"]*)"(?:\s+time="([^"]*)")?\s*\/>/g, (_, w, who, t) => `Where: ${w}. Who: ${who}.${t ? ` Time: ${t}.` : ''}`)
		.replace(/<Shot\s[^>]*alt="([^"]*)"[^>]*\/>/g, '[Picture: $1]')
		.replace(/<Aside[^>]*type="(\w+)"[^>]*>/g, (_, t) => `${t[0].toUpperCase()}${t.slice(1)}:`)
		.replace(/^[ \t]*<li>/gm, '- ')
		.replace(/<\/?(?:Aside|Steps|ol|ul|li|CardGrid|Card|LinkCard|Tabs|TabItem|strong|em|p|div|span|br)\b[^>]*>/g, '')
		.replace(/<[A-Z][^>]*\/>/g, '')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

const SECTIONS = [
	['', 'Start here'],
	['get-started', 'Start here'],
	['roles', 'Guides by role'],
	['enroll', 'Enroll: open and manage your store'],
	['store', 'eCommerce Store: run your store'],
	['help', 'Help'],
];
const HIDDEN = new Set(['roles/dealer-buyer', 'roles/shopper', 'roles/enroll-team']); // not in the sidebar (CG-F)

const pages = walk(DOCS).map((file) => {
	const rel = relative(DOCS, file).split(sep).join('/').replace(/\.mdx?$/, '');
	const id = rel === 'index' ? '' : rel.replace(/\/index$/, '');
	const top = id.split('/')[0];
	return { id, top, file: rel, url: `${SITE}/${id ? `${id}/` : ''}`, ...parse(file) };
}).filter((p) => !HIDDEN.has(p.id) && existsSync(join(DIST, p.id, 'index.html')));

// Sidebar order: by section, then folder, then each page's `sidebar.order`, then its file name.
const sectionOf = (p) => {
	const i = SECTIONS.findIndex(([key]) => key === p.top);
	return i < 0 ? 99 : i;
};
const folderOf = (p) => (p.file.endsWith('/index') ? p.id : p.id.split('/').slice(0, -1).join('/'));
const isIndex = (p) => (p.id === '' || p.file.endsWith('/index') || p.id === p.top ? 0 : 1);
pages.sort((a, b) => sectionOf(a) - sectionOf(b)
	|| folderOf(a).localeCompare(folderOf(b))
	|| isIndex(a) - isIndex(b)
	|| a.order - b.order
	|| a.file.localeCompare(b.file));

const home = pages.find((p) => p.id === '');
let map = `# eCommerce Guide\n\n> ${home?.description ?? ''}\n\n`
	+ 'The user guide of two products: **Enroll**, where a seller signs up, chooses a store type, add-ons and a plan, and opens an online store; and the **eCommerce Store**, the store admin where they run it (products, stock, orders, POS, customers and dealers, marketing, tax, reports, settings). Each page explains one screen: what it is for, every field with an example, the steps, and the messages it can show. Written for store owners and their staff, with India in mind (INR, GST).\n\n'
	+ `The whole guide as one text file: ${SITE}/llms-full.txt\n`;
let full = `# eCommerce Guide: the full text\n\nSource: ${SITE}/ · Map: ${SITE}/llms.txt\n`;
let current = null;
for (const p of pages) {
	const section = SECTIONS.find(([key]) => key === p.top)?.[1] ?? 'More';
	if (section !== current) {
		map += `\n## ${section}\n\n`;
		current = section;
	}
	const title = p.id === '' ? (p.heroTitle ?? p.title) : p.title;
	map += `- [${title}](${p.url})${p.description ? `: ${p.description}` : ''}\n`;
	const content = p.id === '' ? [p.heroTagline, p.description].filter(Boolean).join('\n\n') : text(p.body);
	full += `\n---\n\n# ${title}\n\nAddress: ${p.url}\n${p.description ? `\n${p.description}\n` : ''}\n${content}\n`;
}

writeFileSync(join(DIST, 'llms.txt'), map);
writeFileSync(join(DIST, 'llms-full.txt'), full);
console.log(`llms.txt: ${pages.length} pages; llms-full.txt: ${Math.round(full.length / 1024)} KB`);

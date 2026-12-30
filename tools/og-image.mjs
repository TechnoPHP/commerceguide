// CG-I: the share picture (og:image), 1200 × 630, drawn from the home page's headline and the store
// dashboard screenshot. Run after retaking store/home-dashboard.png: `npm run og-image`.
// Writes public/og-image.png (served at /og-image.png). Uses only local files; nothing is fetched.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const b64 = (p) => readFileSync(join(ROOT, p)).toString('base64');
const shot = `data:image/png;base64,${b64('src/assets/shots/store/home-dashboard.png')}`;
const logo = `data:image/svg+xml;base64,${b64('src/assets/logo.svg')}`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; overflow: hidden; font-family: 'Segoe UI', Inter, system-ui, sans-serif;
  background: radial-gradient(700px 420px at 12% 20%, #14b8a633, transparent 70%),
              radial-gradient(600px 380px at 90% 85%, #f59e0b2e, transparent 70%), #0b1f1d; color: #ecfeff; }
.copy { position: absolute; left: 72px; top: 0; bottom: 0; width: 560px; display: flex; flex-direction: column; justify-content: center; gap: 22px; }
.brand { display: flex; align-items: center; gap: 14px; font-size: 26px; font-weight: 700; color: #99f6e4; }
.brand img { width: 44px; height: 44px; }
h1 { font-size: 56px; line-height: 1.05; font-weight: 800; letter-spacing: -1.5px; color: #fff; }
p { font-size: 25px; line-height: 1.4; color: #b6d7d3; }
.url { font-size: 22px; font-weight: 600; color: #fbbf24; }
.frame { position: absolute; right: -60px; top: 92px; width: 620px; border-radius: 16px; overflow: hidden;
  border: 1px solid #ffffff2e; box-shadow: 0 30px 80px #0009; background: #fff; }
.bar { height: 30px; background: #e5e7eb; display: flex; gap: 8px; align-items: center; padding: 0 14px; }
.bar span { width: 11px; height: 11px; border-radius: 50%; background: #9ca3af; }
.frame img { display: block; width: 100%; height: 470px; object-fit: cover; object-position: top left; }
</style></head><body>
<div class="copy">
  <div class="brand"><img src="${logo}" alt="">eCommerce Guide</div>
  <h1>Start selling online, step by step</h1>
  <p>Open and run your online store with Enroll and the eCommerce Store: every screen explained.</p>
  <div class="url">guide.saleswim.com</div>
</div>
<div class="frame"><div class="bar"><span></span><span></span><span></span></div><img src="${shot}" alt=""></div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'load' });
await page.screenshot({ path: join(ROOT, 'public', 'og-image.png') });
await browser.close();
console.log('saved public/og-image.png');

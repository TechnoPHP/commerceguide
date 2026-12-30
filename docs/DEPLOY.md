# CommerceGuide — how to build and put the site online

CommerceGuide is a static site: plain HTML, CSS, pictures and a search index in `dist/`. No PHP, no database and no Node.js are needed on the server. Node.js is needed only on the computer that builds the site.

The steps below use `guide.yourplatform.example` for the guide's address; use your own subdomain. Nothing here has been deployed. Hosting, DNS and the certificate are done by you.

## 1. Before the first deploy (once)

1. **Choose the address**, for example `guide.yourplatform.example`. Create a DNS `A` (or `CNAME`) record for it that points to the web server.
2. **Set the address in `astro.config.mjs`** (done for `https://guide.saleswim.com`, CG-I). It is `site` at the top of `defineConfig({ … })`:

   ```js
   export default defineConfig({
   	site: 'https://guide.yourplatform.example',
   	integrations: [ … ],
   });
   ```

   Starlight uses it for each page's canonical address and to make `sitemap-index.xml`. The links inside the guide are relative to the site's root, so nothing else changes. The guide must be served from the root of its own subdomain, not from a sub-folder.
3. **Make a folder on the server** for the site, for example `/var/www/commerceguide/` on Linux or `D:/www/commerceguide/` on Windows.
4. **Add the virtual host.** Copy [`deploy/apache/guide.production.example.conf`](../deploy/apache/guide.production.example.conf), change the address and the folder, and enable it. Then get a certificate for the address, for example with Let's Encrypt (`certbot --apache -d guide.yourplatform.example`), and reload Apache.

## 2. Each release

On the build computer, in the `commerceguide` folder:

1. `npm ci`: installs the exact versions in `package-lock.json`. It is needed only after a fresh checkout or a change to `package.json`.
2. `npm run build`: makes `dist/`. Hidden pages (`draft: true`) are left out of the build.
3. Run the checks. All three must pass:
   - `npm run check:links`: 0 broken links, also for the pages the apps' Help buttons open (when the apps sit next to the guide);
   - `npm run help-links -- --check`: the store admin's Help map is up to date. If it isn't, run `npm run help-links` and commit the changed `frontend/src/app/helpLinks.ts` in the store app;
   - `npm run check:pages`: 0 problems (screen boxes, pictures, alt texts, numbered notes against markers, no local host or secret);
   - no page names the store app's code name: in PowerShell, `(Get-ChildItem dist -Recurse -Filter *.html | Select-String -Pattern "shopify" -SimpleMatch | Measure-Object).Count` must be `0`.
4. Open `npm run preview`, or the local address `guide.saleswim.local`, and look at the home page, one store page and the search.
5. Add a line to [What's new](../src/content/docs/help/whats-new.mdx) if the release changes what the guide covers, and build again.
6. Commit, and tag the release, for example `git tag guide-1.0`.

## 3. Copy the site to the server

Copy the **contents** of `dist/` into a new folder next to the live one, then switch to it. The live site never shows half a copy, and the previous version stays there to go back to.

Linux server, from the build computer:

```sh
rsync -a --delete dist/ deploy@server:/var/www/commerceguide-new/
ssh deploy@server 'cd /var/www && rm -rf commerceguide-old && mv commerceguide commerceguide-old && mv commerceguide-new commerceguide'
```

Windows server: copy `dist\` to `D:\www\commerceguide-new\`, for example with `robocopy dist D:\www\commerceguide-new /MIR`. Then rename `commerceguide` to `commerceguide-old`, and `commerceguide-new` to `commerceguide`.

Static files need no Apache restart.

**To go back to the previous version:** swap the folders back (`commerceguide-old` becomes `commerceguide`).

## 4. After the copy

- Open `https://guide.yourplatform.example/`, a store page, a picture, the search (type "order"), and an address that doesn't exist (it must show the guide's own *Page not found*).
- Check `https://guide.yourplatform.example/sitemap-index.xml` exists.
- **The first time only, turn on the apps' Help buttons:**
  - in the store app and in Enroll, set `GUIDE_URL=https://guide.yourplatform.example` (in `config/.env`, or a `config/guide_local.php` like the development one);
  - open one admin screen in each app and check that its **?** opens the right page.

## 5. Search engines and AI tools (CG-I)

The guide's address is set: `site: 'https://guide.saleswim.com'` in `astro.config.mjs`. Each build then makes:
- a canonical link and `og:url` on every page, and the share picture (`/og-image.png`, made by `npm run og-image` from the dashboard picture);
- `sitemap-index.xml` and `sitemap-0.xml`;
- JSON-LD on every page (WebSite, WebPage, breadcrumbs), FAQPage on *Questions and problems*, HowTo on *Get started*;
- `llms.txt` (a map of the guide for AI tools) and `llms-full.txt` (the whole guide as text), by `tools/llms-txt.mjs` after `astro build`.

`robots.txt` (from `public/`) lets every crawler in and points to the sitemap.

**After the first release with these (once, with your own accounts):**
1. Open `https://guide.saleswim.com/robots.txt`, `/sitemap-index.xml` and `/llms.txt`: each must load.
2. **Google Search Console:** add the property `https://guide.saleswim.com` (a DNS TXT record proves it is yours), then *Sitemaps* → submit `sitemap-index.xml`. *URL inspection* on the home page → *Request indexing*.
3. **Bing Webmaster Tools:** add the site (it can import it from Search Console) and submit the same sitemap. Bing's index also feeds ChatGPT search and Copilot.
4. Check a page's structured data with Google's *Rich Results Test* and the share picture with a link preview (for example paste the address in WhatsApp).

## Notes

- **Production serves `dist/` from git:** `dist/` is committed, and the server's document root is `commerceguide/dist`, so `git pull` there is the whole release (no Node.js on the server). Build and commit `dist/` with every guide change.

- **Search** is Pagefind, built into `dist/pagefind/`. Its `.wasm` file needs the `application/wasm` type, which the example host sets.
- **Caching:** the files under `/_astro/` have a content hash in their names, so the example host lets browsers keep them for a year. HTML pages are always checked again, so a new release shows at once.
- **The local copy** (`deploy/apache/guide.saleswim.local.conf`) serves `dist/` straight from the repository folder. It is for checking only and has no HTTPS.
- **Hidden pages** (the shopper and dealer buyer role pages, the Enroll team pages) stay in the repository and are not built. To show one, remove its `draft: true` line and build again.

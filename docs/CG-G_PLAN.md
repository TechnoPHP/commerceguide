# CG-G — Help links from the apps

**Asked (2026-12-27):** "carry on with the guide", answered with "Help links in the apps". This is PLAN.md's optional item: "a '?' in each admin screen opening its guide page."

**Status:** approved 2026-12-27; implemented 2026-12-28 ([CG-G_LOG.md](CG-G_LOG.md)). The apps' side is the store app's CR-24 (`shopify/docs/IMPLEMENTATION/CR_24_PLAN.md`), which covers the store admin and Enroll.

## The guide's side

1. **`tools/help-links.mjs`** builds the store admin's map.
   - It reads the screen list in `tools/shots/store-admin.mjs`, and for each screen finds the page that shows its picture (`<Shot src="store/<name>.png">`).
   - It turns `firstLink` patterns into route patterns (`/dealers/${uuid}` becomes `/dealers/:uuid`).
   - It writes `frontend/src/app/helpLinks.ts` in the store app, at the path given as an argument.
   - With `--check`, it only compares the two and reports any difference.
   - When several pages show the same picture, the page in the screen's own section wins. Screens not in the list fall back to `/store/`.
2. **`check:links`** also reads both apps' maps (the store app's `helpLinks.ts` and Enroll's `config/guide_links.php`) and fails when a target page is missing.
   - It reads them only when both apps sit next to the guide, as on this computer.
   - Elsewhere it says it skipped them.
3. **Pages:**
   - "Get started" and the FAQ say there is a Help button in the top bar.
   - "What's new" gets an entry.
4. **Pictures:** per CR-24 Q4.
5. **`docs/DEPLOY.md`:** a step to set `GUIDE_URL` in both apps once the guide has its address.

## Records

- A `CG-G_LOG.md` as the work goes, a `CG-G_RECORD.md` at the end, and PLAN.md's C8 table gains a CG-G row.
- Commits in CommerceGuide as each piece is done, not pushed.

# CommerceGuide

The user guides of **Enroll** and the **eCommerce Store**: every screen, what it is for, how to fill it in, with an example record.

It is a static website built with [Astro Starlight](https://starlight.astro.build). The built site (`dist/`) is plain HTML, CSS and a little JavaScript, served on its own subdomain. It needs no PHP and no database.

## Folders

| Folder | What |
|---|---|
| `src/content/docs/` | The pages readers see (Markdown / MDX). |
| `src/components/` | `ScreenInfo` (the "where, who, permission, add-on" box) and `Shot` (a screenshot). |
| `src/assets/shots/` | Screenshots, taken by the scripts in `tools/shots/`. |
| `src/styles/guide.css` | The guide's look. |
| `tools/` | The screenshot scripts and the link check. |
| `deploy/apache/` | The local Apache virtual host (`guide.saleswim.local`). |
| `docs/` | Working documents: the plan, logs and records of each part. Not on the website. |

## Commands

Run them in this folder (PowerShell on Windows).

| Command | What |
|---|---|
| `npm install` | Once, after cloning. Then `npx playwright install chromium` for the screenshots. |
| `npm run dev` | A local preview at http://localhost:4321 that reloads as you edit. |
| (Apache) | The built site at **http://guide.saleswim.local**: see `deploy/apache/guide.saleswim.local.conf` (a hosts line and a virtual host; run `npm run build` after each change). |
| `npm run build` | The site in `dist/`, with its search index. |
| `npm run check:links` | After a build: every link inside the site leads to a page. |
| `npm run shots:enroll` | Retake Enroll's sign-up screenshots from the **local** Enroll (`ENROLL_URL`, default `http://enrollnow.local`). |
| `npm run shots:enroll-owner` | Retake the owner's account screenshots. Signs in as the newest demo owner from `shots:enroll`, or `OWNER_EMAIL`. Set `OWNER_EMAIL` to the demo store's owner (`asha.owner+my2xxdq4@example.com`), because a later sign-up run makes a newer owner with no store. |
| `npm run shots:enroll-staff` | The Enroll team's screens: a read-only tour. Their pages are hidden drafts (no super admin content on the site). Its options prepare the owner pages' demo store: `--create-store` creates *Demo Home & Living* for a client, `--addons` gives it its two add-ons, and `--review-only` stops at the review. Uses `OWNER_EMAIL` like the owner script. |
| `php tools/shots/enroll-helper.php <enroll root> <command>` | Runs inside the local Enroll, so no secret leaves it. The commands are a test bucket, the S3 setting, a staff login with a new random password (read only through a pipe), and `demo-no-charge` (marks the demo store's first invoice paid). See the file's header. |

## Screenshots

- **Local apps only:** the scripts refuse any address that isn't local (`localhost`, `*.local`, `*.test`).
- **Example records:** every picture shows the guide's example data, fake names and `example.com` addresses. The platform's address is shown as `yourplatform.example`.
- **Numbered markers:** each picture has amber numbers that match the list under it on the page.
- **No payment:** the sign-up script stops at "Review & pay" and never opens the payment window. The owner script never selects a pay, change plan, cancel, add or remove button.
- **The staff tour only looks:** it never presses a save, delete, retry or run button. The only exceptions are the two options approved for the demo store: `--create-store` ("Confirm & create store", no payment) and `--addons` ("Save modules & features").
- **Passwords:** the owner script stops on "Set a new password" without saving. The staff tour signs in as `guide.staff@example.com` with a new random password from the helper, passed through a pipe and never shown or saved. You can give a login in `ENROLL_STAFF_EMAIL` and `ENROLL_STAFF_PASSWORD` instead, never in a file.
- **What a run leaves behind:** each sign-up run leaves one demo owner (`asha.owner+<run>@example.com`) and its sign-up in the local Enroll database. `--create-store` also leaves a store: its record, its database on the local MySQL, and one empty folder in the S3 bucket the local Enroll uses.

## Deploying

1. Run `npm run build`.
2. Copy `dist/` to the server.
3. Point the subdomain's web server (an Apache virtual host) at that folder.

The site uses root-relative links, so it must be served at the root of its own (sub)domain.

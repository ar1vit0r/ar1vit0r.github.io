# AGENTS.md

## What this is

Single-page portfolio site (`ar1vit0r.github.io`), deployed via GitHub Pages directly from root. No build, no install, no test suite.

Three files: `index.html` (markup), `style.css` (styling), `app.js` (behavior). `resume.pdf` is linked from the hero. `profile-readme.md` is the GitHub profile README — separate concern, not part of this site.

## Gotchas

- **`app.js` is ES modules** (`type="module"`). Uses import map in `index.html` `<head>` for Three.js (`three@x.y.z` via jsdelivr). Keep Three.js pinned when bumping.
- **i18n is manual duplication**: every user-facing string lives in HTML (`data-i18n="key"`) AND in the `translations` object in `app.js`. Both languages (`en`, `pt`) must be updated together or the swap silently no-ops.
- **`CLAUDE.md` is gitignored** (`.gitignore` line 1). Do not reference it from tracked files. Do not copy it to `docs/`.
- **No dev server needed**: open `index.html` in browser or use any static file server.
- **`profile-readme.md`** renders on the GitHub profile page, not the portfolio site. Edit separately.

## Verify changes visually

No automated tests. After edits, open in browser or serve with `npx serve .` to check.

## Commit convention

`type(portfolio): summary` (e.g. `feat(portfolio):`, `fix(portfolio):`).

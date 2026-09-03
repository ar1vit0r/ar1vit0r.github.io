# AGENTS.md

## What this is

Single-page portfolio site (`ar1vit0r.github.io`), deployed via GitHub Pages directly from root. No build, no install, no test suite.

Three files: `index.html` (markup), `style.css` (styling), `app.js` (entry point). `resume.pdf` is linked from the hero. `profile-readme.md` is the GitHub profile README — separate concern, not part of this site.

## Gotchas

- **i18n is manual duplication**: every user-facing string lives in HTML (`data-i18n="key"`) AND in the `translations` object in `js/i18n.js`. Both languages (`en`, `pt`) must be updated together or the swap silently no-ops. Keys must match exactly.
- **Three.js is pinned** in `index.html` import map (`three@0.169.0` via jsdelivr). When bumping, update the version in both `link rel="modulepreload"` and the `script type="importmap"` block.
- **`app.js` is ES modules** (`type="module"`). It imports `js/` modules which self-register; `app.js` only calls init functions.
- **No dev server needed**: open `index.html` in browser or use `npx serve .`.
- **`CLAUDE.md` is gitignored** (`.gitignore` line 1). Do not reference it from tracked files. Do not copy it to `docs/`.
- **`profile-readme.md`** renders on the GitHub profile page, not the portfolio site. Edit separately.
- **Reveal-on-scroll has two mechanisms**: `.reveal` (whole-element fade-in via `initScrollReveal()`) and `[data-reveal]` (per-word span split via separate `IntersectionObserver`). Both gate on boot sequence completion.
- **Contact form** posts to external `api.lazyforms.com` endpoint. No backend in this repo; success/error is just class toggles on `#form-success`/`#form-error`.

## Verify changes visually

No automated tests. After edits, open in browser or serve with `npx serve .` to check.

## Commit convention

`type: summary` (e.g. `feat:`, `fix:`).

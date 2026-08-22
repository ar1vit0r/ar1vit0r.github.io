# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A single-page personal portfolio site (`ar1vit0r.github.io`), deployed via GitHub Pages directly from
this repo's root, no build step. Three files carry the whole site:

- `index.html` — all markup, single page with anchor-linked sections (`#hero`, `#about`, `#skills`,
  `#projects`, `#education`, `#contact`)
- `style.css` — all styling, cyberpunk/sci-fi theme driven by CSS custom properties in `:root`
  (`--bg`, `--cyan`, `--magenta`, `--font-display`, etc.)
- `app.js` — all behavior, ES module (`type="module"`), vanilla JS with Three.js as sole dependency

`resume.pdf` is linked directly from the hero section. `ship.glb` is the GLTF warship model used
in the boot sequence (Kenney Space Kit, CC0). `profile-readme.md` is the GitHub profile
README (renders on the ar1vit0r GitHub profile page), unrelated to the portfolio site itself, edit
it separately.

## Working on this site

No install, no build, no test command. To preview changes, open `index.html` directly in a browser
or serve the directory with any static file server. Verify changes visually (a browser check, or the
`run` skill if driving a browser), there is no automated test suite.

## Architecture notes

**i18n**: All user-facing copy lives twice, once in `index.html` as the default (English) text with a
`data-i18n="key"` attribute, and once in the `translations` object in `app.js` (`en` and `pt` keys).
`setLang()` swaps `innerHTML` for every `[data-i18n]` element from that object. When changing copy,
update both the HTML default and both language entries in `translations`, keys must match exactly or
the swap silently no-ops for that element. Language choice persists via `localStorage.getItem('lang')`.

**Effects are independent, self-contained blocks in `app.js`**, each wired to its own DOM query and
`IntersectionObserver` or event listener (boot sequence, particle background, custom cursor, scroll
reveal, text scramble on section titles, glitch-on-hover, magnetic hover, 3D tilt on `.glass-card`,
number counters, project filters). They don't share state, adding or removing one effect is usually a
self-contained edit to one block plus its corresponding CSS classes.

**Particle background is Three.js, the one real dependency in this repo.** `app.js` is loaded as
`type="module"` and imports Three.js plus addons via the import map in `index.html`'s `<head>`,
pinned to `three@0.169.0` on jsdelivr. The import map also maps `three/addons/` for post-processing
and loaders. Addons used: `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `OutputPass`,
`GLTFLoader`. Keep versions pinned when bumping.

The renderer draws a `THREE.Points` field onto the `#particles` canvas (fixed, full-viewport,
`pointer-events: none`). Particles are split into3 parallax layers (near/mid/far) with different
depths, sizes, and animation speeds. Vertex colors create a cyan-to-magenta nebula gradient based
on depth. Bloom post-processing (`UnrealBloomPass`, strength 0.8, radius 0.4, threshold 0.85)
makes emissive objects glow.

**Boot sequence is a cinematic warp scene.** While `#boot` is visible, particles run in "warp" mode
(`warpActive`): they translate along z toward the camera at 4x speed, decelerating over 1.5s when
`finishBoot()` calls `triggerWarpExit()`. Two ships converge from opposite sides:

- **Left ship** — wireframe primitives (cone hull + box wings), `THREE.MeshStandardMaterial` with
  emissive for bloom pickup.
- **Right ship** — GLTF model (`ship.glb`, Kenney Space Kit craft_racer, CC0, 19KB), same
  emissive wireframe material applied via `GLTFLoader`.

Both start at x = -3/+3, converge toward center (x = 0) during warp, shrinking as they approach.
At ~60% progress, a **multi-ring portal** appears at center:3 concentric torus rings (inner cyan,
mid purple, outer cyan) spinning at different speeds/directions, plus a glowing core sphere. The
portal pulses via sine-modulated opacity, then fades out after ships vanish.

**Engine trail** —50 particles streak backward from the right ship during warp, additive blending.
**Camera shake** —300ms random offset on warp exit.

After boot, the warp/ship visual winds down while hero text types in (seamless transition, no
hard cut to ambient). `.boot`'s background is intentionally translucent so the scene reads through.

**Reveal-on-scroll** has two independent mechanisms, don't confuse them: `.reveal` (whole-element
fade-in via `initScrollReveal()`) and `[data-reveal]` (per-word span split via a separate
`IntersectionObserver`, `.reveal-text`/`.reveal-word` classes). Both must run after `finishBoot()`
completes, the boot sequence gates everything else on the page.

**Contact form** posts to an external endpoint (`api.lazyforms.com`) via `fetch`, no backend in this
repo. Success/error UI is just class toggles on `#form-success` / `#form-error`.

**Theme**: dark-theme-only. A day/night toggle existed briefly and was reverted
(`cd4700f fix(portfolio): remove auto day/night theme toggle`).

## Conventions from git history

Commit subjects follow `type(portfolio): summary` (`feat(portfolio):`, `fix(portfolio):`), matches
this user's global convention with `portfolio` as the fixed scope for this repo.

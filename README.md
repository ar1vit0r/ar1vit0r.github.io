# ar1vit0r.github.io

Developer portfolio — sci-fi themed, cyberpunk aesthetic. Single-page site with Three.js particle effects, Stargate-inspired portal animation, and i18n (EN/PT).

## Stack

- **HTML/CSS/JS** — vanilla, ES modules
- **Three.js** — 3D particle system, portal animation, bloom post-processing
- **GoatCounter** — privacy-friendly analytics

## Local development

No build step. Open `index.html` in a browser or use any static file server:

```sh
npx serve .
```

## Structure

```
├── index.html          Markup
├── style.css           Theme & responsive styles
├── app.js              Entry point, imports js/ modules
├── js/
│   ├── scene.js        Three.js setup, ships, portal, animation loop
│   ├── boot.js         Boot sequence & typing effect
│   ├── cursor.js       Custom cursor
│   ├── nav.js          Navigation, scroll effects, hamburger
│   ├── form.js         Contact form (LazyForms API)
│   ├── filters.js      Project category filters
│   ├── i18n.js         English/Portuguese translations
│   └── effects.js      Text scramble, tilt cards, glitch-on-hover, number counters
├── ship.glb            3D model (Kenney Space Kit, CC0)
├── favicon.svg         Site icon
├── og-image.png        Social preview image (og:image / twitter:image)
└── resume.pdf          Linked from hero section
```

## Deployed at

[ar1vit0r.github.io](https://ar1vit0r.github.io)

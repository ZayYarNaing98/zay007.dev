# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start dev server (hot reload)
npm run build     # tsc type-check + vite build → dist/
npm run lint      # eslint on all .ts/.tsx files
npm run preview   # preview the production build locally
```

There is no test suite configured.

Type-check only (no emit):
```bash
npx tsc --noEmit
```

## Architecture

Single-page portfolio built with React 19 + TypeScript, bundled by Vite 8. No routing — the entire page is one component.

### Content

All portfolio content (name, title, url, bio, links, skills) lives in the `data` object in `src/data.ts` — the single source of truth. `src/App.tsx` renders it, and the build (`scripts/postbuild.mjs`) generates the agent-native files from it. To update content, edit `src/data.ts` only. Link icons are mapped by `link.label` via `iconMap` in `App.tsx`.

### Agent-native build (isitagentready.com)

The site is a client SPA, so `npm run build` runs an extra `scripts/postbuild.mjs` step that makes it readable to AI agents and no-JS crawlers:

- **Pre-render**: SSR-builds `src/entry-server.tsx` and injects the real HTML into `dist/index.html` at the `<!--ssr-outlet-->` marker. `src/main.tsx` then `hydrateRoot`s that markup (and falls back to `createRoot` in dev, where the root is empty).
- **JSON-LD** `Person` is generated from `data` and injected at the `<!--ssr-head-->` marker.
- **`dist/llms.txt`** and **`dist/sitemap.xml`** are generated from `data`.
- **`public/robots.txt`** (static) explicitly allows AI crawlers and points to the sitemap.

The social preview card is `public/og-image.jpg` (1200×630), referenced by the `og:image` / `twitter:image` tags in `index.html`; regenerate it if the name, title or look changes. `theme-color` (browser bar) is set by the inline theme script in `index.html` and kept in sync by `src/theme.ts`.

The canonical domain is hardcoded as `data.url` (`https://zayarnaing.com`) in `src/data.ts`; meta/OG/canonical tags in `index.html` use the same domain. Change both if the domain changes.

### View counter

The footer's view count comes from a separate Worker in `views-counter/` (scaffolded with `npm create cloudflare@latest views-counter`). It stores the count in one SQLite-backed Durable Object and has no public URL (`workers_dev: false`). The site Worker (`worker/index.ts`) reaches it through the `VIEWS` service binding and answers `GET /api/views` (read) and `POST /api/views` (increment). `src/ViewCount.tsx` POSTs once per browser session and GETs after that; it renders nothing if the counter is unreachable. The deploy workflow deploys `views-counter` before the site. To run both locally after `npm run build`: `npx wrangler dev -c dist/zay007_dev/wrangler.json -c views-counter/wrangler.jsonc`.

### Styling

Two CSS files, no CSS framework:

- `src/index.css` — global reset, typography, CSS custom properties (`--bg`, `--fg`, `--muted`, `--accent`, `--border`, `--tag-bg`, `--tag-fg`, `--link`), and dark mode overrides via `@media (prefers-color-scheme: dark)`. Edit here to change the colour scheme.
- `src/App.css` — all layout and component styles, scoped by class names. Edit here to change spacing, card styles, section headings, etc.

### Themes

Two independent choices on `<html>`: `data-style` (the look: `mystic`, the default, `anime`, `spider`, `alien`, `doomsday`, `bat`, `banana` or `frost`) and `data-theme` (`dark` or `light`). The inline script in `index.html` sets both before first paint and `src/theme.ts` keeps them in sync; the browser bar colours are in both files.

- `mystic`: the spell-circle look described below. It is also what gets pre-rendered.
- `anime`: an original manga-panel scene (`src/AnimeHero.tsx`, inline SVG coloured by CSS variables), falling petals (`src/Petals.tsx`) and overrides in `src/anime.css`.
- `spider`: a hooded hero swinging over a comic-book city (`src/SpiderHero.tsx`, which also draws the page's webs) and `src/spider.css`.
- `alien`: a wrist device whose dial cycles through creatures (`src/AlienHero.tsx`) and `src/alien.css`.
- `doomsday` uses an original eclipse and clock (`src/DoomsdayHero.tsx` and `src/doomsday.css`).
- `bat`: a caped figure over a gothic city (`src/BatHero.tsx`) and `src/bat.css`.
- `banana`: bananas working a conveyor belt (`src/BananaHero.tsx`) and `src/banana.css`.
- `frost`: a fox made of ice crystals under the aurora (`src/FrostHero.tsx`) and `src/frost.css`.

The browser tab icon follows the look: `public/favicon.svg` for Mystic, `public/favicons/<look>.svg` for the rest.

`src/themes.css` holds what the looks other than Mystic share, the theme controls and the loading screen (shown for `LOADING_MS` in `App.tsx` when switching). The picker is `src/ThemeMenu.tsx`. Each look lays the page out differently with the same HTML; see "Layout" in its CSS file. All art is original: no characters or logos from existing shows.

To add a look, add it to `Style`, `STYLES` and `BAR` in `src/theme.ts` and to `bars` in the `index.html` script, choose its hero and background in `App.tsx`, add its tab icon to `public/favicons/`, give it a loading icon in `src/themes.css`, and write its CSS file.

### 3D layer

No 3D library — everything is hand-rolled:

- `src/SpellCircle.tsx` — the hero: a mystic spell circle (purple rings, gold code-glyph runes, star polygons, glowing core, sparks off the outer ring). Each layer is a flat disc tilted in 3D; an orthographic view of a plane is affine, so each layer is drawn in its own 2D coordinates via `ctx.setTransform`. Layers sit at different depths along the disc normal for parallax; hover speeds it up.
- `src/Scene3D.tsx` — fixed full-viewport `<canvas>` behind the page in the same style: two huge faint sigil rings (same affine-plane technique) and rising gold embers. Pointer and scroll shift the layers by depth.
- Both canvases pause when the tab is hidden and draw one still frame under `prefers-reduced-motion`.
- Rune headings — `.section-heading::before` is a sigil drawn from the `--rune-sigil` SVG mask; the gold underline (`::after`) draws in on scroll via a named view timeline (`--heading`), fully drawn where unsupported.
- Experience thread — an effect in `App.tsx` sets `--thread-px` / `--tip` on `.experience-list` and `data-lit` on each item as the reader scrolls (reading line = 60% of the viewport); CSS in the "Experience thread" block draws it.
- `data-tilt` — any element with this attribute leans towards the pointer. One delegated `pointermove` listener in `App.tsx` sets `--rx`/`--ry`/`--mx`/`--my`; the `[data-tilt]` rule in `App.css` applies the transform. Do not put `overflow: hidden` on a tilt element (it flattens the `translateZ` layers).
- Scroll-in swing (`swing-in`) is a CSS scroll-driven animation behind `@supports`, so pre-rendered content is never hidden without JS.

### TypeScript config

Strict mode is on: `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`. Target is ES2023, bundler module resolution.

## Deployment (Cloudflare Pages)

The site deploys as a static SPA to **Cloudflare Pages** (not Workers). `public/_redirects` is already configured to serve `index.html` for all routes.

### One-time setup

```bash
npm install -g wrangler
wrangler login
```

### Deploy

```bash
npm run build
wrangler pages deploy dist --project-name=zayyarnaing-portfolio
```

The live URL will be `zayyarnaing-portfolio.pages.dev` after the first deploy.

### Custom domain

1. Cloudflare Dashboard → Pages → project → **Custom domains**
2. Add your domain — Cloudflare sets the DNS record automatically if the domain is managed by Cloudflare, or provides a `CNAME` record to add at your registrar.

### Auto-deploy via GitHub

Connect the repo in Cloudflare Pages dashboard:
- Build command: `npm run build`
- Output directory: `dist`

Every push to `main` triggers a redeploy automatically.

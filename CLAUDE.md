# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Static demo sites for 12 ZenTemplates WordPress themes (zenearthpro, zenwaterpro, zenfirepro, zenskypro, zenwindpro, zenlifepro, zenetherpro, zengardenweddingpro, zenofficepro, zenmacramepro, zencoffeepro, zenbeachhotelpro), deployed to Cloudflare Workers via Wrangler. Each theme's demo is a self-contained directory of pre-rendered static HTML exported from the original WordPress demo, with no references to the original host. Local JS replaces WooCommerce AJAX, cart/checkout, search and form handling.

## Architecture

- **wrangler.jsonc** — Cloudflare Workers config. `assets.directory` is `"."` (repo root), so every theme directory is served (e.g. `/zenearthpro/`, `/zenofficepro/`).
- **Each theme directory** contains static HTML pages (`<slug>/index.html`, relative links only), `404.html`, and an `assets/` folder:
  - `assets/wp-content/`, `assets/wp-includes/` — local copies of theme/plugin CSS, JS, fonts and uploaded images (same paths as on the original WordPress install).
  - `assets/external/<host>/` — local copies of third-party assets (Unsplash images, Google Fonts, Font Awesome).
  - `assets/static-demo.js` — interactivity layer: localStorage cart (mini cart, cart page, checkout with demo payment methods and an order-received screen), local page-index search, and form interception (contact, newsletter, comments, login).
- **cart/** and **checkout/** pages were captured from the live site with one product in the cart; `static-demo.js` clones the theme's own cart/checkout row markup and fills it from localStorage.
- **_tools/** — the exporter used to generate the sites (not deployed; excluded in `.assetsignore`). Needs only Perl + curl (bundled with Git Bash):
  `perl _tools/zen-export.pl <slug> <out-root> <cache-dir> _tools/static-demo.tpl.js` (set `REUSE=1` to re-render from the cache without re-crawling). `_tools/serve.pl <root> <port>` is a minimal local static server for previewing.

## Commands

```bash
# Local development server
npx wrangler dev

# Deploy to Cloudflare Workers
npx wrangler deploy
```

## Key Considerations

- HTML files are static exports with inline CSS; bulk changes need scripting or find-and-replace.
- The `pageIndex` array in each `static-demo.js` was generated from page titles at export time.
- Each theme directory is independent; changes to one theme's `static-demo.js` do not propagate to others.

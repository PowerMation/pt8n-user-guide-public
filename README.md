# PT8N Quick Help Guide

The onboarding guide for PT8N (Power Testmation) and Alicia, the AI tester in Azure DevOps.

## What's here

| Folder | Contents |
|---|---|
| `guide/` | The guide, one Markdown file per section, and its screenshots in `guide/img/`. |
| `examples/` | Eleven worked examples, from an empty project to agent runs and a Playwright export. Start at [examples/README.md](examples/README.md). |
| `build/` | The script and stylesheet that turn the guide into one HTML page and a PDF, and `make_public.py` for the public copy. |
| `site/` | The website (Astro + Starlight). It reads `guide/` and `examples/` when it builds. |

Sections:

1. [Getting started](guide/01-getting-started.md)
2. [Your first test plan](guide/02-first-test-plan.md)
3. [Working with Alicia](guide/03-working-with-alicia.md)
4. [Running tests with AI agents](guide/04-running-tests.md)
5. [Knowledge: setup and sync](guide/05-knowledge.md)
6. [Playwright export](guide/06-playwright-export.md)
7. [Troubleshooting](guide/07-troubleshooting.md)

Examples: [the full list](examples/README.md), or start with [01. Set up the project](examples/01-set-up-the-project/README.md).

## Build the HTML page and the PDF

You need Python 3.9 or later and Google Chrome.

```
pip install -r build/requirements.txt
python build/build.py          # dist/pt8n-quick-help-guide.html
python build/build.py print    # dist/print.html, the layout for the PDF
chrome --headless --no-pdf-header-footer --print-to-pdf=dist/pt8n-quick-help-guide.pdf dist/print.html
```

On Windows, Chrome is usually `"C:\Program Files\Google\Chrome\Application\chrome.exe"`. Give it the full path to `print.html`.

The build leaves out the "Notes for the reviewer" blocks, HTML comments and each section's footer, and shows the footer once at the end. `dist/` is not committed: attach the built files to a GitHub release instead.

## Website

The website is built from `guide/` and `examples/`; nothing is copied by hand. You need Node.js 22 or later.

```
cd site
npm ci
npm run dev      # http://localhost:4321/pt8n-user-guide-public/
npm run build    # site/dist/
```

The site has two visual identities. The default follows the product mark and the videos (purple, paper, amber, Anton headings), with the pt8ⁿ mark as header logo and favicon (`src/assets/logo-pt8n.svg`, `public/favicon.svg`, `favicon-32.png`, `favicon-180.png`) and `public/og.jpg` as the social card. `npm run build:bolt` (or `PT_BRAND=bolt`) builds the same site into `site/dist-bolt/` in the blue-violet identity of powert8n.com, with the bolt logo, favicon and card (`src/assets/logo.png`, `public/favicon.png`, `public/og-bolt.jpg`). Only the design tokens in `src/styles/brand.css` and those file references in `astro.config.mjs` differ.

`npm run check:landing` (and `check:landing:bolt`) checks the built home page: one `<h1>`, anchors, links, image sizes, the price outside a collapsed question, and copy that must not come back. `npm run shoot:landing` takes the review screenshots and runs the browser checks; it needs Playwright (`npx -p playwright@latest -c "npm run shoot:landing"`).

It is published from the public repository by `.github/workflows/deploy-site.yml` on every push to `main`. It lives at https://docs.powert8n.com/ (a DNS CNAME record `docs` points to the GitHub organization's `github.io` address; the custom domain is set in the public repository's Settings > Pages). Local builds keep the `/pt8n-user-guide-public/` path unless you set `SITE_URL` and `SITE_BASE`.

## Editing

- Write in English, in plain words, and keep each section's structure.
- Put new screenshots in `guide/img/`, and blur people's and agents' names.

---

© 2026 PowerMation Labs. All rights reserved.

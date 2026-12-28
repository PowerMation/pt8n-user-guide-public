// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightImageZoom from 'starlight-image-zoom';
import starlightLlmsTxt from 'starlight-llms-txt';
import starlightPageActions from 'starlight-page-actions';
import { readdirSync, readFileSync } from 'node:fs';

// The site lives at https://docs.powert8n.com/ (the deploy workflow also sets SITE_URL and SITE_BASE=/).
// Local builds use the same address, so nothing depends on the GitHub organization's name.
const site = process.env.SITE_URL ?? 'https://docs.powert8n.com';
const base = process.env.SITE_BASE ?? '/';
// Identity: the default "t8n" (purple, amber, Figtree display) or "bolt" (blue-violet, powert8n.com), chosen at build
// time. PT_BRAND=bolt builds into dist-bolt/ and marks every page with data-brand="bolt" (src/middleware.ts).
const brand = process.env.PT_BRAND === 'bolt' ? 'bolt' : 't8n';
const root = base.replace(/\/$/, '');
// Each identity has its own mark, favicon and social card: the pt8ⁿ mark (purple box, amber n) by default, the bolt
// under PT_BRAND=bolt. All files sit in public/ or src/assets/; only the references switch.
const identity =
  brand === 'bolt'
    ? { logo: './src/assets/logo.png', favicon: '/favicon.png', og: 'og-bolt.jpg', icons: [] }
    : {
        logo: './src/assets/logo-pt8n.svg',
        favicon: '/favicon.svg',
        og: 'og.jpg',
        icons: [
          { tag: 'link', attrs: { rel: 'icon', type: 'image/png', sizes: '32x32', href: `${root}/favicon-32.png` } },
          { tag: 'link', attrs: { rel: 'apple-touch-icon', href: `${root}/favicon-180.png` } },
        ],
      };
const ogImage = new URL(`${root}/${identity.og}`, site).href;

// One sidebar entry per example, in folder order, labelled with its title ("01 Set up the project").
const examplesDir = new URL('../examples/', import.meta.url);
const exampleItems = readdirSync(examplesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^\d\d-/.test(d.name))
  .map((d) => d.name)
  .sort()
  .map((name) => {
    const title = readFileSync(new URL(`${name}/README.md`, examplesDir), 'utf8').match(/^# (.*)$/m)?.[1] ?? name;
    return { label: title.replace(/^(\d\d)\. /, '$1 '), link: `/examples/${name}/` };
  });

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  outDir: brand === 'bolt' ? './dist-bolt' : './dist',
  vite: { define: { 'import.meta.env.PT_BRAND': JSON.stringify(brand) } },
  integrations: [
    starlight({
      title: 'PT8N',
      // the site title (PT8N) follows the mark, so the mark itself is decorative
      logo: { src: identity.logo, alt: '' },
      favicon: identity.favicon,
      customCss: ['@fontsource-variable/inter', '@fontsource-variable/figtree/wght.css', './src/styles/brand.css', './src/styles/captures.css', './src/styles/conversation.css'],
      // The home page hero (only index.mdx has `hero` front matter); other pages fall back to Starlight's.
      // Head adds the Figtree preload on the home page only (default identity).
      // PageFrame adds the landing footer outside <main> on the home page.
      components: {
        Hero: './src/components/landing/Hero.astro',
        Head: './src/components/landing/Head.astro',
        PageFrame: './src/components/landing/PageFrame.astro',
        // tap-to-zoom for every image, plus compact frames for tall captures (src/data/captures.mjs)
        MarkdownContent: './src/components/captures/MarkdownContent.astro',
      },
      plugins: [
        starlightImageZoom(),
        starlightLlmsTxt({
          projectName: 'PT8N',
          // the interactive demo's capture frames (v14, S8): their "Show full capture" label and the viewer dialog are
          // page furniture, not content
          customSelectors: { all: ['.pt-cap-more', '.pt-capview'] },
          description: 'PT8N (Power Testmation) is an Azure DevOps extension for test management. Alicia, its AI tester, writes and organizes test cases; AI agents run them on runners you host; Knowledge lets Alicia see every synced test plan; test plans export to Playwright projects.',
        }),
        starlightPageActions({
          actions: { chatgpt: true, claude: true, markdown: true, t3chat: false, v0: false, cursor: false, perplexity: false, githubCopilot: false },
          share: true,
        }),
      ],
      head: [
        { tag: 'link', attrs: { rel: 'alternate', type: 'application/rss+xml', title: 'PT8N changelog', href: `${root}/changelog.xml` } },
        ...identity.icons,
        { tag: 'meta', attrs: { property: 'og:image', content: ogImage } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: 'PT8N: your AI tester, inside Azure DevOps' } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: ogImage } },
      ],
      description: 'User guide and worked examples for PT8N and Alicia, the AI tester in Azure DevOps.',
      sidebar: [
        {
          label: 'Start here',
          items: [
            { label: 'Azure DevOps admin', link: '/start/admin/' },
            { label: 'QA lead', link: '/start/qa-lead/' },
            { label: 'QA tester', link: '/start/tester/' },
            { label: 'Developer', link: '/start/developer/' },
            { label: 'Coming from Azure Test Plans', link: '/azure-test-plans/' },
            { label: 'How we compare', link: '/compare/' },
          ],
        },
        {
          label: 'Product tour',
          items: [
            { label: 'Interactive demo', link: '/demo/' },
            { label: 'Alicia writes your test cases', link: '/tour/alicia/' },
            { label: 'AI agents run them', link: '/tour/agents/' },
            { label: 'Supervised sessions', link: '/tour/supervised/' },
            { label: 'Knowledge', link: '/tour/knowledge/' },
            { label: 'Playwright export', link: '/tour/playwright/' },
          ],
        },
        { label: 'Videos', link: '/videos/' },
        { label: 'Changelog', link: '/whats-new/' },
        { label: 'User guide', items: [{ autogenerate: { directory: 'guide' } }] },
        {
          label: 'Examples',
          items: [
            { label: 'All examples', link: '/examples/' },
            ...exampleItems,
          ],
        },
      ],
      lastUpdated: false,
      social: [{ icon: 'external', label: 'PT8N website', href: 'https://powert8n.com' }],
      pagination: true,
    }),
  ],
});

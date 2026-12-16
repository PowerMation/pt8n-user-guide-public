// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightImageZoom from 'starlight-image-zoom';
import starlightLlmsTxt from 'starlight-llms-txt';
import starlightPageActions from 'starlight-page-actions';
import { readdirSync, readFileSync } from 'node:fs';

// The deploy workflow builds for https://docs.powert8n.com/ (SITE_URL, SITE_BASE=/).
// Local builds default to the old github.io path.
const site = process.env.SITE_URL ?? 'https://hu-it.github.io';
const base = process.env.SITE_BASE ?? '/pt8n-user-guide-public';
const ogImage = new URL(`${base.replace(/\/$/, '')}/og.jpg`, site).href;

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
  integrations: [
    starlight({
      title: 'Power Testmation',
      logo: { src: './src/assets/logo.png', alt: 'Power Testmation' },
      favicon: '/favicon.png',
      customCss: ['@fontsource-variable/inter', './src/styles/brand.css'],
      plugins: [
        starlightImageZoom(),
        starlightLlmsTxt({
          projectName: 'Power Testmation',
          description: 'Power Testmation is an Azure DevOps extension for test management. Alicia, its AI tester, writes and organizes test cases; AI agents run them on runners you host; Knowledge lets Alicia see every synced test plan; test plans export to Playwright projects.',
        }),
        starlightPageActions({
          actions: { chatgpt: true, claude: true, markdown: true, t3chat: false, v0: false, cursor: false, perplexity: false, githubCopilot: false },
          share: true,
        }),
      ],
      head: [
        { tag: 'link', attrs: { rel: 'alternate', type: 'application/rss+xml', title: 'Power Testmation changelog', href: `${base.replace(/\/$/, '')}/changelog.xml` } },
        { tag: 'meta', attrs: { property: 'og:image', content: ogImage } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: 'Power Testmation: your AI tester, inside Azure DevOps' } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: ogImage } },
      ],
      description: 'User guide and worked examples for Power Testmation and Alicia, the AI tester in Azure DevOps.',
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
      social: [{ icon: 'external', label: 'Power Testmation website', href: 'https://powert8n.com' }],
      pagination: true,
    }),
  ],
});

// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { readdirSync, readFileSync } from 'node:fs';

// Until docs.powert8n.com is set up, the site lives under the repository's path on github.io.
// For the custom domain: SITE_URL=https://docs.powert8n.com SITE_BASE=/ (see README).
const site = process.env.SITE_URL ?? 'https://hu-it.github.io';
const base = process.env.SITE_BASE ?? '/pt8n-user-guide-public';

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
      description: 'User guide and worked examples for Power Testmation and Alicia, the AI tester in Azure DevOps.',
      sidebar: [
        {
          label: 'Product tour',
          items: [
            { label: 'Alicia writes your test cases', link: '/tour/alicia/' },
            { label: 'AI agents run them', link: '/tour/agents/' },
            { label: 'Supervised sessions', link: '/tour/supervised/' },
            { label: 'Knowledge', link: '/tour/knowledge/' },
            { label: 'Playwright export', link: '/tour/playwright/' },
          ],
        },
        { label: 'Videos', link: '/videos/' },
        { label: "What's new", link: '/whats-new/' },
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

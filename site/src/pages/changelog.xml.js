import rss from '@astrojs/rss';
import { releases } from '../data/releases.mjs';

export function GET(context) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const page = `${base}/whats-new/`;
  return rss({
    title: 'Power Testmation changelog',
    description: 'Every Power Testmation release and what changed, newest first.',
    site: new URL(`${base}/`, context.site).href,
    trailingSlash: false,
    items: releases.map((r) => ({
      title: `Power Testmation ${r.version}`,
      pubDate: new Date(`${r.date.length === 7 ? `${r.date}-01` : r.date}T12:00:00Z`),
      description: r.summary,
      link: `${page}#v${r.version.replaceAll('.', '-')}`,
      content: `<ul>${r.items.map((i) => `<li><strong>${i.title}.</strong> ${i.text}</li>`).join('')}</ul>`,
    })),
  });
}

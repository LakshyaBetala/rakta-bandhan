import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

/** The date a page last changed, for search engines. Only where we really know it. */
const lastChanged = (path) => {
  const [file, date] = path.startsWith('/blog/')
    ? [`./src/content${path}.md`, /^(?:updated|published): (\S+)/gm]
    : path === '/blood-banks-chennai'
      ? ['./src/lib/blood-centres.ts', /CHECKED = new Date\('(.+?)'/g]
      : [];
  return file && [...readFileSync(file, 'utf8').matchAll(date)].map((m) => m[1]).sort().at(-1);
};

export default defineConfig({
  site: 'https://raktabandhan.com',
  // /about is about.html on disk, which Cloudflare serves without a slash.
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap({
      serialize(item) {
        const lastmod = lastChanged(new URL(item.url).pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  // Keep every script in a file, so the Content-Security-Policy in
  // public/_headers can refuse inline scripts.
  vite: { build: { assetsInlineLimit: 0 } },
  // Both are served from our own domain.
  fonts: [
    {
      // The full variable font is 280 KB with its italic. This copy is 49 KB:
      // English letters, weights 500 to 600, optical sizes 16 to 72, no italic.
      provider: fontProviders.local(),
      name: 'Newsreader',
      cssVariable: '--font-newsreader',
      options: { variants: [{ src: ['./src/assets/fonts/newsreader.woff2'], weight: '500 600', style: 'normal' }] },
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Barlow',
      cssVariable: '--font-barlow',
      weights: [400, 500, 600],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
});

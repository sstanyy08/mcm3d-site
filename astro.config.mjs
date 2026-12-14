import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.mcm3d.co.in',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (p) => !p.includes('/admin') && !p.includes('/thank-you') })],
  build: { inlineStylesheets: 'auto' },
});

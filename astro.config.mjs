import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  // Set SITE_URL at build time to get canonical and Open Graph links for the final domain.
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  i18n: { defaultLocale: 'es', locales: ['es', 'en'] },
  integrations: [react()],
  devToolbar: { enabled: false },
  vite: { build: { chunkSizeWarningLimit: 700 } },
});

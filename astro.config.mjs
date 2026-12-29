import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const siteUrl = (process.env.PUBLIC_SITE_URL || 'https://stmarysyroclt.org').replace(/\/+$/, '');
const rawBase = (process.env.PUBLIC_BASE_PATH || '/').trim();
const basePath = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;

const LEGACY_REDIRECT_SEGMENTS = [
  '/about/bulletins',
  '/about/diocese-history',
  '/about/our-parish-vicar',
  '/about/parish-history',
  '/about/syro-malabar-church',
  '/liturgy/liturgical-books',
  '/liturgy/sacraments',
];

export default defineConfig({
  site: siteUrl,
  base: basePath,
  trailingSlash: 'ignore',
  output: 'static',
  devToolbar: {
    enabled: false,
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) =>
        !LEGACY_REDIRECT_SEGMENTS.some((seg) => page.includes(seg)),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      chunkSizeWarningLimit: 800,
    },
  },
});

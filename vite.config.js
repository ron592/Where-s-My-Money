import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// The frontend talks to the FastAPI backend through the `/api` prefix.
// In dev, Vite proxies `/api/*` to the FastAPI server so there are no CORS issues.
// Override the target with the VITE_API_TARGET env var if your backend runs elsewhere.
const API_TARGET = process.env.VITE_API_TARGET || 'http://localhost:8000';

export default defineConfig({
  plugins: [
    react(),
    // Progressive Web App: installable on Android, iOS, iPadOS, Windows, macOS
    // and Linux; works offline (app shell + assets are precached).
    VitePWA({
      // Use a hand-written, dependency-free service worker (src/sw.js).
      // generateSW is avoided because the project path contains an apostrophe
      // ("where's my mony"), which corrupts Workbox's generated worker.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
      manifest: {
        name: 'מַקְדָּמָה — תכנון מס לעצמאים',
        short_name: 'מַקְדָּמָה',
        description:
          'תכנון מס ותזרים לעצמאים בישראל — כלי הערכה ותכנון (Makdama).',
        lang: 'he',
        dir: 'rtl',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#eceae4',
        theme_color: '#14312a',
        categories: ['finance', 'productivity', 'business'],
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      devOptions: {
        // Let the service worker run in `npm run dev` so you can test install locally.
        enabled: true,
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
      },
    },
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

/* Vite sirve el mismo index.html de la raíz en el puerto 8765, el que
   espera la suite e2e (su webServer levanta `vite` y reuseExistingServer
   aprovecha un `npm run dev` ya abierto). strictPort: si 8765 está ocupado
   preferimos fallar a que los tests apunten a otro proceso. */
export default defineConfig({
  plugins: [
    react(),
    /* PWA (Fase 6): manifest + service worker de precache (workbox).
       Solo actúa en el BUILD (devOptions off) → el dev server y la
       suite e2e no pasan por el SW. registerSW.js se inyecta solo. */
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png'],
      manifest: {
        name: 'English Town Adventures',
        short_name: 'EnglishTown',
        description: 'RPG 2D para aprender inglés B2 con speaking y listening.',
        lang: 'es',
        display: 'standalone',
        orientation: 'landscape',
        theme_color: '#58cc02',
        background_color: '#ddf4ff',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
        /* SPA: cualquier navegación cae en el index (base './') */
        navigateFallback: 'index.html',
      },
    }),
  ],
  /* base relativa: el build funciona en GitHub Pages (…/repo/) y en
     cualquier subcarpeta sin tocar nada. En dev no afecta. */
  base: './',
  server: { port: 8765, strictPort: true },
  build: { outDir: 'dist', sourcemap: true },
  /* Vitest (unit): solo tests/ — las specs de e2e/ son de Playwright. */
  test: { include: ['tests/**/*.spec.ts'], environment: 'node' },
});

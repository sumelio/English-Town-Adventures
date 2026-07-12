// @ts-check
/* Fase 0 del plan de migración (docs/PLAN_MIGRACION_REACT.md):
   suite e2e de PARIDAD sobre la versión vanilla actual.
   Los 19 criterios QA de DOCUMENTACION_FUNCIONAL.md §8 viven en e2e/. */
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: true,
  retries: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:8765',
    channel: 'chrome',            // Chrome del sistema (sin descargar browsers)
    headless: true,
    trace: 'retain-on-failure',
  },
  webServer: {
    // Fase 2: el código es TypeScript → hace falta Vite (transpila al vuelo).
    command: 'npx vite --port 8765 --strictPort',
    url: 'http://localhost:8765',
    reuseExistingServer: true,   // aprovecha un `npm run dev` ya levantado
    timeout: 30_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1280, height: 800 } }, testIgnore: /mobile\.spec\.js/ },
    // QA 9 y 19: móvil 375px (y una spec puntual a 360px)
    { name: 'mobile', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 375, height: 667 }, hasTouch: true }, testMatch: /mobile\.spec\.js/ },
  ],
});

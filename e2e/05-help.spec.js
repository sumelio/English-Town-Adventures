// @ts-check
/* QA §8 — 18: guía "❓ Cómo jugar" desde portada y desde el HUD. */
const { test, expect } = require('./fixtures');
const H = require('./helpers');

test('QA18: la guía se abre desde la portada con sus 9 secciones', async ({ page }) => {
  await page.goto('/');
  await page.click('#btn-help-start');
  await expect(page.locator('#help-overlay')).toBeVisible();
  await expect(page.locator('.help-sec')).toHaveCount(9);
  await expect(page.locator('.help-card h2')).toContainText('Cómo jugar');
  // Secciones clave presentes
  for (const t of ['El juego', 'Controles', 'Misiones', 'Vidas', 'niveles']) {
    await expect(page.locator('.help-card')).toContainText(t);
  }
  await page.click('#btn-close-help');
  await expect(page.locator('#help-overlay')).toBeHidden();
});

test('QA18: la guía también se abre con ❓ del HUD durante la partida', async ({ page }) => {
  await H.startGame(page);
  await page.click('#btn-help');
  await expect(page.locator('#help-overlay')).toBeVisible();
  await expect(page.locator('.help-sec')).toHaveCount(9);
  await page.click('#btn-close-help');
  await expect(page.locator('#help-overlay')).toBeHidden();
});

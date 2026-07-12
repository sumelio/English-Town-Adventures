// @ts-check
/* QA §8 — 9 y 19: controles táctiles y layout responsive (375px y 360px).
   Se ejecuta solo en el proyecto "mobile" (viewport 375×667, touch). */
const { test, expect } = require('./fixtures');
const H = require('./helpers');

test('QA9: D-pad y botón 💬 visibles y funcionales en móvil', async ({ page }) => {
  await H.startGame(page);
  await expect(page.locator('#touch-controls')).toBeVisible();
  await expect(page.locator('#btn-action')).toBeVisible();
  await expect(page.locator('#dpad button')).toHaveCount(4);

  // El D-pad mueve al jugador
  const x0 = await page.evaluate(() => player.x);
  const right = page.locator('#dpad button[data-dir="right"]');
  await right.dispatchEvent('touchstart');
  await page.waitForTimeout(350);
  await right.dispatchEvent('touchend');
  const x1 = await page.evaluate(() => player.x);
  expect(x1).toBeGreaterThan(x0);

  // El botón 💬 interactúa: junto a EDDY abre la misión M1
  await page.evaluate(() => {
    const n = NPCS.eddy;
    player.x = (n.x + .5) * TILE; player.y = (n.y + .5) * TILE;
  });
  await page.click('#btn-action');
  await expect(page.locator('#dialog-overlay')).toBeVisible();
  await expect(page.locator('#quest-banner-title')).toHaveText('The Muddy Map');
});

test('QA19: a 375px el HUD va en 2 filas sin desborde y nada se solapa', async ({ page }) => {
  await H.startGame(page);
  // HUD sin scroll horizontal y dentro del viewport
  const hud = await page.evaluate(() => {
    const el = document.getElementById('hud');
    const r = el.getBoundingClientRect();
    return { scroll: el.scrollWidth, client: el.clientWidth, right: r.right, bottom: r.bottom };
  });
  expect(hud.scroll).toBeLessThanOrEqual(hud.client + 1);
  expect(hud.right).toBeLessThanOrEqual(375);
  // Botones (hud-actions) en fila propia, debajo de los contadores
  const rows = await page.evaluate(() => {
    const stat = document.querySelector('.hud-item').getBoundingClientRect();
    const actions = document.getElementById('hud-actions').getBoundingClientRect();
    return { statTop: stat.top, actionsTop: actions.top, actionsRight: actions.right };
  });
  expect(rows.actionsTop).toBeGreaterThan(rows.statTop + 10);   // segunda fila
  expect(rows.actionsRight).toBeLessThanOrEqual(375);

  // Banner de misión por debajo del HUD, sin solaparse
  await H.openQuest(page, 'muddy-map');
  const geo = await page.evaluate(() => {
    document.getElementById('dialog-box').style.animation = 'none'; // evitar medir el slide-in
    return {
      hudBottom: document.getElementById('hud').getBoundingClientRect().bottom,
      bannerTop: document.getElementById('quest-banner').getBoundingClientRect().top,
      dialog: document.getElementById('dialog-box').getBoundingClientRect(),
    };
  });
  expect(geo.bannerTop).toBeGreaterThanOrEqual(geo.hudBottom);
  expect(geo.dialog.width).toBeLessThanOrEqual(375);
  expect(geo.dialog.left).toBeGreaterThanOrEqual(0);

  // Overlay de ayuda también cabe
  await page.click('#btn-close-dialog');
  await page.click('#btn-help');
  const help = await page.locator('.help-card').boundingBox();
  expect(help.width).toBeLessThanOrEqual(375);
});

test('QA19: a 360px el HUD sigue sin desborde horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await H.startGame(page);
  const hud = await page.evaluate(() => {
    const el = document.getElementById('hud');
    return { scroll: el.scrollWidth, client: el.clientWidth,
             right: el.getBoundingClientRect().right };
  });
  expect(hud.scroll).toBeLessThanOrEqual(hud.client + 1);
  expect(hud.right).toBeLessThanOrEqual(360);
});

// @ts-check
/* QA §8 — 1, 2, 5, 7, 8, 13, 14: arranque, quest log, vidas, persistencia,
   reanudación, niveles y logros. */
const { test, expect } = require('./fixtures');
const H = require('./helpers');

test('QA1: JUGAR muestra el mundo, HUD con 5 corazones y saludo por voz de Coco', async ({ page }) => {
  await H.startGame(page);
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#hud-hearts')).toHaveText('5');
  await expect(page.locator('#hud-level')).toHaveText('1');
  await expect(page.locator('#game-canvas')).toBeVisible();
  // Saludo de Coco (Speech.speak con retardo ~400ms, capturado por el mock TTS)
  await expect.poll(async () =>
    page.evaluate(() => window.__ttsLog.map(u => u.text).join(' | ')),
  { timeout: 5000 }).toContain('Welcome to English Town');
});

test('QA2: solo EDDY tiene estrella al inicio; el resto sale bloqueado en el libro', async ({ page }) => {
  await H.startGame(page);
  await page.click('#btn-quests');
  await expect(page.locator('#quest-log')).toBeVisible();
  const checks = await page.locator('.qi-check').allTextContents();
  expect(checks[0]).toBe('⭐');                       // M1 The Muddy Map
  expect(checks.slice(1).every(c => c === '🔒')).toBe(true);
  await expect(page.locator('.quest-item.active .qi-title')).toHaveText('The Muddy Map');
  await page.click('#btn-close-quests');
  await expect(page.locator('#quest-log')).toBeHidden();
});

test('QA5: fallar resta 1 corazón y reinicia racha; con 0 se abre la recarga', async ({ page }) => {
  await H.startGame(page);
  await H.openQuest(page, 'muddy-map');
  await page.evaluate(() => { Dialog.progress['muddy-map'] = 1; Dialog.stepIndex = 1; Dialog.renderStep(); });
  await page.evaluate(() => { State.hearts = 2; State.streak = 4; updateHUD(); });

  const wrong = await page.evaluate(() => Dialog.step().options.filter(o => !o.ok).map(o => o.t));
  await page.locator('.option-btn', { hasText: wrong[0] }).click();
  await expect(page.locator('#dialog-feedback')).toHaveClass(/bad/);
  await expect(page.locator('#hud-hearts')).toHaveText('1');
  await expect(page.locator('#hud-streak')).toHaveText('0');   // racha reiniciada
  // El botón fallado queda deshabilitado pero se puede reintentar
  await expect(page.locator('.option-btn', { hasText: wrong[0] })).toBeDisabled();

  await page.locator('.option-btn', { hasText: wrong[1] }).click();
  await expect(page.locator('#gameover-overlay')).toBeVisible(); // 0 ❤️
  await page.click('#btn-refill');
  await expect(page.locator('#gameover-overlay')).toBeHidden();
  await expect(page.locator('#hud-hearts')).toHaveText('5');
});

test('QA7: recargar la página conserva XP, nivel, monedas y misiones', async ({ page }) => {
  await H.startGame(page, { save: { xp: 250, coins: 80, gems: 2, hearts: 4, streak: 0,
    done: { 'muddy-map': true }, badges: {}, chestsOpened: 0, huntsDone: 0, gymCount: 0, quizCount: 0 } });
  await expect(page.locator('#hud-xp')).toHaveText('250');
  await expect(page.locator('#hud-level')).toHaveText('3');    // 250/100 + 1
  await expect(page.locator('#hud-coins')).toHaveText('80');
  await page.click('#btn-quests');
  const checks = await page.locator('.qi-check').allTextContents();
  expect(checks[0]).toBe('✅');                                // M1 completada
  expect(checks[1]).toBe('⭐');                                // M2 desbloqueada
});

test('QA8: cerrar un diálogo a mitad y reabrir reanuda en el mismo paso', async ({ page }) => {
  await H.startGame(page);
  await H.openQuest(page, 'muddy-map');
  // Paso 0 (info) → Continuar → paso 1 (vocab)
  await page.locator('#exercise-area button', { hasText: 'Continuar' }).click();
  await expect(page.locator('.ex-instruction')).toContainText('VOCABULARIO');
  await page.click('#btn-close-dialog');
  await expect(page.locator('#dialog-overlay')).toBeHidden();
  await H.openQuest(page, 'muddy-map');                        // misma sesión
  await expect(page.locator('.ex-instruction')).toContainText('VOCABULARIO');
  expect(await page.evaluate(() => Dialog.stepIndex)).toBe(1);
});

test('QA13: subir de nivel muestra banner dorado con rango y da nivel×10 monedas', async ({ page }) => {
  await H.startGame(page);
  const coins0 = await page.evaluate(() => State.coins);
  await page.evaluate(() => gainXP(100));                      // nivel 1 → 2
  await expect(page.locator('.levelup-banner .lb-title')).toContainText('¡NIVEL 2!');
  await expect(page.locator('.levelup-banner .lb-title')).toContainText('🏅');
  const coins1 = await page.evaluate(() => State.coins);
  expect(coins1 - coins0).toBe(20);                            // 2 × 10
  // +1 💎 cada 3 niveles
  const gems0 = await page.evaluate(() => State.gems);
  await page.evaluate(() => gainXP(100));                      // nivel 3
  await expect.poll(() => page.evaluate(() => State.gems)).toBe(gems0 + 1);
});

test('QA14: los logros se desbloquean por condición y se ven en el libro', async ({ page }) => {
  await H.startGame(page);
  await page.click('#btn-quests');
  await expect(page.locator('.badge.got')).toHaveCount(0);
  await expect(page.locator('.badge .badge-name').first()).toHaveText('???');
  await page.click('#btn-close-quests');

  await page.evaluate(() => { State.streak = 5; checkBadges(); });  // logro "racha 5"
  await expect(page.locator('.levelup-banner .lb-title')).toContainText('¡LOGRO!');
  await page.click('#btn-quests');
  await expect(page.locator('.badge.got')).toHaveCount(1);
  const title = await page.locator('.badges-title').textContent();
  expect(title).toMatch(/🏆 Logros \(1\/\d+\)/);
});

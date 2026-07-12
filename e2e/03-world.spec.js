// @ts-check
/* QA §8 — 10, 12, 15: segundo arco (RAJ), cofres y final de aventura. */
const { test, expect } = require('./fixtures');
const H = require('./helpers');

test('QA10: completar M5 desbloquea a RAJ y el segundo arco (M6→M12)', async ({ page }) => {
  await H.startGame(page);
  const firstArc = await page.evaluate(() => QUESTS.slice(0, 5).map(q => q.id));
  await H.markDone(page, firstArc);
  // M6 pertenece a RAJ (mercado) y ahora está disponible
  const m6 = await page.evaluate(() => ({
    npc: QUESTS[5].npc, avail: questAvailable(QUESTS[5]),
  }));
  expect(m6.npc).toBe('raj');
  expect(m6.avail).toBe(true);
  await page.click('#btn-quests');
  const checks = await page.locator('.qi-check').allTextContents();
  expect(checks.slice(0, 5).every(c => c === '✅')).toBe(true);
  expect(checks[5]).toBe('⭐');                             // RAJ con estrella
  expect(checks.slice(6).every(c => c === '🔒')).toBe(true); // M7+ aún bloqueadas
});

test('QA12: los cofres aparecen con el tiempo y dan botín aleatorio', async ({ page }) => {
  await H.startGame(page);
  // El primer cofre está programado (~20 s); lo forzamos y nos acercamos
  await page.evaluate(() => {
    Chests.nextAt = 0;
    Chests.update(performance.now());                       // spawn inmediato
    const c = Chests.current;
    player.x = (c.x + .5) * TILE; player.y = (c.y + .5) * TILE;
  });
  const before = await page.evaluate(() =>
    ({ coins: State.coins, xp: State.xp, gems: State.gems, hearts: State.hearts }));
  await page.keyboard.press('e');                           // abrir con E
  await expect.poll(() => page.evaluate(() => State.chestsOpened)).toBe(1);
  const after = await page.evaluate(() =>
    ({ coins: State.coins, xp: State.xp, gems: State.gems, hearts: State.hearts, chest: !!Chests.current }));
  // Algún botín se aplicó (🪙/XP/💎/❤️ o jackpot) y el cofre desapareció
  const changed = after.coins !== before.coins || after.xp !== before.xp
    || after.gems !== before.gems || after.hearts !== before.hearts;
  expect(changed).toBe(true);
  expect(after.chest).toBe(false);
  // Y queda programado el siguiente (45–120 s)
  const nextIn = await page.evaluate(() => Chests.nextAt - performance.now());
  expect(nextIn).toBeGreaterThan(40_000);
});

test('QA15: completar M12 muestra "¡AVENTURA COMPLETADA!"', async ({ page }) => {
  await H.startGame(page);
  const ids = await page.evaluate(() => QUESTS.map(q => q.id));
  await H.markDone(page, ids.slice(0, 11));                 // todo hecho salvo M12
  const last = ids[11];
  // Saltamos al último paso (info de despedida) y lo cerramos por UI
  await page.evaluate(id => {
    const q = QUESTS.find(x => x.id === id);
    Dialog.progress[id] = q.steps.length - 1;
    Dialog.start(q);
  }, last);
  await page.locator('#exercise-area button', { hasText: 'Continuar' }).click();
  await expect(page.locator('#reward-overlay')).toBeVisible();
  await expect(page.locator('#reward-detail')).toContainText('¡AVENTURA COMPLETADA!');
  expect(await page.evaluate(id => State.done[id] === true, last)).toBe(true);
});

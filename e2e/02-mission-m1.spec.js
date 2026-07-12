// @ts-check
/* QA §8 — 3, 4, 6, 11, 17: recorrido COMPLETO de la misión M1 "The Muddy Map"
   por la interfaz real (9 pasos: info→vocab→choice→find→speak→listen→
   speak-free→colloc→info) + reglas de listen/speak/feedback. */
const { test, expect } = require('./fixtures');
const H = require('./helpers');

test('M1 completa por UI — QA 3, 4, 6, 11 y 17 en un recorrido real', async ({ page }) => {
  test.setTimeout(60_000);
  await H.startGame(page);
  await H.openQuest(page, 'muddy-map');

  /* Paso 0 · info */
  await expect(page.locator('#npc-badge')).toHaveText('EDDY');
  await expect(page.locator('#npc-text')).toContainText('covered in mud');
  await expect(page.locator('#npc-text .vocab-word')).toHaveText('make out');
  await page.locator('#exercise-area button', { hasText: 'Continuar' }).click();

  /* Paso 1 · vocab — QA17: feedback con respuesta, "por qué" y CONTINUAR sin auto-avance */
  await expect(page.locator('.ex-instruction')).toContainText('VOCABULARIO EN CONTEXTO — "make out"');
  await H.clickCorrectOption(page);
  const fb = page.locator('#dialog-feedback');
  await expect(fb).toHaveClass(/ok/);
  await expect(fb.locator('.fb-answer')).toContainText('Distinguir');
  await expect(fb.locator('.fb-why-title')).toContainText('¿Por qué es la respuesta correcta?');
  await expect(fb.locator('.fb-why')).toContainText('distinguir');
  await page.waitForTimeout(2600);                        // antes auto-avanzaba a los ~2.5s
  expect(await page.evaluate(() => Dialog.stepIndex)).toBe(1);   // NO avanzó solo
  await expect(page.locator('#btn-continue-fb')).toBeVisible();
  await H.clickContinue(page);

  /* Paso 2 · choice */
  await expect(page.locator('.ex-instruction')).toContainText('ELIGE TU RESPUESTA');
  await H.answerOptionStep(page);

  /* Paso 3 · find — QA11: el diálogo se cierra y se recogen objetos con E (+2 XP) */
  await expect(page.locator('.find-item')).toHaveCount(2);
  await page.locator('#exercise-area button', { hasText: '¡A buscar!' }).click();
  await expect(page.locator('#dialog-overlay')).toBeHidden();
  await expect(page.locator('#quest-banner-title')).toContainText('(0/2)');

  const xpBefore = await page.evaluate(() => State.xp);
  await page.evaluate(() => {                              // caminar hasta el cubo (8,4)
    const it = Hunt.active.items[0];
    player.x = (it.x + .5) * TILE; player.y = (it.y + .5) * TILE;
  });
  await page.keyboard.press('e');
  await expect(page.locator('#quest-banner-title')).toContainText('(1/2)');
  expect(await page.evaluate(() => State.xp)).toBe(xpBefore + 2);   // +2 XP por pista

  await page.evaluate(() => {                              // esponja (3,9)
    const it = Hunt.active.items.find(i => !i.found);
    player.x = (it.x + .5) * TILE; player.y = (it.y + .5) * TILE;
  });
  await page.keyboard.press('e');
  await expect(page.locator('#quest-banner-title')).toContainText('Vuelve con EDDY');
  expect(await page.evaluate(() => Dialog.progress['muddy-map'])).toBe(4);
  expect(await page.evaluate(() => State.huntsDone)).toBe(1);

  /* Paso 4 · speak — QA4: fallo → %, 2.º fallo → teclado (−1 ❤️), acierto → avanza */
  await H.openQuest(page, 'muddy-map');                    // el NPC reanuda (paso 4)
  await expect(page.locator('.ex-instruction')).toContainText('SPEAKING');
  await H.setASR(page, ['bananas are yellow']);            // intento fallido
  await page.click('#btn-mic');
  await expect(page.locator('#heard-text')).toContainText('bananas are yellow');
  await expect(fb).toHaveClass(/bad/);
  await expect(fb).toContainText(/Coincidencia: \d+%/);
  await page.click('#btn-mic');                            // 2.º fallo → alternativa teclado
  await expect(page.locator('#btn-type-instead')).toBeVisible();
  await expect(page.locator('#alt-offered')).toContainText('-1 ❤️');
  await H.setASR(page, ['could you hand me that bucket of water please']);
  await page.click('#btn-mic');
  await expect(fb).toHaveClass(/ok/);                      // tolerancia difusa ≥65%
  await H.clickContinue(page);

  /* Paso 5 · listen — QA3: texto oculto, 🔊 repite con acento, se revela al acertar */
  await expect(page.locator('#npc-text')).toContainText('Escucha con atención');
  await expect(page.locator('#npc-text')).not.toContainText('Pour the water');
  await page.evaluate(() => { window.__ttsLog.length = 0; });
  await page.click('#btn-replay');
  await page.click('#btn-replay');                         // repetible sin límite
  const tts = await page.evaluate(() => window.__ttsLog);
  expect(tts.length).toBeGreaterThanOrEqual(2);
  expect(tts[0].text).toContain('Pour the water slowly');
  expect(tts[0].lang).toBe('en-AU');                       // acento de Lin 🇦🇺
  await H.clickCorrectOption(page);
  await expect(page.locator('#npc-text')).toContainText('Pour the water slowly'); // transcripción revelada
  await H.clickContinue(page);

  /* Paso 6 · speak-free (keywords) */
  await expect(page.locator('#btn-mic')).toBeVisible();
  await H.answerSpeakFreeStep(page, 'it looks much cleaner now');
  /* Paso 7 · colloc */
  await expect(page.locator('.colloc-sentence')).toBeVisible();
  await H.answerCollocStep(page);
  /* Paso 8 · info final → completar */
  await page.locator('#exercise-area button', { hasText: 'Continuar' }).click();

  /* QA6: recompensa, +XP/+🪙 y desbloqueo de la siguiente misión */
  await expect(page.locator('#reward-overlay')).toBeVisible();
  await expect(page.locator('#reward-title')).toHaveText('The Muddy Map — Complete!');
  await expect(page.locator('#reward-detail')).toContainText('Nueva misión desbloqueada');
  expect(await page.evaluate(() => State.done['muddy-map'])).toBe(true);
  expect(await page.evaluate(() => State.coins)).toBeGreaterThanOrEqual(20);
  await page.click('#btn-reward-ok');
  await page.click('#btn-quests');
  const checks = await page.locator('.qi-check').allTextContents();
  expect(checks[0]).toBe('✅');
  expect(checks[1]).toBe('⭐');                            // M2 Coffee Crisis desbloqueada
});

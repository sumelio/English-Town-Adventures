// @ts-check
/* QA §8 — 16: Grammar Quiz Show 📺 (8 preguntas por ronda, ronda perfecta = 💎)
   + humo del Collocation Gym 💪. */
const { test, expect } = require('./fixtures');
const H = require('./helpers');

async function playQuizRound(page) {
  // Paso 0 · presentación de Amara
  await expect(page.locator('#npc-badge')).toHaveText('AMARA');
  await page.locator('#exercise-area button', { hasText: 'Continuar' }).click();
  const questions = [];
  for (let i = 1; i <= 8; i++) {
    await expect(page.locator('.ex-instruction')).toContainText(`Pregunta ${i}/8`);
    questions.push(await page.evaluate(() => Dialog.step().question));
    await H.answerOptionStep(page);
  }
  return questions;
}

test('QA16: el botón 📺 abre el Quiz Show; ronda perfecta da 💎 y las preguntas rotan', async ({ page }) => {
  test.setTimeout(60_000);
  await H.startGame(page);
  const gems0 = await page.evaluate(() => State.gems);

  await page.click('#btn-quiz');
  await expect(page.locator('#dialog-overlay')).toBeVisible();
  await expect(page.locator('#quest-banner-title')).toContainText('Grammar Quiz Show');
  const round1 = await playQuizRound(page);
  expect(new Set(round1).size).toBe(8);                     // 8 preguntas distintas

  // Ronda sin fallos → mensaje especial y +1 💎 (además del premio base)
  await expect(page.locator('#reward-overlay')).toBeVisible();
  await expect(page.locator('#reward-title')).toContainText('Well done!');
  await expect(page.locator('#reward-detail')).toContainText('¡RONDA PERFECTA!');
  expect(await page.evaluate(() => State.gems)).toBeGreaterThan(gems0);
  expect(await page.evaluate(() => State.quizCount)).toBe(1);
  await page.click('#btn-reward-ok');

  // Segunda ronda: set aleatorio nuevo (32 preguntas en banco)
  await page.click('#btn-quiz');
  const round2 = await playQuizRound(page);
  expect(round2.sort().join('|')).not.toBe(round1.sort().join('|'));
});

test('Humo: el botón 💪 abre el Collocation Gym con 5 rondas', async ({ page }) => {
  await H.startGame(page);
  await page.click('#btn-gym');
  await expect(page.locator('#quest-banner-title')).toContainText('Collocation Gym');
  await expect(page.locator('#npc-badge')).toHaveText('COCO');
  await page.locator('#exercise-area button', { hasText: 'Continuar' }).click();
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.colloc-sentence')).toBeVisible();
    await H.answerCollocStep(page);
  }
  await expect(page.locator('#reward-overlay')).toBeVisible();
  await expect(page.locator('#reward-title')).toContainText('Collocation Gym');
  expect(await page.evaluate(() => State.gymCount)).toBe(1);
});

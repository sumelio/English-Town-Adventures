// @ts-check
/* Helpers de flujo compartidos por las specs de la Fase 0. */
const { expect } = require('@playwright/test');

/** Entra al juego desde la portada (localStorage limpio salvo `save`). */
async function startGame(page, { save } = {}) {
  await page.goto('/');
  await page.evaluate(s => {
    localStorage.clear();
    if (s) localStorage.setItem('eta-save', JSON.stringify(s));
  }, save || null);
  if (save) await page.reload();
  await page.click('#btn-start');
  await expect(page.locator('#game-screen')).toBeVisible();
}

/** Abre una misión directamente por id (evita depender de la navegación canvas). */
async function openQuest(page, questId) {
  await page.evaluate(id => {
    const q = QUESTS.find(x => x.id === id);
    Dialog.start(q);
  }, questId);
  await expect(page.locator('#dialog-overlay')).toBeVisible();
}

/** Pulsa la opción correcta del paso actual (la conoce el propio paso).
    Coincidencia EXACTA: en el banco B2 hay opciones que son subcadena de
    otras ("few"/"a few"…) y hasText parcial pulsaría la equivocada. */
async function clickCorrectOption(page) {
  const ok = await page.evaluate(() => {
    const step = Dialog.step();
    return (step.options.find(o => o.ok) || {}).t;
  });
  await page.locator('#exercise-area').getByRole('button', { name: ok, exact: true }).click();
  return ok;
}

/** Pulsa CONTINUAR ▶ del feedback de acierto. */
async function clickContinue(page) {
  await page.click('#btn-continue-fb');
}

/** Opción correcta + CONTINUAR. */
async function answerOptionStep(page) {
  await clickCorrectOption(page);
  await clickContinue(page);
}

/** Resuelve un paso colloc pulsando la palabra correcta + CONTINUAR. */
async function answerCollocStep(page) {
  const ok = await page.evaluate(() => Dialog.step().ok);
  await page.locator('.colloc-word', { hasText: new RegExp(`^${ok}$`) }).click();
  await clickContinue(page);
}

/** Define lo que "oirá" el micrófono mockeado (null = no-speech). */
async function setASR(page, transcripts) {
  await page.evaluate(t => { window.__mockASR = t; }, transcripts);
}

/** Paso speak: configura el ASR con la frase esperada y pulsa 🎤 + CONTINUAR. */
async function answerSpeakStep(page, transcript) {
  const say = transcript || await page.evaluate(() => Dialog.step().say || Dialog.step().expected[0]);
  await setASR(page, [say]);
  await page.click('#btn-mic');
  await expect(page.locator('#dialog-feedback')).toHaveClass(/ok/);
  await clickContinue(page);
}

/** Paso speak-free: dice una frase con keywords y continúa. */
async function answerSpeakFreeStep(page, transcript) {
  const t = transcript || await page.evaluate(() => 'it is ' + Dialog.step().keywords[0]);
  await setASR(page, [t]);
  await page.click('#btn-mic');
  await expect(page.locator('#dialog-feedback')).toHaveClass(/ok/);
  await clickContinue(page);
}

/** Marca misiones como completadas en el estado vivo (para desbloquear arcos). */
async function markDone(page, questIds) {
  await page.evaluate(ids => { for (const id of ids) State.done[id] = true; }, questIds);
}

module.exports = {
  startGame, openQuest, clickCorrectOption, clickContinue,
  answerOptionStep, answerCollocStep, setASR,
  answerSpeakStep, answerSpeakFreeStep, markDone,
};

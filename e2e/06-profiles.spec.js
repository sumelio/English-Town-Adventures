// @ts-check
/* Perfiles de jugador 👤: partidas separadas en el mismo dispositivo
   + código portable ETA1 para continuar en otro dispositivo. */
const { test, expect } = require('./fixtures');

test('Perfiles: crear uno guarda aparte y se puede volver al Invitado', async ({ page }) => {
  // Invitado con progreso previo (clave legada eta-save)
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('eta-save', JSON.stringify({ xp: 250, coins: 80 }));
  });
  await page.reload();
  await expect(page.locator('#btn-profiles')).toContainText('Invitado');

  // Crear perfil "Vale" → recarga y queda activo con partida limpia
  await page.click('#btn-profiles');
  await expect(page.locator('#profiles-overlay')).toBeVisible();
  await page.fill('#inp-new-profile', 'Vale');
  await page.click('#btn-create-profile');
  await expect(page.locator('#btn-profiles')).toContainText('Vale');
  await page.click('#btn-start');
  await expect(page.locator('#hud-xp')).toHaveText('0');       // partida nueva

  // Su progreso se guarda en eta-save:<id>, sin tocar la del Invitado
  await page.evaluate(() => { gainXP(50); State.save(); });
  await expect.poll(() => page.evaluate(() =>
    Object.keys(localStorage).some(k => k.startsWith('eta-save:')))).toBe(true);
  expect(await page.evaluate(() =>
    JSON.parse(localStorage.getItem('eta-save') || '{}').xp)).toBe(250);

  // Volver al Invitado desde la portada → su partida sigue ahí
  await page.reload();
  await page.click('#btn-profiles');
  await page.locator('.profile-item', { hasText: 'Invitado' })
    .getByRole('button', { name: 'Jugar' }).click();
  await expect(page.locator('#btn-profiles')).toContainText('Invitado');
  await page.click('#btn-start');
  await expect(page.locator('#hud-xp')).toHaveText('250');
});

test('Perfiles: exportar un código e importarlo crea un perfil nuevo con la partida', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('eta-save', JSON.stringify({ xp: 120, gems: 2 }));
  });
  await page.reload();
  await page.click('#btn-profiles');
  await page.click('#btn-export-save');
  const code = await page.locator('.export-box textarea').inputValue();
  expect(code).toMatch(/^ETA1\./);

  // "Otro dispositivo": storage limpio + importar el código
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.click('#btn-profiles');
  await page.fill('#inp-import-code', code);
  await page.click('#btn-import-save');
  await expect(page.locator('#btn-profiles')).toContainText('Invitado'); // nombre del perfil exportado
  await page.click('#btn-start');
  await expect(page.locator('#hud-xp')).toHaveText('120');
  await expect(page.locator('#hud-gems')).toHaveText('2');

  // Código inválido → error y sin recarga
  await page.goto('/');
  await page.click('#btn-profiles');
  await page.fill('#inp-import-code', 'ETA1.basura');
  await page.click('#btn-import-save');
  await expect(page.locator('#profiles-overlay .voice-status')).toContainText('no es válido');
});

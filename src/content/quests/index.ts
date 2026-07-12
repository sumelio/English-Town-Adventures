/* Orden = orden del libro de misiones (📜) y de desbloqueo.
   Fase 6 — code-splitting: cada misión es un chunk propio que el
   navegador empieza a descargar YA (en paralelo al arranque de la
   app); `startGame()` espera `questsReady` antes de entrar al mundo,
   así el juego (y la e2e, que lee `q.steps` de forma síncrona vía
   window.QUESTS) siempre ve las misiones completas. El array QUESTS
   se rellena in-place: todas las referencias comparten la instancia. */
import type { Quest } from '../../types';

const LOADERS = [
  () => import('./muddy-map'),
  () => import('./coffee-crisis'),
  () => import('./movie-night'),
  () => import('./lost-tourist'),
  () => import('./big-interview'),
  () => import('./market-day'),
  () => import('./overdue-book'),
  () => import('./under-the-weather'),
  () => import('./vip-guest'),
  () => import('./beach-patrol'),
  () => import('./show-and-tell'),
  () => import('./harvest-festival'),
];

export const QUESTS: Quest[] = [];

export const questsReady: Promise<Quest[]> = Promise.all(LOADERS.map(l => l()))
  .then(mods => {
    QUESTS.push(...mods.map(m => m.quest));
    return QUESTS;
  });

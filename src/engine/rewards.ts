/* ══════════════════════════════════════════════════════════════
   engine/rewards.ts — Economía del juego (Fase 3, funciones puras)
   Niveles/rangos, recompensa por acierto y racha, bonus sorpresa
   y botín de misión. La aleatoriedad entra por parámetro `rng`
   (misma secuencia de llamadas que el código original) para que
   los tests sean deterministas y ui.ts pase Math.random.
   ══════════════════════════════════════════════════════════════ */
import { RANKS } from '../data';

export const XP_PER_LEVEL = 100;
export const CORRECT_XP = 5;          // base por ejercicio acertado

export function levelFor(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

export function rankFor(level: number, ranks: readonly string[] = RANKS): string {
  return ranks[Math.min(level - 1, ranks.length - 1)];
}

/* Racha ≥3 → +2 XP extra por acierto */
export function streakBonus(streak: number): number {
  return streak >= 3 ? 2 : 0;
}

/* Subir a nivel `lv`: monedas crecientes y gema cada 3 niveles */
export function levelUpReward(lv: number): { coins: number; gem: boolean } {
  return { coins: lv * 10, gem: lv % 3 === 0 };
}

/* Bonus sorpresa tras un acierto (recompensa variable e impredecible):
   3% gema · 15% monedas (3-8) · resto nada. Consume rng() una vez,
   y una segunda solo para el importe de monedas — igual que el original. */
export type Surprise = { kind: 'gem' } | { kind: 'coins'; amount: number } | null;

export function rollSurprise(rng: () => number = Math.random): Surprise {
  const r = rng();
  if (r < .03) return { kind: 'gem' };
  if (r < .18) return { kind: 'coins', amount: 3 + Math.floor(rng() * 6) };
  return null;
}

/* Botín extra al completar una misión no repetible (~30%): 10-30 🪙 */
export function rollLoot(rng: () => number = Math.random, repeatable?: boolean): number {
  if (!repeatable && rng() < .3) return 10 + Math.floor(rng() * 21);
  return 0;
}

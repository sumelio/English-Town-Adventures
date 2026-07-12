/* ══════════════════════════════════════════════════════════════
   rewards.spec.ts — Economía del juego (Fase 3)
   Aleatoriedad testeada con rng stub: secuencias fijas de valores.
   ══════════════════════════════════════════════════════════════ */
import { describe, it, expect } from 'vitest';
import {
  XP_PER_LEVEL, CORRECT_XP, levelFor, rankFor, streakBonus,
  levelUpReward, rollSurprise, rollLoot,
} from '../src/engine/rewards';
import { RANKS } from '../src/data';

const rngOf = (...vals: number[]) => {
  let i = 0;
  return () => vals[i++] ?? 0;
};

describe('levelFor / rankFor', () => {
  it('100 XP por nivel: 0→1, 99→1, 100→2, 250→3', () => {
    expect(levelFor(0)).toBe(1);
    expect(levelFor(XP_PER_LEVEL - 1)).toBe(1);
    expect(levelFor(XP_PER_LEVEL)).toBe(2);
    expect(levelFor(250)).toBe(3);
  });
  it('rango por nivel, con tope en el último rango', () => {
    expect(rankFor(1)).toBe(RANKS[0]);
    expect(rankFor(RANKS.length)).toBe(RANKS[RANKS.length - 1]);
    expect(rankFor(999)).toBe(RANKS[RANKS.length - 1]);
  });
});

describe('streakBonus / CORRECT_XP', () => {
  it('racha <3 no da bonus; ≥3 da +2 (sobre base 5)', () => {
    expect(CORRECT_XP).toBe(5);
    expect(streakBonus(1)).toBe(0);
    expect(streakBonus(2)).toBe(0);
    expect(streakBonus(3)).toBe(2);
    expect(streakBonus(10)).toBe(2);
  });
});

describe('levelUpReward', () => {
  it('monedas crecientes (nivel × 10)', () => {
    expect(levelUpReward(2)).toEqual({ coins: 20, gem: false });
    expect(levelUpReward(7)).toEqual({ coins: 70, gem: false });
  });
  it('gema cada 3 niveles', () => {
    expect(levelUpReward(3).gem).toBe(true);
    expect(levelUpReward(6).gem).toBe(true);
    expect(levelUpReward(4).gem).toBe(false);
  });
});

describe('rollSurprise', () => {
  it('r < 0.03 → gema', () => {
    expect(rollSurprise(rngOf(0.029))).toEqual({ kind: 'gem' });
  });
  it('0.03 ≤ r < 0.18 → monedas 3-8 (segundo rng() da el importe)', () => {
    expect(rollSurprise(rngOf(0.05, 0))).toEqual({ kind: 'coins', amount: 3 });
    expect(rollSurprise(rngOf(0.17, 0.999))).toEqual({ kind: 'coins', amount: 8 });
  });
  it('r ≥ 0.18 → nada', () => {
    expect(rollSurprise(rngOf(0.18))).toBeNull();
    expect(rollSurprise(rngOf(0.99))).toBeNull();
  });
});

describe('rollLoot (botín al completar misión)', () => {
  it('~30%: 10-30 monedas en misiones normales', () => {
    expect(rollLoot(rngOf(0.29, 0))).toBe(10);
    expect(rollLoot(rngOf(0.1, 0.999))).toBe(30);
    expect(rollLoot(rngOf(0.31))).toBe(0);
  });
  it('las repetibles (Gym/Quiz) nunca dan botín extra', () => {
    expect(rollLoot(rngOf(0.0, 0.999), true)).toBe(0);
  });
});

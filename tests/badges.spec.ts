/* ══════════════════════════════════════════════════════════════
   badges.spec.ts — Condiciones de los 11 logros (Fase 3)
   ══════════════════════════════════════════════════════════════ */
import { describe, it, expect } from 'vitest';
import { earnedBadgeIds, type BadgeSnapshot } from '../src/engine/badges';
import { QUESTS, questsReady, BADGES } from '../src/data';

await questsReady; // Fase 6: las misiones son chunks lazy

const base = (over: Partial<BadgeSnapshot> = {}): BadgeSnapshot => ({
  done: {}, streak: 0, huntsDone: 0, chestsOpened: 0, gems: 0,
  gymCount: 0, quizCount: 0, level: 1, coins: 0, ...over,
});

describe('earnedBadgeIds', () => {
  it('estado inicial: ningún logro', () => {
    expect(earnedBadgeIds(base())).toEqual([]);
  });

  it('umbrales individuales (justo por debajo / justo en el umbral)', () => {
    const cases: [Partial<BadgeSnapshot>, string][] = [
      [{ done: { 'muddy-map': true } }, 'first-quest'],
      [{ streak: 5 }, 'streak-5'],
      [{ streak: 10 }, 'streak-10'],
      [{ huntsDone: 1 }, 'detective'],
      [{ chestsOpened: 3 }, 'treasure-3'],
      [{ gems: 1 }, 'first-gem'],
      [{ gymCount: 3 }, 'gym-3'],
      [{ quizCount: 3 }, 'quiz-3'],
      [{ level: 5 }, 'level-5'],
      [{ coins: 200 }, 'rich-200'],
    ];
    for (const [over, id] of cases) {
      expect(earnedBadgeIds(base(over)), id).toContain(id);
    }
    // Por debajo del umbral no se conceden
    expect(earnedBadgeIds(base({ streak: 4 }))).toEqual([]);
    expect(earnedBadgeIds(base({ chestsOpened: 2 }))).toEqual([]);
    expect(earnedBadgeIds(base({ coins: 199 }))).toEqual([]);
  });

  it('streak 10 concede ambas rachas a la vez', () => {
    const ids = earnedBadgeIds(base({ streak: 10 }));
    expect(ids).toContain('streak-5');
    expect(ids).toContain('streak-10');
  });

  it('legend: exige TODAS las misiones no repetibles', () => {
    const done: Record<string, boolean> = {};
    const story = QUESTS.filter(q => !q.repeatable);
    for (const q of story.slice(0, -1)) done[q.id] = true;
    expect(earnedBadgeIds(base({ done }))).not.toContain('legend');
    done[story[story.length - 1].id] = true;
    expect(earnedBadgeIds(base({ done }))).toContain('legend');
  });

  it('solo devuelve ids que existen en BADGES', () => {
    const all = earnedBadgeIds(base({
      done: Object.fromEntries(QUESTS.map(q => [q.id, true])),
      streak: 10, huntsDone: 1, chestsOpened: 3, gems: 1,
      gymCount: 3, quizCount: 3, level: 5, coins: 200,
    }));
    expect(all.sort()).toEqual(BADGES.map(b => b.id).sort());
  });
});

/* ══════════════════════════════════════════════════════════════
   engine/badges.ts — Condiciones de los 11 logros (Fase 3, puro)
   Devuelve los ids GANADOS según un snapshot del progreso; la capa
   de UI (awardBadge) decide si ya estaban concedidos, el banner y
   el sonido. tests/content.spec.ts garantiza que estos ids son
   exactamente los definidos en BADGES.
   ══════════════════════════════════════════════════════════════ */
import { QUESTS } from '../data';
import type { Quest } from '../types';

export interface BadgeSnapshot {
  done: Record<string, boolean>;
  streak: number;
  huntsDone: number;
  chestsOpened: number;
  gems: number;
  gymCount: number;
  quizCount: number;
  level: number;
  coins: number;
}

export function earnedBadgeIds(
  s: BadgeSnapshot,
  quests: readonly Quest[] = QUESTS,
): string[] {
  const ids: string[] = [];
  if (Object.keys(s.done).length >= 1) ids.push('first-quest');
  if (s.streak >= 5) ids.push('streak-5');
  if (s.streak >= 10) ids.push('streak-10');
  if (s.huntsDone >= 1) ids.push('detective');
  if (s.chestsOpened >= 3) ids.push('treasure-3');
  if (s.gems >= 1) ids.push('first-gem');
  if (s.gymCount >= 3) ids.push('gym-3');
  if (s.quizCount >= 3) ids.push('quiz-3');
  if (s.level >= 5) ids.push('level-5');
  if (s.coins >= 200) ids.push('rich-200');
  if (quests.filter(q => !q.repeatable).every(q => s.done[q.id])) ids.push('legend');
  return ids;
}

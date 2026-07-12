/* Contenido del juego — extraído de data.ts en la Fase 2. */
import type { Badge } from '../types';

/* Rangos por nivel (intensidad creciente). Nivel 10+ = último rango. */
export const RANKS: string[] = [
  'Newcomer',        // nivel 1
  'Visitor',         // nivel 2
  'Explorer',        // nivel 3
  'Regular',         // nivel 4
  'Local',           // nivel 5
  'Tour Guide',      // nivel 6
  'Star Guide',      // nivel 7
  'Town Hero',       // nivel 8
  'Legend',          // nivel 9
  'English Master',  // nivel 10+
];

/* Logros / insignias (diversidad de recompensas) */
export const BADGES: Badge[] = [
  { id: 'first-quest', emoji: '🗺️', name: 'Primeros pasos',
    desc: 'Completa tu primera misión' },
  { id: 'streak-5',    emoji: '🔥', name: 'En racha',
    desc: 'Consigue una racha de 5 aciertos' },
  { id: 'streak-10',   emoji: '🌋', name: 'Imparable',
    desc: 'Consigue una racha de 10 aciertos' },
  { id: 'detective',   emoji: '🔍', name: 'Detective',
    desc: 'Completa tu primera búsqueda de pistas' },
  { id: 'treasure-3',  emoji: '🎁', name: 'Cazatesoros',
    desc: 'Abre 3 cofres misteriosos' },
  { id: 'first-gem',   emoji: '💎', name: 'Brilla brilla',
    desc: 'Consigue tu primera gema' },
  { id: 'gym-3',       emoji: '💪', name: 'Músculo verbal',
    desc: 'Completa 3 sesiones del Collocation Gym' },
  { id: 'level-5',     emoji: '🏅', name: 'Local de honor',
    desc: 'Alcanza el nivel 5' },
  { id: 'rich-200',    emoji: '🤑', name: 'Bolsillos llenos',
    desc: 'Acumula 200 monedas' },
  { id: 'legend',      emoji: '👑', name: 'Leyenda del pueblo',
    desc: 'Completa todas las misiones de la historia' },
  { id: 'quiz-3',      emoji: '🧠', name: 'Cerebrito',
    desc: 'Completa 3 rondas del Grammar Quiz Show' },
];

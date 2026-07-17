/* ══════════════════════════════════════════════════════════════
   engine/dialogMachine.ts — Lógica pura del motor de diálogos
   (Fase 3). Navegación de pasos (reanudar/avanzar/completar),
   resolución de NPC/acento/texto por paso y constructores de las
   misiones repetibles (Gym 💪 y Quiz Show 📺) con rng inyectable.
   ui.ts (Dialog) queda como vista: DOM, audio y efectos.
   ══════════════════════════════════════════════════════════════ */
import { COLLOCATIONS, QUIZ_BANK } from '../data';
import type { Quest, Step, NpcKey, Accent, Collocation, QuizQuestion } from '../types';

/* ─────────── Navegación de pasos ─────────── */

/** Posición inicial al abrir una misión: reanuda desde `progress`. */
export function startPos(quest: Quest, progress: Record<string, number>) {
  return { stepIndex: progress[quest.id] || 0, fails: 0 };
}

export function stepAt(quest: Quest, stepIndex: number): Step {
  return quest.steps[stepIndex];
}

/** Avanza un paso; `completed` si se agotaron los pasos de la misión. */
export function advance(quest: Quest, stepIndex: number) {
  const next = stepIndex + 1;
  return { stepIndex: next, completed: next >= quest.steps.length };
}

/* ─────────── Resolución por paso (quién habla y qué dice) ─────────── */

/** Los pasos `listen` traen su propio `speaker`; el resto habla el NPC dueño. */
export function npcKeyFor(step: Step, quest: Quest): NpcKey {
  return 'speaker' in step ? step.speaker : quest.npc;
}

export function accentFor(step: Step, npcAccent: Accent): Accent {
  return 'accent' in step ? step.accent : npcAccent;
}

/** Texto que pronuncia el NPC en este paso (npcText, o audioText en listen). */
export function lineFor(step: Step): string {
  return ('npcText' in step ? step.npcText : '') ||
         ('audioText' in step ? step.audioText : '') || '';
}

/** <v>palabra</v> → texto plano (para el TTS) */
export function stripVocabTags(s: string): string {
  return s.replace(/<\/?v>/g, '');
}

/** <v>palabra</v> → vocabulario subrayado (para el bocadillo) */
export function vocabHtml(s: string): string {
  return s.replace(/<v>(.+?)<\/v>/g, '<span class="vocab-word">$1</span>');
}

/* ─────────── Glosario clicable (tocar la palabra subrayada) ───────────
   El significado se deriva del propio contenido: el paso `vocab` de la
   misión que introduce la palabra ya trae la opción correcta (= su
   significado) y `explain`. Para las palabras de los intros del Gym 💪 y
   el Quiz 📺 (que no tienen paso vocab) hay un mini-glosario propio. */

export interface WordInfo { word: string; meaning?: string; explain?: string }

const EXTRA_GLOSSARY: Record<string, WordInfo> = {
  'go together': {
    word: 'go together',
    meaning: 'Combinar bien / ir bien juntas (palabras que suenan naturales juntas)',
  },
  'perfect round': {
    word: 'perfect round',
    meaning: 'Ronda perfecta: responder todo sin ningún fallo',
  },
};

export function wordInfoFor(word: string, quests: readonly Quest[]): WordInfo {
  const key = word.trim().toLowerCase();
  for (const q of quests) {
    for (const step of q.steps) {
      if (step.type === 'vocab' && step.word.toLowerCase() === key) {
        return {
          word: step.word,
          meaning: step.options.find(o => o.ok)?.t,
          explain: step.explain,
        };
      }
    }
  }
  return EXTRA_GLOSSARY[key] ?? { word: word.trim() };
}

/** Ronda perfecta del Quiz Show (0 fallos en la sesión) → 💎 extra */
export function isPerfectRound(questId: string, fails: number): boolean {
  return questId === 'quiz-show' && fails === 0;
}

/* ─────────── Misiones repetibles (contenido aleatorio) ─────────── */

function shuffled<T>(arr: readonly T[], rng: () => number): T[] {
  return [...arr].sort(() => rng() - .5);
}

export function buildGymQuest(
  pool: readonly Collocation[] = COLLOCATIONS,
  rng: () => number = Math.random,
): Quest {
  const pick = shuffled(pool, rng).slice(0, 5);
  return {
    id: 'colloc-gym', npc: 'duo', repeatable: true,
    title: 'Collocation Gym 💪', titleEs: 'Gimnasio de collocations',
    xp: 15, coins: 10,
    steps: [
      {
        type: 'info',
        npcText: "Welcome to the Collocation Gym! Native speakers don't just use correct words — they use words that <v>go together</v>. Ready for 5 quick rounds?",
        translationHint: '💪 Las <b>collocations</b> son combinaciones naturales de palabras (make a decision, heavy rain…). Acierta las 5 para ganar +15 XP y +10 🪙. ¡Puedes entrenar las veces que quieras!',
      },
      ...pick.map(c => ({ type: 'colloc' as const, ...c })),
    ],
  };
}

export function buildQuizQuest(
  pool: readonly QuizQuestion[] = QUIZ_BANK,
  rng: () => number = Math.random,
): Quest {
  const pick = shuffled(pool, rng).slice(0, 8);
  return {
    id: 'quiz-show', npc: 'amara', repeatable: true,
    title: 'Grammar Quiz Show 📺', titleEs: 'Concurso de gramática',
    xp: 25, coins: 20,
    steps: [
      {
        type: 'info',
        npcText: "Welcome to the Grammar Quiz Show! Eight questions, one champion — you? Answer them all to win the prize. And if you get a <v>perfect round</v>… there is a very special reward!",
        translationHint: '📺 8 preguntas al azar del examen B2 (collocations, comparativos, reported speech, modales, artículos, phrasal verbs…). Premio: <b>+25 XP y +20 🪙</b>. Ronda perfecta (sin fallos): <b>+1 💎</b>. ¡Concursa las veces que quieras!',
      },
      ...pick.map((c, i) => ({
        type: 'choice' as const,
        label: `📺 QUIZ SHOW — Pregunta ${i + 1}/8`,
        question: c.q, options: c.options, explain: c.explain,
      })),
    ],
  };
}

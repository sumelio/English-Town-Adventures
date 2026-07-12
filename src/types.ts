/* ══════════════════════════════════════════════════════════════
   types.ts — Tipos de dominio (Fase 2 del plan de migración)
   La unión discriminada `Step` es el contrato central: cada tipo
   de paso tiene exactamente los campos que su renderer consume
   (ui.ts renderStep), verificado en compile-time sobre data.ts.
   ══════════════════════════════════════════════════════════════ */

export type Accent = 'en-US' | 'en-GB' | 'en-AU' | 'en-IN';

export type NpcKey =
  | 'lin' | 'eddy' | 'zari' | 'oscar' | 'priya' | 'duo' | 'raj'
  | 'maya' | 'sam' | 'felix' | 'chloe' | 'amara' | 'bo';

export interface NPC {
  name: string;
  accent: Accent;
  flag: string;
  label: string;
  color: string;
  x: number;
  y: number;
  role: string;
}

/** Opción de respuesta; `ok` puede omitirse (= incorrecta). */
export interface Option {
  t: string;
  ok?: boolean;
}

/** Objeto de una búsqueda 'find'; `found` lo añade Hunt en runtime. */
export interface FindItem {
  id: string;
  emoji: string;
  name: string;
  x: number;
  y: number;
  found?: boolean;
}

export type Step =
  | { type: 'info'; npcText: string; translationHint?: string }
  | { type: 'vocab'; word: string; npcText?: string; question: string;
      options: Option[]; explain: string }
  | { type: 'choice'; npcText?: string; question: string;
      options: Option[]; explain: string; label?: string }
  | { type: 'listen'; accent: Accent; speaker: NpcKey; audioText: string;
      question: string; options: Option[]; explain: string }
  | { type: 'speak'; npcText?: string; prompt: string; say: string;
      expected: string[]; hint?: string }
  | { type: 'speak-free'; npcText?: string; prompt: string;
      keywords: string[]; needed?: number; sample: string }
  | { type: 'colloc'; npcText?: string; s: string; w: string[];
      ok: string; explain: string }
  | { type: 'find'; npcText?: string; prompt: string; items: FindItem[] };

export type StepType = Step['type'];

export interface Quest {
  id: string;
  npc: NpcKey;
  /** id de la misión previa que desbloquea esta. */
  requires?: string;
  /** Gym/Quiz: no marca done y puede rejugarse (las construye ui.ts). */
  repeatable?: boolean;
  title: string;
  titleEs: string;
  xp: number;
  coins: number;
  gem?: number;
  steps: Step[];
}

/** Ejercicio del banco del Collocation Gym 💪 (mismo shape que un paso colloc). */
export interface Collocation {
  s: string;
  w: string[];
  ok: string;
  explain: string;
}

export interface Badge {
  id: string;
  emoji: string;
  name: string;
  desc: string;
}

/** Pregunta del Grammar Quiz Show 📺 (exactamente una opción con ok:true). */
export interface QuizQuestion {
  q: string;
  options: Option[];
  explain: string;
}

export interface ChestSpot {
  x: number;
  y: number;
}

/* ─────────── Contratos entre módulos ─────────── */

/** Estado de una búsqueda activa (Hunt, en game.ts). */
export interface HuntState {
  questId: string;
  npcKey: NpcKey;
  stepIndex: number;
  prompt: string;
  items: FindItem[];
}

/** Sistema de búsquedas que game.ts registra en bridge.hunt. */
export interface HuntSystem {
  active: HuntState | null;
  start(quest: Quest, step: Extract<Step, { type: 'find' }>, stepIndex: number): void;
  found(): number;
  updateBanner(): void;
  itemNear(): FindItem | null;
  collect(item: FindItem): void;
}

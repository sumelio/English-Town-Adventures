/* ══════════════════════════════════════════════════════════════
   content.spec.ts — Validación del contenido del juego (Fase 2)
   Zod verifica en runtime lo que TypeScript no puede garantizar
   sobre los datos: exactamente UNA opción correcta por pregunta,
   `requires` apuntando a misiones existentes, gaps `___` en las
   collocations, coordenadas dentro del mapa, etc.
   ══════════════════════════════════════════════════════════════ */
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import {
  MAP_ROWS, NPCS, QUESTS, questsReady, COLLOCATIONS, IDLE_LINES,
  RANKS, CHEST_SPOTS, BADGES, QUIZ_BANK,
} from '../src/data';

await questsReady; // Fase 6: las misiones son chunks lazy

/* ─────────── Schemas (espejo runtime de src/types.ts) ─────────── */
const Accent = z.enum(['en-US', 'en-GB', 'en-AU', 'en-IN']);
const NpcKey = z.enum([
  'lin', 'eddy', 'zari', 'oscar', 'priya', 'duo', 'raj',
  'maya', 'sam', 'felix', 'chloe', 'amara', 'bo',
]);

const OptionSchema = z.object({
  t: z.string().min(1),
  ok: z.boolean().optional(),
}).strict();

/** Cada ejercicio de opciones debe tener exactamente UNA correcta. */
const OptionsOneOk = z.array(OptionSchema).min(2).refine(
  opts => opts.filter(o => o.ok).length === 1,
  { message: 'debe haber exactamente una opción con ok: true' },
);

const FindItemSchema = z.object({
  id: z.string().min(1),
  emoji: z.string().min(1),
  name: z.string().min(1),
  x: z.number().int().nonnegative(),
  y: z.number().int().nonnegative(),
}).strict();

const StepSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('info'), npcText: z.string().min(1),
             translationHint: z.string().optional() }).strict(),
  z.object({ type: z.literal('vocab'), word: z.string().min(1),
             npcText: z.string().optional(), question: z.string().min(1),
             options: OptionsOneOk, explain: z.string().min(1) }).strict(),
  z.object({ type: z.literal('choice'), npcText: z.string().optional(),
             question: z.string().min(1), options: OptionsOneOk,
             explain: z.string().min(1), label: z.string().optional() }).strict(),
  z.object({ type: z.literal('listen'), accent: Accent, speaker: NpcKey,
             audioText: z.string().min(1), question: z.string().min(1),
             options: OptionsOneOk, explain: z.string().min(1) }).strict(),
  z.object({ type: z.literal('speak'), npcText: z.string().optional(),
             prompt: z.string().min(1), say: z.string().min(1),
             expected: z.array(z.string().min(1)).min(1),
             hint: z.string().optional() }).strict(),
  z.object({ type: z.literal('speak-free'), npcText: z.string().optional(),
             prompt: z.string().min(1), keywords: z.array(z.string().min(1)).min(1),
             needed: z.number().int().positive().optional(),
             sample: z.string().min(1) }).strict(),
  z.object({ type: z.literal('colloc'), npcText: z.string().optional(),
             s: z.string().min(1), w: z.array(z.string().min(1)).min(2),
             ok: z.string().min(1), explain: z.string().min(1) }).strict(),
  z.object({ type: z.literal('find'), npcText: z.string().optional(),
             prompt: z.string().min(1),
             items: z.array(FindItemSchema).min(1) }).strict(),
]);

const QuestSchema = z.object({
  id: z.string().regex(/^[a-z][a-z-]+$/),
  npc: NpcKey,
  requires: z.string().optional(),
  title: z.string().min(1),
  titleEs: z.string().min(1),
  xp: z.number().int().positive(),
  coins: z.number().int().positive(),
  gem: z.number().int().positive().optional(),
  steps: z.array(StepSchema).min(1),
}).strict();

const CollocationSchema = z.object({
  s: z.string().min(1), w: z.array(z.string().min(1)).min(2),
  ok: z.string().min(1), explain: z.string().min(1),
}).strict();

const QuizQuestionSchema = z.object({
  q: z.string().min(1), options: OptionsOneOk, explain: z.string().min(1),
}).strict();

const BadgeSchema = z.object({
  id: z.string().min(1), emoji: z.string().min(1),
  name: z.string().min(1), desc: z.string().min(1),
}).strict();

/* ─────────── Helpers de mapa ─────────── */
const MAP_W = MAP_ROWS[0].length;
const MAP_H = MAP_ROWS.length;
const inBounds = (x: number, y: number) => x >= 0 && x < MAP_W && y >= 0 && y < MAP_H;

/* ═══════════ Tests ═══════════ */

describe('MAP_ROWS', () => {
  it('es una cuadrícula rectangular no vacía', () => {
    expect(MAP_H).toBeGreaterThan(0);
    for (const row of MAP_ROWS) expect(row.length).toBe(MAP_W);
  });
});

describe('NPCS', () => {
  it('cada NPC valida y está dentro del mapa', () => {
    for (const [key, npc] of Object.entries(NPCS)) {
      NpcKey.parse(key);
      Accent.parse(npc.accent);
      expect(inBounds(npc.x, npc.y), `${key} en (${npc.x},${npc.y})`).toBe(true);
    }
  });
  it('IDLE_LINES cubre todos los NPCs (frase ambiental al saludar)', () => {
    expect(Object.keys(IDLE_LINES).sort()).toEqual(Object.keys(NPCS).sort());
  });
});

describe('QUESTS', () => {
  it('las 12 misiones validan contra el schema (shape + 1 ok por options)', () => {
    expect(QUESTS).toHaveLength(12);
    for (const q of QUESTS) {
      const res = QuestSchema.safeParse(q);
      expect(res.success, `${q.id}: ${res.success ? '' : res.error.message}`).toBe(true);
    }
  });

  it('ids únicos y `requires` apunta a una misión anterior de la lista', () => {
    const ids = QUESTS.map(q => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of QUESTS) {
      if (!q.requires) continue;
      const dep = ids.indexOf(q.requires);
      expect(dep, `${q.id} requiere ${q.requires}`).toBeGreaterThanOrEqual(0);
      expect(dep, `${q.id} debe desbloquearse después de ${q.requires}`)
        .toBeLessThan(ids.indexOf(q.id));
    }
  });

  it('pasos colloc: el gap ___ existe y `ok` está entre las palabras', () => {
    for (const q of QUESTS) for (const st of q.steps) {
      if (st.type !== 'colloc') continue;
      expect(st.s, `${q.id}`).toContain('___');
      expect(st.w, `${q.id}: "${st.s}"`).toContain(st.ok);
    }
  });

  it('pasos listen: el acento coincide con el del NPC que habla', () => {
    for (const q of QUESTS) for (const st of q.steps) {
      if (st.type !== 'listen') continue;
      expect(st.accent, `${q.id}: habla ${st.speaker}`).toBe(NPCS[st.speaker].accent);
    }
  });

  it('pasos find: items con ids únicos y dentro del mapa', () => {
    for (const q of QUESTS) for (const st of q.steps) {
      if (st.type !== 'find') continue;
      const ids = st.items.map(i => i.id);
      expect(new Set(ids).size, q.id).toBe(ids.length);
      for (const item of st.items)
        expect(inBounds(item.x, item.y), `${q.id}/${item.id} en (${item.x},${item.y})`).toBe(true);
    }
  });
});

describe('COLLOCATIONS (banco del Gym 💪)', () => {
  it('valida y alcanza para una sesión de 5', () => {
    expect(COLLOCATIONS.length).toBeGreaterThanOrEqual(5);
    for (const c of COLLOCATIONS) {
      CollocationSchema.parse(c);
      expect(c.s, `"${c.s}"`).toContain('___');
      expect(c.w, `"${c.s}"`).toContain(c.ok);
    }
  });
});

describe('QUIZ_BANK (banco del Quiz Show 📺)', () => {
  it('valida y alcanza para una ronda de 8', () => {
    expect(QUIZ_BANK.length).toBeGreaterThanOrEqual(8);
    for (const qq of QUIZ_BANK) {
      const res = QuizQuestionSchema.safeParse(qq);
      expect(res.success, `"${qq.q}": ${res.success ? '' : res.error.message}`).toBe(true);
    }
  });
});

describe('BADGES', () => {
  it('los 11 logros validan y son exactamente los que otorga checkBadges()', () => {
    for (const b of BADGES) BadgeSchema.parse(b);
    // ids que ui.ts (checkBadges) puede conceder — deben existir todos
    const awarded = [
      'first-quest', 'streak-5', 'streak-10', 'detective', 'treasure-3',
      'first-gem', 'gym-3', 'quiz-3', 'level-5', 'rich-200', 'legend',
    ];
    expect(BADGES.map(b => b.id).sort()).toEqual([...awarded].sort());
  });
});

describe('CHEST_SPOTS y RANKS', () => {
  it('los cofres aparecen dentro del mapa', () => {
    expect(CHEST_SPOTS.length).toBeGreaterThan(0);
    for (const c of CHEST_SPOTS)
      expect(inBounds(c.x, c.y), `cofre en (${c.x},${c.y})`).toBe(true);
  });
  it('hay rangos para toda la progresión', () => {
    expect(RANKS.length).toBeGreaterThanOrEqual(5);
  });
});

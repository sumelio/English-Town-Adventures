/* ══════════════════════════════════════════════════════════════
   dialogMachine.spec.ts — Lógica pura del motor de diálogos (Fase 3)
   ══════════════════════════════════════════════════════════════ */
import { describe, it, expect } from 'vitest';
import {
  startPos, stepAt, advance, npcKeyFor, accentFor, lineFor,
  stripVocabTags, vocabHtml, isPerfectRound, buildGymQuest, buildQuizQuest,
  wordInfoFor,
} from '../src/engine/dialogMachine';
import { QUESTS, questsReady, NPCS, COLLOCATIONS, QUIZ_BANK } from '../src/data';
import type { Quest, Step } from '../src/types';

await questsReady; // Fase 6: las misiones son chunks lazy

const muddyMap = QUESTS.find(q => q.id === 'muddy-map')!;

describe('navegación de pasos', () => {
  it('startPos: desde 0 sin progreso, reanuda si lo hay, fails a 0', () => {
    expect(startPos(muddyMap, {})).toEqual({ stepIndex: 0, fails: 0 });
    expect(startPos(muddyMap, { 'muddy-map': 3 })).toEqual({ stepIndex: 3, fails: 0 });
    expect(startPos(muddyMap, { 'otra': 2 })).toEqual({ stepIndex: 0, fails: 0 });
  });

  it('advance: avanza y detecta el final de la misión', () => {
    expect(advance(muddyMap, 0)).toEqual({ stepIndex: 1, completed: false });
    const last = muddyMap.steps.length - 1;
    expect(advance(muddyMap, last)).toEqual({ stepIndex: last + 1, completed: true });
  });

  it('stepAt devuelve el paso pedido', () => {
    expect(stepAt(muddyMap, 0)).toBe(muddyMap.steps[0]);
  });
});

describe('resolución de NPC / acento / texto', () => {
  const quest: Quest = { ...muddyMap, npc: 'lin' };
  const info: Step = { type: 'info', npcText: 'Hi <v>there</v>!' };
  const listen: Step = {
    type: 'listen', accent: 'en-AU', speaker: 'oscar',
    audioText: 'Good day!', question: '?', explain: 'x',
    options: [{ t: 'a', ok: true }, { t: 'b' }],
  };

  it('listen habla su speaker con su acento; el resto, el NPC de la misión', () => {
    expect(npcKeyFor(info, quest)).toBe('lin');
    expect(npcKeyFor(listen, quest)).toBe('oscar');
    expect(accentFor(info, NPCS.lin.accent)).toBe(NPCS.lin.accent);
    expect(accentFor(listen, NPCS.lin.accent)).toBe('en-AU');
  });

  it('lineFor: npcText, o audioText en listen, o cadena vacía', () => {
    expect(lineFor(info)).toBe('Hi <v>there</v>!');
    expect(lineFor(listen)).toBe('Good day!');
    expect(lineFor({ type: 'speak', prompt: 'p', say: 's', expected: ['s'] })).toBe('');
  });

  it('<v> tags: se quitan para el TTS y se subrayan para el bocadillo', () => {
    expect(stripVocabTags('Hi <v>there</v>!')).toBe('Hi there!');
    expect(vocabHtml('Hi <v>there</v>!'))
      .toBe('Hi <span class="vocab-word">there</span>!');
  });
});

describe('wordInfoFor (glosario clicable 💡)', () => {
  it('deriva el significado del paso vocab que introduce la palabra', () => {
    const info = wordInfoFor('make out', QUESTS);
    const vocab = muddyMap.steps.find(s => s.type === 'vocab' && s.word === 'make out');
    expect(vocab).toBeDefined();
    if (vocab?.type === 'vocab') {
      expect(info.word).toBe('make out');
      expect(info.meaning).toBe(vocab.options.find(o => o.ok)?.t);
      expect(info.explain).toBe(vocab.explain);
    }
  });

  it('es case-insensitive y recorta espacios', () => {
    expect(wordInfoFor('  Make OUT ', QUESTS).meaning)
      .toBe(wordInfoFor('make out', QUESTS).meaning);
  });

  it('palabras de los intros de Gym/Quiz salen del mini-glosario', () => {
    expect(wordInfoFor('go together', QUESTS).meaning).toMatch(/Combinar/);
    expect(wordInfoFor('perfect round', QUESTS).meaning).toMatch(/Ronda perfecta/);
  });

  it('palabra desconocida ⇒ solo la palabra, sin significado', () => {
    expect(wordInfoFor('flabbergasted', QUESTS))
      .toEqual({ word: 'flabbergasted' });
  });
});

describe('isPerfectRound', () => {
  it('solo el Quiz Show con 0 fallos', () => {
    expect(isPerfectRound('quiz-show', 0)).toBe(true);
    expect(isPerfectRound('quiz-show', 1)).toBe(false);
    expect(isPerfectRound('colloc-gym', 0)).toBe(false);
  });
});

describe('builders de misiones repetibles', () => {
  const rng = () => 0.4;   // shuffle estable

  it('Gym: intro + 5 collocations del banco, repetible, con premio', () => {
    const q = buildGymQuest(COLLOCATIONS, rng);
    expect(q.id).toBe('colloc-gym');
    expect(q.repeatable).toBe(true);
    expect(q.steps).toHaveLength(6);
    expect(q.steps[0].type).toBe('info');
    for (const st of q.steps.slice(1)) {
      expect(st.type).toBe('colloc');
      if (st.type === 'colloc')
        expect(COLLOCATIONS.some(c => c.s === st.s && c.ok === st.ok)).toBe(true);
    }
  });

  it('Quiz: intro + 8 preguntas numeradas 1/8..8/8 del banco', () => {
    const q = buildQuizQuest(QUIZ_BANK, rng);
    expect(q.id).toBe('quiz-show');
    expect(q.repeatable).toBe(true);
    expect(q.steps).toHaveLength(9);
    q.steps.slice(1).forEach((st, i) => {
      expect(st.type).toBe('choice');
      if (st.type === 'choice') {
        expect(st.label).toBe(`📺 QUIZ SHOW — Pregunta ${i + 1}/8`);
        expect(QUIZ_BANK.some(b => b.q === st.question)).toBe(true);
      }
    });
  });

  it('con rngs distintos salen sets distintos (contenido fresco)', () => {
    let i = 0;
    const rngA = () => ((i += 7) % 10) / 10;
    const a = buildQuizQuest(QUIZ_BANK, rngA);
    const b = buildQuizQuest(QUIZ_BANK, rng);
    const qs = (q: Quest) => q.steps.slice(1).map(s => s.type === 'choice' ? s.question : '');
    expect(qs(a)).not.toEqual(qs(b));
  });
});

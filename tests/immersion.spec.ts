/* Modo inmersión 🇬🇧 — resolución de textos de apoyo (explain/hint/
   translationHint) + integridad: cada override EN debe corresponder a
   un paso real de la misión que tenga ese campo en español. */
import { describe, it, expect } from 'vitest';
import { immersionText } from '../src/engine/immersion';
import { IMMERSION_EN } from '../src/content/immersion-en';
import { QUESTS, questsReady } from '../src/content/quests';

describe('immersionText', () => {
  it('en español devuelve siempre el fallback (aunque exista override)', () => {
    expect(immersionText('muddy-map', 1, 'explain', 'es', 'texto es'))
      .toBe('texto es');
  });

  it('en inglés devuelve el override EN cuando existe', () => {
    const txt = immersionText('muddy-map', 1, 'explain', 'en', 'texto es');
    expect(txt).toBe(IMMERSION_EN['muddy-map'][1].explain);
    expect(txt).toContain('Make out');
  });

  it('acepta variantes regionales del idioma (en-US, en-GB…)', () => {
    expect(immersionText('muddy-map', 1, 'explain', 'en-US', 'texto es'))
      .toBe(IMMERSION_EN['muddy-map'][1].explain);
  });

  it('sin override (quest o paso desconocidos) cae al fallback', () => {
    expect(immersionText('gym', 0, 'explain', 'en', 'banco es')).toBe('banco es');
    expect(immersionText('muddy-map', 99, 'explain', 'en', 'es')).toBe('es');
    expect(immersionText('muddy-map', 1, 'hint', 'en', 'es')).toBe('es'); // campo sin override
  });

  it('fallback undefined: devuelve el override si existe, si no undefined', () => {
    expect(immersionText('muddy-map', 0, 'translationHint', 'en'))
      .toBe(IMMERSION_EN['muddy-map'][0].translationHint);
    expect(immersionText('gym', 0, 'translationHint', 'en')).toBeUndefined();
  });
});

describe('IMMERSION_EN — integridad contra el contenido real', () => {
  it('cada override apunta a un paso existente con ese campo en español', async () => {
    await questsReady;
    for (const [questId, steps] of Object.entries(IMMERSION_EN)) {
      const quest = QUESTS.find(q => q.id === questId);
      expect(quest, `quest desconocida: ${questId}`).toBeTruthy();
      for (const [idx, fields] of Object.entries(steps)) {
        const step = quest!.steps[Number(idx)] as Record<string, unknown> | undefined;
        expect(step, `${questId}[${idx}] fuera de rango`).toBeTruthy();
        for (const field of Object.keys(fields)) {
          expect(typeof step![field], `${questId}[${idx}].${field} no existe en el contenido es`)
            .toBe('string');
        }
      }
    }
  });

  it('las 12 misiones tienen overrides de inmersión', async () => {
    await questsReady;
    for (const q of QUESTS) {
      expect(IMMERSION_EN[q.id], `sin overrides para ${q.id}`).toBeTruthy();
    }
  });
});

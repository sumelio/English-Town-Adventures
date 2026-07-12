/* ══════════════════════════════════════════════════════════════
   scoring.spec.ts — Fuzzy matching del speaking (Fase 3)
   Hasta ahora esta lógica solo se probaba indirectamente vía e2e
   con el mock de SpeechRecognition; aquí se fija su contrato.
   ══════════════════════════════════════════════════════════════ */
import { describe, it, expect } from 'vitest';
import {
  normalize, expand, levenshtein, wordsMatch, score, evaluate, hasKeywords,
} from '../src/engine/scoring';

describe('normalize / expand', () => {
  it('minúsculas, sin puntuación, espacios colapsados', () => {
    expect(normalize('  Hello,   WORLD!! ')).toBe('hello world');
  });
  it('apóstrofe tipográfico ’ = recto \'', () => {
    expect(normalize('I’m')).toBe("i'm");
  });
  it('expande contracciones: "I\'m" == "i am"', () => {
    expect(expand("I'm sorry, I can't")).toBe('i am sorry i cannot');
  });
});

describe('levenshtein / wordsMatch', () => {
  it('distancias básicas', () => {
    expect(levenshtein('', 'abc')).toBe(3);
    expect(levenshtein('kitten', 'sitting')).toBe(3);
    expect(levenshtein('same', 'same')).toBe(0);
  });
  it('palabras cortas (<4): solo coincidencia exacta', () => {
    expect(wordsMatch('cat', 'car')).toBe(false);
    expect(wordsMatch('cat', 'cat')).toBe(true);
  });
  it('≥4 letras tolera 1 error; ≥7 tolera 2 (acentos/ASR imperfecto)', () => {
    expect(wordsMatch('word', 'ward')).toBe(true);      // 1 error en 4 letras
    expect(wordsMatch('word', 'wild')).toBe(false);     // 2 errores en 4 letras
    expect(wordsMatch('weather', 'wether')).toBe(true); // 2 errores permitidos ≥7
  });
});

describe('score', () => {
  it('1.0 si dice exactamente lo esperado (ignorando fillers)', () => {
    expect(score('um the tickets please', 'tickets')).toBe(1);
  });
  it('proporción de palabras esperadas encontradas', () => {
    expect(score('two tickets', 'two tickets for the movie')).toBeCloseTo(2 / 4);
  });
  it('cada palabra oída solo puntúa una vez (no se recicla)', () => {
    expect(score('very very', 'very very good')).toBeCloseTo(2 / 3);
  });
});

describe('evaluate', () => {
  it('elige la mejor combinación alternativa × frase esperada', () => {
    const res = evaluate(
      ['too tickets pls', 'two tickets please'],
      ['two tickets', 'a coffee'],
    );
    expect(res.heard).toBe('two tickets please');
    expect(res.expected).toBe('two tickets');
    expect(res.score).toBe(1);
  });
  it('sin coincidencias devuelve score 0 y la primera alternativa', () => {
    const res = evaluate(['xyz'], ['hello there']);
    expect(res.score).toBe(0);
    expect(res.heard).toBe('xyz');
  });
});

describe('hasKeywords', () => {
  it('keyword multi-palabra exige todas sus palabras', () => {
    expect(hasKeywords(['i have a heavy rain problem'], ['heavy rain'])).toBe(true);
    expect(hasKeywords(['i have a heavy problem'], ['heavy rain'])).toBe(false);
  });
  it('needed: exige N keywords distintas', () => {
    const kws = ['beach', 'sunny', 'swim'];
    expect(hasKeywords(['it is sunny at the beach'], kws, 2)).toBe(true);
    expect(hasKeywords(['it is sunny today'], kws, 2)).toBe(false);
  });
  it('acepta contracciones y errores leves de ASR', () => {
    expect(hasKeywords(["i'm swimming"], ['i am'], 1)).toBe(true);
  });
});

/* ══════════════════════════════════════════════════════════════
   engine/scoring.ts — Coincidencia difusa del speaking (Fase 3)
   Funciones 100% puras (sin DOM ni Web Speech): normalización,
   contracciones, Levenshtein y puntuación de lo dicho vs. lo
   esperado. speech.ts las consume; vitest las testea sin navegador.
   ══════════════════════════════════════════════════════════════ */

/* Palabras vacías que no puntúan (muletillas y artículos) */
export const FILLER = new Set(['a', 'an', 'the', 'uh', 'um', 'please']);

export function normalize(s: string): string {
  return s.toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Contracciones comunes → forma expandida, para que "I'm" == "I am"
export const CONTRACTIONS: Record<string, string> = {
  "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are',
  "it's": 'it is', "that's": 'that is', "there's": 'there is', "he's": 'he is',
  "she's": 'she is', "i'd": 'i would', "you'd": 'you would', "i'll": 'i will',
  "we'll": 'we will', "you'll": 'you will', "can't": 'cannot', "won't": 'will not',
  "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not',
  "aren't": 'are not', "wasn't": 'was not', "couldn't": 'could not',
  "wouldn't": 'would not', "shouldn't": 'should not', "i've": 'i have',
  "we've": 'we have', "you've": 'you have', "haven't": 'have not', "hasn't": 'has not',
  "let's": 'let us', "what's": 'what is', "where's": 'where is', "how's": 'how is',
};

export function expand(s: string): string {
  return normalize(s).split(' ')
    .map(w => CONTRACTIONS[w] || w)
    .join(' ');
}

export function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(
        d[i - 1][j] + 1, d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

export function wordsMatch(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length >= 4 && b.length >= 4) {
    return levenshtein(a, b) <= (a.length >= 7 ? 2 : 1);
  }
  return false;
}

/* Puntúa qué tan parecido es lo dicho vs. lo esperado (0..1) */
export function score(heard: string, expected: string): number {
  const h = expand(heard).split(' ').filter(w => w && !FILLER.has(w));
  const e = expand(expected).split(' ').filter(w => w && !FILLER.has(w));
  if (!e.length) return 0;
  const used = new Array(h.length).fill(false);
  let hits = 0;
  for (const ew of e) {
    const idx = h.findIndex((hw, i) => !used[i] && wordsMatch(hw, ew));
    if (idx !== -1) { used[idx] = true; hits++; }
  }
  return hits / e.length;
}

/* Evalúa varias alternativas del reconocedor contra una o más frases válidas */
export function evaluate(alternatives: string[], expectedList: string[]) {
  let best = { score: 0, heard: alternatives[0] || '', expected: expectedList[0] };
  for (const alt of alternatives) {
    for (const exp of expectedList) {
      const s = score(alt, exp);
      if (s > best.score) best = { score: s, heard: alt, expected: exp };
    }
  }
  return best;
}

/* Comprueba si lo dicho contiene ciertas palabras clave (respuesta libre) */
export function hasKeywords(alternatives: string[], keywords: string[], needed = 1): boolean {
  for (const alt of alternatives) {
    const words = expand(alt).split(' ');
    let count = 0;
    for (const kw of keywords) {
      const kwWords = expand(kw).split(' ');
      const ok = kwWords.every(k => words.some(w => wordsMatch(w, k)));
      if (ok) count++;
    }
    if (count >= needed) return true;
  }
  return false;
}

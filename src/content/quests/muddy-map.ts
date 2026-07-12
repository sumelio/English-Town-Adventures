import type { Quest } from '../../types';

/* ════ 1 · EL MAPA EMBARRADO — Parque (🇦🇺) ════ */
export const quest: Quest = {
  id: 'muddy-map',
  npc: 'eddy',
  title: 'The Muddy Map',
  titleEs: 'El mapa embarrado · Parque',
  xp: 30, coins: 20,
  steps: [
    { type: 'info',
      npcText: "Oh no! Our map of the town is covered in mud. We can't <v>make out</v> any of the street names!",
      translationHint: 'Pista: toca la palabra subrayada si no la conoces.' },

    { type: 'vocab', word: 'make out',
      question: 'Por el contexto, ¿qué significa "make out" aquí?',
      options: [
        { t: 'Distinguir / ver con claridad', ok: true },
        { t: 'Dibujar de nuevo', ok: false },
        { t: 'Recortar con tijeras', ok: false },
      ],
      explain: 'Si el mapa está cubierto de lodo, no pueden VER los nombres. "Make out" = distinguir.' },

    { type: 'choice',
      npcText: "What do you reckon we should do? The mud is still wet.",
      question: 'Elige la sugerencia más natural (B2):',
      options: [
        { t: "If I were you, I'd rinse it off gently with some water.", ok: true },
        { t: "You must throwing water now.", ok: false },
        { t: "Map is dirty very much, yes.", ok: false },
      ],
      explain: '"If I were you, I\'d..." es la forma B2 de dar consejos. "Rinse off" = enjuagar.' },

    { type: 'find',
      npcText: "Good idea! We'll need a bucket of water and a sponge. I saw a bucket somewhere near the pond, and Lin dropped her sponge on the south side of the park. Could you fetch them?",
      prompt: 'Explora el parque y recoge los dos objetos (pulsa E / 💬 al estar cerca):',
      items: [
        { id: 'bucket', emoji: '🪣', name: 'Bucket (cubo)',     x: 8, y: 4 },
        { id: 'sponge', emoji: '🧽', name: 'Sponge (esponja)',  x: 3, y: 9 },
      ] },

    { type: 'speak',
      npcText: "Beauty, you found everything! Let me fill the bucket at the pond... Done! Now ask me for it, nice and polite.",
      prompt: 'Pídele el cubo de agua — dilo con tu voz:',
      say: "Could you hand me that bucket of water, please?",
      expected: [
        "Could you hand me that bucket of water please",
        "Can you hand me the bucket of water please",
        "Could you pass me that bucket of water",
      ],
      hint: '"Hand me" = pásame. Entonación de pregunta 😉' },

    { type: 'listen', accent: 'en-AU', speaker: 'lin',
      audioText: "Careful! Pour the water slowly, otherwise the ink will smear and the whole map will be ruined for good.",
      question: '🎧 Según Lin, ¿qué pasará si viertes el agua demasiado rápido?',
      options: [
        { t: 'La tinta se correrá y el mapa quedará arruinado', ok: true },
        { t: 'El cubo se romperá', ok: false },
        { t: 'El estanque se desbordará', ok: false },
      ],
      explain: '"The ink will smear" = la tinta se correrá. "For good" = para siempre.' },

    { type: 'speak-free',
      npcText: "You did it! How does the map look now?",
      prompt: '🎤 Responde libremente en inglés (ej.: di que ahora está limpio y se puede leer):',
      keywords: ['clean', 'read', 'better', 'clear', 'good', 'great', 'see'],
      needed: 1,
      sample: '"It looks much cleaner now — I can read every street name!"' },

    { type: 'colloc',
      s: "You know what? We really ___ a great team!",
      w: ['make', 'do', 'take'], ok: 'make',
      explain: '"MAKE a great team" — los equipos "se hacen" con make: make a team, make friends.' },

    { type: 'info',
      npcText: "Thanks a million! You really saved the day. Take these coins — you've earned them!" },
  ],
};

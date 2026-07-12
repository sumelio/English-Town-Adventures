import type { Quest } from '../../types';

/* ════ 12 · FESTIVAL DE LA COSECHA — Granja (🇺🇸) · GRAN FINAL ════ */
export const quest: Quest = {
  id: 'harvest-festival',
  npc: 'bo',
  requires: 'show-and-tell',
  title: 'The Harvest Festival',
  titleEs: 'El festival de la cosecha · Granja',
  xp: 120, coins: 90, gem: 2,
  steps: [
    { type: 'info',
      npcText: "Howdy, partner! The Harvest Festival kicks off tonight and I'm <v>running behind schedule</v>. Half my produce is still scattered around the fields!" },

    { type: 'vocab', word: 'running behind schedule',
      question: '¿Qué significa "running behind schedule"?',
      options: [
        { t: 'Ir con retraso respecto al plan', ok: true },
        { t: 'Correr detrás del tractor', ok: false },
        { t: 'Trabajar en el turno de noche', ok: false },
      ],
      explain: '"Behind schedule" = con retraso · "ahead of schedule" = adelantado. "Produce" (sustantivo) = productos del campo.' },

    { type: 'find',
      npcText: "I need four things from the fields: the carrots, the apples, the corn and the basket of eggs. Gather them up and the festival is saved!",
      prompt: 'Recorre los campos de la granja y reúne la cosecha (4 objetos):',
      items: [
        { id: 'carrots', emoji: '🥕', name: 'Carrots (zanahorias)', x: 35, y: 20 },
        { id: 'apples',  emoji: '🍎', name: 'Apples (manzanas)',    x: 39, y: 21 },
        { id: 'corn',    emoji: '🌽', name: 'Corn (maíz)',          x: 43, y: 19 },
        { id: 'eggs',    emoji: '🥚', name: 'Eggs (huevos)',        x: 36, y: 22 },
      ] },

    { type: 'listen', accent: 'en-US', speaker: 'bo',
      audioText: "Great job! Now listen up: the hayride starts at a quarter to seven, the pie contest is at eight sharp, and whatever you do, don't miss the barn dance — it's the highlight of the whole festival.",
      question: '🎧 ¿A qué hora empieza el paseo en carreta (hayride)?',
      options: [
        { t: 'A las 6:45', ok: true },
        { t: 'A las 7:15', ok: false },
        { t: 'A las 8:00 en punto', ok: false },
      ],
      explain: '"A quarter to seven" = 6:45 · "eight sharp" = 8 en punto · "highlight" = lo mejor / el plato fuerte.' },

    { type: 'choice',
      npcText: "The whole town's coming tonight. Why don't you invite someone special?",
      question: 'Invita a alguien con cortesía B2:',
      options: [
        { t: "Would you care to join me for the barn dance tonight?", ok: true },
        { t: "You dance me now.", ok: false },
        { t: "Barn dance we go yes?", ok: false },
      ],
      explain: '"Would you care to...?" = invitación formal y elegante. También: "Would you like to...?"' },

    { type: 'speak',
      npcText: "So, partner — are you coming to the dance?",
      prompt: 'Acepta con el idiom más entusiasta del inglés:',
      say: "I wouldn't miss it for the world!",
      expected: [
        "I wouldn't miss it for the world",
        "I would not miss it for the world",
        "Wouldn't miss it for the world",
      ],
      hint: '"I wouldn\'t miss it for the world" = no me lo perdería por nada del mundo.' },

    { type: 'colloc',
      s: "Last year the festival was a huge ___ — the whole town showed up.",
      w: ['success', 'win', 'victory'], ok: 'success',
      explain: '"A huge SUCCESS" — un gran éxito. Win/victory son para competiciones, no eventos.' },

    { type: 'speak-free',
      npcText: "Before the music starts... tell me, what would your perfect festival look like?",
      prompt: '🎤 Describe tu festival perfecto (comida, música, gente…):',
      keywords: ['music', 'food', 'dance', 'friends', 'family', 'games', 'fireworks', 'cake',
                 'festival', 'party', 'fun', 'concert', 'band'],
      needed: 1,
      sample: '"Live music, tons of food, fireworks at midnight and all my friends around."' },

    { type: 'info',
      npcText: "You've done it all, partner — park, town, beach, school and farm! English Town will never forget you. Now grab a slice of pie and enjoy the festival... you've more than earned it! 🏆" },
  ],
};

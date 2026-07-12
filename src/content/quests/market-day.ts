import type { Quest } from '../../types';

/* ════ 6 · DÍA DE MERCADO — Mercado (🇮🇳) ════ */
export const quest: Quest = {
  id: 'market-day',
  npc: 'raj',
  requires: 'big-interview',
  title: 'Market Day',
  titleEs: 'Día de mercado · Puesto de Raj',
  xp: 45, coins: 30,
  steps: [
    { type: 'info',
      npcText: "Welcome, welcome! The new tour guide must know the market! Today everything is a <v>bargain</v> — half price on all the fruit!" },

    { type: 'vocab', word: 'bargain',
      question: '¿Qué significa "bargain" en este contexto?',
      options: [
        { t: 'Una ganga / muy buen precio', ok: true },
        { t: 'Una fruta exótica', ok: false },
        { t: 'Un impuesto del mercado', ok: false },
      ],
      explain: 'Si todo está a mitad de precio, todo es una GANGA. "A real bargain" = una verdadera ganga.' },

    { type: 'find',
      npcText: "But first — disaster! Three crates of fruit went missing on the way from the port. They must have fallen off the cart around the plaza. Track them down and the best discount in town is yours!",
      prompt: 'Encuentra las 3 cajas de fruta perdidas por la plaza:',
      items: [
        { id: 'crate1', emoji: '📦', name: 'Caja de mangos',    x: 25, y: 4 },
        { id: 'crate2', emoji: '📦', name: 'Caja de aguacates', x: 33, y: 7 },
        { id: 'crate3', emoji: '📦', name: 'Caja de especias',  x: 28, y: 9 },
      ] },

    { type: 'choice',
      npcText: "So, what can I get you today, my friend?",
      question: 'Pide con cantidades naturales (B2):',
      options: [
        { t: "Could I have half a kilo of mangoes and a couple of avocados, please?", ok: true },
        { t: "Give me fruit much.", ok: false },
        { t: "I want that the fruits yellow.", ok: false },
      ],
      explain: '"Half a kilo" = medio kilo · "a couple of" = un par de. Cantidades naturales B2.' },

    { type: 'listen', accent: 'en-IN', speaker: 'raj',
      audioText: "That comes to six fifty. But wait — if you take three mangoes instead of two, I will knock off fifty pence. What do you say?",
      question: '🎧 ¿Qué te ofrece Raj?',
      options: [
        { t: 'Rebajarte 50 peniques si llevas 3 mangos', ok: true },
        { t: 'Regalarte medio kilo de aguacates', ok: false },
        { t: 'Subirte el precio a 6.50 por tardar', ok: false },
      ],
      explain: '"Knock off" = rebajar/descontar. "That comes to..." = eso suma... (total).' },

    { type: 'speak',
      prompt: 'Acepta la oferta como un local:',
      say: "That sounds like a great deal. I'll take three, then.",
      expected: [
        "That sounds like a great deal I'll take three then",
        "That sounds like a great deal I will take three then",
        "Sounds like a great deal I'll take three",
      ],
      hint: '"Deal" = trato. "Then" al final = entonces/en ese caso.' },

    { type: 'speak-free',
      npcText: "You bargain like a local! Tell me, what fruit do you usually eat at home?",
      prompt: '🎤 Cuéntale qué frutas comes normalmente:',
      keywords: ['apple', 'banana', 'mango', 'orange', 'grapes', 'watermelon', 'pineapple',
                 'strawberry', 'pear', 'peach', 'fruit', 'juice'],
      needed: 1,
      sample: '"I usually have a banana and some grapes for breakfast."' },

    { type: 'colloc',
      s: "Come on, Raj — could you ___ me a small discount?",
      w: ['give', 'make', 'do'], ok: 'give',
      explain: '"GIVE a discount" — los descuentos se dan con give: give someone a discount.' },

    { type: 'info',
      npcText: "Pleasure doing business with you! Come back on Friday — fresh spices arrive from Mumbai!" },
  ],
};

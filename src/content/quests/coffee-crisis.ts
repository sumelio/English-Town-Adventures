import type { Quest } from '../../types';

/* ════ 2 · CRISIS EN EL CAFÉ — Café (🇺🇸) ════ */
export const quest: Quest = {
  id: 'coffee-crisis',
  npc: 'zari',
  requires: 'muddy-map',
  title: 'Coffee Crisis',
  titleEs: 'Crisis en el café · The Golden Bean',
  xp: 40, coins: 25,
  steps: [
    { type: 'info',
      npcText: "Welcome to The Golden Bean! I'm afraid we've <v>run out of</v> oat milk — the delivery van broke down on the highway this morning." },

    { type: 'vocab', word: 'run out of',
      question: '¿Qué significa "run out of" en este contexto?',
      options: [
        { t: 'Quedarse sin algo', ok: true },
        { t: 'Salir corriendo de un lugar', ok: false },
        { t: 'Derramar un líquido', ok: false },
      ],
      explain: 'La furgoneta se averió → no llegó la leche → se QUEDARON SIN leche de avena.' },

    { type: 'choice',
      npcText: "So, what can I get you instead?",
      question: 'Pide algo de forma educada y natural (B2):',
      options: [
        { t: "That's a shame. In that case, I'll settle for a regular latte instead.", ok: true },
        { t: "Give me coffee. Fast.", ok: false },
        { t: "I am wanting one coffee with the milk of cow.", ok: false },
      ],
      explain: '"I\'ll settle for..." = me conformaré con... Fórmula educada típica de B2.' },

    { type: 'listen', accent: 'en-US', speaker: 'zari',
      audioText: "That'll be four seventy-five. Would you like the receipt? And shall I heat up the blueberry muffin for you while you wait?",
      question: '🎧 ¿Qué ofrece hacer Zari?',
      options: [
        { t: 'Calentar el muffin de arándanos', ok: true },
        { t: 'Regalarte el café', ok: false },
        { t: 'Llamar a la furgoneta de reparto', ok: false },
      ],
      explain: '"Shall I heat up the muffin?" = ¿te caliento el muffin? · Precio: $4.75' },

    { type: 'speak',
      prompt: 'Acepta y pide además un vaso de agua para llevar:',
      say: "Yes, please. Could I also get a glass of water to take away?",
      expected: [
        "Yes please could I also get a glass of water to take away",
        "Yes please can I also get a glass of water to go",
        "Could I get a glass of water to take away",
      ],
      hint: '"To take away" (🇬🇧) o "to go" (🇺🇸) = para llevar.' },

    { type: 'speak-free',
      npcText: "Here you go! By the way... how would you describe your perfect cup of coffee?",
      prompt: '🎤 Descríbele tu café perfecto (fuerte, dulce, con leche, sin azúcar...):',
      keywords: ['strong', 'sweet', 'milk', 'sugar', 'black', 'hot', 'bitter', 'cream', 'espresso', 'latte'],
      needed: 1,
      sample: '"I like it strong but with a little milk and no sugar."' },

    { type: 'colloc',
      s: "Mmm, nothing beats freshly ___ coffee in the morning.",
      w: ['brewed', 'cooked', 'boiled'], ok: 'brewed',
      explain: '"Freshly BREWED coffee" — el café se prepara con brew (to brew coffee/tea), nunca cook.' },

    { type: 'info',
      npcText: "Great taste! Come back any time — the oat milk arrives tomorrow, fingers crossed!" },
  ],
};

import type { Quest } from '../../types';

/* ════ 4 · LA TURISTA PERDIDA — Parada de bus (🇮🇳) ════ */
export const quest: Quest = {
  id: 'lost-tourist',
  npc: 'priya',
  requires: 'movie-night',
  title: 'The Lost Tourist',
  titleEs: 'La turista perdida · Parada de bus',
  xp: 45, coins: 30,
  steps: [
    { type: 'info',
      npcText: "Excuse me! I was supposed to meet my cousin at the museum, but I <v>got off</v> at the wrong stop and now I'm completely lost." },

    { type: 'vocab', word: 'got off',
      question: '¿Qué significa "got off" aquí?',
      options: [
        { t: 'Bajarse (del bus)', ok: true },
        { t: 'Comprar un boleto', ok: false },
        { t: 'Quedarse dormida', ok: false },
      ],
      explain: '"Get on" = subirse · "Get off" = bajarse. Se bajó en la parada equivocada.' },

    { type: 'choice',
      npcText: "Could you possibly point me in the right direction?",
      question: 'Dale indicaciones claras (B2):',
      options: [
        { t: "Don't worry. Go straight ahead, take the second left, and you'll see the museum right across from the fountain.", ok: true },
        { t: "Museum is there. Or there. I don't know.", ok: false },
        { t: "You walking left right left ok bye.", ok: false },
      ],
      explain: '"Across from" = enfrente de. Indicaciones con imperativos + puntos de referencia.' },

    { type: 'speak',
      prompt: 'Ahora repítele la parte clave de las indicaciones:',
      say: "Take the second left and the museum is across from the fountain.",
      expected: [
        "Take the second left and the museum is across from the fountain",
        "Take the second left the museum is across from the fountain",
        "Take the second left and the museum is opposite the fountain",
      ],
      hint: '"Second left" = segunda a la izquierda.' },

    { type: 'listen', accent: 'en-IN', speaker: 'priya',
      audioText: "Thank you so much! By the way, is it within walking distance, or should I catch a taxi to save time?",
      question: '🎧 ¿Qué quiere saber Priya?',
      options: [
        { t: 'Si puede ir caminando o le conviene un taxi', ok: true },
        { t: 'Si el museo es gratis', ok: false },
        { t: 'Dónde está su primo', ok: false },
      ],
      explain: '"Within walking distance" = a distancia caminable. "Catch a taxi" = tomar un taxi.' },

    { type: 'choice',
      question: 'Respóndele con un consejo útil:',
      npcText: "So... taxi or not?",
      options: [
        { t: "It's only a ten-minute walk, so taking a taxi wouldn't be worth it.", ok: true },
        { t: "Taxi very good machine.", ok: false },
        { t: "Walk you must, taxi you must not, hmm.", ok: false },
      ],
      explain: '"It wouldn\'t be worth it" = no valdría la pena. Condicional B2 al rescate.' },

    { type: 'colloc',
      s: "It was lovely to meet you. Have a ___ trip, Priya!",
      w: ['safe', 'sure', 'secure'], ok: 'safe',
      explain: '"Have a SAFE trip" — la despedida natural para viajeros (= buen viaje).' },

    { type: 'info',
      npcText: "You've been incredibly helpful! If you're ever in Mumbai, look me up. Take care!" },
  ],
};

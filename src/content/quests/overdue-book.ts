import type { Quest } from '../../types';

/* ════ 7 · EL LIBRO ATRASADO — Biblioteca (🇬🇧) ════ */
export const quest: Quest = {
  id: 'overdue-book',
  npc: 'maya',
  requires: 'market-day',
  title: 'The Overdue Book',
  titleEs: 'El libro atrasado · Biblioteca',
  xp: 45, coins: 30,
  steps: [
    { type: 'info',
      npcText: "Ah, the new tour guide! I'm afraid there's a small problem: the guidebook you borrowed is three weeks <v>overdue</v>." },

    { type: 'vocab', word: 'overdue',
      question: '¿Qué significa "overdue"?',
      options: [
        { t: 'Atrasado / fuera de plazo', ok: true },
        { t: 'Dañado por el uso', ok: false },
        { t: 'Prestado a otra persona', ok: false },
      ],
      explain: 'Tres semanas pasada la fecha límite → el libro está ATRASADO. También: overdue payment.' },

    { type: 'find',
      npcText: "To make matters worse, you left it somewhere in the park, didn't you? And my favourite bookmark was inside! Off you go — find them both before we discuss the fine.",
      prompt: 'Busca el libro perdido en el parque y el marcapáginas junto a la fuente:',
      items: [
        { id: 'book',     emoji: '📖', name: 'Guidebook (el libro)', x: 2,  y: 7 },
        { id: 'bookmark', emoji: '🔖', name: 'Bookmark (marcapáginas)', x: 16, y: 6 },
      ] },

    { type: 'choice',
      npcText: "Well? What do you have to say for yourself?",
      question: 'Discúlpate con registro formal (B2):',
      options: [
        { t: "I'm terribly sorry — it completely slipped my mind. It won't happen again.", ok: true },
        { t: "Oops. Whatever.", ok: false },
        { t: "The book is boring so I forget it.", ok: false },
      ],
      explain: '"It slipped my mind" = se me pasó por completo. Disculpa formal + promesa.' },

    { type: 'listen', accent: 'en-GB', speaker: 'maya',
      audioText: "The fine is twenty pence per day. However, since it's your first offence, I'm willing to waive it — provided you return the book by Friday.",
      question: '🎧 ¿Qué propone Maya?',
      options: [
        { t: 'Perdonarte la multa si devuelves el libro antes del viernes', ok: true },
        { t: 'Cobrarte veinte libras de inmediato', ok: false },
        { t: 'Prohibirte la entrada a la biblioteca', ok: false },
      ],
      explain: '"Waive" = perdonar (un cobro) · "provided (that)" = siempre y cuando. Puro B2.' },

    { type: 'speak',
      prompt: 'Agradécele y comprométete:',
      say: "Thank you so much. I promise I'll return it by Friday.",
      expected: [
        "Thank you so much I promise I'll return it by Friday",
        "Thank you so much I promise I will return it by Friday",
        "Thanks I promise I'll return it by Friday",
      ],
      hint: '"By Friday" = a más tardar el viernes.' },

    { type: 'speak-free',
      npcText: "Splendid. By the way, what kind of books do you enjoy reading?",
      prompt: '🎤 Cuéntale qué te gusta leer:',
      keywords: ['novel', 'history', 'mystery', 'fantasy', 'poetry', 'biography', 'science',
                 'adventure', 'romance', 'comics', 'books', 'read', 'reading'],
      needed: 1,
      sample: '"I mostly read mystery novels and a bit of history."' },

    { type: 'colloc',
      s: "Don't worry — this time I will definitely ___ the deadline.",
      w: ['meet', 'catch', 'reach'], ok: 'meet',
      explain: '"MEET a deadline" — los plazos se cumplen con meet: meet a deadline, meet expectations.' },

    { type: 'info',
      npcText: "Lovely. Remember: knowledge is the best souvenir. Do pop in whenever you like!" },
  ],
};

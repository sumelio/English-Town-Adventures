import type { Quest } from '../../types';

/* ════ 11 · SHOW AND TELL — Escuela (🇮🇳) ════ */
export const quest: Quest = {
  id: 'show-and-tell',
  npc: 'amara',
  requires: 'beach-patrol',
  title: 'Show and Tell',
  titleEs: 'Show and Tell · Escuela',
  xp: 60, coins: 40, gem: 1,
  steps: [
    { type: 'info',
      npcText: "Namaste! You must be the famous guide. Perfect timing: my students have <v>show and tell</v> tomorrow, but they left their things all over the forest during our field trip!" },

    { type: 'vocab', word: 'show and tell',
      question: '¿Qué es "show and tell" en una escuela?',
      options: [
        { t: 'Actividad de mostrar un objeto y hablar sobre él', ok: true },
        { t: 'Un examen sorpresa de gramática', ok: false },
        { t: 'La hora del recreo', ok: false },
      ],
      explain: 'Clásico escolar anglosajón: los niños MUESTRAN un objeto y CUENTAN algo sobre él. "Field trip" = excursión.' },

    { type: 'find',
      npcText: "They dropped a backpack, a pencil case and some storybooks somewhere between the trees. Would you be so kind as to look for them?",
      prompt: 'Adéntrate en el bosque al este y recupera las 3 cosas de los alumnos:',
      items: [
        { id: 'backpack', emoji: '🎒', name: 'Backpack (mochila)',        x: 36, y: 8 },
        { id: 'pencil',   emoji: '✏️', name: 'Pencil case (estuche)',     x: 42, y: 6 },
        { id: 'books',    emoji: '📚', name: 'Storybooks (cuentos)',      x: 37, y: 10 },
      ] },

    { type: 'listen', accent: 'en-IN', speaker: 'amara',
      audioText: "Thank you so much! Now, for tomorrow's lesson: each student must describe their object using at least three adjectives. And remember the golden rule — opinion comes first, then size, then colour. A lovely little red backpack, not a red little lovely one!",
      question: '🎧 ¿Cuál es la "regla de oro" que menciona Amara?',
      options: [
        { t: 'El orden de los adjetivos: opinión → tamaño → color', ok: true },
        { t: 'Usar tres sustantivos por frase', ok: false },
        { t: 'Hablar durante tres minutos exactos', ok: false },
      ],
      explain: 'Orden natural de adjetivos en inglés: opinion → size → age → colour: "a lovely little red backpack".' },

    { type: 'choice',
      npcText: "Let's practise! How would you describe this backpack to the class?",
      question: 'Aplica el orden correcto de adjetivos (B2):',
      options: [
        { t: "It's a lovely little red backpack with two side pockets.", ok: true },
        { t: "It's a red little lovely backpack.", ok: false },
        { t: "Backpack red small nice, with pockets two.", ok: false },
      ],
      explain: 'Opinión (lovely) → tamaño (little) → color (red). El orden incorrecto suena muy extraño a un nativo.' },

    { type: 'speak',
      prompt: 'Di la descripción en voz alta para la clase:',
      say: "This is a lovely little red backpack with two side pockets.",
      expected: [
        "This is a lovely little red backpack with two side pockets",
        "It is a lovely little red backpack with two side pockets",
        "It's a lovely little red backpack with two side pockets",
      ],
      hint: 'Recuerda: lovely → little → red.' },

    { type: 'colloc',
      s: "My students always ___ their homework on time.",
      w: ['do', 'make', 'write'], ok: 'do',
      explain: '"DO homework" — los deberes se hacen con do, jamás make (error clásico).' },

    { type: 'speak-free',
      npcText: "Wonderful! One more thing — tell me, what was your favourite subject when you were at school?",
      prompt: '🎤 Cuéntale cuál era tu asignatura favorita y por qué:',
      keywords: ['math', 'maths', 'history', 'english', 'science', 'art', 'music', 'sports',
                 'geography', 'biology', 'literature', 'school', 'subject', 'teacher'],
      needed: 1,
      sample: '"My favourite subject was history because I loved stories about the past."' },

    { type: 'info',
      npcText: "The children will be over the moon! Oh — and BO the farmer mentioned he needs help for tonight's Harvest Festival. It's just south of here. Off you go!" },
  ],
};

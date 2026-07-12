import type { Quest } from '../../types';

/* ════ 5 · LA GRAN ENTREVISTA — Fuente (todos los acentos) ════ */
export const quest: Quest = {
  id: 'big-interview',
  npc: 'duo',
  requires: 'lost-tourist',
  title: 'The Big Interview',
  titleEs: 'La gran entrevista · ¡4 acentos, 1 empleo!',
  xp: 80, coins: 60,
  steps: [
    { type: 'info',
      npcText: "Big news! The town is hiring an English-speaking tour guide. The panel comes from four different countries — you'll need to understand EVERY accent. Ready?" },

    { type: 'listen', accent: 'en-US', speaker: 'zari',
      audioText: "Let's start. Tell me about yourself. What do you think sets you apart from the other candidates?",
      question: '🎧 🇺🇸 ¿Qué te pregunta Zari con "sets you apart"?',
      options: [
        { t: 'Qué te hace diferente / destacar de los demás', ok: true },
        { t: 'A qué distancia vives del trabajo', ok: false },
        { t: 'Con quién viniste a la entrevista', ok: false },
      ],
      explain: '"To set someone apart" = distinguir, hacer destacar.' },

    { type: 'speak',
      prompt: 'Véndete bien 😎 — responde:',
      say: "I'm a quick learner and I really enjoy working with people.",
      expected: [
        "I'm a quick learner and I really enjoy working with people",
        "I am a quick learner and I enjoy working with people",
      ],
      hint: '"Quick learner" = aprendo rápido.' },

    { type: 'listen', accent: 'en-GB', speaker: 'oscar',
      audioText: "Suppose a tourist turned up late and missed the tour entirely. How would you deal with the situation?",
      question: '🎧 🇬🇧 ¿Qué situación hipotética plantea Oscar?',
      options: [
        { t: 'Un turista llega tarde y pierde el tour', ok: true },
        { t: 'Un turista pierde su pasaporte', ok: false },
        { t: 'El autobús del tour se avería', ok: false },
      ],
      explain: '"Suppose..." introduce hipótesis. "Turn up late" = llegar tarde. "Deal with" = manejar.' },

    { type: 'choice',
      question: '¿Cómo manejarías la situación? Elige la respuesta profesional:',
      npcText: "Well? What would you do?",
      options: [
        { t: "I would apologise for the inconvenience and offer to book them onto the next available tour.", ok: true },
        { t: "Not my problem. The tourist is late, the tourist is sad.", ok: false },
        { t: "I would to shout them for arrive late.", ok: false },
      ],
      explain: 'Condicional + "book them onto" = reservarles. Respuesta diplomática B2.' },

    { type: 'listen', accent: 'en-AU', speaker: 'lin',
      audioText: "We're keen on someone who can think on their feet. Tell me honestly — can you cope with pressure?",
      question: '🎧 🇦🇺 "Think on their feet" significa...',
      options: [
        { t: 'Reaccionar con rapidez e improvisar bien', ok: true },
        { t: 'Trabajar de pie todo el día', ok: false },
        { t: 'Pensar mientras corre', ok: false },
      ],
      explain: '"Think on your feet" = pensar rápido. "Cope with" = lidiar con. "Keen on" = interesado en.' },

    { type: 'speak',
      prompt: 'Última respuesta — con confianza 💪:',
      say: "Absolutely. I stay calm under pressure and I never give up.",
      expected: [
        "Absolutely I stay calm under pressure and I never give up",
        "I stay calm under pressure and I never give up",
      ],
      hint: '"Give up" = rendirse. ¡Tú nunca lo haces!' },

    { type: 'listen', accent: 'en-IN', speaker: 'priya',
      audioText: "Wonderful! We are all impressed. You've got the job! Can you start the day after tomorrow?",
      question: '🎧 🇮🇳 ¡Buenas noticias! ¿Cuándo te piden empezar?',
      options: [
        { t: 'Pasado mañana', ok: true },
        { t: 'Mañana', ok: false },
        { t: 'El próximo mes', ok: false },
      ],
      explain: '"The day after tomorrow" = pasado mañana. ¡Y "You\'ve got the job" = el empleo es tuyo! 🎉' },

    { type: 'colloc',
      s: "Remember: in interviews, first impressions ___ all the difference.",
      w: ['make', 'do', 'take'], ok: 'make',
      explain: '"MAKE a difference" — marcar la diferencia siempre es con make.' },

    { type: 'info',
      npcText: "CONGRATULATIONS! You understood four accents, spoke with confidence and got the job. You're officially B2 material! 🏆" },
  ],
};

import type { Quest } from '../../types';

/* ════ 3 · NOCHE DE CINE — Cine (🇬🇧) ════ */
export const quest: Quest = {
  id: 'movie-night',
  npc: 'oscar',
  requires: 'coffee-crisis',
  title: 'Movie Night',
  titleEs: 'Noche de cine · Roxy Cinema',
  xp: 40, coins: 25,
  steps: [
    { type: 'info',
      npcText: "Good evening! Tonight we're screening a thriller that's had rave reviews. Critics say the plot twist will <v>catch you off guard</v>." },

    { type: 'vocab', word: 'catch you off guard',
      question: '¿Qué significa "catch you off guard"?',
      options: [
        { t: 'Tomarte por sorpresa', ok: true },
        { t: 'Hacerte reír mucho', ok: false },
        { t: 'Aburrirte', ok: false },
      ],
      explain: 'Un "plot twist" (giro de la trama) te toma DESPREVENIDO, por sorpresa.' },

    { type: 'listen', accent: 'en-GB', speaker: 'oscar',
      audioText: "The film starts at a quarter past eight in Screen Two. I'd advise you to turn up at least twenty minutes early, as the front rows tend to fill up rather quickly.",
      question: '🎧 ¿A qué hora empieza la película?',
      options: [
        { t: 'A las 8:15', ok: true },
        { t: 'A las 8:45', ok: false },
        { t: 'A las 7:20', ok: false },
      ],
      explain: '"A quarter past eight" = las ocho y cuarto (8:15). "Turn up" = llegar/presentarse.' },

    { type: 'speak',
      prompt: 'Compra dos entradas para esa función:',
      say: "I'd like two tickets for the eight fifteen showing, please.",
      expected: [
        "I'd like two tickets for the eight fifteen showing please",
        "I would like two tickets for the 815 showing please",
        "Two tickets for the eight fifteen showing please",
      ],
      hint: '8:15 se dice "eight fifteen". "Showing" = función.' },

    { type: 'choice',
      npcText: "Certainly. Would you rather sit near the aisle or in the middle of the row?",
      question: '"Would you rather..." pide tu preferencia. Responde:',
      options: [
        { t: "I'd rather sit in the middle, as long as it isn't too close to the screen.", ok: true },
        { t: "Yes.", ok: false },
        { t: "I am sit chair middle.", ok: false },
      ],
      explain: '"I\'d rather + verbo" = preferiría. "As long as" = siempre y cuando.' },

    { type: 'speak-free',
      npcText: "Enjoy the film! Just out of curiosity — what kind of films are you into?",
      prompt: '🎤 Dile qué tipo de películas te gustan:',
      keywords: ['action', 'comedy', 'horror', 'drama', 'thriller', 'romance', 'documentary',
                 'science fiction', 'sci-fi', 'animation', 'fantasy', 'adventure', 'movies', 'films'],
      needed: 1,
      sample: '"I\'m really into thrillers and science fiction."' },

    { type: 'colloc',
      s: "Please don't ___ the ending — I haven't watched it yet!",
      w: ['spoil', 'break', 'damage'], ok: 'spoil',
      explain: '"SPOIL the ending" — arruinar un final o sorpresa es spoil (de ahí viene "spoilers").' },

    { type: 'info',
      npcText: "Splendid choice! Popcorn's on the house tonight. Enjoy!" },
  ],
};

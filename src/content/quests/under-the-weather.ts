import type { Quest } from '../../types';

/* ════ 8 · MALESTAR — Clínica (🇺🇸) ════ */
export const quest: Quest = {
  id: 'under-the-weather',
  npc: 'sam',
  requires: 'overdue-book',
  title: 'Under the Weather',
  titleEs: 'Malestar · Clínica',
  xp: 50, coins: 35,
  steps: [
    { type: 'info',
      npcText: "Hey there! You look a little pale. Are you feeling <v>under the weather</v>? Come in, take a seat." },

    { type: 'vocab', word: 'under the weather',
      question: '¿Qué significa "under the weather"?',
      options: [
        { t: 'Enfermo / indispuesto', ok: true },
        { t: 'Mojado por la lluvia', ok: false },
        { t: 'Preocupado por el pronóstico', ok: false },
      ],
      explain: 'Idiom clásico: "to feel under the weather" = sentirse mal/enfermo (nada que ver con la lluvia).' },

    { type: 'speak',
      prompt: 'Descríbele tus síntomas:',
      say: "I have a sore throat and I've been coughing all night.",
      expected: [
        "I have a sore throat and I've been coughing all night",
        "I have a sore throat and I have been coughing all night",
        "I've got a sore throat and I've been coughing all night",
      ],
      hint: '"Sore throat" = dolor de garganta · "cough" = toser.' },

    { type: 'listen', accent: 'en-US', speaker: 'sam',
      audioText: "It's nothing serious — just a mild cold. Take this syrup twice a day after meals, and make sure you drink plenty of fluids.",
      question: '🎧 ¿Cómo debes tomar el jarabe?',
      options: [
        { t: 'Dos veces al día, después de las comidas', ok: true },
        { t: 'Tres veces al día, antes de dormir', ok: false },
        { t: 'Solo si empeora la tos', ok: false },
      ],
      explain: '"Twice a day" = dos veces al día · "plenty of fluids" = muchos líquidos · "mild" = leve.' },

    { type: 'choice',
      npcText: "Any questions before you go?",
      question: 'Pide consejo de forma natural (B2):',
      options: [
        { t: "Should I stay home from work, or is it okay to go out?", ok: true },
        { t: "I will die?", ok: false },
        { t: "Medicine eat how many?", ok: false },
      ],
      explain: '"Should I...?" es la forma natural de pedir consejo. "Stay home from work" = faltar al trabajo.' },

    { type: 'speak-free',
      npcText: "Rest for a couple of days and you'll be fine. Tell me — what do you usually do to stay healthy?",
      prompt: '🎤 Cuéntale tus hábitos saludables:',
      keywords: ['exercise', 'sleep', 'water', 'vegetables', 'fruit', 'walk', 'run', 'gym',
                 'healthy', 'rest', 'vitamins', 'sport', 'swim'],
      needed: 1,
      sample: '"I try to exercise three times a week and sleep eight hours."' },

    { type: 'colloc',
      s: "And don't forget to ___ your medicine twice a day.",
      w: ['take', 'drink', 'eat'], ok: 'take',
      explain: '"TAKE medicine" — la medicina se toma con take, nunca drink/eat (aunque sea jarabe).' },

    { type: 'info',
      npcText: "You'll be as good as new in no time. Doctor's orders: soup, rest... and English practice!" },
  ],
};

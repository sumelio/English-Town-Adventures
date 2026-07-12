import type { Quest } from '../../types';

/* ════ 9 · EL HUÉSPED VIP — Hotel (🇬🇧) ════ */
export const quest: Quest = {
  id: 'vip-guest',
  npc: 'felix',
  requires: 'under-the-weather',
  title: 'The VIP Guest',
  titleEs: 'El huésped VIP · Hotel',
  xp: 50, coins: 35, gem: 1,
  steps: [
    { type: 'info',
      npcText: "Perfect timing! A VIP guest arrives in ten minutes and my English must be flawless. Could you help me <v>run through</v> the check-in?" },

    { type: 'vocab', word: 'run through',
      question: '¿Qué significa "run through" aquí?',
      options: [
        { t: 'Repasar / ensayar', ok: true },
        { t: 'Correr por el pasillo', ok: false },
        { t: 'Cancelar una reserva', ok: false },
      ],
      explain: '"Run through" = repasar algo rápidamente antes de hacerlo en serio. "Flawless" = impecable.' },

    { type: 'choice',
      question: 'La huésped llega. Elige el saludo más profesional:',
      npcText: "Here she comes! You go first — greet her!",
      options: [
        { t: "Good afternoon, madam. Welcome to the Grand Hotel. Do you have a reservation with us?", ok: true },
        { t: "Hello lady, you sleep here tonight?", ok: false },
        { t: "Name. Now.", ok: false },
      ],
      explain: 'Registro formal de hotel: "madam/sir" + "Do you have a reservation with us?"' },

    { type: 'listen', accent: 'en-GB', speaker: 'felix',
      audioText: "Your room is on the fourth floor, overlooking the sea. Breakfast is served from seven to half past ten, and the lift is just around the corner.",
      question: '🎧 ¿Qué se dice del desayuno?',
      options: [
        { t: 'Se sirve de 7:00 a 10:30', ok: true },
        { t: 'Está incluido solo el primer día', ok: false },
        { t: 'Se sirve en la habitación', ok: false },
      ],
      explain: '"Half past ten" = 10:30 · "overlooking the sea" = con vista al mar · "lift" 🇬🇧 = ascensor.' },

    { type: 'speak',
      prompt: 'La huésped se queja del ruido. Discúlpate y ofrece una solución:',
      say: "I'm so sorry about the noise. We'll move you to a quieter room right away.",
      expected: [
        "I'm so sorry about the noise we'll move you to a quieter room right away",
        "I am so sorry about the noise we will move you to a quieter room right away",
        "Sorry about the noise we'll move you to a quieter room",
      ],
      hint: '"Quieter" = más tranquila · "right away" = de inmediato.' },

    { type: 'colloc',
      s: "Would you like me to ___ a reservation for dinner as well, madam?",
      w: ['make', 'do', 'take'], ok: 'make',
      explain: '"MAKE a reservation" — las reservas se hacen con make: make a reservation/booking.' },

    { type: 'speak-free',
      npcText: "You're a natural! One last thing — how would you describe the perfect hotel?",
      prompt: '🎤 Describe tu hotel perfecto:',
      keywords: ['clean', 'comfortable', 'quiet', 'breakfast', 'pool', 'view', 'service',
                 'friendly', 'wifi', 'location', 'beach', 'cheap', 'big', 'bed'],
      needed: 1,
      sample: '"Clean rooms, friendly service and a great view of the sea."' },

    { type: 'info',
      npcText: "Marvellous! The guest was delighted. You've saved my job — take these coins with my eternal gratitude!" },
  ],
};

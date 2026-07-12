import type { Quest } from '../../types';

/* ════ 10 · PATRULLA EN LA PLAYA — Costa (🇦🇺) ════ */
export const quest: Quest = {
  id: 'beach-patrol',
  npc: 'chloe',
  requires: 'vip-guest',
  title: 'Beach Patrol',
  titleEs: 'Patrulla en la playa · Bahía',
  xp: 90, coins: 70, gem: 1,
  steps: [
    { type: 'info',
      npcText: "G'day! The famous tour guide, right? I need backup — the waves are massive today and swimmers keep ignoring the flags. <v>Keep an eye on</v> the water with me, will you?" },

    { type: 'vocab', word: 'keep an eye on',
      question: '¿Qué significa "keep an eye on"?',
      options: [
        { t: 'Vigilar / estar pendiente de', ok: true },
        { t: 'Nadar con los ojos abiertos', ok: false },
        { t: 'Tomar fotos de algo', ok: false },
      ],
      explain: '"Keep an eye on something/someone" = vigilar, no perder de vista.' },

    { type: 'find',
      npcText: "First things first: the gear! The wind scattered my equipment all over the beach — the warning flag, the rescue buoy and the first-aid kit. Round them up, quick!",
      prompt: 'Reúne el equipo de socorrista por la playa (¡uno está en el muelle!):',
      items: [
        { id: 'flag', emoji: '🚩', name: 'Warning flag (bandera)',   x: 10, y: 24 },
        { id: 'buoy', emoji: '🛟', name: 'Rescue buoy (salvavidas)', x: 28, y: 26 },
        { id: 'kit',  emoji: '⛑️', name: 'First-aid kit (botiquín)', x: 20, y: 25 },
      ] },

    { type: 'listen', accent: 'en-AU', speaker: 'chloe',
      audioText: "Listen carefully: always swim between the red and yellow flags. If you get caught in a rip current, don't panic and don't fight it — swim parallel to the shore until you're free.",
      question: '🎧 ¿Qué debes hacer si te atrapa una corriente de resaca?',
      options: [
        { t: 'Nadar en paralelo a la orilla, sin luchar contra la corriente', ok: true },
        { t: 'Nadar contra la corriente con todas tus fuerzas', ok: false },
        { t: 'Nadar hacia el muelle y trepar por los postes', ok: false },
      ],
      explain: '"Rip current" = corriente de resaca · "parallel to the shore" = en paralelo a la orilla.' },

    { type: 'speak',
      prompt: 'Un nadador está fuera de la zona segura. ¡Adviértele!',
      say: "Excuse me! Please swim between the flags — it's much safer.",
      expected: [
        "Excuse me please swim between the flags it's much safer",
        "Excuse me please swim between the flags it is much safer",
        "Please swim between the flags it's much safer",
      ],
      hint: '"Between the flags" = entre las banderas.' },

    { type: 'choice',
      npcText: "Nice work! Now a tourist is asking about tomorrow's weather. The forecast says storms.",
      question: 'Adviértele con tacto (B2):',
      options: [
        { t: "I'd avoid swimming tomorrow — apparently there's a storm on the way.", ok: true },
        { t: "Tomorrow you swim, you die.", ok: false },
        { t: "Weather is bad maybe yes tomorrow.", ok: false },
      ],
      explain: '"Apparently" = por lo visto · "on the way" = en camino. Consejo suave con "I\'d avoid..."' },

    { type: 'colloc',
      s: "And careful out there — the ___ current near the pier is dangerous.",
      w: ['strong', 'heavy', 'hard'], ok: 'strong',
      explain: '"STRONG current" — las corrientes son strong (heavy es para rain/traffic, no para corrientes).' },

    { type: 'speak-free',
      npcText: "You're a legend! Last question, mate: what do you love most about the beach?",
      prompt: '🎤 Cuéntale qué es lo que más te gusta de la playa:',
      keywords: ['sea', 'sand', 'waves', 'sun', 'swim', 'surf', 'relax', 'ocean', 'water',
                 'beach', 'sunset', 'walk', 'ice cream'],
      needed: 1,
      sample: '"I love swimming in the sea and watching the sunset."' },

    { type: 'info',
      npcText: "That's a wrap! Market, library, clinic, hotel and beach — you've helped half the town. And word travels fast: AMARA at the school has been asking for you. Better head east, legend!" },
  ],
};

/* ══════════════════════════════════════════════════════════════
   immersion-en.ts — Modo inmersión 🇬🇧: traducciones EN de los
   textos de APOYO de las 12 misiones (explain / hint /
   translationHint). Cuando el idioma de la interfaz es inglés, el
   jugador avanzado no necesita andamiaje en español.

   ⚠️ NUNCA se traducen question/options/prompts: son el contrato
   de la e2e (idioma por defecto = es) y la pedagogía del juego.
   Los archivos de src/content/quests/ NO se tocan; esto es una capa
   de overrides indexada por questId → stepIndex (0-based en steps[]).
   Ver src/engine/immersion.ts para el helper de resolución.
   ══════════════════════════════════════════════════════════════ */

export type ImmersionField = 'explain' | 'hint' | 'translationHint';

export type ImmersionOverrides =
  Record<string, Record<number, Partial<Record<ImmersionField, string>>>>;

export const IMMERSION_EN: ImmersionOverrides = {
  'muddy-map': {
    0: { translationHint: "Tip: tap the underlined word if you don't know it." },
    1: { explain: 'If the map is covered in mud, they can\'t SEE the names. "Make out" = to distinguish / see clearly.' },
    2: { explain: '"If I were you, I\'d…" is the classic B2 way to give advice. "Rinse off" = to wash away gently with water.' },
    4: { hint: '"Hand me" = pass me. Remember the question intonation 😉' },
    5: { explain: '"The ink will smear" = the ink will smudge and spread. "For good" = forever.' },
    7: { explain: '"MAKE a great team" — teams go with make: make a team, make friends.' },
  },

  'coffee-crisis': {
    1: { explain: 'The van broke down → the milk never arrived → they RAN OUT of oat milk (= none is left).' },
    2: { explain: '"I\'ll settle for…" = I\'ll accept it as second best. A polite, very B2 formula.' },
    3: { explain: '"Shall I heat up the muffin?" = an offer to warm it up. · Price: $4.75' },
    4: { hint: '"To take away" (🇬🇧) or "to go" (🇺🇸) = to carry out of the café.' },
    6: { explain: '"Freshly BREWED coffee" — coffee is prepared with brew (to brew coffee/tea), never cook.' },
  },

  'movie-night': {
    1: { explain: 'A "plot twist" catches you OFF GUARD — it takes you by surprise, unprepared.' },
    2: { explain: '"A quarter past eight" = 8:15. "Turn up" = to arrive / show up.' },
    3: { hint: '8:15 is said "eight fifteen". "Showing" = a screening of the film.' },
    4: { explain: '"I\'d rather + verb" = I would prefer to. "As long as" = on condition that.' },
    6: { explain: '"SPOIL the ending" — ruining an ending or surprise is spoil (that\'s where "spoilers" comes from).' },
  },

  'lost-tourist': {
    1: { explain: '"Get on" = to board · "Get off" = to leave a bus/train. She got off at the wrong stop.' },
    2: { explain: '"Across from" = directly opposite. Give directions with imperatives + landmarks.' },
    3: { hint: '"Second left" = the second street on the left.' },
    4: { explain: '"Within walking distance" = close enough to walk. "Catch a taxi" = to take a taxi.' },
    5: { explain: '"It wouldn\'t be worth it" = the benefit is too small. B2 conditionals to the rescue.' },
    6: { explain: '"Have a SAFE trip" — the natural farewell for travellers.' },
  },

  'big-interview': {
    1: { explain: '"To set someone apart" = to make them different, to make them stand out.' },
    2: { hint: '"Quick learner" = someone who learns fast.' },
    3: { explain: '"Suppose…" introduces a hypothesis. "Turn up late" = to arrive late. "Deal with" = to handle.' },
    4: { explain: 'Conditional + "book them onto" = reserve a place for them. A diplomatic B2 answer.' },
    5: { explain: '"Think on your feet" = to react quickly. "Cope with" = to manage. "Keen on" = interested in.' },
    6: { hint: '"Give up" = to quit. You never do!' },
    7: { explain: '"The day after tomorrow" = two days from now. And "You\'ve got the job" = it\'s yours! 🎉' },
    8: { explain: '"MAKE a difference" — making a difference always takes make.' },
  },

  'market-day': {
    1: { explain: 'If everything is half price, everything is a BARGAIN. "A real bargain" = a really good deal.' },
    3: { explain: '"Half a kilo" and "a couple of" (= two, more or less) are natural B2 quantities.' },
    4: { explain: '"Knock off" = to reduce the price. "That comes to…" = the total is…' },
    5: { hint: '"Deal" = an agreement. "Then" at the end = in that case.' },
    7: { explain: '"GIVE a discount" — discounts are given with give: give someone a discount.' },
  },

  'overdue-book': {
    1: { explain: 'Three weeks past the deadline → the book is OVERDUE. Also: an overdue payment.' },
    3: { explain: '"It slipped my mind" = I completely forgot. Formal apology + a promise.' },
    4: { explain: '"Waive" = to cancel a charge · "provided (that)" = only if. Pure B2.' },
    5: { hint: '"By Friday" = no later than Friday.' },
    7: { explain: '"MEET a deadline" — deadlines are met with meet: meet a deadline, meet expectations.' },
  },

  'under-the-weather': {
    1: { explain: 'A classic idiom: "to feel under the weather" = to feel ill (nothing to do with rain).' },
    2: { hint: '"Sore throat" = pain in your throat · "cough" = the noise you make when you\'re ill.' },
    3: { explain: '"Twice a day" = two times daily · "plenty of fluids" = lots of liquids · "mild" = not serious.' },
    4: { explain: '"Should I…?" is the natural way to ask for advice. "Stay home from work" = not go to work.' },
    6: { explain: '"TAKE medicine" — medicine is taken with take, never drink/eat (even if it\'s syrup).' },
  },

  'vip-guest': {
    1: { explain: '"Run through" = to rehearse something quickly before the real thing. "Flawless" = perfect.' },
    2: { explain: 'Formal hotel register: "madam/sir" + "Do you have a reservation with us?"' },
    3: { explain: '"Half past ten" = 10:30 · "overlooking the sea" = with a sea view · "lift" 🇬🇧 = elevator.' },
    4: { hint: '"Quieter" = with less noise · "right away" = immediately.' },
    5: { explain: '"MAKE a reservation" — reservations are made with make: make a reservation/booking.' },
  },

  'beach-patrol': {
    1: { explain: '"Keep an eye on something/someone" = to watch carefully, not lose sight of it.' },
    3: { explain: '"Rip current" = a strong current pulling away from the shore · "parallel to the shore" = along the beach.' },
    4: { hint: '"Between the flags" = inside the safe swimming zone.' },
    5: { explain: '"Apparently" = according to what people say · "on the way" = coming. Soft advice with "I\'d avoid…"' },
    6: { explain: '"STRONG current" — currents are strong (heavy goes with rain/traffic, not currents).' },
  },

  'show-and-tell': {
    1: { explain: 'A school classic: children SHOW an object and TELL the class about it. "Field trip" = school excursion.' },
    3: { explain: 'Natural adjective order in English: opinion → size → age → colour: "a lovely little red backpack".' },
    4: { explain: 'Opinion (lovely) → size (little) → colour (red). The wrong order sounds very odd to a native speaker.' },
    5: { hint: 'Remember: lovely → little → red.' },
    6: { explain: '"DO homework" — homework takes do, never make (a classic mistake).' },
  },

  'harvest-festival': {
    1: { explain: '"Behind schedule" = late · "ahead of schedule" = early. "Produce" (noun) = farm products.' },
    3: { explain: '"A quarter to seven" = 6:45 · "eight sharp" = 8:00 exactly · "highlight" = the best part.' },
    4: { explain: '"Would you care to…?" = a formal, elegant invitation. Also: "Would you like to…?"' },
    5: { hint: '"I wouldn\'t miss it for the world" = nothing could stop me from going.' },
    6: { explain: '"A huge SUCCESS" — win/victory are for competitions, not events.' },
  },
};

/* ══════════════════════════════════════════════════════════════
   data.js — Mundo, personajes y misiones (nivel B2)
   Tipos de paso:
   · info       → el NPC habla (texto visible + audio)
   · vocab      → deducir vocabulario por contexto (palabra subrayada)
   · choice     → elegir la mejor respuesta (se pierde ❤️ si fallas)
   · listen     → SOLO audio (texto oculto) + pregunta de comprensión
   · speak      → decir una frase con el micrófono 🎤
   · speak-free → responder libremente con palabras clave 🎤
   ══════════════════════════════════════════════════════════════ */

/* ─────────── MAPA (44 × 30) ───────────
   G césped · . plaza · # edificio · T árbol · W agua · F fuente
   B banca · R calle · S acera · A arena (playa) · P muelle
   Distritos: parque/café/mercado/escuela (norte) · bosque (este)
              cine/biblioteca (calle) · clínica/hotel/granja (sur)
              playa y muelle (costa)                                */
const MAP_ROWS = [
  "TTGGGGGGTT....##########..##################",
  "TGGGGGGGGT....##cafe####..#market###school##",
  "GGTGGGGGGG....##########..##################",
  "GGGGGWWGGG........d...........d.......d..GGG",
  "GGGGWWWWGG........................GGGGGGGGTG",
  "TGGGGWWGGGB...............B.....B.TGGTGGGGGG",
  "GGGGGGGGGG.......F................GGGGGGTGGT",
  "TGGBGGGGGG................T.....T.GTGGGGGGGG",
  "GGGGGGGGGG..........B.............GGGGTGGTGG",
  "....................T.............GGGGGGGGGG",
  "..................................GGGGGGGGGG",
  "SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS",
  "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
  "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
  "SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS",
  "..######......##########.#########..########",
  "..#stop#......##cinema##.#library#..##farm##",
  "..######......##########.#########..########",
  ".............................d..........d...",
  "..##########..##########..........GGTGGGGTGG",
  "..##clinic##..##hotel###..........GGGGGGGGGG",
  "..##########..##########..........GTGGTGGGTG",
  "......d............d..............GGGGGGGGGG",
  "SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS",
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
  "AAAABAAAAAAAABAAAAAAAABAAAAAAAAAAAAAAABAAAAA",
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAPPAAAAAAAAAAAAAA",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWPPWWWWWWWWWWWWWW",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWPPWWWWWWWWWWWWWW",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
];

/* ─────────── PERSONAJES ─────────── */
const NPCS = {
  lin:   { name: 'LIN',   accent: 'en-AU', flag: '🇦🇺', label: 'Acento australiano',
           color: '#a560f0', x: 4,  y: 7,  role: 'Guardabosques del parque' },
  eddy:  { name: 'EDDY',  accent: 'en-AU', flag: '🇦🇺', label: 'Acento australiano',
           color: '#2ec4b6', x: 6,  y: 8,  role: 'Niño del parque' },
  zari:  { name: 'ZARI',  accent: 'en-US', flag: '🇺🇸', label: 'Acento americano',
           color: '#ff6fb5', x: 17, y: 3,  role: 'Barista del café' },
  oscar: { name: 'OSCAR', accent: 'en-GB', flag: '🇬🇧', label: 'Acento británico',
           color: '#f77f00', x: 18, y: 14, role: 'Taquillero del cine' },
  priya: { name: 'PRIYA', accent: 'en-IN', flag: '🇮🇳', label: 'Acento indio',
           color: '#ffc300', x: 4,  y: 14, role: 'Turista perdida' },
  duo:   { name: 'DUO',   accent: 'en-US', flag: '🦉', label: 'Tu guía',
           color: '#58cc02', x: 12, y: 8,  role: 'Guía de la aventura' },
  raj:   { name: 'RAJ',   accent: 'en-IN', flag: '🇮🇳', label: 'Acento indio',
           color: '#e63946', x: 30, y: 5,  role: 'Vendedor del mercado' },
  maya:  { name: 'MAYA',  accent: 'en-GB', flag: '🇬🇧', label: 'Acento británico',
           color: '#457b9d', x: 27, y: 18, role: 'Bibliotecaria' },
  sam:   { name: 'SAM',   accent: 'en-US', flag: '🇺🇸', label: 'Acento americano',
           color: '#06d6a0', x: 8,  y: 22, role: 'Doctora de la clínica' },
  felix: { name: 'FELIX', accent: 'en-GB', flag: '🇬🇧', label: 'Acento británico',
           color: '#9d4edd', x: 17, y: 22, role: 'Conserje del hotel' },
  chloe: { name: 'CHLOE', accent: 'en-AU', flag: '🇦🇺', label: 'Acento australiano',
           color: '#ef476f', x: 26, y: 25, role: 'Socorrista de la playa' },
  amara: { name: 'AMARA', accent: 'en-IN', flag: '🇮🇳', label: 'Acento indio',
           color: '#f4845f', x: 37, y: 4,  role: 'Maestra de la escuela' },
  bo:    { name: 'BO',    accent: 'en-US', flag: '🇺🇸', label: 'Acento americano',
           color: '#a47148', x: 40, y: 20, role: 'Granjero' },
};

/* ─────────── MISIONES ─────────── */
const QUESTS = [

  /* ════ 1 · EL MAPA EMBARRADO — Parque (🇦🇺) ════ */
  {
    id: 'muddy-map',
    npc: 'eddy',
    title: 'The Muddy Map',
    titleEs: 'El mapa embarrado · Parque',
    xp: 30, coins: 20,
    steps: [
      { type: 'info',
        npcText: "Oh no! Our map of the town is covered in mud. We can't <v>make out</v> any of the street names!",
        translationHint: 'Pista: toca la palabra subrayada si no la conoces.' },

      { type: 'vocab', word: 'make out',
        question: 'Por el contexto, ¿qué significa "make out" aquí?',
        options: [
          { t: 'Distinguir / ver con claridad', ok: true },
          { t: 'Dibujar de nuevo', ok: false },
          { t: 'Recortar con tijeras', ok: false },
        ],
        explain: 'Si el mapa está cubierto de lodo, no pueden VER los nombres. "Make out" = distinguir.' },

      { type: 'choice',
        npcText: "What do you reckon we should do? The mud is still wet.",
        question: 'Elige la sugerencia más natural (B2):',
        options: [
          { t: "If I were you, I'd rinse it off gently with some water.", ok: true },
          { t: "You must throwing water now.", ok: false },
          { t: "Map is dirty very much, yes.", ok: false },
        ],
        explain: '"If I were you, I\'d..." es la forma B2 de dar consejos. "Rinse off" = enjuagar.' },

      { type: 'find',
        npcText: "Good idea! We'll need a bucket of water and a sponge. I saw a bucket somewhere near the pond, and Lin dropped her sponge on the south side of the park. Could you fetch them?",
        prompt: 'Explora el parque y recoge los dos objetos (pulsa E / 💬 al estar cerca):',
        items: [
          { id: 'bucket', emoji: '🪣', name: 'Bucket (cubo)',     x: 8, y: 4 },
          { id: 'sponge', emoji: '🧽', name: 'Sponge (esponja)',  x: 3, y: 9 },
        ] },

      { type: 'speak',
        npcText: "Beauty, you found everything! Let me fill the bucket at the pond... Done! Now ask me for it, nice and polite.",
        prompt: 'Pídele el cubo de agua — dilo con tu voz:',
        say: "Could you hand me that bucket of water, please?",
        expected: [
          "Could you hand me that bucket of water please",
          "Can you hand me the bucket of water please",
          "Could you pass me that bucket of water",
        ],
        hint: '"Hand me" = pásame. Entonación de pregunta 😉' },

      { type: 'listen', accent: 'en-AU', speaker: 'lin',
        audioText: "Careful! Pour the water slowly, otherwise the ink will smear and the whole map will be ruined for good.",
        question: '🎧 Según Lin, ¿qué pasará si viertes el agua demasiado rápido?',
        options: [
          { t: 'La tinta se correrá y el mapa quedará arruinado', ok: true },
          { t: 'El cubo se romperá', ok: false },
          { t: 'El estanque se desbordará', ok: false },
        ],
        explain: '"The ink will smear" = la tinta se correrá. "For good" = para siempre.' },

      { type: 'speak-free',
        npcText: "You did it! How does the map look now?",
        prompt: '🎤 Responde libremente en inglés (ej.: di que ahora está limpio y se puede leer):',
        keywords: ['clean', 'read', 'better', 'clear', 'good', 'great', 'see'],
        needed: 1,
        sample: '"It looks much cleaner now — I can read every street name!"' },

      { type: 'colloc',
        s: "You know what? We really ___ a great team!",
        w: ['make', 'do', 'take'], ok: 'make',
        explain: '"MAKE a great team" — los equipos "se hacen" con make: make a team, make friends.' },

      { type: 'info',
        npcText: "Thanks a million! You really saved the day. Take these coins — you've earned them!" },
    ],
  },

  /* ════ 2 · CRISIS EN EL CAFÉ — Café (🇺🇸) ════ */
  {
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
  },

  /* ════ 3 · NOCHE DE CINE — Cine (🇬🇧) ════ */
  {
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
  },

  /* ════ 4 · LA TURISTA PERDIDA — Parada de bus (🇮🇳) ════ */
  {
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
  },

  /* ════ 5 · LA GRAN ENTREVISTA — Fuente (todos los acentos) ════ */
  {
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
  },

  /* ════ 6 · DÍA DE MERCADO — Mercado (🇮🇳) ════ */
  {
    id: 'market-day',
    npc: 'raj',
    requires: 'big-interview',
    title: 'Market Day',
    titleEs: 'Día de mercado · Puesto de Raj',
    xp: 45, coins: 30,
    steps: [
      { type: 'info',
        npcText: "Welcome, welcome! The new tour guide must know the market! Today everything is a <v>bargain</v> — half price on all the fruit!" },

      { type: 'vocab', word: 'bargain',
        question: '¿Qué significa "bargain" en este contexto?',
        options: [
          { t: 'Una ganga / muy buen precio', ok: true },
          { t: 'Una fruta exótica', ok: false },
          { t: 'Un impuesto del mercado', ok: false },
        ],
        explain: 'Si todo está a mitad de precio, todo es una GANGA. "A real bargain" = una verdadera ganga.' },

      { type: 'find',
        npcText: "But first — disaster! Three crates of fruit went missing on the way from the port. They must have fallen off the cart around the plaza. Track them down and the best discount in town is yours!",
        prompt: 'Encuentra las 3 cajas de fruta perdidas por la plaza:',
        items: [
          { id: 'crate1', emoji: '📦', name: 'Caja de mangos',    x: 25, y: 4 },
          { id: 'crate2', emoji: '📦', name: 'Caja de aguacates', x: 33, y: 7 },
          { id: 'crate3', emoji: '📦', name: 'Caja de especias',  x: 28, y: 9 },
        ] },

      { type: 'choice',
        npcText: "So, what can I get you today, my friend?",
        question: 'Pide con cantidades naturales (B2):',
        options: [
          { t: "Could I have half a kilo of mangoes and a couple of avocados, please?", ok: true },
          { t: "Give me fruit much.", ok: false },
          { t: "I want that the fruits yellow.", ok: false },
        ],
        explain: '"Half a kilo" = medio kilo · "a couple of" = un par de. Cantidades naturales B2.' },

      { type: 'listen', accent: 'en-IN', speaker: 'raj',
        audioText: "That comes to six fifty. But wait — if you take three mangoes instead of two, I will knock off fifty pence. What do you say?",
        question: '🎧 ¿Qué te ofrece Raj?',
        options: [
          { t: 'Rebajarte 50 peniques si llevas 3 mangos', ok: true },
          { t: 'Regalarte medio kilo de aguacates', ok: false },
          { t: 'Subirte el precio a 6.50 por tardar', ok: false },
        ],
        explain: '"Knock off" = rebajar/descontar. "That comes to..." = eso suma... (total).' },

      { type: 'speak',
        prompt: 'Acepta la oferta como un local:',
        say: "That sounds like a great deal. I'll take three, then.",
        expected: [
          "That sounds like a great deal I'll take three then",
          "That sounds like a great deal I will take three then",
          "Sounds like a great deal I'll take three",
        ],
        hint: '"Deal" = trato. "Then" al final = entonces/en ese caso.' },

      { type: 'speak-free',
        npcText: "You bargain like a local! Tell me, what fruit do you usually eat at home?",
        prompt: '🎤 Cuéntale qué frutas comes normalmente:',
        keywords: ['apple', 'banana', 'mango', 'orange', 'grapes', 'watermelon', 'pineapple',
                   'strawberry', 'pear', 'peach', 'fruit', 'juice'],
        needed: 1,
        sample: '"I usually have a banana and some grapes for breakfast."' },

      { type: 'colloc',
        s: "Come on, Raj — could you ___ me a small discount?",
        w: ['give', 'make', 'do'], ok: 'give',
        explain: '"GIVE a discount" — los descuentos se dan con give: give someone a discount.' },

      { type: 'info',
        npcText: "Pleasure doing business with you! Come back on Friday — fresh spices arrive from Mumbai!" },
    ],
  },

  /* ════ 7 · EL LIBRO ATRASADO — Biblioteca (🇬🇧) ════ */
  {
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
  },

  /* ════ 8 · MALESTAR — Clínica (🇺🇸) ════ */
  {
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
  },

  /* ════ 9 · EL HUÉSPED VIP — Hotel (🇬🇧) ════ */
  {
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
  },

  /* ════ 10 · PATRULLA EN LA PLAYA — Costa (🇦🇺) ════ */
  {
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
  },

  /* ════ 11 · SHOW AND TELL — Escuela (🇮🇳) ════ */
  {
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
  },

  /* ════ 12 · FESTIVAL DE LA COSECHA — Granja (🇺🇸) · GRAN FINAL ════ */
  {
    id: 'harvest-festival',
    npc: 'bo',
    requires: 'show-and-tell',
    title: 'The Harvest Festival',
    titleEs: 'El festival de la cosecha · Granja',
    xp: 120, coins: 90, gem: 2,
    steps: [
      { type: 'info',
        npcText: "Howdy, partner! The Harvest Festival kicks off tonight and I'm <v>running behind schedule</v>. Half my produce is still scattered around the fields!" },

      { type: 'vocab', word: 'running behind schedule',
        question: '¿Qué significa "running behind schedule"?',
        options: [
          { t: 'Ir con retraso respecto al plan', ok: true },
          { t: 'Correr detrás del tractor', ok: false },
          { t: 'Trabajar en el turno de noche', ok: false },
        ],
        explain: '"Behind schedule" = con retraso · "ahead of schedule" = adelantado. "Produce" (sustantivo) = productos del campo.' },

      { type: 'find',
        npcText: "I need four things from the fields: the carrots, the apples, the corn and the basket of eggs. Gather them up and the festival is saved!",
        prompt: 'Recorre los campos de la granja y reúne la cosecha (4 objetos):',
        items: [
          { id: 'carrots', emoji: '🥕', name: 'Carrots (zanahorias)', x: 35, y: 20 },
          { id: 'apples',  emoji: '🍎', name: 'Apples (manzanas)',    x: 39, y: 21 },
          { id: 'corn',    emoji: '🌽', name: 'Corn (maíz)',          x: 43, y: 19 },
          { id: 'eggs',    emoji: '🥚', name: 'Eggs (huevos)',        x: 36, y: 22 },
        ] },

      { type: 'listen', accent: 'en-US', speaker: 'bo',
        audioText: "Great job! Now listen up: the hayride starts at a quarter to seven, the pie contest is at eight sharp, and whatever you do, don't miss the barn dance — it's the highlight of the whole festival.",
        question: '🎧 ¿A qué hora empieza el paseo en carreta (hayride)?',
        options: [
          { t: 'A las 6:45', ok: true },
          { t: 'A las 7:15', ok: false },
          { t: 'A las 8:00 en punto', ok: false },
        ],
        explain: '"A quarter to seven" = 6:45 · "eight sharp" = 8 en punto · "highlight" = lo mejor / el plato fuerte.' },

      { type: 'choice',
        npcText: "The whole town's coming tonight. Why don't you invite someone special?",
        question: 'Invita a alguien con cortesía B2:',
        options: [
          { t: "Would you care to join me for the barn dance tonight?", ok: true },
          { t: "You dance me now.", ok: false },
          { t: "Barn dance we go yes?", ok: false },
        ],
        explain: '"Would you care to...?" = invitación formal y elegante. También: "Would you like to...?"' },

      { type: 'speak',
        npcText: "So, partner — are you coming to the dance?",
        prompt: 'Acepta con el idiom más entusiasta del inglés:',
        say: "I wouldn't miss it for the world!",
        expected: [
          "I wouldn't miss it for the world",
          "I would not miss it for the world",
          "Wouldn't miss it for the world",
        ],
        hint: '"I wouldn\'t miss it for the world" = no me lo perdería por nada del mundo.' },

      { type: 'colloc',
        s: "Last year the festival was a huge ___ — the whole town showed up.",
        w: ['success', 'win', 'victory'], ok: 'success',
        explain: '"A huge SUCCESS" — un gran éxito. Win/victory son para competiciones, no eventos.' },

      { type: 'speak-free',
        npcText: "Before the music starts... tell me, what would your perfect festival look like?",
        prompt: '🎤 Describe tu festival perfecto (comida, música, gente…):',
        keywords: ['music', 'food', 'dance', 'friends', 'family', 'games', 'fireworks', 'cake',
                   'festival', 'party', 'fun', 'concert', 'band'],
        needed: 1,
        sample: '"Live music, tons of food, fireworks at midnight and all my friends around."' },

      { type: 'info',
        npcText: "You've done it all, partner — park, town, beach, school and farm! English Town will never forget you. Now grab a slice of pie and enjoy the festival... you've more than earned it! 🏆" },
    ],
  },
];

/* ─────────── BANCO DE COLLOCATIONS (B2) ───────────
   s: oración con hueco ___ · w: opciones · ok: correcta · explain: nota
   Enfocadas en errores típicos de hispanohablantes.                */
const COLLOCATIONS = [
  { s: "I need some more time to ___ a decision about the job offer.",
    w: ['make', 'do', 'take'], ok: 'make',
    explain: '"MAKE a decision" — las decisiones se hacen con make, nunca con do (aunque en español "tomamos" decisiones).' },
  { s: "We couldn't go hiking because of the ___ rain.",
    w: ['heavy', 'strong', 'hard'], ok: 'heavy',
    explain: '"HEAVY rain" — la lluvia es heavy, no strong. También: heavy traffic, heavy snow.' },
  { s: "Don't worry about the result — just ___ your best.",
    w: ['do', 'make', 'put'], ok: 'do',
    explain: '"DO your best" — dar lo mejor de ti siempre es con do, no make.' },
  { s: "You've been studying for hours. Why don't you ___ a break?",
    w: ['take', 'make', 'do'], ok: 'take',
    explain: '"TAKE a break" — los descansos se toman: take a break, take a nap, take a rest.' },
  { s: "Wear a jacket or you'll ___ a cold.",
    w: ['catch', 'take', 'grab'], ok: 'catch',
    explain: '"CATCH a cold" — las enfermedades se atrapan: catch a cold, catch the flu.' },
  { s: "Run! We're going to ___ the bus!",
    w: ['miss', 'lose', 'waste'], ok: 'miss',
    explain: '"MISS the bus" — perder un transporte es miss, no lose (error clásico por "perder").' },
  { s: "I can't wake up without a cup of ___ coffee.",
    w: ['strong', 'powerful', 'heavy'], ok: 'strong',
    explain: '"STRONG coffee" — el café cargado es strong. Powerful se usa para motores, no bebidas.' },
  { s: "She's really starting to ___ progress with her English.",
    w: ['make', 'do', 'give'], ok: 'make',
    explain: '"MAKE progress" — el progreso se hace con make: make progress, make an effort, make a mistake.' },
  { s: "Please ___ attention to the safety instructions.",
    w: ['pay', 'put', 'give'], ok: 'pay',
    explain: '"PAY attention" — la atención se paga en inglés (no "put attention", calco de "poner atención").' },
  { s: "Let's ___ a photo in front of the fountain!",
    w: ['take', 'make', 'do'], ok: 'take',
    explain: '"TAKE a photo" — las fotos se toman: take a photo/picture.' },
  { s: "Could you ___ me a hand with these boxes?",
    w: ['give', 'throw', 'put'], ok: 'give',
    explain: '"GIVE someone a hand" = echar una mano, ayudar.' },
  { s: "You can trust her — she knows how to ___ a secret.",
    w: ['keep', 'save', 'hold'], ok: 'keep',
    explain: '"KEEP a secret" — los secretos se guardan con keep: keep a secret, keep a promise.' },
  { s: "Taking the train instead of driving will ___ us a lot of time.",
    w: ['save', 'win', 'earn'], ok: 'save',
    explain: '"SAVE time" — el tiempo se ahorra con save. Win es para competencias, earn para dinero trabajado.' },
  { s: "She was thrilled to ___ first prize in the competition.",
    w: ['win', 'earn', 'gain'], ok: 'win',
    explain: '"WIN a prize" — los premios se ganan con win (earn = ganar trabajando; gain = adquirir).' },
  { s: "We were late because of the ___ traffic downtown.",
    w: ['heavy', 'big', 'hard'], ok: 'heavy',
    explain: '"HEAVY traffic" — el tráfico pesado es heavy, nunca big.' },
  { s: "His uncle has ___ a successful business for twenty years.",
    w: ['run', 'driven', 'carried'], ok: 'run',
    explain: '"RUN a business" — dirigir un negocio es run: run a company, run a shop.' },
  { s: "Oscar loves to ___ jokes, but nobody laughs.",
    w: ['tell', 'say', 'speak'], ok: 'tell',
    explain: '"TELL a joke" — los chistes se cuentan con tell: tell a joke, tell a story, tell the truth.' },
  { s: "If you want to pass the exam, you'll have to ___ a real effort.",
    w: ['make', 'do', 'take'], ok: 'make',
    explain: '"MAKE an effort" — los esfuerzos se hacen con make.' },
  { s: "It's ___ unlikely that it will snow in July.",
    w: ['highly', 'strongly', 'deeply'], ok: 'highly',
    explain: '"HIGHLY unlikely" — intensificador natural: highly unlikely, highly recommended.' },
  { s: "Bring gloves — it gets ___ cold up in the mountains.",
    w: ['bitterly', 'strongly', 'heavily'], ok: 'bitterly',
    explain: '"BITTERLY cold" = frío intenso. También: bitterly disappointed.' },
  { s: "We met at Zari's café and we immediately ___ it off.",
    w: ['hit', 'kicked', 'knocked'], ok: 'hit',
    explain: '"HIT it off" = caerse bien de inmediato, congeniar.' },
  { s: "I'm ___ aware of how difficult the interview will be.",
    w: ['fully', 'widely', 'strongly'], ok: 'fully',
    explain: '"FULLY aware" = totalmente consciente. También: well aware.' },
  { s: "He had to ___ responsibility for the mistake.",
    w: ['take', 'catch', 'carry'], ok: 'take',
    explain: '"TAKE responsibility" — la responsabilidad se asume con take.' },
  { s: "Detectives proved that he had ___ the crime.",
    w: ['committed', 'made', 'done'], ok: 'committed',
    explain: '"COMMIT a crime" — los delitos se cometen con commit, nunca make/do.' },
];

/* Frases que dicen los NPC al pasar cerca (ambiente) */
const IDLE_LINES = {
  lin:   "G'day! Lovely weather for a stroll, isn't it?",
  eddy:  "Hey! Wanna help us out?",
  zari:  "Fresh coffee, come on in!",
  oscar: "Evening! The film's about to start.",
  priya: "Excuse me... hello?",
  duo:   "Keep going — practice makes perfect!",
  raj:   "Fresh mangoes! Best price in town, my friend!",
  maya:  "Shhh... this is a library. But hello there!",
  sam:   "An apple a day keeps the doctor away!",
  felix: "Welcome! May I take your luggage?",
  chloe: "Swim between the flags, mate!",
  amara: "Good morning! Class starts in five minutes!",
  bo:    "Howdy! Mighty fine weather for the harvest!",
};

/* ══════════ SISTEMA DE RECOMPENSAS ══════════ */

/* Rangos por nivel (intensidad creciente). Nivel 10+ = último rango. */
const RANKS = [
  'Newcomer',        // nivel 1
  'Visitor',         // nivel 2
  'Explorer',        // nivel 3
  'Regular',         // nivel 4
  'Local',           // nivel 5
  'Tour Guide',      // nivel 6
  'Star Guide',      // nivel 7
  'Town Hero',       // nivel 8
  'Legend',          // nivel 9
  'English Master',  // nivel 10+
];

/* Lugares donde pueden aparecer cofres misteriosos (todos transitables) */
const CHEST_SPOTS = [
  { x: 2,  y: 4 },  { x: 20, y: 10 }, { x: 8,  y: 16 }, { x: 31, y: 4 },
  { x: 5,  y: 24 }, { x: 25, y: 24 }, { x: 29, y: 28 }, { x: 37, y: 9 },
  { x: 42, y: 20 }, { x: 12, y: 18 }, { x: 33, y: 10 }, { x: 18, y: 8 },
  { x: 40, y: 11 }, { x: 3,  y: 22 },
];

/* Logros / insignias (diversidad de recompensas) */
const BADGES = [
  { id: 'first-quest', emoji: '🗺️', name: 'Primeros pasos',
    desc: 'Completa tu primera misión' },
  { id: 'streak-5',    emoji: '🔥', name: 'En racha',
    desc: 'Consigue una racha de 5 aciertos' },
  { id: 'streak-10',   emoji: '🌋', name: 'Imparable',
    desc: 'Consigue una racha de 10 aciertos' },
  { id: 'detective',   emoji: '🔍', name: 'Detective',
    desc: 'Completa tu primera búsqueda de pistas' },
  { id: 'treasure-3',  emoji: '🎁', name: 'Cazatesoros',
    desc: 'Abre 3 cofres misteriosos' },
  { id: 'first-gem',   emoji: '💎', name: 'Brilla brilla',
    desc: 'Consigue tu primera gema' },
  { id: 'gym-3',       emoji: '💪', name: 'Músculo verbal',
    desc: 'Completa 3 sesiones del Collocation Gym' },
  { id: 'level-5',     emoji: '🏅', name: 'Local de honor',
    desc: 'Alcanza el nivel 5' },
  { id: 'rich-200',    emoji: '🤑', name: 'Bolsillos llenos',
    desc: 'Acumula 200 monedas' },
  { id: 'legend',      emoji: '👑', name: 'Leyenda del pueblo',
    desc: 'Completa todas las misiones de la historia' },
  { id: 'quiz-3',      emoji: '🧠', name: 'Cerebrito',
    desc: 'Completa 3 rondas del Grammar Quiz Show' },
];

/* ═══════════ GRAMMAR QUIZ SHOW 📺 ═══════════
   Banco de 32 preguntas B2 (del cuestionario de referencia).
   Cada ronda del concurso elige 8 al azar.
   options: exactamente una con ok:true. */
const QUIZ_BANK = [
  { q: "A: I didn't like the film. B: ___ did I.",
    options: [{ t: 'Neither', ok: true }, { t: 'So' }, { t: 'Either' }],
    explain: 'Acuerdo con una frase NEGATIVA: "Neither/Nor + auxiliar + sujeto". "So did I" solo sirve para acordar con frases afirmativas.' },
  { q: 'I think you should ___ her the truth.',
    options: [{ t: 'tell', ok: true }, { t: 'say' }, { t: 'speak' }],
    explain: 'Collocation fija: "tell + persona + the truth". En inglés no existe "say her" ni "speak her".' },
  { q: 'If you are unhappy with the service and wish to make ___, you should see the manager.',
    options: [{ t: 'a complaint', ok: true }, { t: 'a complain' }, { t: 'a reclamation' }],
    explain: '"Make a complaint" (sustantivo = complaint). "Complain" es el verbo, y "reclamation" es un falso amigo de "reclamación".' },
  { q: "He's a very ___ traveler — he goes abroad about 10 times a year!",
    options: [{ t: 'keen', ok: true }, { t: 'heavy' }, { t: 'strong' }],
    explain: '"Keen" = entusiasta. Collocation británica muy común: a keen traveler, a keen reader. "Heavy/strong traveler" no existen.' },
  { q: 'Richard loves cooking and anything he makes is always delicious. He could become an excellent ___.',
    options: [{ t: 'chef', ok: true }, { t: 'cooker' }, { t: 'waiter' }],
    explain: '"Chef" es el cocinero profesional. ¡Ojo! "Cooker" es el electrodoméstico (la cocina), error típico del hispanohablante.' },
  { q: 'A: Was the food good? B: Absolutely ___!',
    options: [{ t: 'delicious', ok: true }, { t: 'good' }, { t: 'nice' }],
    explain: '"Absolutely" intensifica adjetivos EXTREMOS (delicious, amazing, freezing). "Absolutely good/nice" suena antinatural: serían "very good / very nice".' },
  { q: 'This smartphone is very difficult for my gran. Do you have one which is ___ to use?',
    options: [{ t: 'easier', ok: true }, { t: 'more easier' }, { t: 'easiest' }],
    explain: 'Comparamos dos teléfonos → comparativo "easier". "More easier" es un doble comparativo (incorrecto) y "easiest" es superlativo.' },
  { q: "Sorry, I'm too busy to talk ___ the moment.",
    options: [{ t: 'at', ok: true }, { t: 'in' }, { t: 'on' }],
    explain: 'Frase fija: "at the moment" = ahora mismo. Aunque en español digamos "EN este momento", en inglés es AT.' },
  { q: "Her English isn't getting any better. She still ___ a lot of mistakes.",
    options: [{ t: 'makes', ok: true }, { t: 'does' }, { t: 'has' }],
    explain: 'Collocation fija: "make mistakes". Nunca "do mistakes" — en español ambos son "hacer", pero en inglés se distinguen.' },
  { q: 'If you continue ignoring your studies, you ___ fail your exams.',
    options: [{ t: 'are going to', ok: true }, { t: 'will' }, { t: 'would' }],
    explain: '"Going to" = predicción basada en evidencia presente (ya está ignorando los estudios). "Will" es para predicciones sin evidencia.' },
  { q: 'She asked me if ___ a drink.',
    options: [{ t: 'I wanted', ok: true }, { t: 'I want' }, { t: 'did I want' }],
    explain: 'Estilo indirecto: con "asked" (pasado), el verbo retrocede: want → wanted. Y en reported speech NO se invierte el orden ("did I want" ❌).' },
  { q: "You can't park your car here for nothing. You must ___ some money for parking.",
    options: [{ t: 'pay', ok: true }, { t: 'give' }, { t: 'put' }],
    explain: 'Collocation: "pay money". Ni "give" ni "put" funcionan aquí; "pay" ya incluye la idea de entregar dinero a cambio de algo.' },
  { q: "Are you sure? You haven't trained much, you might not be fit ___.",
    options: [{ t: 'enough', ok: true }, { t: 'too' }, { t: 'so' }],
    explain: '"Enough" siempre va DESPUÉS del adjetivo: fit enough, good enough. (Al revés que en español: "suficientemente en forma").' },
  { q: 'We decided to go out in ___ of the rain.',
    options: [{ t: 'spite', ok: true }, { t: 'despite' }, { t: 'case' }],
    explain: 'Frase fija de tres palabras: "in spite of" = a pesar de. "Despite" significa lo mismo pero va SOLO (despite the rain, sin in/of).' },
  { q: "I don't ___ to wear glasses, I can still see perfectly well.",
    options: [{ t: 'need', ok: true }, { t: 'must' }, { t: 'should' }],
    explain: '"Don\'t need to" = no hay necesidad. "Must" y "should" no se combinan con "don\'t … to" (no existen "don\'t must to" ni "don\'t should to").' },
  { q: 'A: Do you like the app? B: Yes, I use it ___.',
    options: [{ t: 'a lot', ok: true }, { t: 'a lot of' }, { t: 'many' }],
    explain: '"A lot" funciona como adverbio al final de la frase. "A lot of" y "many" necesitan un sustantivo detrás.' },
  { q: 'Please include your details ___ that we can contact you in the future.',
    options: [{ t: 'so', ok: true }, { t: 'for' }, { t: 'such' }],
    explain: '"So that" = para que (propósito): so that + sujeto + verbo. "For that we can…" es un calco del español.' },
  { q: "I'm sorry, you're a little quiet. Can you ___ a bit, please?",
    options: [{ t: 'speak up', ok: true }, { t: 'keep up' }, { t: 'turn up' }],
    explain: 'Phrasal verb: "speak up" = hablar más alto. "Keep up" = mantener el ritmo; "turn up" = aparecer o subir el volumen de un aparato.' },
  { q: "She said the app was not user-friendly, in other ___, she didn't like it.",
    options: [{ t: 'words', ok: true }, { t: 'terms' }, { t: 'ways' }],
    explain: 'Frase fija: "in other words" = en otras palabras / es decir. Se usa para reformular lo que acabas de decir.' },
  { q: "I'm going to apply ___ a new job.",
    options: [{ t: 'for', ok: true }, { t: 'to' }, { t: 'at' }],
    explain: 'Preposición fija: "apply FOR" un trabajo, visado o beca. "Apply TO" se usa con instituciones (apply to a university).' },
  { q: 'This file should be ___ from all the systems at once.',
    options: [{ t: 'deleted', ok: true }, { t: 'destroyed' }, { t: 'wasted' }],
    explain: '"Delete from" es la collocation técnica para borrar archivos digitales. "Destroy" es para objetos físicos y "waste" es malgastar.' },
  { q: 'I need to ___ the Internet, could you give me the Wi-Fi password?',
    options: [{ t: 'access', ok: true }, { t: 'enter' }, { t: 'connect' }],
    explain: '"Access the Internet" (sin preposición). "Connect" necesitaría "to" (connect TO the Internet) y "enter the Internet" no se dice.' },
  { q: 'This is the place ___ I saw him the last time.',
    options: [{ t: 'where', ok: true }, { t: 'which' }, { t: 'what' }],
    explain: 'Pronombre relativo de lugar: "where" (= in which / at which). "Which" solo necesitaría preposición: "the place AT which…".' },
  { q: 'No one likes conflict, but at ___ same time we need to deal with the problem.',
    options: [{ t: 'the', ok: true }, { t: 'a' }, { t: '(nada)' }],
    explain: 'Frase fija: "at THE same time" — el artículo definido es obligatorio. Significa "sin embargo / al mismo tiempo".' },
  { q: 'I ___ team meetings every day.',
    options: [{ t: 'attend', ok: true }, { t: 'assist' }, { t: 'participate' }],
    explain: '"Attend meetings" (sin preposición). ¡"Assist" es falso amigo! = ayudar, no asistir. "Participate" necesitaría "in".' },
  { q: 'Can you turn off ___ lights and close ___ door, please?',
    options: [{ t: 'the / the', ok: true }, { t: 'a / a' }, { t: 'the / a' }],
    explain: 'Luces y puerta son objetos concretos y conocidos por ambos hablantes → artículo definido "the" en los dos huecos.' },
  { q: 'Can you put a ___ of sugar in my tea?',
    options: [{ t: 'spoonful', ok: true }, { t: 'spoon' }, { t: 'piece' }],
    explain: '"A spoonful of sugar" = una cucharada (la cantidad). "A spoon" sería la cuchara física, no la medida.' },
  { q: 'When we were at school, we ___ wear a uniform.',
    options: [{ t: 'had to', ok: true }, { t: 'must' }, { t: 'must to' }],
    explain: '"Had to" es el pasado de must/have to (obligación pasada). "Must" no tiene pasado, y "must to" no existe en inglés.' },
  { q: 'He came to the office early in ___ to finish the task on time.',
    options: [{ t: 'order', ok: true }, { t: 'purpose' }, { t: 'time' }],
    explain: 'Frase fija: "in order to" + infinitivo = con el fin de. "In time" significa otra cosa (a tiempo, sin retraso).' },
  { q: "Let's begin, ___ we?",
    options: [{ t: 'shall', ok: true }, { t: 'will' }, { t: 'do' }],
    explain: 'La tag question de "let\'s" es SIEMPRE "shall we?" — regla fija. Ningún otro auxiliar se usa con let\'s.' },
  { q: "I think it's better to stay in. It ___ and we ___ an umbrella.",
    options: [{ t: 'is raining / don\'t have', ok: true },
               { t: 'rains / don\'t have' },
               { t: 'is raining / aren\'t having' }],
    explain: '"Is raining" = está pasando AHORA (presente continuo). "Have" (posesión) es un verbo de estado → siempre en presente simple: "don\'t have".' },
  { q: "I'm trying to do it ___ I can.",
    options: [{ t: 'as fast as', ok: true }, { t: 'as faster as' }, { t: 'so fast as' }],
    explain: 'Estructura comparativa de igualdad: "as + adjetivo/adverbio + as" (as fast as I can). Nunca con comparativo dentro ("as faster as" ❌).' },
];

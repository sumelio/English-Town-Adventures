/* ══════════════════════════════════════════════════════════════
   es.ts — Locale español (idioma por defecto ⇒ CONTRATO E2E).
   ⚠️ Estos textos son copia VERBATIM de los que la suite Playwright
   verifica (help 9 secciones, títulos, botones). No los cambies sin
   actualizar la e2e. Los textos con HTML se pintan con
   dangerouslySetInnerHTML (escapeValue: false en i18next).
   ══════════════════════════════════════════════════════════════ */
export default {
  start: {
    pitch1: '¡Miau! Soy <b>Coco</b>, tu gata guía 🐾',
    pitch2: 'Ven a vivir a un pueblo donde <b>todo pasa en inglés</b> 🗺️',
    pitch3: 'Habla 🎤, escucha 🎧 y gana XP, 🪙 y 💎 — nivel B2',
    play: '▶ \u00a0JUGAR',
    how: '❓ Cómo jugar',
    voice: '⚙️ Voz IA (API)',
    micOk: 'Se recomienda Chrome para usar el micrófono 🎤',
    micNo: '⚠️ Tu navegador no soporta reconocimiento de voz. Los ejercicios de speaking se harán escribiendo. Usa Chrome para hablar 🎤',
    flags: {
      us: 'Zari — acento americano', gb: 'Oscar — acento británico',
      au: 'Lin — acento australiano', in: 'Priya — acento indio',
    },
    profile: '👤 Jugador:',
  },

  profiles: {
    title: '👤 Perfiles de jugador',
    sub: 'Cada perfil guarda su propia partida en este dispositivo. También puedes copiar un <b>código</b> para continuar en otro dispositivo.',
    guest: 'Invitado',
    active: '✓ jugando',
    play: 'Jugar',
    newName: 'Nombre del nuevo perfil…',
    create: '➕ Crear perfil',
    confirmDelete: '¿Borrar el perfil "{{name}}" y su partida? Esta acción no se puede deshacer.',
    exportBtn: '📤 Código de mi partida',
    exportHint: 'Copia este código y pégalo en "Importar" en el otro dispositivo:',
    copied: '✅ Código copiado al portapapeles',
    importBtn: '📥 Importar',
    importPlaceholder: 'Pega aquí un código ETA1.…',
    importOk: '✅ Partida importada como perfil nuevo',
    badCode: '❌ Ese código no es válido',
    close: 'Cerrar',
  },

  hud: {
    level: 'Nivel del jugador', xp: 'Experiencia',
    streak: 'Racha de respuestas correctas', coins: 'Monedas',
    gems: 'Gemas', hearts: 'Vidas',
    gym: 'Collocation Gym — práctica rápida',
    quiz: 'Grammar Quiz Show — 8 preguntas B2',
    quests: 'Misiones', questsAria: 'Libro de misiones',
    help: 'Cómo jugar — reglas del juego',
    settings: 'Configuración de voz IA',
  },

  game: {
    hint: 'Pulsa <b>E</b> / toca para hablar 💬',
    up: 'Mover arriba', left: 'Mover a la izquierda',
    down: 'Mover abajo', right: 'Mover a la derecha',
    action: 'Hablar o interactuar',
  },

  banner: { active: 'MISIÓN ACTIVA' },

  dialog: {
    listenHidden: '🎧 Escucha con atención… (texto oculto — usa 🔊 para repetir)',
    showText: '👁 Mostrar texto',
    close: 'Salir de la conversación',
    replay: 'Escuchar de nuevo',
  },

  questlog: {
    title: '📜 Misiones',
    talkTo: ' — habla con {{name}}',
    badges: '🏆 Logros ({{got}}/{{total}})',
    locked: '???',
    close: 'Cerrar',
  },

  reward: { continue: 'CONTINUAR' },

  gameover: {
    title: '¡Te quedaste sin corazones!',
    body: 'Practica un poco más y vuelve a intentarlo.<br>Tus corazones se recargan.',
    refill: 'RECARGAR ❤️ (ver repaso)',
  },

  settings: {
    title: '⚙️ Voz generada por IA',
    sub: 'Conecta un proveedor de TTS por API para que los personajes hablen con voces de IA ultra realistas. Tu API Key se guarda <b>solo en este dispositivo</b> (localStorage) y se envía únicamente al proveedor elegido.<br><i>Nota: Anthropic (Claude) no ofrece API de texto-a-voz; usa OpenAI, Google o ElevenLabs.</i>',
    provider: 'Proveedor de voz',
    providerBrowser: '🖥️ Voz del navegador (gratis, sin API)',
    apiKey: 'API Key',
    toggleKey: 'Mostrar u ocultar la API Key',
    elevenIds: 'Voice ID por acento (ElevenLabs)',
    accUS: '🇺🇸 Americano', accGB: '🇬🇧 Británico',
    accAU: '🇦🇺 Australiano', accIN: '🇮🇳 Indio',
    test: '🔊 Probar voz',
    testing: '⏳ Generando audio…',
    save: '💾 Guardar',
    close: 'Cerrar',
    language: '🌍 Idioma de la interfaz / UI language',
  },

  help: {
    title: '❓ Cómo jugar',
    ok: '¡Entendido!',
    sections: [
      {
        h: '🎯 El juego',
        html: '<p>Eres el nuevo habitante de un pueblo donde <b>todo el mundo habla inglés</b>. Explora el mapa, habla con los vecinos y completa misiones escuchando 🎧 y hablando 🎤 en inglés nivel B2, con 4 acentos: 🇺🇸 americano, 🇬🇧 británico, 🇦🇺 australiano y 🇮🇳 indio.</p>',
      },
      {
        h: '🕹️ Controles',
        html: '<ul><li><b>Moverte:</b> WASD / flechas (en móvil, la cruceta táctil).</li><li><b>Hablar / interactuar:</b> <b>E</b> o el botón 💬 cuando estés cerca de un personaje u objeto.</li><li><b>🔊</b> repite el audio del personaje las veces que quieras.</li></ul>',
      },
      {
        h: '📜 Misiones',
        html: '<ul><li>Hay <b>12 misiones encadenadas</b>: completa una para desbloquear la siguiente. El NPC con misión disponible lleva una <b>⭐</b>; las bloqueadas aparecen 🔒 en el libro 📜.</li><li>Cada misión mezcla conversación, vocabulario, escucha, habla, collocations y <b>búsquedas de objetos 🔍</b> por el mapa.</li><li>Si cierras una conversación a mitad, al volver a hablar con el NPC <b>continúas donde ibas</b>.</li></ul>',
      },
      {
        h: '❤️ Vidas',
        html: '<ul><li>Tienes <b>5 corazones</b> como máximo. Fallar una respuesta (o pasar del micrófono al teclado) cuesta <b>1 ❤️</b>.</li><li>Con <b>0 ❤️</b> la conversación se cierra… pero no pasa nada grave: pulsa <b>RECARGAR</b> y vuelves con los 5 ❤️.</li><li>También puedes <b>ganar corazones</b> en los cofres 🎁 que aparecen por el mapa.</li></ul>',
      },
      {
        h: '⚡ XP, niveles y rangos',
        html: '<ul><li>Cada acierto da <b>+5 XP</b> (+2 extra con racha 🔥 ≥ 3) y las misiones dan mucho más.</li><li>Cada <b>100 XP subes de nivel</b>: banner dorado, nuevo rango 🏅 (de <i>Newcomer</i> a <i>Legend</i>), <b>nivel×10 🪙</b> y <b>+1 💎 cada 3 niveles</b>.</li><li>La racha 🔥 crece con cada acierto y <b>se reinicia al fallar</b>.</li></ul>',
      },
      {
        h: '🪙 Monedas, 💎 gemas y 🎁 cofres',
        html: '<ul><li><b>Monedas 🪙:</b> por misiones, bonus sorpresa 🎲 y niveles.</li><li><b>Gemas 💎:</b> el tesoro raro — misiones especiales, gema sorpresa (¡3% por acierto!), cofres con jackpot, cada 3 niveles y la ronda perfecta del Quiz Show 📺.</li><li><b>Cofres 🎁:</b> aparecen cada cierto tiempo por el mapa; ábrelos con E/💬 para un botín aleatorio (🪙, XP, 💎 o ❤️).</li></ul>',
      },
      {
        h: '💪📺 Práctica infinita',
        html: '<ul><li><b>Collocation Gym 💪</b> (botón 💪 o hablando con Coco): 5 combinaciones naturales de palabras — +15 XP y +10 🪙 cada vez.</li><li><b>Grammar Quiz Show 📺</b> (botón 📺 o hablando con Amara): 8 preguntas B2 al azar — +25 XP y +20 🪙; ronda perfecta = <b>+1 💎</b>.</li></ul>',
      },
      {
        h: '🏆 Logros y progreso',
        html: '<p>En el libro 📜 verás tus <b>insignias</b> (las bloqueadas salen como 🔒 "???" — ¡descúbrelas jugando!). Tu progreso (XP, monedas, misiones, logros) <b>se guarda solo</b> en este dispositivo.</p>',
      },
      {
        h: '💡 Consejos',
        html: '<ul><li>En los ejercicios de escucha 🎧 el texto está oculto: usa 🔊 para repetir el audio tantas veces como necesites.</li><li>Al hablar 🎤, di la frase con calma; se aceptan contracciones (<i>I\'m, don\'t…</i>). Si el micro falla 2 veces, podrás escribir.</li><li>Tras cada acierto, lee el bloque <b>💡 ¿Por qué es la respuesta correcta?</b> — ahí está el oro del aprendizaje.</li></ul>',
      },
    ],
  },
};

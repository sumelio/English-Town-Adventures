/* ══════════════════════════════════════════════════════════════
   data.ts — Mundo, personajes y misiones (nivel B2)
   Tipos de paso:
   · info       → el NPC habla (texto visible + audio)
   · vocab      → deducir vocabulario por contexto (palabra subrayada)
   · choice     → elegir la mejor respuesta (se pierde ❤️ si fallas)
   · listen     → SOLO audio (texto oculto) + pregunta de comprensión
   · speak      → decir una frase con el micrófono 🎤
   · speak-free → responder libremente con palabras clave 🎤
   ══════════════════════════════════════════════════════════════ */

/* Fase 2: el contenido vive en src/content/ (una misión por archivo).
   Este barrel conserva la API pública original: los consumidores
   (ui.ts, game.ts, main.ts) siguen importando desde './data'. */
export { MAP_ROWS, NPCS, IDLE_LINES, CHEST_SPOTS } from './content/world';
export { QUESTS, questsReady } from './content/quests';
export { COLLOCATIONS } from './content/collocations';
export { RANKS, BADGES } from './content/progression';
export { QUIZ_BANK } from './content/quiz';

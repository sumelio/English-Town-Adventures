/* ══════════════════════════════════════════════════════════════
   main.js — punto de entrada ESM (Fase 1)
   Importa el grafo completo en el orden legado y expone en window
   los objetos que usan la suite e2e (page.evaluate) y el debug
   manual en consola. La app NO depende de estos globals.
   ══════════════════════════════════════════════════════════════ */
import './i18n'; // Fase 6: inicializa i18next ANTES de montar React
import { AIVoice } from './aivoice';
import { Speech } from './speech';
import {
  MAP_ROWS, NPCS, QUESTS, COLLOCATIONS, IDLE_LINES,
  RANKS, CHEST_SPOTS, BADGES, QUIZ_BANK,
} from './data';
import {
  $, State, Sfx, Dialog, updateHUD, gainXP, showBanner, awardBadge,
  checkBadges, loseHeart, questAvailable, renderQuestLog,
} from './ui';
import { TILE, player, Hunt, Chests, tryInteract } from './game';
import { mountReact } from './react/mount';

/* Globals de test/debug (contrato de la suite e2e de Fase 0) */
Object.assign(window, {
  AIVoice, Speech,
  MAP_ROWS, NPCS, QUESTS, COLLOCATIONS, IDLE_LINES,
  RANKS, CHEST_SPOTS, BADGES, QUIZ_BANK,
  $, State, Sfx, Dialog, updateHUD, gainXP, showBanner, awardBadge,
  checkBadges, loseHeart, questAvailable, renderQuestLog,
  TILE, player, Hunt, Chests, tryInteract,
});

/* Capa React (Fase 4): toda la UI (portada, juego, HUD, diálogo y
   overlays). GameScreen.tsx llama a initGame() al montar el canvas. */
mountReact();

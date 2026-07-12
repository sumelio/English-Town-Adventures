/* ══════════════════════════════════════════════════════════════
   bridge.ts — puente entre la UI (ui.ts) y el motor (game.ts)
   Rompe la dependencia circular ui ⇄ game de la era de <script>
   clásicos: game.ts NECESITA a ui.ts en tiempo de evaluación
   (canvas, $), así que ui.ts no puede importarlo de vuelta.
   game.ts registra aquí sus servicios; ui.ts los consume.
   En la Fase 3/4 esto evoluciona a un event bus (mitt/EventTarget).
   ══════════════════════════════════════════════════════════════ */
import type { HuntSystem } from './types';

export const bridge: {
  /** Registrado por game.ts al evaluarse: el sistema de búsquedas. */
  hunt: HuntSystem | null;
} = {
  hunt: null,
};

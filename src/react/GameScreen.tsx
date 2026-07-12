/* 🗺️ Pantalla de juego — React (Fase 4). Renderiza el canvas, la
   pista de interacción y los controles táctiles con los mismos ids
   del HTML legado (#game-canvas, #interact-hint, #touch-controls,
   #dpad, #btn-action — contrato de la e2e y del CSS). El motor
   (game.ts) sigue siendo imperativo: initGame() se llama al montar,
   cuando estos nodos ya existen, y muta #interact-hint por classList/
   innerHTML (React no vuelve a tocar esos props: su vdom no cambia). */
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useUIStore } from '../store/uiStore';
import { initGame } from '../game';

export function GameScreen() {
  const { t } = useTranslation();
  const screen = useUIStore(s => s.screen);
  useEffect(() => { initGame(); }, []);

  return (
    <div id="game-screen" className={'screen' + (screen === 'game' ? '' : ' hidden')}>
      <canvas id="game-canvas"></canvas>

      {/* Indicación de interacción (la gestiona el motor) */}
      <div id="interact-hint" className="hidden">Pulsa <b>E</b> / toca para hablar 💬</div>

      {/* Controles táctiles */}
      <div id="touch-controls">
        <div id="dpad">
          <button data-dir="up" aria-label={t('game.up')}>▲</button>
          <button data-dir="left" aria-label={t('game.left')}>◀</button>
          <button data-dir="down" aria-label={t('game.down')}>▼</button>
          <button data-dir="right" aria-label={t('game.right')}>▶</button>
        </div>
        <button id="btn-action" aria-label={t('game.action')}>💬</button>
      </div>
    </div>
  );
}

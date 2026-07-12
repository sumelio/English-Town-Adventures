/* 💔 Sin vidas — RECARGAR restaura los 5 ❤️ (mismo comportamiento
   que el handler legado de #btn-refill). */
import { useTranslation } from 'react-i18next';
import { useUIStore, ui } from '../../store/uiStore';
import { State, updateHUD } from '../../ui';
import { useModalA11y } from '../useModalA11y';

export function GameOverOverlay() {
  const over = useUIStore(s => s.gameOver);
  if (!over) return null;
  return <GameOverModal />;
}

function GameOverModal() {
  const { t } = useTranslation();
  const ref = useModalA11y(); // sin Escape: hay que pulsar RECARGAR
  return (
    <div id="gameover-overlay" ref={ref} role="alertdialog" aria-modal="true"
      aria-labelledby="gameover-title">
      <div className="reward-card">
        <div className="reward-burst">💔</div>
        <h2 id="gameover-title">{t('gameover.title')}</h2>
        <p dangerouslySetInnerHTML={{ __html: t('gameover.body') }} />
        <button id="btn-refill" className="btn btn-green btn-big"
          onClick={() => {
            State.hearts = 5; State.save(); updateHUD('hud-hearts');
            ui().setGameOver(false);
          }}>{t('gameover.refill')}</button>
      </div>
    </div>
  );
}

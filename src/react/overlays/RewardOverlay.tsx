/* 🎉 Recompensa de misión — ui.ts construye el detalle (HTML con
   <br>/<b>) en Dialog.completeQuest y lo publica en uiStore. */
import { useTranslation } from 'react-i18next';
import { useUIStore, ui } from '../../store/uiStore';
import { Sfx } from '../../ui';
import { useModalA11y } from '../useModalA11y';

export function RewardOverlay() {
  const reward = useUIStore(s => s.reward);
  if (!reward) return null;
  return <RewardModal title={reward.title} detailHtml={reward.detailHtml} />;
}

function RewardModal({ title, detailHtml }: { title: string; detailHtml: string }) {
  const { t } = useTranslation();
  const ref = useModalA11y(() => { ui().closeReward(); Sfx.coin(); });
  return (
    <div id="reward-overlay" ref={ref} role="alertdialog" aria-modal="true"
      aria-labelledby="reward-title">
      <div className="reward-card">
        <div className="reward-burst">🎉</div>
        <h2 id="reward-title">{title}</h2>
        <p id="reward-detail" dangerouslySetInnerHTML={{ __html: detailHtml }} />
        <button id="btn-reward-ok" className="btn btn-green btn-big"
          onClick={() => { ui().closeReward(); Sfx.coin(); }}>{t('reward.continue')}</button>
      </div>
    </div>
  );
}

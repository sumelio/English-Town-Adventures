/* 🦉 Portada — React (Fase 4). Mismo markup/ids que el HTML legado
   (#start-screen, #btn-start, #btn-help-start, #btn-settings-start,
   #mic-support-note — contrato de la e2e). Al pulsar JUGAR delega en
   startGame() (game.ts); setScreen('game') desmonta esta pantalla y
   monta el HUD. Fase 6: textos vía i18next (es por defecto = e2e). */
import { useTranslation } from 'react-i18next';
import { useUIStore, ui } from '../store/uiStore';
import { Speech } from '../speech';
import { startGame } from '../game';

export function StartScreen() {
  const { t } = useTranslation();
  const screen = useUIStore(s => s.screen);
  const aiOn = useUIStore(s => s.aiOn);
  if (screen !== 'start') return null;

  return (
    <div id="start-screen" className="screen">
      <div className="start-card">
        <div className="logo-owl">🦉</div>
        <h1>English Town<br />Adventures</h1>
        <p className="tagline" dangerouslySetInnerHTML={{ __html: t('start.tagline') }} />
        <div className="accent-row" aria-hidden="true">
          <span title={t('start.flags.us')}>🇺🇸</span>
          <span title={t('start.flags.gb')}>🇬🇧</span>
          <span title={t('start.flags.au')}>🇦🇺</span>
          <span title={t('start.flags.in')}>🇮🇳</span>
        </div>
        <button id="btn-start" className="btn btn-green btn-big"
          onClick={() => startGame()}>{t('start.play')}</button>
        <button id="btn-help-start" className="btn btn-blue" style={{ marginTop: 10 }}
          onClick={() => ui().openHelp()}>{t('start.how')}</button>
        <button id="btn-settings-start" className={'btn btn-gray' + (aiOn ? ' ai-on' : '')}
          style={{ marginTop: 10 }}
          onClick={() => ui().openSettings()}>{t('start.voice')}</button>
        <p className="mic-note" id="mic-support-note">
          {Speech.supported ? t('start.micOk') : t('start.micNo')}
        </p>
      </div>
    </div>
  );
}

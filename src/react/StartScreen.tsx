/* 🐈‍⬛ Portada — React (Fase 4). Mismo markup/ids que el HTML legado
   (#start-screen, #btn-start, #btn-help-start, #btn-settings-start,
   #mic-support-note — contrato de la e2e). Al pulsar JUGAR delega en
   startGame() (game.ts); setScreen('game') desmonta esta pantalla y
   monta el HUD. Fase 6: textos vía i18next (es por defecto = e2e). */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useUIStore, ui } from '../store/uiStore';
import { Speech } from '../speech';
import { startGame } from '../game';
import { currentProfile } from '../profiles';
import { ProfilesModal } from './ProfilesModal';

export function StartScreen() {
  const { t } = useTranslation();
  const screen = useUIStore(s => s.screen);
  const aiOn = useUIStore(s => s.aiOn);
  const [profilesOpen, setProfilesOpen] = useState(false);
  if (screen !== 'start') return null;
  const profileName = currentProfile()?.name ?? t('profiles.guest');

  return (
    <div id="start-screen" className="screen">
      <div className="start-card">
        <CocoIntro />
        <h1>English Town<br />Adventures</h1>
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
        <button id="btn-profiles" className="btn btn-gray" style={{ marginTop: 10 }}
          onClick={() => setProfilesOpen(true)}>
          {t('start.profile')} <b>{profileName}</b>
        </button>
        <p className="mic-note" id="mic-support-note">
          {Speech.supported ? t('start.micOk') : t('start.micNo')}
        </p>
      </div>
      {profilesOpen && <ProfilesModal onClose={() => setProfilesOpen(false)} />}
    </div>
  );
}

/* Avatar de Coco con burbuja de diálogo: pitch en 3 frases cortas que
   rotan solas — menos texto que leer de golpe, más personaje (feedback
   de usuarios). key={idx} re-monta la burbuja para re-animar la entrada. */
function CocoIntro() {
  const { t } = useTranslation();
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setIdx(i => (i + 1) % 3), 3800);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="coco-hero">
      <div className="logo-owl" aria-hidden="true">🐈‍⬛</div>
      <p className="coco-bubble" key={idx} aria-live="polite"
        dangerouslySetInnerHTML={{ __html: t(`start.pitch${idx + 1}`) }} />
    </div>
  );
}

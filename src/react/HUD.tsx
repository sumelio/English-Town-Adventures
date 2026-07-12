/* 🏅 HUD superior — React (Fase 4). Mismo markup/ids que el legado
   (#hud-level, #hud-xp… los lee la e2e). Los contadores se suscriben
   al gameStore: cualquier setState (fachada State o e2e) repinta.
   El destello .hud-flash es imperativo (React no gestiona la clase
   de esos spans, así la animación sobrevive a los re-renders). */
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from 'zustand';
import { gameStore } from '../store/gameStore';
import { useUIStore, ui } from '../store/uiStore';
import { levelFor } from '../engine/rewards';
import { Sfx, Dialog } from '../ui';

export function HUD() {
  const { t } = useTranslation();
  const screen = useUIStore(s => s.screen);
  const aiOn = useUIStore(s => s.aiOn);
  const flash = useUIStore(s => s.flash);
  const xp = useStore(gameStore, s => s.xp);
  const streak = useStore(gameStore, s => s.streak);
  const coins = useStore(gameStore, s => s.coins);
  const gems = useStore(gameStore, s => s.gems);
  const hearts = useStore(gameStore, s => s.hearts);

  useEffect(() => {
    if (!flash) return;
    const el = document.getElementById(flash.id);
    if (!el) return;
    el.classList.remove('hud-flash');
    void el.offsetWidth;                 // reinicia la animación CSS
    el.classList.add('hud-flash');
  }, [flash]);

  if (screen !== 'game') return null;

  return (
    <div id="hud">
      <div className="hud-item" title={t('hud.level')}><span className="hud-icon">🏅</span><span id="hud-level">{levelFor(xp)}</span></div>
      <div className="hud-item" title={t('hud.xp')}><span className="hud-icon">⚡</span><span id="hud-xp">{xp}</span> XP</div>
      <div className="hud-item" title={t('hud.streak')}><span className="hud-icon">🔥</span><span id="hud-streak">{streak}</span></div>
      <div className="hud-item" title={t('hud.coins')}><span className="hud-icon">🪙</span><span id="hud-coins">{coins}</span></div>
      <div className="hud-item" title={t('hud.gems')}><span className="hud-icon">💎</span><span id="hud-gems">{gems}</span></div>
      <div className="hud-item hearts" title={t('hud.hearts')}><span className="hud-icon">❤️</span><span id="hud-hearts">{hearts}</span></div>
      <div id="hud-actions">
        <button id="btn-gym" className="hud-btn" title={t('hud.gym')}
          aria-label={t('hud.gym')}
          onClick={() => { Sfx.pop(); Dialog.startGym(); }}>💪</button>
        <button id="btn-quiz" className="hud-btn" title={t('hud.quiz')}
          aria-label={t('hud.quiz')}
          onClick={() => { Sfx.pop(); Dialog.startQuiz(); }}>📺</button>
        <button id="btn-quests" className="hud-btn" title={t('hud.quests')}
          aria-label={t('hud.questsAria')}
          onClick={() => ui().openQuestLog()}>📜</button>
        <button id="btn-help" className="hud-btn" title={t('hud.help')}
          aria-label={t('hud.help')}
          onClick={() => { Sfx.pop(); ui().openHelp(); }}>❓</button>
        <button id="btn-settings" className={'hud-btn' + (aiOn ? ' ai-on' : '')}
          title={t('hud.settings')} aria-label={t('hud.settings')}
          onClick={() => ui().openSettings()}>⚙️</button>
      </div>
    </div>
  );
}

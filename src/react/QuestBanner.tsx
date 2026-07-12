/* 📌 Barra de misión activa — React (Fase 4). El texto vive en
   uiStore.banner (null = oculta); lo escriben Dialog.start/close,
   completeQuest y Hunt (progreso 🔍 y aviso ⭐). */
import { useTranslation } from 'react-i18next';
import { useUIStore } from '../store/uiStore';

export function QuestBanner() {
  const { t } = useTranslation();
  const banner = useUIStore(s => s.banner);
  if (!banner) return null;
  return (
    <div id="quest-banner">
      <div className="qb-stage">{t('banner.active')}</div>
      <div className="qb-title" id="quest-banner-title">{banner}</div>
    </div>
  );
}

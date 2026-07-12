/* 📜 Libro de misiones + 🏆 logros — mismo markup que el legado
   renderQuestLog() (la e2e lee .qi-check, .quest-item.active,
   .badges-title, .badge.got…). Se monta al abrir, así siempre lee
   el estado FRESCO de gameStore (la e2e muta State.done y reabre). */
import { useTranslation } from 'react-i18next';
import { useUIStore, ui } from '../../store/uiStore';
import { gameStore } from '../../store/gameStore';
import { NPCS, QUESTS, BADGES } from '../../data';
import { questAvailable } from '../../ui';
import { useModalA11y } from '../useModalA11y';

export function QuestLogOverlay() {
  const open = useUIStore(s => s.questLogOpen);
  if (!open) return null;
  return <QuestLogModal />;
}

function QuestLogModal() {
  const { t } = useTranslation();
  const ref = useModalA11y(() => ui().closeQuestLog());
  const s = gameStore.getState();
  return (
    <div id="quest-log" ref={ref} role="dialog" aria-modal="true"
      aria-labelledby="quest-log-title">
      <div className="ql-card">
        <h2 id="quest-log-title">{t('questlog.title')}</h2>
        <div id="quest-list">
          {QUESTS.map(q => {
            const done = !!s.done[q.id];
            const avail = questAvailable(q);
            return (
              <div key={q.id} className={'quest-item ' + (done ? 'done' : avail ? 'active' : '')}>
                <span className="qi-check">{done ? '✅' : avail ? '⭐' : '🔒'}</span>
                <div>
                  <div className="qi-title">{q.title}</div>
                  <div className="qi-sub">
                    {q.titleEs}{avail && !done ? t('questlog.talkTo', { name: NPCS[q.npc].name }) : ''}
                  </div>
                </div>
                <span className="qi-xp">+{q.xp} XP{q.gem ? <><br />+{q.gem} 💎</> : null}</span>
              </div>
            );
          })}
          <h3 className="badges-title">
            {t('questlog.badges', { got: Object.keys(s.badges).length, total: BADGES.length })}
          </h3>
          <div className="badges-grid">
            {BADGES.map(b => {
              const got = !!s.badges[b.id];
              return (
                <div key={b.id} className={'badge' + (got ? ' got' : '')}
                  title={got ? `${b.name} — ${b.desc}` : b.desc}>
                  <span className="badge-emoji">{got ? b.emoji : '🔒'}</span>
                  <span className="badge-name">{got ? b.name : t('questlog.locked')}</span>
                </div>
              );
            })}
          </div>
        </div>
        <button id="btn-close-quests" className="btn btn-gray"
          onClick={() => ui().closeQuestLog()}>{t('questlog.close')}</button>
      </div>
    </div>
  );
}

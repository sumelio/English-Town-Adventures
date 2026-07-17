/* 👤 Perfiles de jugador — modal de la portada. Estado local (useState
   en StartScreen); no toca uiStore ni el contrato e2e (solo aparece al
   pulsar #btn-profiles). Seleccionar/crear/importar un perfil escribe
   el registro 'eta-profiles' y recarga la página: gameStore hidrata
   síncronamente desde la clave del perfil activo (eta-save:<id>). */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  listProfiles, currentProfile, createProfile, selectProfile,
  deleteProfile, exportCode, importCode,
} from '../profiles';
import { useModalA11y } from './useModalA11y';

function reloadWith(select: () => void) {
  select();
  location.reload();
}

export function ProfilesModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const modalRef = useModalA11y(onClose);
  const [, bump] = useState(0);                    // re-render tras crear/borrar
  const [newName, setNewName] = useState('');
  const [importText, setImportText] = useState('');
  const [exported, setExported] = useState('');    // código mostrado
  const [status, setStatus] = useState<{ msg: string; kind: string }>({ msg: '', kind: '' });

  const profiles = listProfiles();
  const active = currentProfile();                 // null = Invitado

  function onCreate() {
    const name = newName.trim();
    if (!name) return;
    reloadWith(() => createProfile(name));
  }

  function onDelete(id: string, name: string) {
    if (!window.confirm(t('profiles.confirmDelete', { name }))) return;
    deleteProfile(id);
    if (active?.id === id) { location.reload(); return; }
    bump(n => n + 1);
  }

  async function onExport() {
    const code = exportCode();
    setExported(code);
    try {
      await navigator.clipboard.writeText(code);
      setStatus({ msg: t('profiles.copied'), kind: 'ok' });
    } catch { setStatus({ msg: '', kind: '' }); /* sin permiso: queda visible */ }
  }

  function onImport() {
    try {
      reloadWith(() => importCode(importText));
    } catch {
      setStatus({ msg: t('profiles.badCode'), kind: 'err' });
    }
  }

  return (
    <div id="profiles-overlay" ref={modalRef} role="dialog" aria-modal="true"
      aria-labelledby="profiles-title">
      <div className="ql-card profiles-card">
        <h2 id="profiles-title">{t('profiles.title')}</h2>
        <p className="settings-sub" dangerouslySetInnerHTML={{ __html: t('profiles.sub') }} />

        <ul className="profile-list">
          <li className={'profile-item' + (active === null ? ' active' : '')}>
            <span className="profile-name">🐈‍⬛ {t('profiles.guest')}</span>
            {active === null
              ? <span className="profile-tag">{t('profiles.active')}</span>
              : <button className="btn btn-blue btn-mini"
                  onClick={() => reloadWith(() => selectProfile(null))}>
                  {t('profiles.play')}
                </button>}
          </li>
          {profiles.map(p => (
            <li key={p.id} className={'profile-item' + (active?.id === p.id ? ' active' : '')}>
              <span className="profile-name">👤 {p.name}</span>
              {active?.id === p.id
                ? <span className="profile-tag">{t('profiles.active')}</span>
                : <button className="btn btn-blue btn-mini"
                    onClick={() => reloadWith(() => selectProfile(p.id))}>
                    {t('profiles.play')}
                  </button>}
              <button className="btn btn-gray btn-mini" aria-label={'🗑 ' + p.name}
                onClick={() => onDelete(p.id, p.name)}>🗑</button>
            </li>
          ))}
        </ul>

        <div className="profile-row">
          <input id="inp-new-profile" maxLength={20} placeholder={t('profiles.newName')}
            value={newName} onChange={e => setNewName(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') onCreate(); }} />
          <button id="btn-create-profile" className="btn btn-green btn-mini"
            disabled={!newName.trim()} onClick={onCreate}>{t('profiles.create')}</button>
        </div>

        <div className="profile-row">
          <button id="btn-export-save" className="btn btn-blue btn-mini"
            onClick={onExport}>{t('profiles.exportBtn')}</button>
        </div>
        {exported && (
          <div className="export-box">
            <p className="settings-help">{t('profiles.exportHint')}</p>
            <textarea readOnly rows={3} value={exported}
              onFocus={e => e.currentTarget.select()} />
          </div>
        )}

        <div className="profile-row">
          <input id="inp-import-code" placeholder={t('profiles.importPlaceholder')}
            spellCheck={false} value={importText}
            onChange={e => setImportText(e.target.value)} />
          <button id="btn-import-save" className="btn btn-green btn-mini"
            disabled={!importText.trim()} onClick={onImport}>{t('profiles.importBtn')}</button>
        </div>

        <div className={'voice-status ' + status.kind}>{status.msg}</div>

        <div className="settings-actions">
          <button id="btn-close-profiles" className="btn btn-gray"
            onClick={onClose}>{t('profiles.close')}</button>
        </div>
      </div>
    </div>
  );
}

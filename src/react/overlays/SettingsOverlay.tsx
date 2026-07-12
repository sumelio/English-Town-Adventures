/* ⚙️ Configuración de voz IA — panel React sobre el servicio AIVoice
   (aivoice.ts). El borrador vive en estado local del componente y se
   aplica/persiste vía AIVoice.saveConfig / testVoice, con los mismos
   textos de estado que el panel legado. */
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useUIStore, ui } from '../../store/uiStore';
import { AIVoice, ACCENTS, type Provider, type VoiceConfig } from '../../aivoice';
import type { Accent } from '../../types';
import { useModalA11y } from '../useModalA11y';
import { setLang, type Lang } from '../../i18n';

const FLAGS: Record<Accent, string> = {
  'en-US': '🇺🇸', 'en-GB': '🇬🇧', 'en-AU': '🇦🇺', 'en-IN': '🇮🇳',
};

function Panel() {
  const { t, i18n } = useTranslation();
  const [draft, setDraft] = useState<VoiceConfig>(() => AIVoice.getConfig());
  const [showKey, setShowKey] = useState(false);
  const [testAccent, setTestAccent] = useState<Accent>('en-US');
  const [status, setStatus] = useState<{ msg: string; kind: string }>({ msg: '', kind: '' });
  const [testing, setTesting] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const modalRef = useModalA11y(() => ui().closeSettings());

  const set = (patch: Partial<VoiceConfig>) => setDraft(d => ({ ...d, ...patch }));

  async function onTest() {
    setTesting(true);
    setStatus({ msg: t('settings.testing'), kind: '' });
    try {
      const msg = await AIVoice.testVoice(draft, testAccent);
      setStatus({ msg, kind: 'ok' });
    } catch (err: any) {
      setStatus({ msg: '❌ ' + (err.message || err), kind: 'err' });
    }
    setTesting(false);
  }

  function onSave() {
    const res = AIVoice.saveConfig(draft);
    setStatus({ msg: res.msg, kind: res.ok ? 'ok' : 'err' });
    if (res.ok) closeTimer.current = window.setTimeout(() => ui().closeSettings(), 900);
  }

  return (
    <div id="settings-overlay" ref={modalRef} role="dialog" aria-modal="true"
      aria-labelledby="settings-title">
      <div className="ql-card settings-card">
        <h2 id="settings-title">{t('settings.title')}</h2>
        <p className="settings-sub" dangerouslySetInnerHTML={{ __html: t('settings.sub') }} />

        <div className="settings-field">
          <label htmlFor="sel-lang">{t('settings.language')}</label>
          <select id="sel-lang" value={i18n.language}
            onChange={e => setLang(e.target.value as Lang)}>
            <option value="es">🇪🇸 Español</option>
            <option value="en">🇬🇧 English</option>
          </select>
        </div>

        <div className="settings-field">
          <label htmlFor="sel-provider">{t('settings.provider')}</label>
          <select id="sel-provider" value={draft.provider}
            onChange={e => set({ provider: e.target.value as Provider })}>
            <option value="browser">{t('settings.providerBrowser')}</option>
            <option value="openai">🤖 OpenAI TTS (gpt-4o-mini-tts)</option>
            <option value="google">🔵 Google Cloud Text-to-Speech (Neural2)</option>
            <option value="eleven">🎙️ ElevenLabs</option>
          </select>
        </div>

        <p id="provider-help" className="settings-help"
          dangerouslySetInnerHTML={{ __html: AIVoice.HELP[draft.provider] }} />

        <div className={'settings-field' + (draft.provider === 'browser' ? ' hidden' : '')} id="apikey-row">
          <label htmlFor="inp-apikey">{t('settings.apiKey')}</label>
          <div className="key-row">
            <input type={showKey ? 'text' : 'password'} id="inp-apikey"
              placeholder="sk-… / AIza… / xi-…" autoComplete="off" spellCheck={false}
              value={draft.apiKey} onChange={e => set({ apiKey: e.target.value })} />
            <button id="btn-toggle-key" className="hud-btn" title={t('settings.toggleKey')}
              aria-label={t('settings.toggleKey')}
              onClick={() => setShowKey(v => !v)}>👁</button>
          </div>
        </div>

        <div id="eleven-rows" className={draft.provider !== 'eleven' ? 'hidden' : ''}>
          <span className="settings-label">{t('settings.elevenIds')}</span>
          {ACCENTS.map(acc => (
            <div className="settings-field mini" key={acc}>
              <label htmlFor={'ev-' + acc}>{FLAGS[acc]} {acc}</label>
              <input id={'ev-' + acc} spellCheck={false} value={draft.eleven[acc]}
                onChange={e => setDraft(d => ({ ...d, eleven: { ...d.eleven, [acc]: e.target.value } }))} />
            </div>
          ))}
        </div>

        <div className="test-row">
          <select id="sel-test-accent" value={testAccent}
            onChange={e => setTestAccent(e.target.value as Accent)}>
            <option value="en-US">{t('settings.accUS')}</option>
            <option value="en-GB">{t('settings.accGB')}</option>
            <option value="en-AU">{t('settings.accAU')}</option>
            <option value="en-IN">{t('settings.accIN')}</option>
          </select>
          <button id="btn-test-voice" className="btn btn-blue" disabled={testing}
            onClick={onTest}>{t('settings.test')}</button>
        </div>

        <div id="voice-status" className={'voice-status ' + status.kind}>{status.msg}</div>

        <div className="settings-actions">
          <button id="btn-save-voice" className="btn btn-green" onClick={onSave}>{t('settings.save')}</button>
          <button id="btn-close-settings" className="btn btn-gray"
            onClick={() => ui().closeSettings()}>{t('settings.close')}</button>
        </div>
      </div>
    </div>
  );
}

export function SettingsOverlay() {
  const open = useUIStore(s => s.settingsOpen);
  if (!open) return null;
  return <Panel />;   // monta al abrir → draft fresco desde AIVoice.getConfig()
}

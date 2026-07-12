/* ══════════════════════════════════════════════════════════════
   aivoice.ts — Voz generada por IA vía API + panel de configuración
   Proveedores soportados:
   · openai  → OpenAI TTS (gpt-4o-mini-tts, acento por instrucciones)
   · google  → Google Cloud Text-to-Speech (voces Neural2 por región)
   · eleven  → ElevenLabs (voice IDs configurables por acento)
   · browser → voz del navegador (sin API, por defecto)
   La API Key se guarda SOLO en localStorage del dispositivo y se envía
   únicamente al proveedor elegido. Fallback automático al navegador.
   ══════════════════════════════════════════════════════════════ */
import { Speech } from './speech';   // ciclo seguro: solo se usa en testVoice
import { ui } from './store/uiStore';
import type { Accent } from './types';

export type Provider = 'browser' | 'openai' | 'google' | 'eleven';
export interface VoiceConfig {
  provider: Provider;
  apiKey: string;
  eleven: Record<Accent, string>;
}
export const ACCENTS: Accent[] = ['en-US', 'en-GB', 'en-AU', 'en-IN'];

export const AIVoice = (() => {
  const LS_KEY = 'eta-voice-config';

  /* ─────────── Configuración ─────────── */
  const DEFAULTS: VoiceConfig = {
    provider: 'browser',
    apiKey: '',
    // ElevenLabs: voice ID por acento (editables en el panel)
    eleven: {
      'en-US': '21m00Tcm4TlvDq8ikWAM',   // Rachel (US)
      'en-GB': 'onwK4e9ZLuTAKqWW03F9',   // Daniel (GB)
      'en-AU': 'IKne3meq5aSn9XLyUdCD',   // Charlie (AU)
      'en-IN': 'pFZP5JQG7iQjIQuC4Bku',   // Lily (reemplazar por una voz india de tu librería)
    },
  };
  let cfg = load();

  function load(): VoiceConfig {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      return { ...DEFAULTS, ...saved, eleven: { ...DEFAULTS.eleven, ...(saved.eleven || {}) } };
    } catch { return { ...DEFAULTS }; }
  }
  function save() { localStorage.setItem(LS_KEY, JSON.stringify(cfg)); }

  function enabled() { return cfg.provider !== 'browser' && !!cfg.apiKey; }

  /* ─────────── Mapeos por proveedor ─────────── */
  const OPENAI_VOICE: Record<Accent, string> = { 'en-US': 'nova', 'en-GB': 'fable', 'en-AU': 'shimmer', 'en-IN': 'alloy' };
  const OPENAI_INSTR: Record<Accent, string> = {
    'en-US': 'Speak naturally with a standard American English accent. Clear, friendly, for an English learner.',
    'en-GB': 'Speak naturally with a British English (RP) accent. Clear, friendly, for an English learner.',
    'en-AU': 'Speak naturally with an Australian English accent. Clear, friendly, for an English learner.',
    'en-IN': 'Speak naturally with an Indian English accent. Clear, friendly, for an English learner.',
  };
  const GOOGLE_VOICE: Record<Accent, string> = {
    'en-US': 'en-US-Neural2-F',
    'en-GB': 'en-GB-Neural2-B',
    'en-AU': 'en-AU-Neural2-A',
    'en-IN': 'en-IN-Neural2-A',
  };

  /* ─────────── Peticiones a cada API (devuelven Blob de audio) ─────────── */
  async function fetchOpenAI(text: string, accent: Accent) {
    const res = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${cfg.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini-tts',
        voice: OPENAI_VOICE[accent] || 'nova',
        input: text,
        instructions: OPENAI_INSTR[accent] || OPENAI_INSTR['en-US'],
        response_format: 'mp3',
      }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 180)}`);
    return res.blob();
  }

  async function fetchGoogle(text: string, accent: Accent) {
    const url = 'https://texttospeech.googleapis.com/v1/text:synthesize?key=' + encodeURIComponent(cfg.apiKey);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode: accent, name: GOOGLE_VOICE[accent] },
        audioConfig: { audioEncoding: 'MP3', speakingRate: 0.95 },
      }),
    });
    if (!res.ok) throw new Error(`Google ${res.status}: ${(await res.text()).slice(0, 180)}`);
    const data = await res.json() as { audioContent: string };
    const bin = atob(data.audioContent);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: 'audio/mpeg' });
  }

  async function fetchEleven(text: string, accent: Accent) {
    const voiceId = cfg.eleven[accent] || cfg.eleven['en-US'];
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': cfg.apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2' }),
    });
    if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 180)}`);
    return res.blob();
  }

  const FETCHERS: Record<Exclude<Provider, 'browser'>, (text: string, accent: Accent) => Promise<Blob>> =
    { openai: fetchOpenAI, google: fetchGoogle, eleven: fetchEleven };

  /* ─────────── Caché de audio (ahorra llamadas/costo) ─────────── */
  const cache = new Map<string, string>();          // clave → objectURL
  const CACHE_MAX = 60;
  function cachePut(key: string, url: string) {
    if (cache.size >= CACHE_MAX) {
      const first = cache.keys().next().value;
      if (first !== undefined) {
        URL.revokeObjectURL(cache.get(first)!);
        cache.delete(first);
      }
    }
    cache.set(key, url);
  }

  /* ─────────── Reproducción ─────────── */
  let audio: HTMLAudioElement | null = null;
  function stop() {
    if (audio) { audio.pause(); audio.currentTime = 0; audio = null; }
  }
  function play(url: string) {
    return new Promise<void>(resolve => {
      stop();
      audio = new Audio(url);
      audio.onended = () => resolve();
      audio.onerror = () => resolve();
      audio.play().catch(() => resolve());
    });
  }

  /* Habla con IA. Lanza excepción si falla (el llamador hace fallback). */
  async function speak(text: string, accent: Accent = 'en-US') {
    const key = `${cfg.provider}|${accent}|${text}`;
    let url = cache.get(key);
    if (!url) {
      // enabled() garantiza provider ≠ 'browser' cuando se llega aquí
      const blob = await FETCHERS[cfg.provider as Exclude<Provider, 'browser'>](text, accent);
      url = URL.createObjectURL(blob);
      cachePut(key, url);
    }
    syncAiFlag();
    return play(url);
  }

  /* ══════════════════════════════════════════════════════════
     API del panel ⚙️ (Fase 4: el DOM lo pinta SettingsOverlay.tsx)
     ══════════════════════════════════════════════════════════ */
  const HELP: Record<Provider, string> = {
    browser: 'Usa las voces instaladas en tu navegador/sistema. Gratis, sin API Key.',
    openai: 'Modelo <b>gpt-4o-mini-tts</b>: el acento se controla por instrucciones. ' +
      'Crea tu clave en <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">platform.openai.com/api-keys</a>.',
    google: 'Voces <b>Neural2</b> nativas de cada región (US/GB/AU/IN). Requiere una API Key con ' +
      '<i>Cloud Text-to-Speech API</i> habilitada: <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">console.cloud.google.com</a>.',
    eleven: 'Voces ultra realistas. Asigna un <i>voice ID</i> por acento (cópialos de tu ' +
      '<a href="https://elevenlabs.io/app/voice-library" target="_blank" rel="noopener">Voice Library</a>). ' +
      'Clave en <i>Profile → API Keys</i>.',
  };

  /* Copia profunda del config (draft editable para el panel React). */
  function getConfig(): VoiceConfig {
    return { ...cfg, eleven: { ...cfg.eleven } };
  }

  /* Normaliza y APLICA un borrador en memoria (sin persistir) —
     equivalente al readForm() legado, que mutaba cfg antes de probar. */
  function applyDraft(draft: VoiceConfig) {
    cfg = {
      provider: draft.provider,
      apiKey: draft.apiKey.trim(),
      eleven: Object.fromEntries(ACCENTS.map(a =>
        [a, (draft.eleven[a] || '').trim() || DEFAULTS.eleven[a]])) as Record<Accent, string>,
    };
  }

  /* 💾 Guardar desde el panel. Devuelve el mensaje de estado. */
  function saveConfig(draft: VoiceConfig): { ok: boolean; msg: string } {
    applyDraft(draft);
    if (cfg.provider !== 'browser' && !cfg.apiKey) {
      return { ok: false, msg: '❌ Ingresa una API Key o elige "Voz del navegador".' };
    }
    cache.clear();
    save();
    syncAiFlag();
    return { ok: true, msg: '💾 Guardado. ' + (enabled() ? 'Voz IA activa 🎙️' : 'Usando voz del navegador.') };
  }

  /* 🔊 Probar voz con el borrador actual. Devuelve el mensaje ok o lanza. */
  async function testVoice(draft: VoiceConfig, accent: Accent): Promise<string> {
    applyDraft(draft);
    const sample = 'Hello! Welcome to English Town. This is your ' +
      ({ 'en-US': 'American', 'en-GB': 'British', 'en-AU': 'Australian', 'en-IN': 'Indian' }[accent]) +
      ' voice speaking.';
    if (cfg.provider === 'browser') {
      await Speech.speak(sample, accent);       // voz local
      return '✅ Voz del navegador reproducida.';
    }
    if (!cfg.apiKey) throw new Error('Falta la API Key.');
    cache.clear();
    await speak(sample, accent);
    return '✅ ¡Funciona! Audio generado por IA.';
  }

  /* Puntito verde si la voz IA está activa: flag reactivo (uiStore);
     los botones ⚙️ (HUD y portada, ambos React) leen aiOn del store. */
  function syncAiFlag() { ui().setAiOn(enabled()); }
  syncAiFlag();

  return { speak, stop, enabled, getConfig, saveConfig, testVoice, HELP };
})();

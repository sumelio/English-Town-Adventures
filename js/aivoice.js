/* ══════════════════════════════════════════════════════════════
   aivoice.js — Voz generada por IA vía API + panel de configuración
   Proveedores soportados:
   · openai  → OpenAI TTS (gpt-4o-mini-tts, acento por instrucciones)
   · google  → Google Cloud Text-to-Speech (voces Neural2 por región)
   · eleven  → ElevenLabs (voice IDs configurables por acento)
   · browser → voz del navegador (sin API, por defecto)
   La API Key se guarda SOLO en localStorage del dispositivo y se envía
   únicamente al proveedor elegido. Fallback automático al navegador.
   ══════════════════════════════════════════════════════════════ */

const AIVoice = (() => {
  const LS_KEY = 'eta-voice-config';
  const gid = id => document.getElementById(id);

  /* ─────────── Configuración ─────────── */
  const DEFAULTS = {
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

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      return { ...DEFAULTS, ...saved, eleven: { ...DEFAULTS.eleven, ...(saved.eleven || {}) } };
    } catch (e) { return { ...DEFAULTS }; }
  }
  function save() { localStorage.setItem(LS_KEY, JSON.stringify(cfg)); }

  function enabled() { return cfg.provider !== 'browser' && !!cfg.apiKey; }

  /* ─────────── Mapeos por proveedor ─────────── */
  const OPENAI_VOICE = { 'en-US': 'nova', 'en-GB': 'fable', 'en-AU': 'shimmer', 'en-IN': 'alloy' };
  const OPENAI_INSTR = {
    'en-US': 'Speak naturally with a standard American English accent. Clear, friendly, for an English learner.',
    'en-GB': 'Speak naturally with a British English (RP) accent. Clear, friendly, for an English learner.',
    'en-AU': 'Speak naturally with an Australian English accent. Clear, friendly, for an English learner.',
    'en-IN': 'Speak naturally with an Indian English accent. Clear, friendly, for an English learner.',
  };
  const GOOGLE_VOICE = {
    'en-US': 'en-US-Neural2-F',
    'en-GB': 'en-GB-Neural2-B',
    'en-AU': 'en-AU-Neural2-A',
    'en-IN': 'en-IN-Neural2-A',
  };

  /* ─────────── Peticiones a cada API (devuelven Blob de audio) ─────────── */
  async function fetchOpenAI(text, accent) {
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

  async function fetchGoogle(text, accent) {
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
    const data = await res.json();
    const bin = atob(data.audioContent);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: 'audio/mpeg' });
  }

  async function fetchEleven(text, accent) {
    const voiceId = cfg.eleven[accent] || cfg.eleven['en-US'];
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': cfg.apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2' }),
    });
    if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 180)}`);
    return res.blob();
  }

  const FETCHERS = { openai: fetchOpenAI, google: fetchGoogle, eleven: fetchEleven };

  /* ─────────── Caché de audio (ahorra llamadas/costo) ─────────── */
  const cache = new Map();          // clave → objectURL
  const CACHE_MAX = 60;
  function cachePut(key, url) {
    if (cache.size >= CACHE_MAX) {
      const first = cache.keys().next().value;
      URL.revokeObjectURL(cache.get(first));
      cache.delete(first);
    }
    cache.set(key, url);
  }

  /* ─────────── Reproducción ─────────── */
  let audio = null;
  function stop() {
    if (audio) { audio.pause(); audio.currentTime = 0; audio = null; }
  }
  function play(url) {
    return new Promise(resolve => {
      stop();
      audio = new Audio(url);
      audio.onended = resolve;
      audio.onerror = resolve;
      audio.play().catch(resolve);
    });
  }

  /* Habla con IA. Lanza excepción si falla (el llamador hace fallback). */
  async function speak(text, accent = 'en-US') {
    const key = `${cfg.provider}|${accent}|${text}`;
    let url = cache.get(key);
    if (!url) {
      const blob = await FETCHERS[cfg.provider](text, accent);
      url = URL.createObjectURL(blob);
      cachePut(key, url);
    }
    setStatusDot();
    return play(url);
  }

  /* ══════════════════════════════════════════════════════════
     PANEL DE CONFIGURACIÓN (⚙️)
     ══════════════════════════════════════════════════════════ */
  const HELP = {
    browser: 'Usa las voces instaladas en tu navegador/sistema. Gratis, sin API Key.',
    openai: 'Modelo <b>gpt-4o-mini-tts</b>: el acento se controla por instrucciones. ' +
      'Crea tu clave en <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">platform.openai.com/api-keys</a>.',
    google: 'Voces <b>Neural2</b> nativas de cada región (US/GB/AU/IN). Requiere una API Key con ' +
      '<i>Cloud Text-to-Speech API</i> habilitada: <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">console.cloud.google.com</a>.',
    eleven: 'Voces ultra realistas. Asigna un <i>voice ID</i> por acento (cópialos de tu ' +
      '<a href="https://elevenlabs.io/app/voice-library" target="_blank" rel="noopener">Voice Library</a>). ' +
      'Clave en <i>Profile → API Keys</i>.',
  };

  function openPanel() {
    gid('sel-provider').value = cfg.provider;
    gid('inp-apikey').value = cfg.apiKey;
    for (const acc of ['en-US', 'en-GB', 'en-AU', 'en-IN'])
      gid('ev-' + acc).value = cfg.eleven[acc];
    refreshPanel();
    setStatus('', '');
    gid('settings-overlay').classList.remove('hidden');
  }
  function closePanel() { gid('settings-overlay').classList.add('hidden'); }

  function refreshPanel() {
    const p = gid('sel-provider').value;
    gid('provider-help').innerHTML = HELP[p];
    gid('apikey-row').classList.toggle('hidden', p === 'browser');
    gid('eleven-rows').classList.toggle('hidden', p !== 'eleven');
  }

  function readForm() {
    cfg.provider = gid('sel-provider').value;
    cfg.apiKey = gid('inp-apikey').value.trim();
    for (const acc of ['en-US', 'en-GB', 'en-AU', 'en-IN'])
      cfg.eleven[acc] = gid('ev-' + acc).value.trim() || DEFAULTS.eleven[acc];
  }

  function setStatus(msg, kind) {
    const el = gid('voice-status');
    el.textContent = msg;
    el.className = 'voice-status ' + kind;
  }

  /* Puntito verde si la voz IA está activa (HUD y pantalla de inicio) */
  function setStatusDot() {
    for (const id of ['btn-settings', 'btn-settings-start']) {
      const b = gid(id);
      if (b) b.classList.toggle('ai-on', enabled());
    }
  }

  async function testVoice() {
    readForm();
    const accent = gid('sel-test-accent').value;
    const sample = 'Hello! Welcome to English Town. This is your ' +
      ({ 'en-US': 'American', 'en-GB': 'British', 'en-AU': 'Australian', 'en-IN': 'Indian' }[accent]) +
      ' voice speaking.';
    const btn = gid('btn-test-voice');
    btn.disabled = true;
    setStatus('⏳ Generando audio…', '');
    try {
      if (cfg.provider === 'browser') {
        await Speech.speak(sample, accent);       // voz local
        setStatus('✅ Voz del navegador reproducida.', 'ok');
      } else {
        if (!cfg.apiKey) throw new Error('Falta la API Key.');
        cache.clear();
        await speak(sample, accent);
        setStatus('✅ ¡Funciona! Audio generado por IA.', 'ok');
      }
    } catch (err) {
      setStatus('❌ ' + (err.message || err), 'err');
    }
    btn.disabled = false;
  }

  function savePanel() {
    readForm();
    if (cfg.provider !== 'browser' && !cfg.apiKey) {
      setStatus('❌ Ingresa una API Key o elige "Voz del navegador".', 'err');
      return;
    }
    cache.clear();
    save();
    setStatusDot();
    setStatus('💾 Guardado. ' + (enabled() ? 'Voz IA activa 🎙️' : 'Usando voz del navegador.'), 'ok');
    setTimeout(closePanel, 900);
  }

  /* ─────────── Wiring ─────────── */
  function wire() {
    gid('btn-settings').onclick = openPanel;
    gid('btn-settings-start').onclick = openPanel;
    gid('btn-close-settings').onclick = closePanel;
    gid('sel-provider').onchange = refreshPanel;
    gid('btn-test-voice').onclick = testVoice;
    gid('btn-save-voice').onclick = savePanel;
    gid('btn-toggle-key').onclick = () => {
      const i = gid('inp-apikey');
      i.type = i.type === 'password' ? 'text' : 'password';
    };
    setStatusDot();
  }
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', wire);
  } else {
    wire();
  }

  return { speak, stop, enabled };
})();

/* Exponer explícitamente en window: los `const` de nivel superior NO se
   convierten en propiedades de window, y speech.js comprueba window.AIVoice */
window.AIVoice = AIVoice;

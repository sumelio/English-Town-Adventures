/* ══════════════════════════════════════════════════════════════
   speech.ts — Motor de voz
   · TTS (listening) con distintos acentos: en-US, en-GB, en-AU, en-IN
   · Reconocimiento de voz (speaking) con coincidencia difusa
   ══════════════════════════════════════════════════════════════ */
import { AIVoice } from './aivoice';   // ciclo seguro: solo uso en runtime
import { evaluate, hasKeywords } from './engine/scoring';
import type { Accent } from './types';

/* lib.dom no trae SpeechRecognition (API con prefijo webkit): tipos mínimos. */
interface SRResultEvent { results: ArrayLike<ArrayLike<{ transcript: string }>> }
interface SRErrorEvent { error: string }
interface SRInstance {
  lang: string; interimResults: boolean; maxAlternatives: number;
  onresult: ((ev: SRResultEvent) => void) | null;
  onerror: ((ev: SRErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
}
type SRConstructor = new () => SRInstance;

export const Speech = (() => {
  const synth = window.speechSynthesis;
  let voices: SpeechSynthesisVoice[] = [];

  function loadVoices() {
    voices = synth ? synth.getVoices() : [];
  }
  if (synth) {
    loadVoices();
    synth.onvoiceschanged = loadVoices;
  }

  /* Busca la mejor voz para un acento.
     Prioriza voces locales de alta calidad de macOS/Chrome. */
  const PREFERRED: Record<Accent, string[]> = {
    'en-US': ['Samantha', 'Google US English', 'Alex', 'Ava'],
    'en-GB': ['Daniel', 'Google UK English Male', 'Google UK English Female', 'Serena', 'Kate'],
    'en-AU': ['Karen', 'Lee', 'Google English (Australia)', 'Catherine'],
    'en-IN': ['Rishi', 'Veena', 'Google English (India)', 'Isha'],
  };

  function pickVoice(lang: Accent) {
    if (!voices.length) loadVoices();
    const prefs = PREFERRED[lang] || [];
    for (const name of prefs) {
      const v = voices.find(v => v.name.includes(name));
      if (v) return v;
    }
    // Coincidencia exacta de lang → cualquier voz de esa región
    const v = voices.find(v => v.lang.replace('_', '-') === lang);
    if (v) return v;
    // Fallback: cualquier inglés
    return voices.find(v => v.lang.startsWith('en')) || null;
  }

  /* TTS local del navegador */
  function speakLocal(text: string, lang: Accent = 'en-US', rate = 0.92) {
    return new Promise<void>(resolve => {
      if (!synth) return resolve();
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const voice = pickVoice(lang);
      if (voice) u.voice = voice;
      u.lang = lang;
      u.rate = rate;
      u.pitch = 1;
      u.onend = () => resolve();
      u.onerror = () => resolve();
      synth.speak(u);
    });
  }

  /* Habla un texto con el acento indicado. Devuelve una promesa.
     Si hay un proveedor de voz IA configurado (⚙️), lo usa;
     ante cualquier error hace fallback a la voz del navegador. */
  let lastSpeak: Promise<unknown> = Promise.resolve();   // promesa del audio en curso

  function speak(text: string, lang: Accent = 'en-US', rate = 0.92) {
    let p: Promise<unknown>;
    if (AIVoice.enabled()) {
      if (synth) synth.cancel();
      p = AIVoice.speak(text, lang).catch((err: any) => {
        console.warn('[AIVoice] fallback a voz del navegador:', err.message || err);
        return speakLocal(text, lang, rate);
      });
    } else {
      p = speakLocal(text, lang, rate);
    }
    lastSpeak = p;
    return p;
  }

  /* Espera a que termine el audio actual (resuelta al instante si no hay). */
  function wait() { return lastSpeak; }

  function stop() {
    if (synth) synth.cancel();
    AIVoice.stop();
  }

  /* ─────────── Reconocimiento de voz (Speaking) ─────────── */
  const SR: SRConstructor | undefined =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const supported = !!SR;
  let rec: SRInstance | null = null;

  /* ── Permiso de micrófono: se pide UNA sola vez ──
     webkitSpeechRecognition puede volver a mostrar el aviso del navegador
     en cada start() si el permiso del origen no quedó como "concedido".
     Pedirlo una única vez con getUserMedia fija ese estado (elige
     "Permitir siempre") y el navegador lo recuerda: las siguientes
     grabaciones ya no preguntan. Si falla (denegado, sin mic, e2e),
     listen() sigue su curso y la UI ya ofrece el teclado alternativo. */
  let micAsked = false;
  async function ensureMicPermission(): Promise<void> {
    if (micAsked || !navigator.mediaDevices?.getUserMedia) return;
    micAsked = true;
    try {
      const st = await navigator.permissions?.query?.(
        { name: 'microphone' as PermissionName });
      if (st?.state === 'granted') return;     // ya concedido: no molestar
    } catch { /* Permissions API no disponible (Safari viejo) */ }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(t => t.stop()); // solo queríamos el permiso
    } catch { /* denegado o sin micro: rec.start() reportará el error */ }
  }

  /* Escucha una frase del jugador. Devuelve promesa con el texto oído. */
  function listen(lang: Accent = 'en-US'): Promise<string[]> {
    return ensureMicPermission().then(() => new Promise<string[]>((resolve, reject) => {
      if (!SR) return reject(new Error('unsupported'));
      try { if (rec) rec.abort(); } catch { /* ya estaba parado */ }
      rec = new SR();
      rec.lang = lang;
      rec.interimResults = false;
      rec.maxAlternatives = 4;
      let settled = false;

      rec.onresult = (ev: SRResultEvent) => {
        settled = true;
        const alts: string[] = [];
        const res = ev.results[0];
        for (let i = 0; i < res.length; i++) alts.push(res[i].transcript);
        resolve(alts);
      };
      rec.onerror = (ev: SRErrorEvent) => { if (!settled) { settled = true; reject(new Error(ev.error)); } };
      rec.onend = () => { if (!settled) { settled = true; reject(new Error('no-speech')); } };
      rec.start();
    }));
  }

  function stopListening() { try { if (rec) rec.stop(); } catch { /* ya estaba parado */ } }

  /* Coincidencia difusa: extraída a engine/scoring.ts (Fase 3, funciones
     puras con unit tests). Se re-exporta aquí para conservar la API
     Speech.evaluate / Speech.hasKeywords que usan ui.ts y la suite e2e. */
  return { speak, wait, stop, listen, stopListening, evaluate, hasKeywords, supported };
})();

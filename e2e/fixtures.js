// @ts-check
/* Fixtures Fase 0 — mocks deterministas de la Web Speech API.
   IMPORTANTE: speech.js captura `window.speechSynthesis` y
   `window.SpeechRecognition || window.webkitSpeechRecognition` AL CARGAR,
   por eso los mocks se inyectan con addInitScript (corre antes que los <script>). */
const base = require('@playwright/test');

/** Se inyecta en la página antes de cargar los scripts del juego. */
function speechMocks() {
  // ---- TTS: speechSynthesis determinista (resuelve onend en un microtick)
  const utterances = [];
  window.__ttsLog = utterances;                 // inspección desde los tests
  const synthMock = {
    speaking: false,
    cancel() {},
    getVoices() { return []; },
    onvoiceschanged: null,
    speak(u) {
      utterances.push({ text: u.text, lang: u.lang, rate: u.rate });
      setTimeout(() => { if (u.onend) u.onend({}); }, 0);
    },
    pause() {}, resume() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synthMock, configurable: true });
  window.SpeechSynthesisUtterance = class {
    constructor(text) { this.text = text; this.lang = ''; this.rate = 1; this.pitch = 1;
      this.voice = null; this.onend = null; this.onerror = null; }
  };

  // ---- ASR: SpeechRecognition controlado por window.__mockASR
  //   __mockASR = ['transcript 1', 'alt 2']  → onresult con esas alternativas
  //   __mockASR = null / undefined           → onerror 'no-speech'
  window.__mockASR = null;
  window.__asrLangs = [];
  class MockSR {
    constructor() { this.lang = ''; this.interimResults = false; this.maxAlternatives = 1;
      this.onresult = null; this.onerror = null; this.onend = null; }
    start() {
      window.__asrLangs.push(this.lang);
      setTimeout(() => {
        const alts = window.__mockASR;
        if (Array.isArray(alts) && alts.length) {
          const res = alts.map(t => ({ transcript: t }));
          res.isFinal = true;
          if (this.onresult) this.onresult({ results: [res] });
        } else if (this.onerror) {
          this.onerror({ error: 'no-speech' });
        }
        if (this.onend) this.onend({});
      }, 0);
    }
    stop() {} abort() {}
  }
  window.SpeechRecognition = MockSR;
  window.webkitSpeechRecognition = MockSR;
}

const test = base.test.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(speechMocks);
    await use(page);
  },
});

module.exports = { test, expect: base.expect };

/* ══════════════════════════════════════════════════════════════
   speech.js — Motor de voz
   · TTS (listening) con distintos acentos: en-US, en-GB, en-AU, en-IN
   · Reconocimiento de voz (speaking) con coincidencia difusa
   ══════════════════════════════════════════════════════════════ */

const Speech = (() => {
  const synth = window.speechSynthesis;
  let voices = [];

  function loadVoices() {
    voices = synth ? synth.getVoices() : [];
  }
  if (synth) {
    loadVoices();
    synth.onvoiceschanged = loadVoices;
  }

  /* Busca la mejor voz para un acento.
     Prioriza voces locales de alta calidad de macOS/Chrome. */
  const PREFERRED = {
    'en-US': ['Samantha', 'Google US English', 'Alex', 'Ava'],
    'en-GB': ['Daniel', 'Google UK English Male', 'Google UK English Female', 'Serena', 'Kate'],
    'en-AU': ['Karen', 'Lee', 'Google English (Australia)', 'Catherine'],
    'en-IN': ['Rishi', 'Veena', 'Google English (India)', 'Isha'],
  };

  function pickVoice(lang) {
    if (!voices.length) loadVoices();
    const prefs = PREFERRED[lang] || [];
    for (const name of prefs) {
      const v = voices.find(v => v.name.includes(name));
      if (v) return v;
    }
    // Coincidencia exacta de lang → cualquier voz de esa región
    let v = voices.find(v => v.lang.replace('_', '-') === lang);
    if (v) return v;
    // Fallback: cualquier inglés
    return voices.find(v => v.lang.startsWith('en')) || null;
  }

  /* TTS local del navegador */
  function speakLocal(text, lang = 'en-US', rate = 0.92) {
    return new Promise(resolve => {
      if (!synth) return resolve();
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const voice = pickVoice(lang);
      if (voice) u.voice = voice;
      u.lang = lang;
      u.rate = rate;
      u.pitch = 1;
      u.onend = resolve;
      u.onerror = resolve;
      synth.speak(u);
    });
  }

  /* Habla un texto con el acento indicado. Devuelve una promesa.
     Si hay un proveedor de voz IA configurado (⚙️), lo usa;
     ante cualquier error hace fallback a la voz del navegador. */
  let lastSpeak = Promise.resolve();   // promesa del audio en curso

  function speak(text, lang = 'en-US', rate = 0.92) {
    let p;
    if (window.AIVoice && AIVoice.enabled()) {
      if (synth) synth.cancel();
      p = AIVoice.speak(text, lang).catch(err => {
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
    if (window.AIVoice) AIVoice.stop();
  }

  /* ─────────── Reconocimiento de voz (Speaking) ─────────── */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const supported = !!SR;
  let rec = null;

  /* Escucha una frase del jugador. Devuelve promesa con el texto oído. */
  function listen(lang = 'en-US') {
    return new Promise((resolve, reject) => {
      if (!SR) return reject(new Error('unsupported'));
      try { if (rec) rec.abort(); } catch (e) {}
      rec = new SR();
      rec.lang = lang;
      rec.interimResults = false;
      rec.maxAlternatives = 4;
      let settled = false;

      rec.onresult = (ev) => {
        settled = true;
        const alts = [];
        const res = ev.results[0];
        for (let i = 0; i < res.length; i++) alts.push(res[i].transcript);
        resolve(alts);
      };
      rec.onerror = (ev) => { if (!settled) { settled = true; reject(new Error(ev.error)); } };
      rec.onend = () => { if (!settled) { settled = true; reject(new Error('no-speech')); } };
      rec.start();
    });
  }

  function stopListening() { try { if (rec) rec.stop(); } catch (e) {} }

  /* ─────────── Coincidencia difusa ─────────── */
  const FILLER = new Set(['a', 'an', 'the', 'uh', 'um', 'please']);

  function normalize(s) {
    return s.toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/[^a-z0-9' ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Contracciones comunes → forma expandida, para que "I'm" == "I am"
  const CONTRACTIONS = {
    "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are',
    "it's": 'it is', "that's": 'that is', "there's": 'there is', "he's": 'he is',
    "she's": 'she is', "i'd": 'i would', "you'd": 'you would', "i'll": 'i will',
    "we'll": 'we will', "you'll": 'you will', "can't": 'cannot', "won't": 'will not',
    "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not',
    "aren't": 'are not', "wasn't": 'was not', "couldn't": 'could not',
    "wouldn't": 'would not', "shouldn't": 'should not', "i've": 'i have',
    "we've": 'we have', "you've": 'you have', "haven't": 'have not', "hasn't": 'has not',
    "let's": 'let us', "what's": 'what is', "where's": 'where is', "how's": 'how is',
  };

  function expand(s) {
    return normalize(s).split(' ')
      .map(w => CONTRACTIONS[w] || w)
      .join(' ');
  }

  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
    for (let j = 0; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        d[i][j] = Math.min(
          d[i - 1][j] + 1, d[i][j - 1] + 1,
          d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }

  function wordsMatch(a, b) {
    if (a === b) return true;
    if (a.length >= 4 && b.length >= 4) {
      return levenshtein(a, b) <= (a.length >= 7 ? 2 : 1);
    }
    return false;
  }

  /* Puntúa qué tan parecido es lo dicho vs. lo esperado (0..1) */
  function score(heard, expected) {
    const h = expand(heard).split(' ').filter(w => w && !FILLER.has(w));
    const e = expand(expected).split(' ').filter(w => w && !FILLER.has(w));
    if (!e.length) return 0;
    const used = new Array(h.length).fill(false);
    let hits = 0;
    for (const ew of e) {
      const idx = h.findIndex((hw, i) => !used[i] && wordsMatch(hw, ew));
      if (idx !== -1) { used[idx] = true; hits++; }
    }
    return hits / e.length;
  }

  /* Evalúa varias alternativas del reconocedor contra una o más frases válidas */
  function evaluate(alternatives, expectedList) {
    let best = { score: 0, heard: alternatives[0] || '', expected: expectedList[0] };
    for (const alt of alternatives) {
      for (const exp of expectedList) {
        const s = score(alt, exp);
        if (s > best.score) best = { score: s, heard: alt, expected: exp };
      }
    }
    return best;
  }

  /* Comprueba si lo dicho contiene ciertas palabras clave (respuesta libre) */
  function hasKeywords(alternatives, keywords, needed = 1) {
    for (const alt of alternatives) {
      const words = expand(alt).split(' ');
      let count = 0;
      for (const kw of keywords) {
        const kwWords = expand(kw).split(' ');
        const ok = kwWords.every(k => words.some(w => wordsMatch(w, k)));
        if (ok) count++;
      }
      if (count >= needed) return true;
    }
    return false;
  }

  return { speak, wait, stop, listen, stopListening, evaluate, hasKeywords, supported };
})();

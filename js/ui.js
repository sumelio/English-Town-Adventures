/* ══════════════════════════════════════════════════════════════
   ui.js — HUD, progreso, diálogos y motor de ejercicios
   ══════════════════════════════════════════════════════════════ */

const $ = id => document.getElementById(id);

/* ─────────── Estado del jugador (persistente) ─────────── */
const State = {
  xp: 0, coins: 0, streak: 0, hearts: 5, gems: 0,
  done: {},          // misiones completadas
  badges: {},        // logros conseguidos
  chestsOpened: 0, huntsDone: 0, gymCount: 0, quizCount: 0,
  load() {
    try {
      const s = JSON.parse(localStorage.getItem('eta-save') || '{}');
      Object.assign(this, s);
      if (this.hearts <= 0) this.hearts = 5;
    } catch (e) {}
  },
  save() {
    localStorage.setItem('eta-save', JSON.stringify({
      xp: this.xp, coins: this.coins, streak: this.streak,
      hearts: this.hearts, gems: this.gems, done: this.done,
      badges: this.badges, chestsOpened: this.chestsOpened,
      huntsDone: this.huntsDone, gymCount: this.gymCount,
      quizCount: this.quizCount,
    }));
  },
  get level() { return Math.floor(this.xp / 100) + 1; },
  get rank() { return RANKS[Math.min(this.level - 1, RANKS.length - 1)]; },
};

/* ─────────── Sonidos (WebAudio, sin archivos) ─────────── */
const Sfx = (() => {
  let ctx = null;
  function beep(freq, dur, type = 'sine', vol = .18, when = 0) {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime + when);
    g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + when + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + when); o.stop(ctx.currentTime + when + dur);
  }
  return {
    ok()    { beep(660, .12); beep(880, .18, 'sine', .18, .11); },
    bad()   { beep(220, .25, 'sawtooth', .12); },
    coin()  { beep(988, .09); beep(1319, .18, 'sine', .16, .08); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => beep(f, .22, 'triangle', .2, i * .13)); },
    pop()   { beep(440, .06, 'square', .06); },
  };
})();

/* ─────────── HUD ─────────── */
function updateHUD(flash) {
  $('hud-level').textContent = State.level;
  $('hud-xp').textContent = State.xp;
  $('hud-streak').textContent = State.streak;
  $('hud-coins').textContent = State.coins;
  $('hud-gems').textContent = State.gems;
  $('hud-hearts').textContent = State.hearts;
  if (flash) {
    const el = $(flash); el.classList.remove('hud-flash');
    void el.offsetWidth; el.classList.add('hud-flash');
  }
  State.save();
}

function gainXP(n, screenX, screenY) {
  const before = State.level;
  State.xp += n; updateHUD('hud-xp');
  const f = document.createElement('div');
  f.className = 'float-xp'; f.textContent = `+${n} XP`;
  f.style.left = (screenX ?? window.innerWidth / 2) + 'px';
  f.style.top = (screenY ?? window.innerHeight / 2) + 'px';
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 1300);
  if (State.level > before) onLevelUp(State.level);
}

/* ─────────── Subida de nivel: rangos y recompensas crecientes ─────────── */
function showBanner(title, sub = '') {
  const d = document.createElement('div');
  d.className = 'levelup-banner';
  d.style.top = (16 + document.querySelectorAll('.levelup-banner').length * 13) + '%';
  d.innerHTML = `<div class="lb-title">${title}</div>` +
    (sub ? `<div class="lb-sub">${sub}</div>` : '');
  document.body.appendChild(d);
  setTimeout(() => d.classList.add('out'), 2700);
  setTimeout(() => d.remove(), 3300);
}

function onLevelUp(lv) {
  const coins = lv * 10;               // la recompensa crece con el nivel
  State.coins += coins;
  let extra = '';
  if (lv % 3 === 0) { State.gems++; extra = ' · +1 💎'; updateHUD('hud-gems'); }
  updateHUD('hud-coins');
  Sfx.fanfare();
  showBanner(`🏅 ¡NIVEL ${lv}! — ${State.rank}`, `+${coins} 🪙${extra}`);
  checkBadges();
}

/* ─────────── Logros / insignias ─────────── */
function awardBadge(id) {
  if (State.badges[id]) return;
  const b = BADGES.find(x => x.id === id);
  if (!b) return;
  State.badges[id] = true; State.save();
  Sfx.fanfare();
  showBanner(`${b.emoji} ¡LOGRO! — ${b.name}`, b.desc);
}

function checkBadges() {
  const s = State;
  if (Object.keys(s.done).length >= 1) awardBadge('first-quest');
  if (s.streak >= 5) awardBadge('streak-5');
  if (s.streak >= 10) awardBadge('streak-10');
  if (s.huntsDone >= 1) awardBadge('detective');
  if (s.chestsOpened >= 3) awardBadge('treasure-3');
  if (s.gems >= 1) awardBadge('first-gem');
  if (s.gymCount >= 3) awardBadge('gym-3');
  if (s.quizCount >= 3) awardBadge('quiz-3');
  if (s.level >= 5) awardBadge('level-5');
  if (s.coins >= 200) awardBadge('rich-200');
  if (QUESTS.filter(q => !q.repeatable).every(q => s.done[q.id])) awardBadge('legend');
}

function loseHeart() {
  State.hearts = Math.max(0, State.hearts - 1);
  State.streak = 0;
  updateHUD('hud-hearts'); Sfx.bad();
  if (State.hearts === 0) {
    $('gameover-overlay').classList.remove('hidden');
    return false;
  }
  return true;
}

/* ─────────── Libro de misiones ─────────── */
function questAvailable(q) {
  return !State.done[q.id] && (!q.requires || State.done[q.requires]);
}

function renderQuestLog() {
  const box = $('quest-list'); box.innerHTML = '';
  for (const q of QUESTS) {
    const done = !!State.done[q.id];
    const avail = questAvailable(q);
    const div = document.createElement('div');
    div.className = 'quest-item ' + (done ? 'done' : avail ? 'active' : '');
    div.innerHTML = `
      <span class="qi-check">${done ? '✅' : avail ? '⭐' : '🔒'}</span>
      <div><div class="qi-title">${q.title}</div>
      <div class="qi-sub">${q.titleEs}${avail && !done ? ' — habla con ' + NPCS[q.npc].name : ''}</div></div>
      <span class="qi-xp">+${q.xp} XP${q.gem ? '<br>+' + q.gem + ' 💎' : ''}</span>`;
    box.appendChild(div);
  }
  // Logros / insignias
  const h = document.createElement('h3');
  h.className = 'badges-title';
  h.textContent = `🏆 Logros (${Object.keys(State.badges).length}/${BADGES.length})`;
  box.appendChild(h);
  const grid = document.createElement('div');
  grid.className = 'badges-grid';
  for (const b of BADGES) {
    const got = !!State.badges[b.id];
    const d = document.createElement('div');
    d.className = 'badge' + (got ? ' got' : '');
    d.title = got ? `${b.name} — ${b.desc}` : b.desc;
    d.innerHTML = `<span class="badge-emoji">${got ? b.emoji : '🔒'}</span>
      <span class="badge-name">${got ? b.name : '???'}</span>`;
    grid.appendChild(d);
  }
  box.appendChild(grid);
}

/* ══════════════════════════════════════════════════════════════
   MOTOR DE DIÁLOGOS / EJERCICIOS
   ══════════════════════════════════════════════════════════════ */
const Dialog = {
  quest: null, stepIndex: 0, open: false,
  lastText: '', lastAccent: 'en-US', speakTries: 0,
  progress: {},   // paso guardado por misión (para reanudar)

  start(quest) {
    this.quest = quest; this.open = true;
    this.fails = 0;   // fallos de la sesión (para la ronda perfecta del Quiz Show)
    this.stepIndex = this.progress[quest.id] || 0;
    $('dialog-overlay').classList.remove('hidden');
    $('quest-banner').classList.remove('hidden');
    $('quest-banner-title').textContent = quest.title;
    this.renderStep();
  },

  close() {
    this.open = false;
    Speech.stop(); Speech.stopListening();
    $('dialog-overlay').classList.add('hidden');
    if (!this.quest || State.done[this.quest?.id]) $('quest-banner').classList.add('hidden');
  },

  step() { return this.quest.steps[this.stepIndex]; },

  npcFor(step) { return NPCS[step.speaker || this.quest.npc]; },

  /* Encabezado + línea del NPC */
  setNpcLine(step, { hide = false } = {}) {
    const npc = this.npcFor(step);
    const accent = step.accent || npc.accent;
    $('npc-badge').textContent = npc.name;
    $('npc-badge').style.background = npc.color;
    $('npc-accent').textContent = `${npc.flag} ${npc.label}`;

    const raw = step.npcText || step.audioText || '';
    this.lastText = raw.replace(/<\/?v>/g, '');
    this.lastAccent = accent;

    if (hide) {
      $('npc-text').innerHTML = '<i style="color:#999">🎧 Escucha con atención… (texto oculto — usa 🔊 para repetir)</i>';
    } else {
      // <v>palabra</v> → vocabulario subrayado
      $('npc-text').innerHTML = raw.replace(/<v>(.+?)<\/v>/g, '<span class="vocab-word">$1</span>');
    }
    if (raw) this.speakLine();
  },

  async speakLine() {
    const btn = $('btn-replay');
    btn.classList.add('speaking');
    await Speech.speak(this.lastText, this.lastAccent);
    btn.classList.remove('speaking');
  },

  feedback(ok, msg, sub = '') {
    const fb = $('dialog-feedback');
    fb.className = ok ? 'ok' : 'bad';
    fb.innerHTML = (ok ? '✅ ' : '❌ ') + msg + (sub ? `<span class="fb-sub">${sub}</span>` : '');
    fb.classList.remove('hidden');
    ok ? Sfx.ok() : Sfx.bad();
  },
  clearFeedback() { $('dialog-feedback').classList.add('hidden'); },

  next() {
    this.clearFeedback();
    this.stepIndex++;
    this.progress[this.quest.id] = this.stepIndex;
    if (this.stepIndex >= this.quest.steps.length) this.completeQuest();
    else this.renderStep();
  },

  /* Acierto: muestra la explicación y espera a que el jugador pulse
     CONTINUAR ▶ (sin auto-avance: hay tiempo de sobra para leer y
     el audio nunca se corta a mitad).
     - explain: texto explicativo del paso.
     - answer:  respuesta correcta a destacar (si se pasa, la explicación
       se muestra como bloque "💡 ¿Por qué es la respuesta correcta?"). */
  onCorrect(explain, answer) {
    State.streak++;
    const bonus = State.streak >= 3 ? 2 : 0;
    gainXP(5 + bonus);
    // Bonus sorpresa aleatorio (recompensa variable e impredecible)
    let surprise = '';
    const r = Math.random();
    if (r < .03) {
      State.gems++; updateHUD('hud-gems');
      surprise = '<br>💎 <b>¡GEMA SORPRESA!</b>';
      Sfx.fanfare();
    } else if (r < .18) {
      const c = 3 + Math.floor(Math.random() * 6);
      State.coins += c; updateHUD('hud-coins');
      surprise = `<br>🎲 ¡Bonus sorpresa! +${c} 🪙`;
      Sfx.coin();
    }
    updateHUD('hud-streak');

    let html = '✅ ' +
      (State.streak >= 3 ? `¡Correcto! 🔥 Racha x${State.streak}` : '¡Correcto!') +
      surprise;
    if (answer !== undefined) {
      html += `<div class="fb-answer">✔ Respuesta correcta: <b>${answer}</b></div>`;
      if (explain) {
        html += `<div class="fb-why"><span class="fb-why-title">💡 ¿Por qué es la respuesta correcta?</span>${explain}</div>`;
      }
    } else if (explain) {
      html += `<span class="fb-sub">${explain}</span>`;
    }
    html += `<button class="btn btn-green fb-continue" id="btn-continue-fb">CONTINUAR ▶</button>`;

    const fb = $('dialog-feedback');
    fb.className = 'ok';
    fb.innerHTML = html;
    fb.classList.remove('hidden');
    Sfx.ok();
    checkBadges();

    const q = this.quest, idx = this.stepIndex;
    $('btn-continue-fb').onclick = () => {
      if (!this.open || this.quest !== q || this.stepIndex !== idx) return;
      Sfx.pop();
      this.next();
    };
  },

  /* ─────────── Render por tipo de paso ─────────── */
  renderStep() {
    this.clearFeedback();
    this.speakTries = 0;
    const step = this.step();
    const area = $('exercise-area'); area.innerHTML = '';

    switch (step.type) {
      case 'info': {
        this.setNpcLine(step);
        if (step.translationHint) area.innerHTML = `<div class="ex-instruction">${step.translationHint}</div>`;
        const b = document.createElement('button');
        b.className = 'btn btn-green'; b.textContent = 'Continuar';
        b.onclick = () => { Sfx.pop(); this.next(); };
        area.appendChild(b);
        break;
      }

      case 'vocab': {
        // Mantiene visible la frase anterior con la palabra subrayada
        if (step.npcText) this.setNpcLine(step);
        this.renderOptions(area, step, `🧠 VOCABULARIO EN CONTEXTO — "${step.word}"`, step.question);
        break;
      }

      case 'choice': {
        if (step.npcText) this.setNpcLine(step);
        this.renderOptions(area, step, step.label || '💬 ELIGE TU RESPUESTA', step.question);
        break;
      }

      case 'listen': {
        this.setNpcLine(step, { hide: true });
        this.renderOptions(area, step, '🎧 COMPRENSIÓN AUDITIVA', step.question, () => {
          // al acertar, revela la transcripción
          $('npc-text').textContent = this.lastText;
        });
        break;
      }

      case 'find': {
        this.setNpcLine(step);
        const inst = document.createElement('div');
        inst.className = 'ex-instruction';
        inst.textContent = '🔍 BÚSQUEDA — ' + step.prompt;
        area.appendChild(inst);
        const hunting = Hunt.active && Hunt.active.questId === this.quest.id;
        const list = document.createElement('div');
        list.className = 'find-list';
        for (const it of step.items) {
          const found = hunting && Hunt.active.items.find(x => x.id === it.id)?.found;
          const row = document.createElement('div');
          row.className = 'find-item' + (found ? ' found' : '');
          row.innerHTML = `<span class="fi-emoji">${it.emoji}</span> ${it.name}${found ? ' ✔' : ''}`;
          list.appendChild(row);
        }
        area.appendChild(list);
        const b = document.createElement('button');
        b.className = 'btn btn-green';
        b.textContent = hunting ? '🔍 Seguir buscando' : '🔍 ¡A buscar!';
        b.onclick = () => {
          Sfx.pop();
          if (!hunting) Hunt.start(this.quest, step, this.stepIndex);
          this.close();
        };
        area.appendChild(b);
        break;
      }

      case 'speak':      this.renderSpeak(area, step); break;
      case 'speak-free': this.renderSpeakFree(area, step); break;
      case 'colloc':     this.renderColloc(area, step); break;
    }
  },

  /* ─────────── COLLOCATIONS: completar la combinación natural ─────────── */
  renderColloc(area, step) {
    if (step.npcText) this.setNpcLine(step);
    const inst = document.createElement('div');
    inst.className = 'ex-instruction';
    inst.textContent = '🧩 COLLOCATION — elige la palabra que combina naturalmente';
    area.appendChild(inst);

    const sent = document.createElement('p');
    sent.className = 'colloc-sentence';
    const [before, after] = step.s.split('___');
    sent.append(before);
    const gap = document.createElement('span');
    gap.className = 'colloc-gap'; gap.textContent = '______';
    sent.appendChild(gap);
    sent.append(after ?? '');
    area.appendChild(sent);

    const words = [...step.w].sort(() => Math.random() - .5);
    const row = document.createElement('div');
    row.className = 'colloc-words';
    for (const word of words) {
      const b = document.createElement('button');
      b.className = 'option-btn colloc-word'; b.textContent = word;
      b.onclick = () => {
        if (word === step.ok) {
          [...row.querySelectorAll('button')].forEach(x => x.disabled = true);
          b.classList.add('correct');
          gap.textContent = step.ok; gap.classList.add('filled');
          Speech.speak(step.s.replace('___', step.ok), this.lastAccent);
          this.onCorrect(step.explain, step.s.replace('___', step.ok));
        } else {
          b.classList.add('wrong'); b.disabled = true;
          this.feedback(false, 'Esa combinación no suena natural en inglés… pierdes un ❤️.');
          if (!loseHeart()) this.close();
        }
      };
      row.appendChild(b);
    }
    area.appendChild(row);
  },

  renderOptions(area, step, label, question, onReveal) {
    const inst = document.createElement('div');
    inst.className = 'ex-instruction'; inst.textContent = label;
    area.appendChild(inst);
    if (question) {
      const p = document.createElement('p');
      p.style.fontWeight = '700'; p.textContent = question;
      area.appendChild(p);
    }
    const opts = [...step.options].sort(() => Math.random() - .5);
    for (const opt of opts) {
      const b = document.createElement('button');
      b.className = 'option-btn'; b.textContent = opt.t;
      b.onclick = () => {
        if (opt.ok) {
          [...area.querySelectorAll('.option-btn')].forEach(x => x.disabled = true);
          b.classList.add('correct');
          if (onReveal) onReveal();
          this.onCorrect(step.explain, opt.t);
        } else {
          b.classList.add('wrong'); b.disabled = true;
          this.fails++;
          this.feedback(false, 'No exactamente… pierdes un ❤️. ¡Inténtalo de nuevo!');
          if (!loseHeart()) this.close();
        }
      };
      area.appendChild(b);
    }
  },

  /* ─────────── SPEAKING: repetir frase ─────────── */
  renderSpeak(area, step) {
    if (step.npcText) this.setNpcLine(step);
    area.innerHTML = `
      <div class="ex-instruction">🎤 SPEAKING — ${step.prompt}</div>
      <div class="say-this">"${step.say}"
        <button class="hud-btn" id="btn-hear-model" title="Escuchar modelo" style="font-size:14px">🔊</button>
      </div>
      <div class="mic-zone">
        <button id="btn-mic" title="Mantén y habla">🎤</button>
        <div class="heard-text" id="heard-text">${Speech.supported ? 'Toca el micrófono y di la frase' : 'Micrófono no disponible — escribe la frase'}</div>
      </div>
      <div class="speak-alt" id="speak-alt"></div>`;
    if (step.hint) area.insertAdjacentHTML('beforeend', `<div class="speak-alt">💡 ${step.hint}</div>`);

    $('btn-hear-model').onclick = () => Speech.speak(step.say, this.lastAccent);

    const finish = () => this.onCorrect('¡Excelente pronunciación! 🗣️');

    if (!Speech.supported) { this.typingFallback(area, step.expected, finish); return; }

    $('btn-mic').onclick = async () => {
      const mic = $('btn-mic'), heard = $('heard-text');
      mic.classList.add('listening'); heard.textContent = 'Escuchando… habla ahora';
      try {
        const alts = await Speech.listen(this.lastAccent);
        mic.classList.remove('listening');
        const res = Speech.evaluate(alts, step.expected);
        heard.textContent = `Te escuché: "${res.heard}"`;
        if (res.score >= 0.65) return finish();
        this.speakTries++;
        this.feedback(false, this.speakTries >= 3 ? 'Casi…' : 'Casi… inténtalo otra vez, más despacio.',
          `Coincidencia: ${Math.round(res.score * 100)}%`);
        if (this.speakTries >= 2) this.offerAlternatives(area, step.expected, finish);
      } catch (err) {
        mic.classList.remove('listening');
        heard.textContent = err.message === 'not-allowed'
          ? '⚠️ Permite el acceso al micrófono en el navegador'
          : 'No te escuché bien… inténtalo de nuevo';
        this.speakTries++;
        if (this.speakTries >= 2) this.offerAlternatives(area, step.expected, finish);
      }
    };
  },

  /* ─────────── SPEAKING libre con palabras clave ─────────── */
  renderSpeakFree(area, step) {
    if (step.npcText) this.setNpcLine(step);
    area.innerHTML = `
      <div class="ex-instruction">${step.prompt}</div>
      <div class="mic-zone">
        <button id="btn-mic">🎤</button>
        <div class="heard-text" id="heard-text">${Speech.supported ? 'Responde con tus propias palabras' : 'Micrófono no disponible — escribe tu respuesta'}</div>
      </div>
      <div class="speak-alt">Ejemplo: ${step.sample}</div>`;

    const finish = () => this.onCorrect('¡Gran respuesta! Expresarte libremente es puro nivel B2. 💪');
    const kw = step.keywords, needed = step.needed || 1;

    if (!Speech.supported) {
      this.typingFallback(area, null, finish, txt => Speech.hasKeywords([txt], kw, needed));
      return;
    }
    $('btn-mic').onclick = async () => {
      const mic = $('btn-mic'), heard = $('heard-text');
      mic.classList.add('listening'); heard.textContent = 'Escuchando… habla ahora';
      try {
        const alts = await Speech.listen(this.lastAccent);
        mic.classList.remove('listening');
        heard.textContent = `Te escuché: "${alts[0]}"`;
        if (Speech.hasKeywords(alts, kw, needed)) return finish();
        this.speakTries++;
        this.feedback(false, 'Mmm, intenta usar vocabulario del tema.', `Ideas: ${kw.slice(0, 5).join(', ')}…`);
        if (this.speakTries >= 2) this.offerAlternatives(area, null, finish, txt => Speech.hasKeywords([txt], kw, needed));
      } catch (err) {
        mic.classList.remove('listening');
        heard.textContent = 'No te escuché bien… inténtalo de nuevo';
        this.speakTries++;
        if (this.speakTries >= 2) this.offerAlternatives(area, null, finish, txt => Speech.hasKeywords([txt], kw, needed));
      }
    };
  },

  /* Tras varios intentos: escribir en vez de hablar (pierde 1 ❤️) */
  offerAlternatives(area, expected, finish, validator) {
    if ($('alt-offered')) return;
    const alt = $('speak-alt') || area;
    const div = document.createElement('div');
    div.id = 'alt-offered'; div.className = 'speak-alt';
    div.innerHTML = `¿Problemas con el micro? <button id="btn-type-instead">Escribir la respuesta (-1 ❤️)</button>`;
    alt.appendChild(div);
    $('btn-type-instead').onclick = () => {
      if (!loseHeart()) return this.close();
      div.remove();
      this.typingFallback(area, expected, finish, validator);
    };
  },

  typingFallback(area, expected, finish, validator) {
    if ($('type-answer-input')) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <input class="type-answer" id="type-answer-input" placeholder="Escribe tu respuesta en inglés…" autocomplete="off">
      <button class="btn btn-blue" id="btn-check-typed" style="margin-top:8px">Comprobar</button>`;
    area.appendChild(wrap);
    const check = () => {
      const txt = $('type-answer-input').value.trim();
      if (!txt) return;
      const ok = validator ? validator(txt)
        : Speech.evaluate([txt], expected).score >= 0.7;
      if (ok) finish();
      else {
        this.feedback(false, 'Revisa la frase e inténtalo de nuevo.');
        if (!loseHeart()) this.close();
      }
    };
    $('btn-check-typed').onclick = check;
    $('type-answer-input').onkeydown = e => { if (e.key === 'Enter') check(); };
    $('type-answer-input').focus();
  },

  /* ─────────── Misión completada ─────────── */
  completeQuest() {
    const q = this.quest;
    delete this.progress[q.id];
    if (!q.repeatable) State.done[q.id] = true;
    State.coins += q.coins;
    let gemTxt = '';
    if (q.gem) {
      State.gems += q.gem; updateHUD('hud-gems');
      gemTxt = ` &nbsp;·&nbsp; +${q.gem} 💎`;
    }
    // Botín extra aleatorio (~30%) — nunca sabes cuándo toca
    let loot = '';
    if (!q.repeatable && Math.random() < .3) {
      const c = 10 + Math.floor(Math.random() * 21);
      State.coins += c;
      loot = `<br>🎲 <b>¡Botín extra!</b> +${c} 🪙`;
    }
    if (q.id === 'colloc-gym') State.gymCount++;
    if (q.id === 'quiz-show') State.quizCount++;
    // Ronda perfecta del Quiz Show (0 fallos): gema extra 💎
    let perfect = '';
    if (q.id === 'quiz-show' && this.fails === 0) {
      State.gems++; updateHUD('hud-gems');
      perfect = '<br>🌟 <b>¡RONDA PERFECTA!</b> +1 💎';
    }
    gainXP(q.xp);
    updateHUD('hud-coins');
    Sfx.fanfare();
    this.close();
    $('quest-banner').classList.add('hidden');
    checkBadges();

    if (q.repeatable) {
      // La próxima sesión trae contenido nuevo
      if (q.id === 'colloc-gym') this.gymQuest = null;
      if (q.id === 'quiz-show') this.quizQuest = null;
      $('reward-title').textContent = `${q.title} — Well done!`;
      $('reward-detail').innerHTML =
        `+${q.xp} XP &nbsp;·&nbsp; +${q.coins} 🪙 &nbsp;·&nbsp; Nivel ${State.level}` +
        perfect + '<br><br>' +
        (q.id === 'quiz-show'
          ? '📺 Las preguntas cambian en cada ronda — vuelve cuando quieras (📺 o hablando con Amara).'
          : '💪 Puedes volver a entrenar cuando quieras (💪 o hablando con Duo).');
      $('reward-overlay').classList.remove('hidden');
      return;
    }

    $('reward-title').textContent = `${q.title} — Complete!`;
    const all = QUESTS.every(x => State.done[x.id]);
    $('reward-detail').innerHTML =
      `+${q.xp} XP &nbsp;·&nbsp; +${q.coins} 🪙${gemTxt} &nbsp;·&nbsp; Nivel ${State.level} (${State.rank})` +
      loot +
      (all ? '<br><br>🏆 <b>¡AVENTURA COMPLETADA!</b><br>Dominaste 4 acentos y hablaste inglés B2 real.'
           : '<br><br>📜 Nueva misión desbloqueada — revisa el mapa (⭐)');
    $('reward-overlay').classList.remove('hidden');
  },

  /* ══════════ COLLOCATION GYM (repetible) ══════════ */
  gymQuest: null,

  buildGymQuest() {
    const pick = [...COLLOCATIONS].sort(() => Math.random() - .5).slice(0, 5);
    return {
      id: 'colloc-gym', npc: 'duo', repeatable: true,
      title: 'Collocation Gym 💪', titleEs: 'Gimnasio de collocations',
      xp: 15, coins: 10,
      steps: [
        {
          type: 'info',
          npcText: "Welcome to the Collocation Gym! Native speakers don't just use correct words — they use words that <v>go together</v>. Ready for 5 quick rounds?",
          translationHint: '💪 Las <b>collocations</b> son combinaciones naturales de palabras (make a decision, heavy rain…). Acierta las 5 para ganar +15 XP y +10 🪙. ¡Puedes entrenar las veces que quieras!',
        },
        ...pick.map(c => ({ type: 'colloc', ...c })),
      ],
    };
  },

  startGym() {
    if (this.open) return;
    // Reusar la sesión si quedó a medias (para no mezclar sets aleatorios)
    if (!this.gymQuest || !this.progress['colloc-gym']) this.gymQuest = this.buildGymQuest();
    this.start(this.gymQuest);
  },

  /* ══════════ GRAMMAR QUIZ SHOW 📺 (repetible, presenta AMARA) ══════════ */
  quizQuest: null,

  buildQuizQuest() {
    const pick = [...QUIZ_BANK].sort(() => Math.random() - .5).slice(0, 8);
    return {
      id: 'quiz-show', npc: 'amara', repeatable: true,
      title: 'Grammar Quiz Show 📺', titleEs: 'Concurso de gramática',
      xp: 25, coins: 20,
      steps: [
        {
          type: 'info',
          npcText: "Welcome to the Grammar Quiz Show! Eight questions, one champion — you? Answer them all to win the prize. And if you get a <v>perfect round</v>… there is a very special reward!",
          translationHint: '📺 8 preguntas al azar del examen B2 (collocations, comparativos, reported speech, modales, artículos, phrasal verbs…). Premio: <b>+25 XP y +20 🪙</b>. Ronda perfecta (sin fallos): <b>+1 💎</b>. ¡Concursa las veces que quieras!',
        },
        ...pick.map((c, i) => ({
          type: 'choice',
          label: `📺 QUIZ SHOW — Pregunta ${i + 1}/8`,
          question: c.q, options: c.options, explain: c.explain,
        })),
      ],
    };
  },

  startQuiz() {
    if (this.open) return;
    // Reusar la sesión si quedó a medias (mismas 8 preguntas)
    if (!this.quizQuest || !this.progress['quiz-show']) this.quizQuest = this.buildQuizQuest();
    this.start(this.quizQuest);
  },
};

/* ─────────── Eventos globales de UI ─────────── */
$('btn-replay').onclick = () => Dialog.speakLine();
$('btn-close-dialog').onclick = () => Dialog.close();
$('btn-quests').onclick = () => { renderQuestLog(); $('quest-log').classList.remove('hidden'); };
$('btn-gym').onclick = () => { Sfx.pop(); Dialog.startGym(); };
$('btn-quiz').onclick = () => { Sfx.pop(); Dialog.startQuiz(); };
$('btn-close-quests').onclick = () => $('quest-log').classList.add('hidden');
// ❓ Cómo jugar (accesible desde la portada y desde el HUD)
$('btn-help').onclick = () => { Sfx.pop(); $('help-overlay').classList.remove('hidden'); };
$('btn-help-start').onclick = () => $('help-overlay').classList.remove('hidden');
$('btn-close-help').onclick = () => { Sfx.pop(); $('help-overlay').classList.add('hidden'); };
$('btn-reward-ok').onclick = () => { $('reward-overlay').classList.add('hidden'); Sfx.coin(); };
$('btn-refill').onclick = () => {
  State.hearts = 5; State.save(); updateHUD('hud-hearts');
  $('gameover-overlay').classList.add('hidden');
};

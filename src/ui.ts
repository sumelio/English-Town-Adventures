/* ══════════════════════════════════════════════════════════════
   ui.ts — HUD, progreso, diálogos y motor de ejercicios
   ══════════════════════════════════════════════════════════════ */
import { Speech } from './speech';
import { NPCS, QUESTS, BADGES } from './data';
import {
  CORRECT_XP, levelFor, rankFor, streakBonus, levelUpReward,
  rollSurprise, rollLoot,
} from './engine/rewards';
import { earnedBadgeIds } from './engine/badges';
import {
  startPos, stepAt, advance, npcKeyFor, accentFor, lineFor,
  stripVocabTags, vocabHtml, wordInfoFor, isPerfectRound,
  buildGymQuest, buildQuizQuest,
} from './engine/dialogMachine';
import { gameStore, activeSaveKey, type PlayerSave } from './store/gameStore';
import { ui } from './store/uiStore';
import { dlg } from './store/dialogStore';
import type { Quest, Step, Accent } from './types';

export const $ = (id: string) => document.getElementById(id) as HTMLElement;

/* ─────────── Estado del jugador (persistente) ───────────
   Fase 3: la verdad vive en store/gameStore.ts (Zustand + persist,
   misma clave y forma en 'eta-save'). `State` queda como fachada
   mutable con getters/setters — la API que ya usan game.ts, los
   handlers de UI y la suite e2e (State.hearts = 2, State.done[id]…)
   sigue funcionando sin cambios. */
export const State = {
  get xp() { return gameStore.getState().xp; },
  set xp(v: number) { gameStore.setState({ xp: v }); },
  get coins() { return gameStore.getState().coins; },
  set coins(v: number) { gameStore.setState({ coins: v }); },
  get streak() { return gameStore.getState().streak; },
  set streak(v: number) { gameStore.setState({ streak: v }); },
  get hearts() { return gameStore.getState().hearts; },
  set hearts(v: number) { gameStore.setState({ hearts: v }); },
  get gems() { return gameStore.getState().gems; },
  set gems(v: number) { gameStore.setState({ gems: v }); },
  get done() { return gameStore.getState().done; },
  set done(v: Record<string, boolean>) { gameStore.setState({ done: v }); },
  get badges() { return gameStore.getState().badges; },
  set badges(v: Record<string, boolean>) { gameStore.setState({ badges: v }); },
  get chestsOpened() { return gameStore.getState().chestsOpened; },
  set chestsOpened(v: number) { gameStore.setState({ chestsOpened: v }); },
  get huntsDone() { return gameStore.getState().huntsDone; },
  set huntsDone(v: number) { gameStore.setState({ huntsDone: v }); },
  get gymCount() { return gameStore.getState().gymCount; },
  set gymCount(v: number) { gameStore.setState({ gymCount: v }); },
  get quizCount() { return gameStore.getState().quizCount; },
  set quizCount(v: number) { gameStore.setState({ quizCount: v }); },
  load() {
    try {
      const s = JSON.parse(localStorage.getItem(activeSaveKey()) || '{}') as Partial<PlayerSave>;
      gameStore.setState(s);
      if (this.hearts <= 0) this.hearts = 5;
    } catch { /* JSON corrupto → se queda el estado por defecto */ }
  },
  save() {
    // Las mutaciones internas de done/badges no pasan por setState:
    // esta escritura vacía fuerza al middleware persist a serializar.
    gameStore.setState(s => ({ ...s }));
  },
  get level() { return levelFor(this.xp); },
  get rank() { return rankFor(this.level); },
};

/* ─────────── Sonidos (WebAudio, sin archivos) ─────────── */
export const Sfx = (() => {
  let ctx: AudioContext | null = null;
  function beep(freq: number, dur: number, type: OscillatorType = 'sine', vol = .18, when = 0) {
    if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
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

/* ─────────── HUD ───────────
   Fase 4: los contadores los pinta React (HUD.tsx suscrito al
   gameStore). Aquí solo queda persistir (save() notifica al store,
   necesario tras mutaciones internas de done/badges) y pedir el
   destello del contador indicado. */
export function updateHUD(flash?: string) {
  State.save();
  if (flash) ui().flashHud(flash);
}

export function gainXP(n: number, screenX?: number, screenY?: number) {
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
export function showBanner(title: string, sub = '') {
  const d = document.createElement('div');
  d.className = 'levelup-banner';
  d.style.top = (16 + document.querySelectorAll('.levelup-banner').length * 13) + '%';
  d.innerHTML = `<div class="lb-title">${title}</div>` +
    (sub ? `<div class="lb-sub">${sub}</div>` : '');
  document.body.appendChild(d);
  setTimeout(() => d.classList.add('out'), 2700);
  setTimeout(() => d.remove(), 3300);
}

function onLevelUp(lv: number) {
  const reward = levelUpReward(lv);    // la recompensa crece con el nivel
  State.coins += reward.coins;
  let extra = '';
  if (reward.gem) { State.gems++; extra = ' · +1 💎'; updateHUD('hud-gems'); }
  updateHUD('hud-coins');
  Sfx.fanfare();
  showBanner(`🏅 ¡NIVEL ${lv}! — ${State.rank}`, `+${reward.coins} 🪙${extra}`);
  checkBadges();
}

/* ─────────── Logros / insignias ─────────── */
export function awardBadge(id: string) {
  if (State.badges[id]) return;
  const b = BADGES.find(x => x.id === id);
  if (!b) return;
  State.badges[id] = true; State.save();
  Sfx.fanfare();
  showBanner(`${b.emoji} ¡LOGRO! — ${b.name}`, b.desc);
}

export function checkBadges() {
  // Condiciones puras en engine/badges.ts; aquí solo la concesión (banner+sfx)
  for (const id of earnedBadgeIds(State)) awardBadge(id);
}

export function loseHeart() {
  State.hearts = Math.max(0, State.hearts - 1);
  State.streak = 0;
  updateHUD('hud-hearts'); Sfx.bad();
  if (State.hearts === 0) {
    ui().setGameOver(true);
    return false;
  }
  return true;
}

/* ─────────── Libro de misiones ─────────── */
export function questAvailable(q: Quest) {
  return !State.done[q.id] && (!q.requires || State.done[q.requires]);
}

/* Fase 4: el libro lo renderiza React (QuestLogOverlay) al abrirse.
   Se conserva la función por el contrato de globals de main.ts. */
export function renderQuestLog() { ui().openQuestLog(); }

/* ══════════════════════════════════════════════════════════════
   MOTOR DE DIÁLOGOS / EJERCICIOS
   ══════════════════════════════════════════════════════════════ */
export const Dialog = {
  quest: null as Quest | null, stepIndex: 0, open: false,
  lastText: '', lastAccent: 'en-US' as Accent, fails: 0,
  progress: {} as Record<string, number>,   // paso guardado por misión (para reanudar)

  start(quest: Quest) {
    this.quest = quest; this.open = true;
    const pos = startPos(quest, this.progress);   // reanuda si quedó a medias
    this.fails = pos.fails;   // fallos de la sesión (ronda perfecta del Quiz Show)
    this.stepIndex = pos.stepIndex;
    dlg().setOpen(true);
    ui().setBanner(quest.title);
    this.renderStep();
  },

  close() {
    this.open = false;
    Speech.stop(); Speech.stopListening();
    dlg().setWordTip(null);
    dlg().setOpen(false);
    if (!this.quest || State.done[this.quest.id]) ui().setBanner(null);
  },

  step(): Step { return stepAt(this.quest!, this.stepIndex); },

  npcFor(step: Step) { return NPCS[npcKeyFor(step, this.quest!)]; },

  /* Encabezado + línea del NPC (los pinta DialogOverlay.tsx) */
  setNpcLine(step: Step, { hide = false } = {}) {
    const npc = this.npcFor(step);
    dlg().setNpc({ name: npc.name, color: npc.color, accent: `${npc.flag} ${npc.label}` });

    const raw = lineFor(step);
    this.lastText = stripVocabTags(raw);
    this.lastAccent = accentFor(step, npc.accent);

    // <v>palabra</v> → vocabulario subrayado; hide = paso listen 🎧
    dlg().setWordTip(null); // línea nueva ⇒ fuera el tip de la anterior
    dlg().setLine(hide ? { kind: 'hidden' } : { kind: 'html', value: vocabHtml(raw) });
    if (raw) this.speakLine();
  },

  /* Paso listen: revela la transcripción al acertar */
  revealLine() { dlg().setLine({ kind: 'plain', value: this.lastText }); },

  async speakLine() {
    dlg().setSpeaking(true);
    await Speech.speak(this.lastText, this.lastAccent);
    dlg().setSpeaking(false);
  },

  /* 💡 Palabra subrayada tocada: pronunciarla (acento del NPC actual)
     y mostrar su significado — sale del paso `vocab` que la introduce
     (opción correcta + explain) vía wordInfoFor(). Tocar otra vez la
     misma palabra vuelve a pronunciarla (repetible sin límite). */
  explainWord(word: string) {
    if (!word) return;
    dlg().setWordTip(wordInfoFor(word, QUESTS));
    void Speech.speak(word, this.lastAccent);
  },
  hideWordTip() { dlg().setWordTip(null); },

  feedback(ok: boolean, msg: string, sub = '') {
    dlg().setFeedback({
      kind: ok ? 'ok' : 'bad',
      html: (ok ? '✅ ' : '❌ ') + msg + (sub ? `<span class="fb-sub">${sub}</span>` : ''),
    });
    if (ok) Sfx.ok(); else Sfx.bad();
  },
  clearFeedback() { dlg().setFeedback(null); },

  /* Un fallo de la sesión (lo llama React; cuenta para la ronda perfecta) */
  noteFail() { this.fails++; },

  next() {
    this.clearFeedback();
    const adv = advance(this.quest!, this.stepIndex);
    this.stepIndex = adv.stepIndex;
    this.progress[this.quest!.id] = this.stepIndex;
    if (adv.completed) this.completeQuest();
    else this.renderStep();
  },

  /* Acierto: muestra la explicación y espera a que el jugador pulse
     CONTINUAR ▶ (sin auto-avance: hay tiempo de sobra para leer y
     el audio nunca se corta a mitad).
     - explain: texto explicativo del paso.
     - answer:  respuesta correcta a destacar (si se pasa, la explicación
       se muestra como bloque "💡 ¿Por qué es la respuesta correcta?"). */
  onCorrect(explain?: string, answer?: string) {
    State.streak++;
    gainXP(CORRECT_XP + streakBonus(State.streak));
    // Bonus sorpresa aleatorio (recompensa variable e impredecible)
    let surprise = '';
    const roll = rollSurprise(Math.random);
    if (roll && roll.kind === 'gem') {
      State.gems++; updateHUD('hud-gems');
      surprise = '<br>💎 <b>¡GEMA SORPRESA!</b>';
      Sfx.fanfare();
    } else if (roll && roll.kind === 'coins') {
      State.coins += roll.amount; updateHUD('hud-coins');
      surprise = `<br>🎲 ¡Bonus sorpresa! +${roll.amount} 🪙`;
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

    Sfx.ok();
    checkBadges();

    // El botón CONTINUAR ▶ lo añade FeedbackView; el guard evita
    // avanzar si el diálogo cambió mientras el feedback seguía visible.
    const q = this.quest, idx = this.stepIndex;
    dlg().setFeedback({
      kind: 'ok', html,
      onContinue: () => {
        if (!this.open || this.quest !== q || this.stepIndex !== idx) return;
        Sfx.pop();
        this.next();
      },
    });
  },

  /* ─────────── Render por tipo de paso (los ejercicios los pinta
     React: dialog/StepView + steps; bumpStep remonta el paso) ─────────── */
  renderStep() {
    this.clearFeedback();
    const step = this.step();
    switch (step.type) {
      case 'info':
      case 'find':
        this.setNpcLine(step);
        break;
      case 'listen':
        this.setNpcLine(step, { hide: true });
        break;
      default:
        // vocab/choice/colloc/speak/speak-free: mantiene la frase
        // anterior visible si el paso no trae npcText propio
        if (step.npcText) this.setNpcLine(step);
    }
    dlg().bumpStep();
  },

  /* ─────────── Misión completada ─────────── */
  completeQuest() {
    const q = this.quest!;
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
    const lootCoins = rollLoot(Math.random, q.repeatable);
    if (lootCoins) {
      State.coins += lootCoins;
      loot = `<br>🎲 <b>¡Botín extra!</b> +${lootCoins} 🪙`;
    }
    if (q.id === 'colloc-gym') State.gymCount++;
    if (q.id === 'quiz-show') State.quizCount++;
    // Ronda perfecta del Quiz Show (0 fallos): gema extra 💎
    let perfect = '';
    if (isPerfectRound(q.id, this.fails)) {
      State.gems++; updateHUD('hud-gems');
      perfect = '<br>🌟 <b>¡RONDA PERFECTA!</b> +1 💎';
    }
    gainXP(q.xp);
    updateHUD('hud-coins');
    Sfx.fanfare();
    this.close();
    ui().setBanner(null);
    checkBadges();

    if (q.repeatable) {
      // La próxima sesión trae contenido nuevo
      if (q.id === 'colloc-gym') this.gymQuest = null;
      if (q.id === 'quiz-show') this.quizQuest = null;
      ui().showReward({
        title: `${q.title} — Well done!`,
        detailHtml:
          `+${q.xp} XP &nbsp;·&nbsp; +${q.coins} 🪙 &nbsp;·&nbsp; Nivel ${State.level}` +
          perfect + '<br><br>' +
          (q.id === 'quiz-show'
            ? '📺 Las preguntas cambian en cada ronda — vuelve cuando quieras (📺 o hablando con Amara).'
            : '💪 Puedes volver a entrenar cuando quieras (💪 o hablando con Coco).'),
      });
      return;
    }

    const all = QUESTS.every(x => State.done[x.id]);
    ui().showReward({
      title: `${q.title} — Complete!`,
      detailHtml:
        `+${q.xp} XP &nbsp;·&nbsp; +${q.coins} 🪙${gemTxt} &nbsp;·&nbsp; Nivel ${State.level} (${State.rank})` +
        loot +
        (all ? '<br><br>🏆 <b>¡AVENTURA COMPLETADA!</b><br>Dominaste 4 acentos y hablaste inglés B2 real.'
             : '<br><br>📜 Nueva misión desbloqueada — revisa el mapa (⭐)'),
    });
  },

  /* ══════════ COLLOCATION GYM 💪 y QUIZ SHOW 📺 (repetibles) ══════════
     El contenido aleatorio lo construye engine/dialogMachine.ts. */
  gymQuest: null as Quest | null,

  startGym() {
    if (this.open) return;
    // Reusar la sesión si quedó a medias (para no mezclar sets aleatorios)
    if (!this.gymQuest || !this.progress['colloc-gym']) this.gymQuest = buildGymQuest();
    this.start(this.gymQuest!);
  },

  quizQuest: null as Quest | null,

  startQuiz() {
    if (this.open) return;
    // Reusar la sesión si quedó a medias (mismas 8 preguntas)
    if (!this.quizQuest || !this.progress['quiz-show']) this.quizQuest = buildQuizQuest();
    this.start(this.quizQuest!);
  },
};

/* Fase 4: todos los eventos de UI viven en los componentes React
   (StartScreen, HUD, overlays/ y dialog/). */

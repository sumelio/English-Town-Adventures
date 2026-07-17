/* ══════════════════════════════════════════════════════════════
   game.ts — Motor del mundo 2D: mapa, jugador, NPCs, cámara
   ══════════════════════════════════════════════════════════════ */
import { Speech } from './speech';
import { MAP_ROWS, NPCS, QUESTS, questsReady, IDLE_LINES, CHEST_SPOTS } from './data';
import { $, State, Sfx, Dialog, updateHUD, gainXP, checkBadges, questAvailable } from './ui';
import { bridge } from './bridge';
import { ui } from './store/uiStore';
import type { NpcKey, FindItem, ChestSpot, HuntSystem } from './types';

export const TILE = 48;
const MAP_W = MAP_ROWS[0].length;
const MAP_H = MAP_ROWS.length;

/* El canvas lo renderiza GameScreen.tsx (Fase 4); se enlaza en initGame() */
let canvas!: HTMLCanvasElement;
let ctx!: CanvasRenderingContext2D;

function resize() {
  canvas.width = window.innerWidth * devicePixelRatio;
  canvas.height = window.innerHeight * devicePixelRatio;
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}

/* ─────────── Jugador ─────────── */
export const player = {
  x: 12.5 * TILE, y: 9.5 * TILE,
  speed: 3.1, dir: 'down', moving: false, anim: 0,
};

function tileAt(tx: number, ty: number) {
  if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return ' ';
  return MAP_ROWS[ty][tx];
}
function isSolid(tx: number, ty: number) {
  const ch = tileAt(tx, ty);
  return !'GRS.dAP'.includes(ch); // sólidos: #, T, W, F, B, letreros y borde
}
const isBuilding = (ch: string) => ch === '#' || (/[a-z]/.test(ch) && ch !== 'd');

function canMoveTo(px: number, py: number) {
  const r = 13; // radio de colisión
  for (const [ox, oy] of [[-r, -4], [r, -4], [-r, r], [r, r]]) {
    if (isSolid(Math.floor((px + ox) / TILE), Math.floor((py + oy) / TILE))) return false;
  }
  // colisión con NPCs
  for (const key of Object.keys(NPCS) as NpcKey[]) {
    const n = NPCS[key];
    const nx = (n.x + .5) * TILE, ny = (n.y + .5) * TILE;
    if (Math.hypot(px - nx, py - ny) < 26) return false;
  }
  return true;
}

/* ─────────── Entrada ─────────── */
const keys: Record<string, boolean> = {};
window.addEventListener('keydown', e => {
  if (Dialog.open) return;
  keys[e.key.toLowerCase()] = true;
  if (e.key === 'e' || e.key === 'E' || e.key === ' ') tryInteract();
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

/* ─────────── Interacción con NPCs ─────────── */
function nearestNPC() {
  let best: NpcKey | null = null, bestD = 1.9 * TILE;
  for (const key of Object.keys(NPCS) as NpcKey[]) {
    const n = NPCS[key];
    const d = Math.hypot(player.x - (n.x + .5) * TILE, player.y - (n.y + .5) * TILE);
    if (d < bestD) { bestD = d; best = key; }
  }
  return best;
}

function questForNPC(key: NpcKey) {
  return QUESTS.find(q => q.npc === key && questAvailable(q));
}

let toast: { wx: number; wy: number; line: string; until: number } | null = null; // burbuja flotante en coords de mundo
function worldToast(wx: number, wy: number, line: string, ms = 3500) {
  toast = { wx, wy, line, until: performance.now() + ms };
}
function npcToast(key: NpcKey, line: string, ms = 3500) {
  const n = NPCS[key];
  worldToast((n.x + .5) * TILE, (n.y + .5) * TILE - 66, line, ms);
}

/* ─────────── Búsqueda de pistas (pasos 'find') ─────────── */
export const Hunt: HuntSystem = {
  active: null, // { questId, npcKey, stepIndex, prompt, items:[{…, found}] }
  start(quest, step, stepIndex) {
    this.active = {
      questId: quest.id, npcKey: quest.npc, stepIndex,
      prompt: step.prompt,
      items: step.items.map(it => Object.assign({ found: false }, it)),
    };
    this.updateBanner();
  },
  found() { return this.active!.items.filter(i => i.found).length; },
  updateBanner() {
    if (!this.active) return;
    ui().setBanner(`🔍 ${this.active.prompt} (${this.found()}/${this.active.items.length})`);
  },
  itemNear() {
    if (!this.active) return null;
    let best: FindItem | null = null, bestD = 1.25 * TILE;
    for (const it of this.active.items) {
      if (it.found) continue;
      const d = Math.hypot(player.x - (it.x + .5) * TILE, player.y - (it.y + .5) * TILE);
      if (d < bestD) { bestD = d; best = it; }
    }
    return best;
  },
  collect(it) {
    const a = this.active!;
    it.found = true;
    Sfx.coin();
    gainXP(2);
    const wx = (it.x + .5) * TILE, wy = (it.y + .5) * TILE - 44;
    if (this.found() < a.items.length) {
      worldToast(wx, wy, `✔ ${it.emoji} ${it.name} (${this.found()}/${a.items.length})`, 2600);
      this.updateBanner();
    } else {
      // Búsqueda completa → la misión avanza al siguiente paso
      Dialog.progress[a.questId] = a.stepIndex + 1;
      State.huntsDone++;
      State.save();
      Sfx.fanfare();
      worldToast(wx, wy, `🎉 ¡Todo encontrado! Vuelve con ${NPCS[a.npcKey].name} ⭐`, 5000);
      ui().setBanner(`⭐ Vuelve con ${NPCS[a.npcKey].name} para continuar`);
      this.active = null;
      checkBadges();
    }
  },
};
bridge.hunt = Hunt;   // registro para ui.ts (evita ciclo con TDZ)

/* ─────────── Cofres misteriosos (recompensa aleatoria) ─────────── */
export const Chests = {
  current: null as ChestSpot | null,
  nextAt: performance.now() + 20000, // primer cofre a los ~20 s
  update(now: number) {
    if (!this.current && now >= this.nextAt) {
      this.current = CHEST_SPOTS[Math.floor(Math.random() * CHEST_SPOTS.length)];
    }
  },
  near() {
    if (!this.current) return false;
    const c = this.current;
    return Math.hypot(player.x - (c.x + .5) * TILE, player.y - (c.y + .5) * TILE) < 1.25 * TILE;
  },
  open() {
    const c = this.current!;
    this.current = null;
    this.nextAt = performance.now() + 45000 + Math.random() * 75000; // 45–120 s
    State.chestsOpened++;
    const wx = (c.x + .5) * TILE, wy = (c.y + .5) * TILE - 44;
    const roll = Math.random(), lv = State.level;
    let line: string;
    if (roll < .55) {          // monedas (escala con nivel)
      const n = 5 + Math.floor(Math.random() * 10) + lv * 2;
      State.coins += n; line = `+${n} 🪙`;
      Sfx.coin(); updateHUD('hud-coins');
    } else if (roll < .75) {   // XP
      const n = 10 + lv * 2;
      line = `+${n} ⚡ XP`;
      gainXP(n);
    } else if (roll < .87) {   // gema
      State.gems++; line = '+1 💎 ¡Una gema!';
      Sfx.fanfare(); updateHUD('hud-gems');
    } else if (roll < .95) {   // corazón
      if (State.hearts < 5) { State.hearts++; line = '+1 ❤️'; }
      else { State.coins += 10; line = '❤️ llenas → +10 🪙'; }
      Sfx.ok(); updateHUD('hud-hearts'); updateHUD('hud-coins');
    } else {                   // jackpot
      State.coins += 50; State.gems++;
      line = '🎰 ¡JACKPOT! +50 🪙 +1 💎';
      Sfx.fanfare(); updateHUD('hud-coins'); updateHUD('hud-gems');
    }
    worldToast(wx, wy, `🎁 ${line}`, 3500);
    State.save();
    checkBadges();
  },
};

export function tryInteract() {
  // 1) Cofre misterioso
  if (Chests.near()) { Chests.open(); return; }
  // 2) Pista de búsqueda
  const item = Hunt.itemNear();
  if (item) { Hunt.collect(item); return; }
  // 3) NPC
  const key = nearestNPC();
  if (!key) return;
  const quest = questForNPC(key);
  if (quest) { Sfx.pop(); Dialog.start(quest); return; }
  // Coco sin misión pendiente → Collocation Gym repetible 💪
  if (key === 'duo') { Sfx.pop(); Dialog.startGym(); return; }
  // Amara sin misión pendiente → Grammar Quiz Show repetible 📺
  if (key === 'amara') { Sfx.pop(); Dialog.startQuiz(); return; }
  // Frase ambiental con su acento
  const npc = NPCS[key];
  const line = IDLE_LINES[key];
  npcToast(key, line);
  Speech.speak(line, npc.accent);
}

/* ─────────── Actualización ─────────── */
function update(dt: number) {
  if (Dialog.open) {
    player.moving = false;
    $('interact-hint').classList.add('hidden');
    return;
  }
  let dx = 0, dy = 0;
  if (keys['arrowup'] || keys['w']) dy -= 1;
  if (keys['arrowdown'] || keys['s']) dy += 1;
  if (keys['arrowleft'] || keys['a']) dx -= 1;
  if (keys['arrowright'] || keys['d']) dx += 1;
  player.moving = !!(dx || dy);
  if (player.moving) {
    const len = Math.hypot(dx, dy);
    const nx = player.x + (dx / len) * player.speed * dt;
    const ny = player.y + (dy / len) * player.speed * dt;
    if (canMoveTo(nx, player.y)) player.x = nx;
    if (canMoveTo(player.x, ny)) player.y = ny;
    player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    player.anim += dt * .18;
  }
  // Pista de interacción (prioridad: cofre → pista → NPC)
  const chestNear = Chests.near();
  const huntItem = Hunt.itemNear();
  const near = nearestNPC();
  $('interact-hint').classList.toggle('hidden', !(chestNear || huntItem || near));
  if (chestNear) {
    $('interact-hint').innerHTML = `🎁 <b>Cofre misterioso</b> — pulsa <b>E</b> / 💬 para abrirlo`;
  } else if (huntItem) {
    $('interact-hint').innerHTML = `🔍 ${huntItem.emoji} <b>${huntItem.name}</b> — pulsa <b>E</b> / 💬 para recogerlo`;
  } else if (near) {
    const q = questForNPC(near);
    $('interact-hint').innerHTML = q
      ? `⭐ <b>${NPCS[near].name}</b> tiene una misión — pulsa <b>E</b> / 💬`
      : near === 'duo'
        ? `💪 <b>Coco</b> te invita al Collocation Gym — pulsa <b>E</b> / 💬`
        : near === 'amara'
          ? `📺 <b>Amara</b> presenta el Grammar Quiz Show — pulsa <b>E</b> / 💬`
          : `Pulsa <b>E</b> / 💬 para saludar a <b>${NPCS[near].name}</b>`;
  }
}

/* ─────────── Dibujo ─────────── */
const COLORS = {
  grassA: '#7ed957', grassB: '#74cf4d',
  plazaA: '#eef6fb', plazaB: '#dcedf7',
  road: '#4a4a55', sidewalk: '#c9c9cf',
  building: '#8d6748', roof: '#e05252',
  water: '#4cc9f0', trunk: '#8a5a2b', leaves: '#3fa34d',
  sandA: '#f6d78a', sandB: '#f1cf7b',
};

function drawTile(ch: string, tx: number, ty: number, sx: number, sy: number, t: number) {
  const checker = (tx + ty) % 2 === 0;
  switch (ch) {
    case 'G':
      ctx.fillStyle = checker ? COLORS.grassA : COLORS.grassB;
      ctx.fillRect(sx, sy, TILE, TILE);
      break;
    case '.': case 'd':
      ctx.fillStyle = checker ? COLORS.plazaA : COLORS.plazaB;
      ctx.fillRect(sx, sy, TILE, TILE);
      if (ch === 'd') { // tapete de entrada
        ctx.fillStyle = '#f4a259';
        ctx.fillRect(sx + 6, sy + 6, TILE - 12, TILE - 12);
      }
      break;
    case 'R':
      ctx.fillStyle = COLORS.road; ctx.fillRect(sx, sy, TILE, TILE);
      if (tileAt(tx, ty + 1) === 'R' && tileAt(tx, ty - 1) !== 'R' && tx % 2 === 0) { // línea central discontinua
        ctx.fillStyle = '#ffd23f'; ctx.fillRect(sx + 8, sy + TILE - 3, TILE - 16, 5);
      }
      break;
    case 'S':
      ctx.fillStyle = COLORS.sidewalk; ctx.fillRect(sx, sy, TILE, TILE);
      ctx.strokeStyle = '#b5b5bc'; ctx.strokeRect(sx + .5, sy + .5, TILE, TILE);
      break;
    case 'W': {
      ctx.fillStyle = COLORS.water; ctx.fillRect(sx, sy, TILE, TILE);
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      const w = Math.sin(t / 400 + tx * 2 + ty) * 4;
      ctx.fillRect(sx + 8 + w, sy + 14, 16, 3);
      ctx.fillRect(sx + 20 - w, sy + 32, 14, 3);
      break;
    }
    case 'T':
      ctx.fillStyle = checker ? COLORS.grassA : COLORS.grassB;
      ctx.fillRect(sx, sy, TILE, TILE);
      ctx.fillStyle = COLORS.trunk; ctx.fillRect(sx + 20, sy + 26, 8, 16);
      ctx.fillStyle = COLORS.leaves;
      ctx.beginPath(); ctx.arc(sx + 24, sy + 18, 17, 0, 7); ctx.fill();
      ctx.fillStyle = '#57c15f';
      ctx.beginPath(); ctx.arc(sx + 17, sy + 13, 9, 0, 7); ctx.fill();
      break;
    case 'F': {
      ctx.fillStyle = checker ? COLORS.plazaA : COLORS.plazaB;
      ctx.fillRect(sx, sy, TILE, TILE);
      ctx.fillStyle = '#9db4c0';
      ctx.beginPath(); ctx.arc(sx + 24, sy + 24, 20, 0, 7); ctx.fill();
      ctx.fillStyle = COLORS.water;
      ctx.beginPath(); ctx.arc(sx + 24, sy + 24, 14, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      const h = 4 + Math.sin(t / 250) * 3;
      ctx.fillRect(sx + 22, sy + 24 - h - 6, 4, h + 6);
      ctx.beginPath(); ctx.arc(sx + 24, sy + 24 - h - 7, 4, 0, 7); ctx.fill();
      break;
    }
    case 'B': {
      const nUp = tileAt(tx, ty - 1), nDown = tileAt(tx, ty + 1);
      ctx.fillStyle = nUp === 'A' || nDown === 'A'
        ? (checker ? COLORS.sandA : COLORS.sandB)
        : nUp === 'G' || nDown === 'G'
          ? (checker ? COLORS.grassA : COLORS.grassB)
          : (checker ? COLORS.plazaA : COLORS.plazaB);
      ctx.fillRect(sx, sy, TILE, TILE);
      ctx.fillStyle = '#2e7d32'; ctx.fillRect(sx + 4, sy + 14, TILE - 8, 12);
      ctx.fillStyle = '#256428';
      ctx.fillRect(sx + 6, sy + 26, 6, 12); ctx.fillRect(sx + TILE - 12, sy + 26, 6, 12);
      break;
    }
    case 'A': // arena de playa
      ctx.fillStyle = checker ? COLORS.sandA : COLORS.sandB;
      ctx.fillRect(sx, sy, TILE, TILE);
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.fillRect(sx + ((tx * 13 + ty * 7) % 34) + 4, sy + ((tx * 5 + ty * 11) % 34) + 4, 3, 3);
      ctx.fillStyle = 'rgba(160,120,60,.25)';
      ctx.fillRect(sx + ((tx * 17 + ty * 3) % 34) + 6, sy + ((tx * 9 + ty * 5) % 34) + 8, 3, 3);
      break;
    case 'P': { // muelle de madera sobre el agua
      ctx.fillStyle = COLORS.water; ctx.fillRect(sx, sy, TILE, TILE);
      ctx.fillStyle = '#b07d4b'; ctx.fillRect(sx + 2, sy, TILE - 4, TILE);
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(sx + 2, sy + i * 12); ctx.lineTo(sx + TILE - 2, sy + i * 12);
        ctx.stroke();
      }
      ctx.lineWidth = 1;
      break;
    }
    case '#':
      ctx.fillStyle = COLORS.building; ctx.fillRect(sx, sy, TILE, TILE);
      ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.strokeRect(sx + .5, sy + .5, TILE, TILE);
      // techo en la primera fila del bloque
      if (!isBuilding(tileAt(tx, ty - 1))) {
        ctx.fillStyle = COLORS.roof; ctx.fillRect(sx, sy, TILE, 14);
      }
      break;
    default:
      if (/[a-z]/.test(ch)) { // letrero del edificio
        ctx.fillStyle = COLORS.building; ctx.fillRect(sx, sy, TILE, TILE);
        ctx.fillStyle = '#ffd23f';
        ctx.fillRect(sx + 3, sy + 10, TILE - 6, 28);
        ctx.fillStyle = '#7a4f1d';
        ctx.font = '900 26px Nunito, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(ch.toUpperCase(), sx + TILE / 2, sy + 25);
      }
  }
}

function drawCharacter(x: number, y: number, color: string,
                       opts: { bob?: number; isPlayer?: boolean; name?: string; marker?: boolean; t?: number } = {}) {
  const { bob = 0, isPlayer = false, name = '', marker = false, t = 0 } = opts;
  const by = y + bob;
  // sombra
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath(); ctx.ellipse(x, y + 20, 15, 5, 0, 0, 7); ctx.fill();

  if (isPlayer) {
    // Gatito negro "Coco" 🐈‍⬛ — mascota del juego
    // cola
    ctx.strokeStyle = '#2e2e36'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 12, by + 12);
    ctx.quadraticCurveTo(x + 24, by + 10, x + 22, by - 4); ctx.stroke();
    // orejas (triángulos) + interior rosa
    ctx.fillStyle = '#2e2e36';
    ctx.beginPath(); ctx.moveTo(x - 14, by - 12); ctx.lineTo(x - 10, by - 27); ctx.lineTo(x - 2, by - 16); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 14, by - 12); ctx.lineTo(x + 10, by - 27); ctx.lineTo(x + 2, by - 16); ctx.fill();
    ctx.fillStyle = '#ff9fb5';
    ctx.beginPath(); ctx.moveTo(x - 11, by - 15); ctx.lineTo(x - 9, by - 23); ctx.lineTo(x - 5, by - 16); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 11, by - 15); ctx.lineTo(x + 9, by - 23); ctx.lineTo(x + 5, by - 16); ctx.fill();
    // cuerpo + barriga
    ctx.fillStyle = '#2e2e36';
    ctx.beginPath(); ctx.ellipse(x, by, 16, 19, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a4a55';
    ctx.beginPath(); ctx.ellipse(x, by + 8, 9, 9, 0, 0, 7); ctx.fill();
    // ojos verdes de gato (pupila vertical)
    ctx.fillStyle = '#a6f26a';
    ctx.beginPath(); ctx.arc(x - 6, by - 8, 5, 0, 7); ctx.arc(x + 6, by - 8, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#22232a';
    ctx.beginPath(); ctx.ellipse(x - 6, by - 8, 1.6, 4, 0, 0, 7); ctx.ellipse(x + 6, by - 8, 1.6, 4, 0, 0, 7); ctx.fill();
    // nariz rosa + bigotes
    ctx.fillStyle = '#ff8fab';
    ctx.beginPath(); ctx.moveTo(x - 3, by - 1); ctx.lineTo(x + 3, by - 1); ctx.lineTo(x, by + 3); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 5, by + 1); ctx.lineTo(x - 14, by - 1);
    ctx.moveTo(x - 5, by + 3); ctx.lineTo(x - 14, by + 5);
    ctx.moveTo(x + 5, by + 1); ctx.lineTo(x + 14, by - 1);
    ctx.moveTo(x + 5, by + 3); ctx.lineTo(x + 14, by + 5);
    ctx.stroke();
    ctx.lineCap = 'butt';   // no contaminar otros trazos
  } else {
    // NPC: cuerpo de color + cabeza
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 13, by + 18);
    ctx.quadraticCurveTo(x - 15, by - 6, x, by - 8);
    ctx.quadraticCurveTo(x + 15, by - 6, x + 13, by + 18);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffcf9f';
    ctx.beginPath(); ctx.arc(x, by - 13, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#4b4b4b';
    ctx.beginPath(); ctx.arc(x - 3.5, by - 14, 1.7, 0, 7); ctx.arc(x + 3.5, by - 14, 1.7, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x, by - 10, 3, .15 * Math.PI, .85 * Math.PI); ctx.strokeStyle = '#4b4b4b'; ctx.lineWidth = 1.3; ctx.stroke();
  }

  if (name) {
    ctx.font = '800 11px Nunito, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const w = ctx.measureText(name).width + 12;
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 46, w, 16, 8); ctx.fill();
    ctx.fillStyle = '#555'; ctx.fillText(name, x, y - 34);
  }
  if (marker) {
    const my = y - 58 + Math.sin(t / 260) * 5;
    ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('⭐', x, my);
  }
}

function draw(t: number) {
  const vw = window.innerWidth, vh = window.innerHeight;
  // cámara
  let camX = player.x - vw / 2, camY = player.y - vh / 2;
  camX = Math.max(0, Math.min(MAP_W * TILE - vw, camX));
  camY = Math.max(0, Math.min(MAP_H * TILE - vh, camY));
  if (MAP_W * TILE < vw) camX = (MAP_W * TILE - vw) / 2;
  if (MAP_H * TILE < vh) camY = (MAP_H * TILE - vh) / 2;

  ctx.fillStyle = '#bfe6c9'; ctx.fillRect(0, 0, vw, vh);

  const x0 = Math.max(0, Math.floor(camX / TILE)), x1 = Math.min(MAP_W - 1, Math.ceil((camX + vw) / TILE));
  const y0 = Math.max(0, Math.floor(camY / TILE)), y1 = Math.min(MAP_H - 1, Math.ceil((camY + vh) / TILE));
  for (let ty = y0; ty <= y1; ty++)
    for (let tx = x0; tx <= x1; tx++)
      drawTile(tileAt(tx, ty), tx, ty, tx * TILE - camX, ty * TILE - camY, t);

  // entidades ordenadas por Y (profundidad)
  const ents: { k: string; y: number; draw: () => void }[] =
    (Object.keys(NPCS) as NpcKey[]).map(k => ({
    k, y: (NPCS[k].y + .5) * TILE,
    draw: () => {
      const n = NPCS[k];
      drawCharacter((n.x + .5) * TILE - camX, (n.y + .5) * TILE - camY, n.color, {
        bob: Math.sin(t / 400 + n.x) * 2, name: n.name,
        marker: !!questForNPC(k), t,
      });
    },
  }));
  // objetos de búsqueda 🔍 (brillan y flotan)
  if (Hunt.active) for (const it of Hunt.active.items) {
    if (it.found) continue;
    ents.push({
      k: 'item-' + it.id, y: (it.y + .5) * TILE,
      draw: () => {
        const x = (it.x + .5) * TILE - camX;
        const y = (it.y + .5) * TILE - camY + Math.sin(t / 300 + it.x) * 4;
        ctx.fillStyle = `rgba(255,210,63,${.35 + Math.sin(t / 250) * .15})`;
        ctx.beginPath(); ctx.arc(x, y + 4, 20, 0, 7); ctx.fill();
        ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(it.emoji, x, y);
      },
    });
  }
  // cofre misterioso 🎁
  if (Chests.current) {
    const c = Chests.current;
    ents.push({
      k: 'chest', y: (c.y + .5) * TILE,
      draw: () => {
        const x = (c.x + .5) * TILE - camX;
        const y = (c.y + .5) * TILE - camY + Math.sin(t / 350) * 3;
        ctx.fillStyle = `rgba(255,105,180,${.3 + Math.sin(t / 220) * .15})`;
        ctx.beginPath(); ctx.arc(x, y + 4, 22, 0, 7); ctx.fill();
        ctx.font = '28px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🎁', x, y);
      },
    });
  }
  ents.push({
    k: 'player', y: player.y,
    draw: () => drawCharacter(player.x - camX, player.y - camY, '', {
      isPlayer: true,
      bob: player.moving ? Math.sin(player.anim * 40) * 3 : Math.sin(t / 500) * 1.5,
    }),
  });
  ents.sort((a, b) => a.y - b.y).forEach(e => e.draw());

  // burbuja de diálogo flotante (coords de mundo)
  if (toast && performance.now() < toast.until) {
    const bx = toast.wx - camX, by = toast.wy - camY;
    ctx.font = '700 13px Nunito, sans-serif';
    const w = Math.min(240, ctx.measureText(toast.line).width + 20);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.roundRect(bx - w / 2, by - 14, w, 26, 12); ctx.fill();
    ctx.strokeStyle = '#e5e5e5'; ctx.stroke();
    ctx.fillStyle = '#3c3c3c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(toast.line, bx, by, w - 16);
  } else toast = null;
}

/* ─────────── Bucle principal ─────────── */
let last = performance.now();
function loop(t: number) {
  const dt = Math.min(40, t - last) / 16.6;
  last = t;
  Chests.update(performance.now());
  update(dt);
  draw(t);
  requestAnimationFrame(loop);
}

/* ─────────── Init (Fase 4) ───────────
   Lo llama GameScreen.tsx al montar: el canvas y los controles
   táctiles ya existen en el DOM que renderiza React. */
let inited = false;
export function initGame() {
  if (inited) return;
  inited = true;

  canvas = $('game-canvas') as HTMLCanvasElement;
  ctx = canvas.getContext('2d')!;
  window.addEventListener('resize', resize);
  resize();

  // Controles táctiles
  document.querySelectorAll<HTMLButtonElement>('#dpad button').forEach(b => {
    const dir = b.dataset.dir ?? '';
    const map: Record<string, string> = { up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright' };
    const on = (e: Event) => { e.preventDefault(); keys[map[dir]] = true; };
    const off = (e: Event) => { e.preventDefault(); keys[map[dir]] = false; };
    b.addEventListener('touchstart', on); b.addEventListener('touchend', off);
    b.addEventListener('mousedown', on); b.addEventListener('mouseup', off);
  });
  $('btn-action').addEventListener('click', () => tryInteract());

  // Tocar un NPC cercano también interactúa
  canvas.addEventListener('click', () => { if (!Dialog.open) tryInteract(); });
}

/* ─────────── Arranque ───────────
   Lo llama el botón ▶ JUGAR de StartScreen.tsx (Fase 4); la nota de
   soporte de micro también vive allí. */
export async function startGame() {
  /* Fase 6: los chunks de misiones cargan en paralelo desde el boot;
     esta barrera garantiza que al entrar al mundo QUESTS está completo
     (estrellas ⭐, libro 📜 y e2e leen q.steps de forma síncrona). */
  await questsReady;
  State.load();
  updateHUD();
  ui().setScreen('game');   // desmonta la portada y muestra juego + HUD
  resize();
  Sfx.coin();
  // Saludo de Coco (gesto de usuario ya realizado → TTS permitido)
  setTimeout(() => {
    npcToast('duo', 'Welcome to English Town! Talk to EDDY in the park. ⭐', 5000);
    Speech.speak('Welcome to English Town! Find Eddy in the park to start your first adventure.', 'en-US');
  }, 400);
  requestAnimationFrame(loop);
}

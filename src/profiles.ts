/* ══════════════════════════════════════════════════════════════
   profiles.ts — Perfiles de jugador en el mismo dispositivo
   Registro en 'eta-profiles' = { list: [{id,name}], current }.
   · current = null ⇒ perfil "Invitado" sobre la clave legada
     'eta-save' (compat total con partidas viejas y con la e2e).
   · Cada perfil con nombre guarda en 'eta-save:<id>'.
   · Cambiar de perfil = escribir el registro y location.reload()
     (gameStore hidrata síncronamente desde activeSaveKey()).
   · exportCode()/importCode(): código portable 'ETA1.<base64>'
     para llevar la partida a otro dispositivo (misma carga útil
     que usará la sincronización en nube en la fase 2).
   ══════════════════════════════════════════════════════════════ */
import {
  PROFILES_KEY, DEFAULT_SAVE, saveKeyFor, memoryBackend,
  type Backend, type PlayerSave,
} from './store/gameStore';

export interface Profile { id: string; name: string }
interface Registry { list: Profile[]; current: string | null }

/* OJO: registro siempre recién construido — nunca compartir el array list. */
const emptyReg = (): Registry => ({ list: [], current: null });

function backendOf(b?: Backend): Backend {
  return b ?? (typeof localStorage !== 'undefined' ? localStorage : memoryBackend());
}

function loadRegistry(b: Backend): Registry {
  try {
    const raw = b.getItem(PROFILES_KEY);
    if (!raw) return emptyReg();
    const r = JSON.parse(raw) as Partial<Registry>;
    return { list: Array.isArray(r.list) ? r.list : [], current: r.current ?? null };
  } catch { return emptyReg(); }
}

function saveRegistry(b: Backend, r: Registry): void {
  b.setItem(PROFILES_KEY, JSON.stringify(r));
}

function newId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
}

/** Perfiles registrados (no incluye al Invitado, que siempre existe). */
export function listProfiles(b?: Backend): Profile[] {
  return loadRegistry(backendOf(b)).list;
}

/** Perfil activo, o null si se juega como Invitado (clave legada). */
export function currentProfile(b?: Backend): Profile | null {
  const reg = loadRegistry(backendOf(b));
  return reg.list.find(p => p.id === reg.current) ?? null;
}

/** Crea un perfil (nombre 1-20 chars), lo deja como activo y lo devuelve. */
export function createProfile(name: string, b?: Backend): Profile {
  const bk = backendOf(b);
  const clean = name.trim().slice(0, 20);
  if (!clean) throw new Error('empty-name');
  const reg = loadRegistry(bk);
  const p: Profile = { id: newId(), name: clean };
  reg.list.push(p);
  reg.current = p.id;
  saveRegistry(bk, reg);
  return p;
}

/** Activa un perfil (o null = Invitado). El llamador debe recargar la app. */
export function selectProfile(id: string | null, b?: Backend): void {
  const bk = backendOf(b);
  const reg = loadRegistry(bk);
  reg.current = id !== null && reg.list.some(p => p.id === id) ? id : null;
  saveRegistry(bk, reg);
}

/** Borra un perfil y su partida. Si era el activo, vuelve al Invitado. */
export function deleteProfile(id: string, b?: Backend): void {
  const bk = backendOf(b);
  const reg = loadRegistry(bk);
  reg.list = reg.list.filter(p => p.id !== id);
  if (reg.current === id) reg.current = null;
  saveRegistry(bk, reg);
  bk.removeItem(saveKeyFor(id));
}

/* ─── Código portable (otro dispositivo) ─────────────────────── */

/** Save del perfil activo (merge con defaults, como hace rawStorage). */
function activeSave(bk: Backend): PlayerSave {
  const reg = loadRegistry(bk);
  try {
    const raw = bk.getItem(saveKeyFor(reg.current));
    return { ...DEFAULT_SAVE, ...(raw ? JSON.parse(raw) as Partial<PlayerSave> : {}) };
  } catch { return { ...DEFAULT_SAVE }; }
}

/** Genera el código 'ETA1.<base64>' de la partida activa. */
export function exportCode(b?: Backend): string {
  const bk = backendOf(b);
  const name = currentProfile(bk)?.name ?? 'Invitado';
  const json = JSON.stringify({ v: 1, name, save: activeSave(bk) });
  // base64 seguro con UTF-8 (nombres con acentos/emoji)
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach(x => { bin += String.fromCharCode(x); });
  return 'ETA1.' + btoa(bin);
}

/** Importa un código: SIEMPRE crea un perfil nuevo (no pisa partidas)
    y lo deja activo. Devuelve el perfil o lanza Error('bad-code'). */
export function importCode(code: string, b?: Backend): Profile {
  const bk = backendOf(b);
  const m = /^ETA1\.([A-Za-z0-9+/=]+)$/.exec(code.trim());
  if (!m) throw new Error('bad-code');
  let payload: { v?: number; name?: string; save?: Partial<PlayerSave> };
  try {
    const bin = atob(m[1]);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    payload = JSON.parse(new TextDecoder().decode(bytes));
  } catch { throw new Error('bad-code'); }
  if (payload.v !== 1 || !payload.save || typeof payload.save.xp !== 'number') {
    throw new Error('bad-code');
  }
  const p = createProfile(payload.name || 'Importado', bk);
  bk.setItem(saveKeyFor(p.id),
    JSON.stringify({ ...DEFAULT_SAVE, ...payload.save }));
  return p;
}

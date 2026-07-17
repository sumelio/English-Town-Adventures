/* ══════════════════════════════════════════════════════════════
   store/gameStore.ts — Estado del jugador en Zustand (Fase 3)
   Store *vanilla* (sin React todavía) con middleware `persist`.
   CLAVE: el adaptador `rawStorage` guarda la MISMA forma plana que
   el save original — sin el sobre { state, version } de zustand —
   en la misma clave 'eta-save' ⇒ los jugadores no pierden su
   progreso al migrar (ni al volver a una versión anterior).
   ui.ts expone la fachada mutable `State` sobre este store (la
   API que usan game.ts y la suite e2e no cambia).
   ══════════════════════════════════════════════════════════════ */
import { createStore } from 'zustand/vanilla';
import { persist, type PersistStorage } from 'zustand/middleware';

export interface PlayerSave {
  xp: number; coins: number; streak: number; hearts: number; gems: number;
  done: Record<string, boolean>;        // misiones completadas
  badges: Record<string, boolean>;      // logros conseguidos
  chestsOpened: number; huntsDone: number; gymCount: number; quizCount: number;
}

export const SAVE_KEY = 'eta-save';
export const PROFILES_KEY = 'eta-profiles';

/** Clave de guardado de un perfil. null = perfil por defecto (clave legada). */
export function saveKeyFor(id: string | null): string {
  return id ? `${SAVE_KEY}:${id}` : SAVE_KEY;
}

/** Clave activa según el registro de perfiles ('eta-profiles').
    Sin registro (o corrupto) ⇒ clave legada ⇒ compat total con e2e y
    partidas anteriores. Lector inline para evitar import circular con
    profiles.ts (que sí importa de este módulo). */
export function activeSaveKey(backend?: Backend): string {
  const b = backend ??
    (typeof localStorage !== 'undefined' ? localStorage : memoryBackend());
  try {
    const raw = b.getItem(PROFILES_KEY);
    if (!raw) return SAVE_KEY;
    const reg = JSON.parse(raw) as { current?: string | null };
    return saveKeyFor(reg.current ?? null);
  } catch { return SAVE_KEY; }
}

export const DEFAULT_SAVE: PlayerSave = {
  xp: 0, coins: 0, streak: 0, hearts: 5, gems: 0,
  done: {}, badges: {},
  chestsOpened: 0, huntsDone: 0, gymCount: 0, quizCount: 0,
};

export type Backend = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Backend en memoria: tests unitarios (node) y navegadores sin storage. */
export function memoryBackend(): Backend {
  const m = new Map<string, string>();
  return {
    getItem: k => m.get(k) ?? null,
    setItem: (k, v) => { m.set(k, v); },
    removeItem: k => { m.delete(k); },
  };
}

/** Adaptador persist ⇄ forma plana original (compatible con saves viejos). */
export function rawStorage(backend: Backend): PersistStorage<PlayerSave> {
  return {
    getItem: name => {
      const raw = backend.getItem(name);
      if (!raw) return null;
      try {
        // Merge con defaults: saves antiguos sin campos nuevos siguen cargando
        return { state: { ...DEFAULT_SAVE, ...JSON.parse(raw) as Partial<PlayerSave> } };
      } catch { return null; }
    },
    setItem: (name, value) => {
      const s = value.state;   // solo la forma plana, sin sobre de zustand
      backend.setItem(name, JSON.stringify({
        xp: s.xp, coins: s.coins, streak: s.streak,
        hearts: s.hearts, gems: s.gems, done: s.done,
        badges: s.badges, chestsOpened: s.chestsOpened,
        huntsDone: s.huntsDone, gymCount: s.gymCount,
        quizCount: s.quizCount,
      }));
    },
    removeItem: name => backend.removeItem(name),
  };
}

export function createGameStore(backend?: Backend, key: string = SAVE_KEY) {
  const b = backend ??
    (typeof localStorage !== 'undefined' ? localStorage : memoryBackend());
  return createStore<PlayerSave>()(
    persist(() => ({ ...DEFAULT_SAVE }), { name: key, storage: rawStorage(b) }),
  );
}

/* Store único de la app: hidrata síncronamente desde la clave del perfil
   activo ('eta-save' o 'eta-save:<id>'). Cambiar de perfil = actualizar el
   registro y location.reload() (profiles.ts). */
export const gameStore = createGameStore(undefined, activeSaveKey());

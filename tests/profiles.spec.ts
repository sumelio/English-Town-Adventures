/* ══════════════════════════════════════════════════════════════
   profiles.spec.ts — Perfiles de jugador + código portable
   Todo sobre memoryBackend: sin localStorage ni recargas reales.
   ══════════════════════════════════════════════════════════════ */
import { describe, it, expect } from 'vitest';
import {
  memoryBackend, activeSaveKey, saveKeyFor, SAVE_KEY, PROFILES_KEY,
  DEFAULT_SAVE, createGameStore,
} from '../src/store/gameStore';
import {
  listProfiles, currentProfile, createProfile, selectProfile,
  deleteProfile, exportCode, importCode,
} from '../src/profiles';

describe('registro de perfiles', () => {
  it('sin registro: Invitado activo sobre la clave legada eta-save', () => {
    const b = memoryBackend();
    expect(listProfiles(b)).toEqual([]);
    expect(currentProfile(b)).toBeNull();
    expect(activeSaveKey(b)).toBe(SAVE_KEY);          // compat e2e/partidas viejas
  });

  it('crear un perfil lo activa y su save vive en eta-save:<id>', () => {
    const b = memoryBackend();
    const p = createProfile('  Valentina  ', b);
    expect(p.name).toBe('Valentina');                 // trim
    expect(currentProfile(b)?.id).toBe(p.id);
    expect(activeSaveKey(b)).toBe(`${SAVE_KEY}:${p.id}`);
    expect(saveKeyFor(p.id)).toBe(activeSaveKey(b));
  });

  it('el nombre se recorta a 20 caracteres y el vacío se rechaza', () => {
    const b = memoryBackend();
    expect(createProfile('x'.repeat(30), b).name).toHaveLength(20);
    expect(() => createProfile('   ', b)).toThrow();
  });

  it('selectProfile cambia de perfil y null vuelve al Invitado', () => {
    const b = memoryBackend();
    const a = createProfile('Ana', b);
    const c = createProfile('Carlos', b);
    expect(currentProfile(b)?.id).toBe(c.id);
    selectProfile(a.id, b);
    expect(currentProfile(b)?.id).toBe(a.id);
    selectProfile(null, b);
    expect(currentProfile(b)).toBeNull();
    expect(activeSaveKey(b)).toBe(SAVE_KEY);
    selectProfile('no-existe', b);                    // id desconocido ⇒ Invitado
    expect(currentProfile(b)).toBeNull();
  });

  it('cada perfil guarda su partida por separado', () => {
    const b = memoryBackend();
    const a = createProfile('Ana', b);
    const storeA = createGameStore(b, saveKeyFor(a.id));
    storeA.setState({ xp: 300, coins: 50 });
    const c = createProfile('Carlos', b);
    const storeC = createGameStore(b, saveKeyFor(c.id));
    expect(storeC.getState().xp).toBe(0);             // partida limpia
    // Reabrir la de Ana (simula reload con su clave)
    const again = createGameStore(b, saveKeyFor(a.id));
    expect(again.getState().xp).toBe(300);
    expect(again.getState().coins).toBe(50);
  });

  it('deleteProfile borra registro + save y vuelve al Invitado si era el activo', () => {
    const b = memoryBackend();
    const a = createProfile('Ana', b);
    b.setItem(saveKeyFor(a.id), JSON.stringify({ ...DEFAULT_SAVE, xp: 99 }));
    deleteProfile(a.id, b);
    expect(listProfiles(b)).toEqual([]);
    expect(currentProfile(b)).toBeNull();
    expect(b.getItem(saveKeyFor(a.id))).toBeNull();
  });

  it('registro corrupto ⇒ clave legada (no rompe el arranque)', () => {
    const b = memoryBackend();
    b.setItem(PROFILES_KEY, '{corrupto');
    expect(activeSaveKey(b)).toBe(SAVE_KEY);
    expect(listProfiles(b)).toEqual([]);
  });
});

describe('código portable ETA1 (otro dispositivo)', () => {
  it('export → import recrea la partida en un perfil NUEVO', () => {
    const b = memoryBackend();
    const a = createProfile('Ana', b);
    b.setItem(saveKeyFor(a.id), JSON.stringify(
      { ...DEFAULT_SAVE, xp: 250, gems: 3, done: { 'muddy-map': true } }));
    const code = exportCode(b);
    expect(code).toMatch(/^ETA1\.[A-Za-z0-9+/=]+$/);

    const other = memoryBackend();                    // "otro dispositivo"
    const p = importCode(code, other);
    expect(p.name).toBe('Ana');
    expect(currentProfile(other)?.id).toBe(p.id);     // queda activo
    const save = JSON.parse(other.getItem(saveKeyFor(p.id))!);
    expect(save.xp).toBe(250);
    expect(save.gems).toBe(3);
    expect(save.done['muddy-map']).toBe(true);
  });

  it('importar NUNCA pisa partidas: crea un perfil aunque exista el nombre', () => {
    const b = memoryBackend();
    const a = createProfile('Ana', b);
    b.setItem(saveKeyFor(a.id), JSON.stringify({ ...DEFAULT_SAVE, xp: 1 }));
    const code = exportCode(b);
    const p = importCode(code, b);
    expect(p.id).not.toBe(a.id);
    expect(listProfiles(b)).toHaveLength(2);
    expect(JSON.parse(b.getItem(saveKeyFor(a.id))!).xp).toBe(1);  // intacta
  });

  it('el Invitado también puede exportar (nombre "Invitado", clave legada)', () => {
    const b = memoryBackend();
    b.setItem(SAVE_KEY, JSON.stringify({ ...DEFAULT_SAVE, xp: 42 }));
    const p = importCode(exportCode(b), b);
    expect(p.name).toBe('Invitado');
    expect(JSON.parse(b.getItem(saveKeyFor(p.id))!).xp).toBe(42);
  });

  it('códigos inválidos lanzan bad-code y no tocan el registro', () => {
    const b = memoryBackend();
    for (const bad of ['', 'hola', 'ETA1.@@@@', 'ETA1.' + btoa('{"v":2}'),
      'ETA1.' + btoa('{"v":1,"save":{}}'), 'ETA1.' + btoa('no-json')]) {
      expect(() => importCode(bad, b)).toThrow();
    }
    expect(listProfiles(b)).toEqual([]);
  });

  it('soporta nombres con acentos y emoji (UTF-8 en base64)', () => {
    const b = memoryBackend();
    createProfile('Niña 🐈‍⬛', b);
    const p = importCode(exportCode(b), b);
    expect(p.name).toBe('Niña 🐈‍⬛');
  });
});

/* ══════════════════════════════════════════════════════════════
   gameStore.spec.ts — Persistencia Zustand compatible (Fase 3)
   Lo crítico: 'eta-save' guarda la MISMA forma plana de siempre
   (sin el sobre { state, version } de zustand) para no perder el
   progreso de los jugadores al migrar.
   ══════════════════════════════════════════════════════════════ */
import { describe, it, expect } from 'vitest';
import {
  createGameStore, memoryBackend, DEFAULT_SAVE, SAVE_KEY,
} from '../src/store/gameStore';

describe('gameStore', () => {
  it('sin save previo arranca con los defaults (5 ❤️, todo a 0)', () => {
    const store = createGameStore(memoryBackend());
    expect(store.getState()).toMatchObject(DEFAULT_SAVE);
  });

  it('hidrata un save LEGACY (forma plana escrita por el vanilla original)', () => {
    const backend = memoryBackend();
    backend.setItem(SAVE_KEY, JSON.stringify({
      xp: 230, coins: 87, streak: 4, hearts: 3, gems: 2,
      done: { 'muddy-map': true }, badges: { 'first-quest': true },
      chestsOpened: 1, huntsDone: 1, gymCount: 0, quizCount: 0,
    }));
    const s = createGameStore(backend).getState();
    expect(s.xp).toBe(230);
    expect(s.done['muddy-map']).toBe(true);
    expect(s.badges['first-quest']).toBe(true);
    expect(s.hearts).toBe(3);
  });

  it('save antiguo incompleto: los campos que falten toman el default', () => {
    const backend = memoryBackend();
    backend.setItem(SAVE_KEY, JSON.stringify({ xp: 50, coins: 10 }));
    const s = createGameStore(backend).getState();
    expect(s.xp).toBe(50);
    expect(s.hearts).toBe(5);
    expect(s.done).toEqual({});
  });

  it('save corrupto: no explota y arranca con defaults', () => {
    const backend = memoryBackend();
    backend.setItem(SAVE_KEY, '{oops');
    expect(createGameStore(backend).getState()).toMatchObject(DEFAULT_SAVE);
  });

  it('escribe la forma plana SIN el sobre { state, version } de zustand', () => {
    const backend = memoryBackend();
    const store = createGameStore(backend);
    store.setState({ xp: 120, coins: 33 });
    const raw = JSON.parse(backend.getItem(SAVE_KEY)!);
    expect(raw.xp).toBe(120);
    expect(raw.coins).toBe(33);
    expect(raw.state).toBeUndefined();      // sin sobre zustand
    expect(raw.version).toBeUndefined();
    // exactamente los 11 campos del save original
    expect(Object.keys(raw).sort()).toEqual(Object.keys(DEFAULT_SAVE).sort());
  });

  it('round-trip: lo que escribe un store lo hidrata otro', () => {
    const backend = memoryBackend();
    const a = createGameStore(backend);
    a.setState({ gems: 7, done: { 'vip-guest': true } });
    const b = createGameStore(backend);
    expect(b.getState().gems).toBe(7);
    expect(b.getState().done['vip-guest']).toBe(true);
  });
});

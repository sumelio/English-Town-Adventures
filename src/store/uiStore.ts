/* ══════════════════════════════════════════════════════════════
   uiStore.ts — estado EFÍMERO de la interfaz (Fase 4, React)
   Qué overlay está abierto, el contenido del panel de recompensa,
   el banner de misión activa, la pantalla actual…
   No se persiste: el progreso del jugador vive en gameStore.
   El código legado (ui.ts / game.ts / aivoice.ts) lo usa vía
   `ui()` (getState) sin ser componentes React.
   ══════════════════════════════════════════════════════════════ */
import { create } from 'zustand';

export interface RewardInfo { title: string; detailHtml: string }

interface UIState {
  screen: 'start' | 'game';
  helpOpen: boolean;
  settingsOpen: boolean;
  questLogOpen: boolean;
  reward: RewardInfo | null;
  gameOver: boolean;
  /** Texto del banner de misión activa (null = oculto). */
  banner: string | null;
  /** Voz IA activa (puntito verde en ⚙️). */
  aiOn: boolean;
  /** HUD: campo a "flashear" + nonce para re-disparar la animación. */
  flash: { id: string; n: number } | null;

  setScreen(s: 'start' | 'game'): void;
  openHelp(): void; closeHelp(): void;
  openSettings(): void; closeSettings(): void;
  openQuestLog(): void; closeQuestLog(): void;
  showReward(r: RewardInfo): void; closeReward(): void;
  setGameOver(v: boolean): void;
  setBanner(text: string | null): void;
  setAiOn(v: boolean): void;
  flashHud(id: string): void;
}

export const useUIStore = create<UIState>()((set, get) => ({
  screen: 'start',
  helpOpen: false,
  settingsOpen: false,
  questLogOpen: false,
  reward: null,
  gameOver: false,
  banner: null,
  aiOn: false,
  flash: null,

  setScreen: s => set({ screen: s }),
  openHelp: () => set({ helpOpen: true }),
  closeHelp: () => set({ helpOpen: false }),
  openSettings: () => set({ settingsOpen: true }),
  closeSettings: () => set({ settingsOpen: false }),
  openQuestLog: () => set({ questLogOpen: true }),
  closeQuestLog: () => set({ questLogOpen: false }),
  showReward: r => set({ reward: r }),
  closeReward: () => set({ reward: null }),
  setGameOver: v => set({ gameOver: v }),
  setBanner: text => set({ banner: text }),
  setAiOn: v => set({ aiOn: v }),
  flashHud: id => set({ flash: { id, n: (get().flash?.n ?? 0) + 1 } }),
}));

/** Acceso imperativo para el código no-React (ui.ts, game.ts, aivoice.ts). */
export const ui = () => useUIStore.getState();

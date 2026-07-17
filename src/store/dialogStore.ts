/* ══════════════════════════════════════════════════════════════
   store/dialogStore.ts — estado de VISTA del panel de diálogo (Fase 4)
   El controlador sigue siendo `Dialog` (ui.ts): misiones, paso actual,
   progreso y efectos (TTS, corazones, recompensas). Aquí solo vive lo
   que React pinta: apertura, cabecera del NPC, línea hablada, destello
   del 🔊, la clave de remontaje del paso y el feedback ✅/❌.
   `stepKey` cambia en cada Dialog.renderStep() ⇒ <StepView key=…/>
   se REMONTA y su estado local (opciones falladas, intentos de mic,
   teclado alternativo…) se reinicia — mismas semánticas que el
   `area.innerHTML = ''` legado.
   ══════════════════════════════════════════════════════════════ */
import { create } from 'zustand';
import type { WordInfo } from '../engine/dialogMachine';

export interface NpcHeader { name: string; color: string; accent: string }

export type NpcLine =
  | { kind: 'html'; value: string }     // línea con <v>vocabulario</v> resaltado
  | { kind: 'hidden' }                  // paso listen: texto oculto 🎧
  | { kind: 'plain'; value: string }    // transcripción revelada al acertar
  | null;

export interface Feedback {
  kind: 'ok' | 'bad';
  html: string;                         // mismo HTML que pintaba el legado
  onContinue?: () => void;              // solo en aciertos (CONTINUAR ▶)
}

interface DialogUIState {
  open: boolean;
  npc: NpcHeader | null;
  line: NpcLine;
  speaking: boolean;                    // clase .speaking del botón 🔊
  stepKey: number;                      // nonce de remontaje del paso
  feedback: Feedback | null;
  wordTip: WordInfo | null;             // 💡 palabra subrayada tocada
  setOpen(open: boolean): void;
  setNpc(npc: NpcHeader): void;
  setLine(line: NpcLine): void;
  setSpeaking(speaking: boolean): void;
  bumpStep(): void;
  setFeedback(feedback: Feedback | null): void;
  setWordTip(wordTip: WordInfo | null): void;
}

export const useDialogStore = create<DialogUIState>()(set => ({
  open: false, npc: null, line: null, speaking: false, stepKey: 0, feedback: null,
  wordTip: null,
  setWordTip: wordTip => set({ wordTip }),
  setOpen: open => set({ open }),
  setNpc: npc => set({ npc }),
  setLine: line => set({ line }),
  setSpeaking: speaking => set({ speaking }),
  bumpStep: () => set(s => ({ stepKey: s.stepKey + 1 })),
  setFeedback: feedback => set({ feedback }),
}));

/** Acceso imperativo desde código no-React (Dialog en ui.ts). */
export const dlg = () => useDialogStore.getState();

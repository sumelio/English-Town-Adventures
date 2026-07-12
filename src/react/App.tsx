/* ══════════════════════════════════════════════════════════════
   App.tsx — raíz React (Fase 4)
   Overlays y paneles del juego. Cada componente decide su propia
   visibilidad leyendo uiStore (render null = oculto: Playwright
   trata "no está en el DOM" como hidden).
   ══════════════════════════════════════════════════════════════ */
import { GameScreen } from './GameScreen';
import { StartScreen } from './StartScreen';
import { HUD } from './HUD';
import { QuestBanner } from './QuestBanner';
import { DialogOverlay } from './dialog/DialogOverlay';
import { HelpOverlay } from './overlays/HelpOverlay';
import { SettingsOverlay } from './overlays/SettingsOverlay';
import { QuestLogOverlay } from './overlays/QuestLogOverlay';
import { RewardOverlay } from './overlays/RewardOverlay';
import { GameOverOverlay } from './overlays/GameOverOverlay';

export function App() {
  return (
    <>
      <GameScreen />
      <StartScreen />
      <HUD />
      <QuestBanner />
      <DialogOverlay />
      <QuestLogOverlay />
      <RewardOverlay />
      <GameOverOverlay />
      <HelpOverlay />
      <SettingsOverlay />
    </>
  );
}

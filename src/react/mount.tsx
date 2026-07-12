/* ══════════════════════════════════════════════════════════════
   mount.tsx — monta el árbol React (Fase 4)
   React convive con el DOM legado: se monta en un layer fijo
   (#react-root, pointer-events:none) y cada overlay/modal captura
   sus propios eventos. Los ids/clases son los MISMOS que el HTML
   original: la suite e2e y el CSS no distinguen quién renderiza.
   ══════════════════════════════════════════════════════════════ */
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './ErrorBoundary';

export function mountReact() {
  const el = document.createElement('div');
  el.id = 'react-root';
  document.body.appendChild(el);
  createRoot(el).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>,
  );
}

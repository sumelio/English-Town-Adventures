/* ══════════════════════════════════════════════════════════════
   useModalA11y — accesibilidad de modales (Fase 5)
   - foco al primer elemento accionable al abrir
   - focus-trap: Tab/Shift+Tab ciclan dentro del modal
   - Escape → onClose (opcional; GameOver no se puede descartar)
   - al desmontar devuelve el foco a quien abrió el modal
   El listener vive en el contenedor (no en document): no interfiere
   con los atajos del motor 2D (WASD/E) ni con otros overlays.
   ══════════════════════════════════════════════════════════════ */
import { useEffect, useRef } from 'react';

const FOCUSABLE =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function useModalA11y(onClose?: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose; // siempre la última versión, sin re-correr el efecto principal
  });

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const opener = document.activeElement as HTMLElement | null;
    const focusables = () =>
      Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE))
        .filter(el => el.offsetParent !== null && !el.hasAttribute('disabled'));
    focusables()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closeRef.current) {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const els = focusables();
      if (!els.length) return;
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    root.addEventListener('keydown', onKey);
    return () => {
      root.removeEventListener('keydown', onKey);
      opener?.focus?.();
    };
  }, []);

  return ref;
}

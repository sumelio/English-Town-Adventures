/* ══════════════════════════════════════════════════════════════
   ErrorBoundary — red de seguridad global (Fase 5)
   Si un componente lanza durante el render, en vez de un layer
   vacío se muestra una pantalla amable con opción de recargar.
   El progreso NO se pierde (persist en localStorage 'eta-save').
   ══════════════════════════════════════════════════════════════ */
import { Component, type ReactNode } from 'react';

interface State { error: Error | null }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    // Sin backend: solo consola (suficiente para diagnóstico local/CI)
    console.error('[ErrorBoundary]', error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div id="error-screen" role="alert">
        <div className="start-card">
          <div className="logo-owl">🙈</div>
          <h1>¡Ups! Algo salió mal</h1>
          <p className="tagline">
            Ha ocurrido un error inesperado.<br />
            Tu progreso está guardado — recarga para seguir jugando.
          </p>
          <button className="btn btn-green btn-big" onClick={() => location.reload()}>
            🔄 &nbsp;RECARGAR
          </button>
          <p className="mic-note error-detail">{String(this.state.error)}</p>
        </div>
      </div>
    );
  }
}

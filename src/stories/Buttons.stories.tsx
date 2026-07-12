/* Design system — botones (.btn y .hud-btn de css/style.css).
   Historias de markup puro: sin stores ni motor. */
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Design System/Botones',
  parameters: { layout: 'centered' },
} satisfies Meta;
export default meta;

type Story = StoryObj;

export const Primarios: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <button className="btn btn-green">▶ Jugar</button>
      <button className="btn btn-blue">🔊 Probar voz</button>
      <button className="btn btn-gray">Cerrar</button>
      <button className="btn btn-green" disabled>Deshabilitado</button>
    </div>
  ),
};

export const Grande: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <button className="btn btn-green btn-big">▶ &nbsp;JUGAR</button>
    </div>
  ),
};

export const AccionesHUD: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 10 }}>
      <button className="hud-btn" title="Collocation Gym">💪</button>
      <button className="hud-btn" title="Quiz Show">📺</button>
      <button className="hud-btn" title="Misiones">📜</button>
      <button className="hud-btn" title="Ayuda">❓</button>
      <button className="hud-btn" title="Ajustes">⚙️</button>
    </div>
  ),
};

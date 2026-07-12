/* Design system — barra HUD y banner de misión (markup estático).
   #hud y #quest-banner son position:absolute ⇒ contenedor relativo. */
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Design System/HUD',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;

type Story = StoryObj;

export const BarraSuperior: Story = {
  render: () => (
    <div style={{ position: 'relative', height: 120 }}>
      <div id="hud">
        <div className="hud-item"><span className="hud-icon">🏅</span><span>3</span></div>
        <div className="hud-item"><span className="hud-icon">⚡</span><span>245</span> XP</div>
        <div className="hud-item"><span className="hud-icon">🔥</span><span>7</span></div>
        <div className="hud-item"><span className="hud-icon">🪙</span><span>180</span></div>
        <div className="hud-item"><span className="hud-icon">💎</span><span>2</span></div>
        <div className="hud-item hearts"><span className="hud-icon">❤️</span><span>4</span></div>
        <div id="hud-actions">
          <button className="hud-btn">💪</button>
          <button className="hud-btn">📺</button>
          <button className="hud-btn">📜</button>
          <button className="hud-btn">❓</button>
          <button className="hud-btn">⚙️</button>
        </div>
      </div>
    </div>
  ),
};

export const BannerDeMision: Story = {
  render: () => (
    <div style={{ position: 'relative', height: 160 }}>
      <div id="quest-banner" style={{ top: 30 }}>
        <div className="qb-stage">MISIÓN ACTIVA</div>
        <div className="qb-title">The Muddy Map 🗺️</div>
      </div>
    </div>
  ),
};

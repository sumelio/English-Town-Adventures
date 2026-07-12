/* Design system — libro de misiones: estados de .quest-item y
   rejilla de logros (.badge / .badge.got). */
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Design System/Libro de misiones',
  parameters: { layout: 'centered' },
} satisfies Meta;
export default meta;

type Story = StoryObj;

export const EstadosDeMision: Story = {
  render: () => (
    <div className="ql-card" style={{ width: 440 }}>
      <h2>📜 Misiones</h2>
      <div className="quest-item done">
        <span className="qi-check">✅</span>
        <div>
          <div className="qi-title">The Muddy Map</div>
          <div className="qi-sub">El mapa embarrado</div>
        </div>
        <span className="qi-xp">+40 XP</span>
      </div>
      <div className="quest-item active">
        <span className="qi-check">⭐</span>
        <div>
          <div className="qi-title">Coffee Crisis</div>
          <div className="qi-sub">Crisis del café — habla con Eddy</div>
        </div>
        <span className="qi-xp">+45 XP</span>
      </div>
      <div className="quest-item">
        <span className="qi-check">🔒</span>
        <div>
          <div className="qi-title">Movie Night</div>
          <div className="qi-sub">Noche de cine</div>
        </div>
        <span className="qi-xp">+50 XP<br />+1 💎</span>
      </div>
    </div>
  ),
};

export const Logros: Story = {
  render: () => (
    <div className="ql-card" style={{ width: 440 }}>
      <h3 className="badges-title">🏆 Logros (2/4)</h3>
      <div className="badges-grid">
        <div className="badge got">
          <span className="badge-emoji">🎯</span>
          <span className="badge-name">First Steps</span>
        </div>
        <div className="badge got">
          <span className="badge-emoji">🔥</span>
          <span className="badge-name">On Fire</span>
        </div>
        <div className="badge">
          <span className="badge-emoji">🔒</span>
          <span className="badge-name">???</span>
        </div>
        <div className="badge">
          <span className="badge-emoji">🔒</span>
          <span className="badge-name">???</span>
        </div>
      </div>
    </div>
  ),
};

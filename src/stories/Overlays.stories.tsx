/* Design system — tarjetas de recompensa y game over (.reward-card).
   Se muestra la tarjeta sin el overlay a pantalla completa. */
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Design System/Tarjetas',
  parameters: { layout: 'centered' },
} satisfies Meta;
export default meta;

type Story = StoryObj;

export const Recompensa: Story = {
  render: () => (
    <div className="reward-card">
      <div className="reward-burst">🎉</div>
      <h2>¡Misión completada!</h2>
      <p>The Muddy Map<br /><b>+40 XP</b> · <b>+25 🪙</b></p>
      <button className="btn btn-green btn-big">CONTINUAR</button>
    </div>
  ),
};

export const GameOver: Story = {
  render: () => (
    <div className="reward-card">
      <div className="reward-burst">💔</div>
      <h2>¡Te quedaste sin corazones!</h2>
      <p>Practica un poco más y vuelve a intentarlo.<br />Tus corazones se recargan.</p>
      <button className="btn btn-green btn-big">RECARGAR ❤️</button>
    </div>
  ),
};

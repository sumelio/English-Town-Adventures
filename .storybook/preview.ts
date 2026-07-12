/* Carga el CSS real del juego: las historias muestran las clases
   del design system (.btn, .hud-btn, .quest-item, .badge…) tal y
   como se ven en producción. Fondo cielo del juego por defecto. */
import type { Preview } from '@storybook/react-vite';
import '../css/style.css';

const preview: Preview = {
  parameters: {
    backgrounds: {
      options: {
        cielo: { name: 'Cielo (juego)', value: '#ddf4ff' },
        oscuro: { name: 'Oscuro', value: '#333' },
      },
    },
  },
  initialGlobals: { backgrounds: { value: 'cielo' } },
};

export default preview;

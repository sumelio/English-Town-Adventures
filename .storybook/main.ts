/* ══════════════════════════════════════════════════════════════
   Storybook (Fase 6) — catálogo del design system.
   Setup manual mínimo sobre @storybook/react-vite. viteFinal
   filtra el plugin PWA del vite.config del proyecto (el service
   worker y el manifest no pintan nada en el catálogo) y neutraliza
   `base: './'`, que rompe el router interno de Storybook.
   ══════════════════════════════════════════════════════════════ */
import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/stories/**/*.stories.tsx'],
  framework: { name: '@storybook/react-vite', options: {} },
  viteFinal: (cfg) => ({
    ...cfg,
    base: '/',
    /* VitePWA() devuelve un ARRAY de plugins ⇒ aplanar antes de filtrar */
    plugins: ((cfg.plugins ?? []) as unknown[]).flat(Infinity).filter(
      p => !(p && typeof p === 'object' && 'name' in p &&
             String((p as { name: unknown }).name).startsWith('vite-plugin-pwa')),
    ),
  }),
};

export default config;

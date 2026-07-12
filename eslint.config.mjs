/* ══════════════════════════════════════════════════════════════
   ESLint flat config (Fase 5)
   - src/**: TS estricto + reglas react-hooks + jsx-a11y
   - e2e/** y configs raíz: JS (CommonJS/ESM) con globals de node
   - eslint-config-prettier al final (desactiva reglas de formato)
   ══════════════════════════════════════════════════════════════ */
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default tseslint.config(
  {
    ignores: ['dist/', 'node_modules/', 'test-results/', 'playwright-report/', 'storybook-static/'],
  },

  /* ─── TypeScript + React (src/) ─── */
  ...tseslint.configs.recommended.map(c => ({ ...c, files: ['src/**/*.{ts,tsx}'] })),
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks, 'jsx-a11y': jsxA11y },
    languageOptions: { globals: { ...globals.browser } },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,
      /* El contrato e2e/legacy usa mutación y anotaciones quirúrgicas: */
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },

  /* ─── e2e (Playwright, CommonJS) y configs raíz ───
     Los page.evaluate() usan los globals que main.ts expone en window
     (contrato de test de la Fase 1): se declaran como readonly. */
  {
    files: ['e2e/**/*.js', 'playwright.config.js'],
    ...js.configs.recommended,
    languageOptions: {
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
        ...globals.browser,
        AIVoice: 'readonly',
        Speech: 'readonly',
        MAP_ROWS: 'readonly',
        NPCS: 'readonly',
        QUESTS: 'readonly',
        COLLOCATIONS: 'readonly',
        IDLE_LINES: 'readonly',
        RANKS: 'readonly',
        CHEST_SPOTS: 'readonly',
        BADGES: 'readonly',
        QUIZ_BANK: 'readonly',
        $: 'readonly',
        State: 'readonly',
        Sfx: 'readonly',
        Dialog: 'readonly',
        updateHUD: 'readonly',
        gainXP: 'readonly',
        showBanner: 'readonly',
        awardBadge: 'readonly',
        checkBadges: 'readonly',
        loseHeart: 'readonly',
        questAvailable: 'readonly',
        renderQuestLog: 'readonly',
        TILE: 'readonly',
        player: 'readonly',
        Hunt: 'readonly',
        Chests: 'readonly',
        tryInteract: 'readonly',
        __ttsLog: 'readonly',
        __mockASR: 'readonly',
      },
    },
  },
  {
    files: ['*.mjs'],
    ...js.configs.recommended,
    languageOptions: { globals: { ...globals.node } },
  },

  prettier,
);

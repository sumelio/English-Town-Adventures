# English Town Adventures

Juego RPG 2D en el navegador para aprender **inglés nivel B2** al estilo Duolingo:
explora un pueblo, habla con NPCs de 4 acentos distintos (🇺🇸 🇬🇧 🇦🇺 🇮🇳) y completa
12 misiones encadenadas con ejercicios de vocabulario, gramática, listening y
speaking con reconocimiento de voz real.

**Stack:** React 18 (toda la UI) + TypeScript estricto (módulos ES) +
Canvas 2D + Web Speech API + Zustand (estado persistente) + i18next (UI
es/en) + Vite (dev/build, PWA instalable, misiones lazy) + Vitest/Zod
(58 unit tests) + Storybook. CSS global (sin CSS Modules: los selectores
son el contrato de la suite e2e).

## Cómo jugar

```bash
npm install --legacy-peer-deps   # (peer range de typescript-eslint vs TS)
npm run dev            # Vite con HMR en http://localhost:8765
npm run serve          # vite preview (sirve el build de dist/)
# build de producción:
npm run build          # → dist/ con assets hasheados (base './': sirve en subcarpetas)
npm run typecheck      # tsc --noEmit (strict)
npm run test:unit      # vitest: validación Zod del contenido
npm run lint           # eslint (flat config: ts-eslint + react-hooks + jsx-a11y)
npm run format         # prettier (respeta .prettierignore)
npm run storybook      # catálogo del design system en :6006
npm run storybook:build # → storybook-static/
```

Requisitos: navegador Chromium (Chrome/Edge) para el reconocimiento de voz.
Si el micrófono no está disponible, todos los ejercicios ofrecen alternativa
por teclado.

| Control        | Acción                                           |
| -------------- | ------------------------------------------------ |
| Flechas / WASD | moverse                                          |
| E / Espacio    | hablar, recoger objetos, abrir cofres            |
| Táctil         | D-pad + botón 💬 (móvil, responsive hasta 360px) |

## Características

- **12 misiones** con historia encadenada por distritos (parque, café, cine,
  mercado, biblioteca, clínica, hotel, playa, escuela, granja…).
- **7 tipos de ejercicio:** contexto, vocabulario, elección múltiple,
  collocations, listening (texto oculto + acentos), speaking con coincidencia
  difusa (Levenshtein + contracciones) y respuesta libre por palabras clave.
- **Voz:** TTS del navegador con selección de voz por acento, o proveedores IA
  opcionales (OpenAI / Google / ElevenLabs) configurables desde ⚙️.
- **Modos repetibles:** Collocation Gym 💪 y Grammar Quiz Show 📺 (banco de 32
  preguntas, ronda perfecta = 💎 extra).
- **Enganche:** XP, niveles y rangos, monedas, gemas, cofres sorpresa,
  búsquedas de objetos en el mapa, rachas y 11 logros.
- **Progreso persistente** en `localStorage` (clave `eta-save`).
- **PWA instalable** (manifest + service worker en el build; offline tras la
  primera visita) y **misiones lazy** (12 chunks: solo se descarga lo jugado).
- **UI en español o inglés** (i18next, selector 🇪🇸/🇬🇧 en ⚙️ Ajustes); el
  contenido pedagógico permanece en inglés/español según su función didáctica.

## Tests

Suite e2e de Playwright que automatiza los 19 criterios de aceptación
(desktop 1280px + móvil 375/360px), con mocks deterministas de
`speechSynthesis`/`SpeechRecognition`:

```bash
npm install            # devDeps: @playwright/test + vite
npm run test:e2e       # ~15 s, usa el Chrome del sistema
npm run test:e2e:ui    # modo interactivo
```

## Estructura

```
├── index.html            # body vacío: solo carga /src/main.ts (React pinta todo)
├── css/style.css         # tema estilo Duolingo + responsive móvil (CSS global)
├── public/               # iconos PWA (192/512 + maskable)
├── .storybook/           # Storybook (react-vite): main.ts + preview.ts
├── src/                  # módulos ES en TypeScript estricto
│   ├── main.ts           # entry point: i18n + mountReact() (+ globals de test)
│   ├── bridge.ts         # registro Hunt: rompe el ciclo ui⇄game
│   ├── types.ts          # tipos de dominio (unión discriminada Step, Quest…)
│   ├── aivoice.ts        # TTS por API (opcional): servicio sin DOM
│   ├── speech.ts         # TTS/ASR del navegador + scoring difuso
│   ├── data.ts           # barrel: re-exporta el contenido de content/
│   ├── i18n/             # i18next: es.ts (verbatim, contrato) + en.ts (typeof es)
│   ├── content/          # contenido del juego (una misión por archivo)
│   │   ├── world.ts      # mapa, NPCs, frases idle, cofres
│   │   ├── quests/       # 12 misiones lazy (import()) + index.ts (questsReady)
│   │   ├── collocations.ts / quiz.ts / progression.ts
│   ├── engine/           # lógica PURA (sin DOM), con unit tests
│   │   ├── dialogMachine.ts  # pasos, NPC/acento por paso, Gym/Quiz builders
│   │   ├── rewards.ts        # niveles/rangos, rachas, sorpresas, botín
│   │   ├── badges.ts         # condiciones de los 11 logros
│   │   └── scoring.ts        # fuzzy matching del speaking (Levenshtein…)
│   ├── store/            # gameStore (persist 'eta-save') + uiStore + dialogStore
│   ├── react/            # toda la UI: App, StartScreen, GameScreen (canvas),
│   │                     # HUD, QuestBanner, dialog/ (ejercicios) y overlays/
│   ├── stories/          # historias Storybook del design system (markup + CSS)
│   ├── ui.ts             # controladores: State (fachada), Sfx, Dialog, XP/logros
│   └── game.ts           # canvas: mundo, jugador, NPCs, cofres, loop, initGame()
├── e2e/                  # suite Playwright (contrato de paridad)
├── tests/                # vitest: engine + store + validación Zod (58)
├── .github/workflows/    # ci.yml (typecheck+lint+unit+e2e+build) + deploy.yml (Pages)
├── eslint.config.mjs     # flat config; .prettierrc.json + husky/lint-staged
├── tsconfig.json         # strict, noEmit (Vite transpila)
├── vite.config.mjs
└── docs/
    ├── DOCUMENTACION_FUNCIONAL.md    # producto: mecánicas, misiones, QA §8
    ├── DOCUMENTACION_TECNICA.md      # arquitectura y módulos
    └── PLAN_MIGRACION_REACT.md       # plan por fases (Fases 0-6 ✅)
```

## Estado del proyecto

Jugable y completo. Migración progresiva a React 18 + TypeScript + Vite
(ver `docs/PLAN_MIGRACION_REACT.md`) usando la suite e2e como contrato de
no-regresión. Completadas: Fase 0 (suite e2e), Fase 1 (Vite + módulos ES),
Fase 2 (TypeScript estricto + contenido validado con Zod), Fase 3 (motor
puro en `src/engine/` + estado en Zustand persistiendo en la misma clave
`eta-save`: los jugadores conservan su progreso), Fase 4 (toda la UI en
React 18: portada, HUD, diálogo/ejercicios y overlays; el motor Canvas
sigue fuera de React y se enlaza vía `initGame()`), Fase 5 (calidad:
ESLint+Prettier+husky, ErrorBoundary, accesibilidad con focus-trap y ARIA
en modales, CI de GitHub Actions y deploy a Pages listos) y Fase 6
(PWA instalable, misiones con code-splitting/lazy-loading, i18n es/en
de la UI con i18next y Storybook para el design system). Pendiente
único para publicar con TTS de pago: proxy backend de las API keys
(hoy viajan desde el navegador).

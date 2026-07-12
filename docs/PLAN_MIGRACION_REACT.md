# Plan de migración a React — English Town Adventures

**Estado actual:** vanilla JS (~3.700 líneas: ui.js 705, game.js 542, data.js 1.237,
speech.js 211, aivoice.js 260, index.html 289, style.css 473), sin build, globals
compartidos entre `<script>` clásicos, cache-bust manual `?v=N`.

**Objetivo:** React 18 + TypeScript + Vite con calidad profesional (tests, CI,
lint), **sin regresiones funcionales** (los 19 criterios QA de
DOCUMENTACION_FUNCIONAL.md §8 deben seguir pasando).

**Principio rector:** migrar por capas con el juego siempre jugable al final de
cada fase (strangler pattern). El motor Canvas y la capa de voz **no se
reescriben en React**: se encapsulan.

---

## Arquitectura destino

```
mario_3d/
├── index.html                     # raíz Vite (solo <div id="root">)
├── package.json / vite.config.ts / tsconfig.json
├── .github/workflows/ci.yml       # lint + typecheck + unit + e2e
├── e2e/                           # Playwright (paridad QA §8)
├── src/
│   ├── main.tsx
│   ├── App.tsx                    # enrutado de pantallas (start | game)
│   ├── content/                   # ← data.js tipado y particionado
│   │   ├── quests/ (m1-eddy.ts … m12-farm.ts)
│   │   ├── collocations.ts  quizBank.ts  npcs.ts  badges.ts  map.ts
│   │   └── types.ts               # Quest, Step (union discriminada), NPC…
│   ├── engine/                    # lógica PURA, sin DOM ni React
│   │   ├── dialogMachine.ts       # ← Dialog (estado, pasos, progreso, fails)
│   │   ├── rewards.ts             # XP, niveles, rangos, botín, sorpresas
│   │   ├── badges.ts              # condiciones de logros
│   │   └── scoring.ts             # ← levenshtein/contracciones de speech.js
│   ├── game/                      # Canvas encapsulado (NO JSX interno)
│   │   ├── GameCanvas.tsx         # <canvas> + ref + rAF loop + cleanup
│   │   ├── world.ts  player.ts  npcs.ts  hunt.ts  chests.ts  camera.ts
│   │   └── bridge.ts              # eventos canvas ⇄ React (interact, hint…)
│   ├── services/
│   │   ├── speech.ts              # TTS/ASR (Web Speech) — singleton
│   │   ├── aivoice.ts             # proveedores API + caché LRU
│   │   └── sfx.ts                 # WebAudio
│   ├── store/
│   │   └── gameStore.ts           # Zustand: State + acciones + persist
│   ├── components/
│   │   ├── hud/        HUD.tsx HudStat.tsx HudActions.tsx QuestBanner.tsx
│   │   ├── dialog/     DialogBox.tsx NpcHeader.tsx Feedback.tsx
│   │   │               steps/ InfoStep.tsx OptionsStep.tsx CollocStep.tsx
│   │   │                      SpeakStep.tsx SpeakFreeStep.tsx FindStep.tsx
│   │   ├── overlays/   QuestLog.tsx Badges.tsx Reward.tsx GameOver.tsx
│   │   │               Help.tsx Settings.tsx
│   │   ├── screens/    StartScreen.tsx
│   │   └── common/     Button.tsx Overlay.tsx
│   ├── hooks/          useSpeech.ts useMicInput.ts useKeyboard.ts
│   └── styles/         (decidido en Fase 4: CSS global, sin CSS Modules)
└── docs/
```

**Decisiones técnicas (con justificación):**

| Tema | Elección | Por qué |
|---|---|---|
| Build | Vite | estándar de facto, HMR, hashing de assets (adiós `?v=N`) |
| Lenguaje | TypeScript `strict` | los pasos (`Step`) son una unión discriminada perfecta; caza errores de contenido en compile-time |
| Estado global | Zustand + middleware `persist` | reemplaza 1:1 a `State`+localStorage sin boilerplate; usable también FUERA de React (canvas/engine) — Redux sería sobredimensionado, Context causaría re-renders del HUD en cada acierto |
| Canvas | 1 componente `GameCanvas` con ref y loop propio | React NO debe renderizar el mundo (60 fps); solo montar/desmontar el motor |
| Motor ⇄ React | eventos tipados en `bridge.ts` (mitt o EventTarget) | el canvas emite `interact(npc)`, React abre `DialogBox`; sin acoplamiento |
| Voz | servicios singleton fuera de React + hooks finos (`useSpeech`) | Web Speech/AudioContext son estado imperativo global; un hook que los recree por render rompería el audio |
| Tests | Vitest + React Testing Library + Playwright | unit (engine puro = fácil de testear), componentes, y e2e que replican los tests iframe manuales de hoy |
| Estilos | ~~migrar style.css → CSS Modules~~ → **se conserva el CSS global** (decisión de Fase 4) | los ids/clases son el contrato de la e2e y de las media queries móviles; CSS Modules los reescribiría y rompería la red de seguridad |

---

## Fases

### Fase 0 — Red de seguridad (sin tocar código de producción) ✅ HECHA
1. Rama `migracion-react`; el `main` queda jugable.
2. **Playwright e2e sobre la versión actual**: codificar los 19 criterios QA §8
   (start, misión M1 completa con mocks de TTS/ASR, gym, quiz, ayuda, móvil 375px,
   persistencia). Estos tests son el **contrato de paridad**: la migración
   termina cuando pasan en verde contra la versión React.
3. Mock de `speechSynthesis`/`SpeechRecognition` para e2e determinista.

**Salida:** suite e2e verde contra la app vanilla. ✅ **18/18 tests en verde**
(`npm run test:e2e`, ~16 s):

| Archivo | Cubre |
|---|---|
| `e2e/fixtures.js` | mocks deterministas de TTS (`__ttsLog`) y ASR (`__mockASR`) vía `addInitScript` — speech.js captura las APIs al cargar |
| `e2e/helpers.js` | startGame, openQuest, resolver pasos (opciones/colloc/speak/speak-free), CONTINUAR ▶ |
| `e2e/01-core.spec.js` | QA 1, 2, 5, 7, 8, 13, 14 |
| `e2e/02-mission-m1.spec.js` | QA 3, 4, 6, 11, 17 — M1 completa por UI (9 pasos, hunt incluida) |
| `e2e/03-world.spec.js` | QA 10, 12, 15 |
| `e2e/04-repeatables.spec.js` | QA 16 + humo del Gym 💪 |
| `e2e/05-help.spec.js` | QA 18 |
| `e2e/mobile.spec.js` | QA 9, 19 (proyecto `mobile`: 375×667 táctil + chequeo a 360px) |

Config: `playwright.config.js` — `channel: 'chrome'` (Chrome del sistema, sin
descargar browsers), `webServer: python3 -m http.server 8765`, proyectos
`desktop` (1280×800) y `mobile`. Scripts npm: `test:e2e`, `test:e2e:ui`, `serve`.

### Fase 1 — Vite + módulos ES (aún sin React) ✅ HECHA
1. Vite instalado como devDep (`vite.config.mjs`, puerto 8765; el package.json
   es `"type":"commonjs"` por Playwright, de ahí el `.mjs`). Scripts:
   `dev`, `build`, `preview`.
2. `git mv js/*.js src/` y conversión a ESM: grafo de imports explícito
   `main.js → {aivoice ⇄ speech} + data → ui → game`. Nuevos archivos:
   - `src/main.js` — único entry point; expone en `window` los objetos que usa
     la suite e2e vía `page.evaluate` (QUESTS, Dialog, State, Hunt, Chests,
     player, TILE…). La app NO depende de esos globals.
   - `src/bridge.js` — registro `{ hunt }`: game.js asigna `bridge.hunt = Hunt`
     y ui.js lo consume, rompiendo el ciclo ui⇄game.
3. index.html: los 5 `<script src="js/*.js?v=11">` → un solo
   `<script type="module" src="/src/main.js">`; `?v=11` fuera también del CSS
   (Vite hashea JS y CSS en `npm run build`; en Fase 1 python http.server aún
   podía servir la app sin build — desde la Fase 2 los `.ts` exigen Vite).
4. e2e de Fase 0: **18/18 en verde** sin tocar ninguna spec (dos corridas),
   `npm run build` OK (dist/ con sourcemaps) y `npm run dev` con HMR verificado.

**Riesgo clave (materializado y resuelto):** el ciclo ui⇄game era real y
letal en ESM — game.js evalúa `const canvas = $('game-canvas')` en top-level;
si ui.js importara game.js, `$` estaría en TDZ → ReferenceError. El registro
`bridge.js` lo rompe (tipado en Fase 2 con el contrato `HuntSystem`; si hace
falta un event bus más rico, se hará al montar `GameCanvas` en la Fase 4).
El ciclo speech⇄aivoice sí es seguro (uso solo en runtime) y se dejó directo.

### Fase 2 — TypeScript estricto ✅ HECHA
1. `typescript@7` + `tsconfig.json` `strict` (`moduleResolution: "bundler"`,
   `noEmit`); `git mv src/*.js → .ts` con imports extensionless. Checkpoint
   intermedio: **e2e 18/18 con .ts aún sin tipos** (aísla regresiones
   estructurales de las de tipado). ⚠️ Consecuencia: python http.server ya no
   puede servir la app → `playwright.config` levanta `npx vite` como webServer.
2. **Tipos de dominio** en `src/types.ts` (el mayor retorno de la migración):
   la unión discriminada `Step` real quedó con 8 tipos (se añadió `vocab`;
   `expected` es `string[]`; `listen` lleva `accent + speaker: NpcKey`), más
   `Quest`, `NPC`, `Option`, `Badge`, `QuizQuestion` y el contrato
   `HuntSystem` que tipa el bridge. `data.ts` validó contra `Step` sin un
   solo error. De 415 errores strict (ui 203 · game 114 · aivoice 61 ·
   speech 37) a **0** con anotaciones quirúrgicas (sin tocar lógica).
3. `data.ts` (1.239 líneas) partido en `src/content/`: una misión por archivo
   (`quests/muddy-map.ts` … ×12 + barrel con el orden), `world.ts`,
   `collocations.ts`, `progression.ts`, `quiz.ts`; `data.ts` queda como
   barrel → **ningún consumidor cambió sus imports**.
4. **Validación Zod en Vitest** (`tests/content.spec.ts`, 13 tests):
   exactamente un `ok` por options, `requires` apunta a una misión anterior,
   gap `___` y `ok ∈ w` en collocations, acento de `listen` = acento del
   speaker, coordenadas dentro del mapa, BADGES = ids de `checkBadges()`,
   bancos con tamaño mínimo para Gym (5) y Quiz (8).
5. Servicios de voz tipados: tipos SR mínimos locales en speech.ts (lib.dom
   no trae SpeechRecognition), `Provider`/`VoiceConfig` y `FETCHERS:
   Record<Exclude<Provider,'browser'>, …>` en aivoice.ts.

**Salida (verificada):** `tsc --noEmit` limpio · unit 13/13 · e2e 18/18 ·
`npm run build` OK (28 módulos).

### Fase 3 — Motor puro + store (el "cerebro" sale del DOM) ✅ HECHA
1. `src/engine/` — lógica 100% pura (sin DOM/audio), con la aleatoriedad
   inyectada por parámetro `rng` para tests deterministas:
   - `dialogMachine.ts`: navegación de pasos (startPos/advance/stepAt),
     resolución NPC/acento/texto por paso (npcKeyFor, accentFor, lineFor,
     strip/vocabHtml), `isPerfectRound` y los builders de Gym 💪/Quiz 📺.
   - `rewards.ts`: levelFor/rankFor, streakBonus, levelUpReward (monedas
     crecientes, 💎 cada 3 niveles), rollSurprise (3%/15%) y rollLoot (~30%).
   - `badges.ts`: `earnedBadgeIds(snapshot)` con las 11 condiciones.
   - `scoring.ts`: fuzzy matching del speaking (normalize, contracciones,
     Levenshtein, score/evaluate/hasKeywords) extraído de speech.ts.
2. `store/gameStore.ts`: `State` → **Zustand vanilla + persist**. El
   adaptador `rawStorage` guarda la MISMA forma plana en la misma clave
   `eta-save` (sin el sobre `{state, version}` de zustand) ⇒ **los
   jugadores no pierden su progreso** (y el save nuevo sigue siendo
   legible por versiones anteriores). `createGameStore(backend?)` permite
   inyectar un backend en memoria en los tests (node sin localStorage).
3. ui.ts queda como vista: `State` pasa a ser una **fachada mutable con
   getters/setters** sobre el store — la API que usan game.ts y la suite
   e2e (`State.hearts = 2`, `State.done[id] = true`, load/save/level/rank)
   no cambió; `Dialog` delega toda la lógica en engine/ y conserva DOM,
   audio y efectos. `Speech.evaluate/hasKeywords` re-exportan scoring.
4. **+45 unit tests Vitest** (58 en total con los 13 de contenido):
   scoring, rewards, badges (incl. `legend` = todas las no repetibles),
   dialogMachine (builders 5/8 pasos, perfect round) y gameStore
   (hidratación de saves legacy/incompletos/corruptos, forma plana exacta
   de 11 campos, round-trip) — nada de esto tenía unit tests.

**Salida (verificada):** lógica de juego testeada sin navegador — tsc
limpio · unit 58/58 · e2e 18/18 · build OK (35 módulos, zustand incluido).

### Fase 4 — React (la única fase visualmente arriesgada) ✅ HECHA
Ejecutada en 6 etapas (A→F), cada una validada con la e2e completa antes
de la siguiente. React se montó en un layer fijo `#react-root`
(`pointer-events:none`; cada hijo captura los suyos) conviviendo con el
HTML legado, que fue encogiendo hasta quedar el `<body>` vacío:
1. **A — Setup**: `npm i react react-dom` + `@vitejs/plugin-react` +
   `"jsx": "react-jsx"` + `mountReact()` en main.ts + `store/uiStore.ts`
   (overlays abiertos, screen, banner, aiOn, flash del HUD).
2. **B — Overlays hoja**: `Help`, `Settings` (aivoice refactorizado a
   servicio sin DOM: `getConfig/saveConfig/testVoice`), `QuestLog`,
   `Reward`, `GameOver`. Render `null` = oculto (Playwright trata "no
   está en el DOM" como hidden).
3. **C — `HUD` + `QuestBanner`**: contadores por selector de
   `gameStore` (zustand vanilla + `useStore`); el destello `hud-flash`
   sigue siendo imperativo vía `uiStore.flash` + `useEffect`.
4. **D — `dialog/`** — el núcleo: `dialogStore` (npc, línea, stepKey,
   feedback) + `DialogOverlay` + `StepView` + `steps.tsx` /
   `speakSteps.tsx` (info/vocab/choice/listen/find/colloc/speak/
   speak-free). `Dialog` (ui.ts) queda como **controlador** (contrato
   `window.Dialog` de la e2e); `renderStep()` solo actualiza la línea
   del NPC y hace `bumpStep()` ⇒ `<StepView key={stepKey}/>` se remonta
   y el estado local del ejercicio se reinicia (equivale al
   `innerHTML=''` legado). El feedback reproduce el HTML legado
   ("💡 ¿Por qué…" + CONTINUAR ▶) con click delegado.
5. **E — `StartScreen`** (máquina start|game en uiStore) y
   **F — `GameScreen`**: canvas + D-pad en React; `game.ts` expone
   `initGame()` (se llama al montar, enlaza canvas/controles) y
   `startGame()` (botón ▶ JUGAR). El loop rAF NO usa estado React.
6. index.html quedó sin markup (solo el script); ui.ts sin eventos
   globales de DOM.

**Desviaciones conscientes del plan:** (a) **sin CSS Modules** — el CSS
global se conserva tal cual porque los ids/clases son el contrato de la
e2e y de las media queries móviles; (b) el orden StartScreen/DialogBox
se invirtió (D antes que E) por riesgo; (c) no hizo falta `GameCanvas`
con destroy: el motor es un singleton que vive toda la sesión.

**Salida (verificada):** tsc limpio · unit 58/58 · e2e 18/18 en desktop
y 375px (12s) · build OK (63 módulos, React incluido).

### Fase 5 — Calidad profesional ✅ HECHA
1. **ESLint** (typescript-eslint, react-hooks, jsx-a11y) + **Prettier** + **husky** pre-commit. ✅
   `eslint.config.mjs` (flat config, ESLint 10): recommended de ts-eslint +
   react-hooks + jsx-a11y en `src/`, bloque para `e2e/` con los globals de
   `window` como readonly, y `eslint-config-prettier` al final. 92 errores
   iniciales → 0 (catch sin variable, `Dialog.noteFail()` en vez de mutar
   desde React, labels asociados en Settings…). Pre-commit: husky 9 +
   lint-staged (eslint --fix en ts/tsx y e2e; prettier en json/md/yml/mjs).
2. **CI GitHub Actions** ✅ — `.github/workflows/ci.yml`: 3 jobs (quality =
   typecheck+lint+unit · e2e Playwright con `--with-deps chrome` y report
   como artefacto si falla · build con `dist/` como artefacto).
3. **Error boundary** global + pantalla de error amable. ✅
   `src/react/ErrorBoundary.tsx` envuelve `<App/>` en mount.tsx; muestra
   `#error-screen` (mismo look de portada) con botón RECARGAR — el progreso
   sobrevive porque persiste en `eta-save`.
4. Accesibilidad. ✅ — hook `useModalA11y` (foco inicial + focus-trap
   Tab/Shift+Tab + Escape opcional + devolución de foco; listener en el
   contenedor para no chocar con WASD/E) en Help/QuestLog/Reward/Settings/
   GameOver (este sin Escape: hay que pulsar RECARGAR). `role="dialog"`/
   `alertdialog` + `aria-modal` + `aria-labelledby` en todos los overlays
   (el de conversación solo ARIA: Escape/autofocus interferirían con el
   speaking). `aria-label` en botones icono (HUD, 🔊/✕ del diálogo, 👁 de
   Settings, D-pad/💬) y `aria-hidden` en decorativos.
5. **Deploy automático** (GitHub Pages) por push a main. ✅ —
   `.github/workflows/deploy.yml` + `base: './'` en Vite. El repo aún no
   tiene remote: los workflows quedan listos y se activan al publicar
   (Settings → Pages → Source = GitHub Actions).

**Desviaciones conscientes:** (a) typescript bajado de 7.x a **5.9**
(typescript-eslint 8 exige `<6.1`; tsc sigue 0 errores) y los `npm install`
llevan `--legacy-peer-deps`; (b) **Prettier no reformatea en masa**
(`.prettierignore` cubre `src/content/`, `css/`, `docs/`): el estilo
compacto alineado a mano es deliberado y el diff gigante no aportaba;
(c) deploy en Pages y no Vercel (gratis, sin cuenta extra).

**Salida (verificada):** tsc 0 · **eslint 0** · unit 58/58 · e2e 18/18
(13s) · build OK con base relativa.

### Fase 6 — Mejoras post-migración ✅ HECHA (4 de 5)

- ✅ **6.1 PWA** con `vite-plugin-pwa@1.3` (`generateSW`, `autoUpdate`,
  `injectRegister: 'script-defer'`): manifest (nombre, theme-color,
  iconos 192/512 + maskable generados en `public/`), precache de ~23
  entradas (~600 KiB). `devOptions` apagado ⇒ dev y e2e corren SIN
  service worker (cero interferencia con el contrato).
- ✅ **6.2 Lazy-loading de misiones**: cada misión vive en
  `src/content/quests/*.ts` y se carga con `import()` dinámico;
  `index.ts` muta `QUESTS[]` in-place y expone la barrera
  `questsReady` que `startGame()` espera antes de crear el mundo
  (el e2e sigue leyendo `window.QUESTS` de forma síncrona una vez
  visible el juego). Rollup emite **12 chunks** de ~2,6-3,7 kB.
- ✅ **6.3 i18n es/en** con i18next + react-i18next: locales como
  módulos TS (`es.ts` **verbatim** del texto legado = contrato e2e
  intacto; `en.ts` tipado `Locale = typeof es` ⇒ paridad de claves
  en compilación). Español por defecto, persistencia en
  localStorage `eta-lang`, selector `#sel-lang` (🇪🇸/🇬🇧) en Ajustes.
  Alcance deliberado: solo el chrome de UI React; los strings del
  motor (banners/hints de game.ts-ui.ts) y el contenido pedagógico
  quedan fuera (son material didáctico, no UI).
- ✅ **6.4 Storybook 10** (`@storybook/react-vite`, setup manual sin
  `init`): `.storybook/main.ts` reusa el vite.config del proyecto
  pero en `viteFinal` neutraliza `base: './'` y excluye el plugin
  PWA (ojo: `VitePWA()` devuelve un array anidado ⇒ `flat(Infinity)`
  antes de filtrar). 4 archivos de historias en `src/stories/`
  (botones, HUD, quest log/logros, overlays) como markup puro +
  `css/style.css` real. Scripts `storybook` / `storybook:build`.
- ⏳ **PENDIENTE — Proxy backend para las API keys de TTS** (hoy
  viajan desde el navegador; aceptable en local, no para publicar)
  — función serverless. Único punto de la Fase 6 no ejecutado
  (fuera del alcance elegido); sigue siendo el requisito para
  publicar con proveedores de TTS de pago.

**Salida (verificada):** tsc 0 · eslint 0 · unit 58/58 · e2e 18/18
(12,1s) · build OK (12 chunks de misiones + precache PWA) ·
`storybook build` OK.

---

## Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Regresión funcional silenciosa | Alto | Fase 0: e2e ANTES de migrar; es el contrato |
| Autoplay de audio bloqueado al cambiar el flujo de eventos | Medio | conservar el patrón actual: primer `speak()` siempre tras gesto del usuario |
| Re-render de React interfiriendo con el loop del canvas | Medio | canvas fuera del árbol reactivo (ref + rAF propio), memo/selectores en HUD |
| Web Speech API sin tipos/estándar entre navegadores | Bajo | mantener la capa `services/speech.ts` ya probada, solo tipada |
| Pérdida de progreso de jugadores | Bajo | misma clave/forma de localStorage + test de migración de guardado |
| Dependencias circulares al modularizar | Medio | Fase 1 introduce bridge de eventos antes de partir archivos |

## Estimación orientativa (1 dev)

| Fase | Esfuerzo |
|---|---|
| 0 Red de seguridad | 1-2 días |
| 1 Vite + ESM | 0,5-1 día |
| 2 TypeScript | 1,5-2 días |
| 3 Motor puro + store | 2-3 días |
| 4 React UI | 4-6 días |
| 5 Calidad/CI | 1-2 días |
| **Total** | **~2-3 semanas** a tiempo parcial |

## Criterio de "hecho"

1. Los 19 QA de DOCUMENTACION_FUNCIONAL.md §8 automatizados y en verde (desktop + 375px).
2. `tsc --noEmit`, ESLint y Vitest en verde en CI.
3. Guardados previos (`eta-save`) cargan sin pérdida.
4. Lighthouse ≥ 90 en Performance/Best Practices en móvil.
5. Docs actualizadas (TECNICA reescrita a la nueva arquitectura).

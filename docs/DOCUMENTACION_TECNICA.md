# English Town Adventures — Documentación Técnica

> RPG 2D para navegador orientado al aprendizaje de inglés nivel B2 con
> reconocimiento de voz (speaking) y síntesis de voz multi-acento (listening).

**Versión:** 1.0 · **Stack:** HTML5 + CSS3 + JavaScript vanilla (ES2020+) · **Sin dependencias externas ni backend.**

---

## 1. Arquitectura general

```
┌─────────────────────────────────────────────────────────────┐
│                        index.html                           │
│   (pantallas, HUD, overlays, canvas, controles táctiles)    │
└─────────────────────────────────────────────────────────────┘
        │ carga en orden (scripts al final del <body>)
        ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  speech.js   │→ │   data.js    │→ │    ui.js     │→ │   game.js    │
│ Motor de voz │  │ Contenido:   │  │ Estado, HUD, │  │ Motor 2D:    │
│ TTS + ASR +  │  │ mapa, NPCs,  │  │ diálogos y   │  │ render,      │
│ fuzzy match  │  │ misiones B2  │  │ ejercicios   │  │ física, loop │
└──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘
```

El **orden de carga importa**: `ui.js` consume `NPCS`/`QUESTS` de `data.js`,
y `game.js` consume `$`, `State`, `Dialog`, `Sfx` de `ui.js`.

No hay bundler ni build: se sirve estático con cualquier servidor HTTP
(`python3 -m http.server 8765`).

### Estructura de archivos

```
mario_3d/
├── index.html               # Vistas y overlays (una sola página)
│                            #   incluye #help-overlay "❓ Cómo jugar":
│                            #   guía de reglas estática (9 .help-sec) abierta
│                            #   desde #btn-help-start (portada) o #btn-help
│                            #   (HUD) y cerrada con #btn-close-help (ui.js)
├── css/style.css            # Tema visual estilo Duolingo + responsive móvil:
│                            #   @media ≤640px — HUD con flex-wrap y botones
│                            #   agrupados en #hud-actions (2ª fila propia),
│                            #   #quest-banner top:84px (bajo el HUD de 2 filas),
│                            #   diálogo/overlays compactos, 100dvh y
│                            #   env(safe-area-inset-bottom); @media ≤360px extra.
│                            #   #dialog-box va CENTRADO en pantalla (overlay
│                            #   flex center, radios completos), no bottom-sheet
├── js/
│   ├── aivoice.js           # Voz IA por API (OpenAI/Google/ElevenLabs) + panel ⚙️
│   ├── speech.js            # Módulo Speech (IIFE): TTS, ASR, scoring
│   ├── data.js              # MAP_ROWS, NPCS, QUESTS, IDLE_LINES
│   ├── ui.js                # State, Sfx, HUD, Dialog (motor de ejercicios)
│   └── game.js              # Canvas: tilemap, jugador, NPCs, cámara, loop
└── docs/                    # Esta documentación
```

---

## 2. Módulo de voz — `js/speech.js`

Módulo autocontenido (IIFE) que expone la API pública:

| Función | Firma | Descripción |
|---|---|---|
| `speak` | `(text, lang='en-US', rate=0.92) → Promise` | Sintetiza voz con el acento indicado (`speechSynthesis`). |
| `stop` | `()` | Cancela cualquier síntesis en curso. |
| `listen` | `(lang) → Promise<string[]>` | Abre el micrófono y devuelve hasta 4 transcripciones alternativas (`SpeechRecognition`). |
| `stopListening` | `()` | Detiene el reconocimiento. |
| `evaluate` | `(alternativas, esperadas) → {score, heard, expected}` | Mejor puntuación difusa entre lo oído y las frases válidas. |
| `hasKeywords` | `(alternativas, keywords, needed=1) → bool` | Valida respuestas libres por palabras clave. |
| `supported` | `bool` | `true` si el navegador soporta ASR (Chrome/Edge). |

### 2.1 TTS multi-acento (`speak`, `pickVoice` — speech.js:28)

- Acentos soportados: `en-US`, `en-GB`, `en-AU`, `en-IN`.
- `pickVoice` selecciona voz por lista de preferencia (`PREFERRED`, voces de
  alta calidad de macOS/Chrome como *Samantha, Daniel, Karen, Rishi*),
  con fallback a coincidencia por `lang` y finalmente a cualquier voz `en-*`.
- Las voces se cargan de forma asíncrona (`synth.onvoiceschanged`).
- `rate=0.92`: ligeramente más lento que velocidad nativa, apto para B2.

### 2.2 ASR — reconocimiento de voz (`listen` — speech.js:67)

- Usa `window.SpeechRecognition || webkitSpeechRecognition`.
- `maxAlternatives = 4`: se evalúan todas las hipótesis del reconocedor,
  no solo la primera (reduce falsos negativos).
- La promesa rechaza con `Error('no-speech')`, `'not-allowed'`, etc.;
  la UI traduce estos errores a mensajes amigables.

### 2.3 Algoritmo de coincidencia difusa (speech.js:95-181)

Pipeline de normalización y puntuación:

1. **`normalize`**: minúsculas, apóstrofes unificados, elimina signos,
   colapsa espacios.
2. **`expand`**: expande contracciones (`i'm → i am`, `can't → cannot`…)
   mediante el diccionario `CONTRACTIONS` para que *"I'd like"* ≡ *"I would like"*.
3. **Filtrado de muletillas** (`FILLER`): `a, an, the, uh, um, please`
   no penalizan.
4. **`wordsMatch`**: igualdad exacta o distancia **Levenshtein** tolerada
   (≤1 para palabras de 4-6 letras, ≤2 para ≥7) → tolera errores leves de
   pronunciación/transcripción.
5. **`score`**: emparejamiento greedy 1-a-1 de tokens →
   `aciertos / tokens_esperados` ∈ [0,1] (bolsa de palabras; no exige orden).

**Umbrales usados por la UI:**

| Contexto | Umbral |
|---|---|
| Speaking por voz (`renderSpeak`) | `score ≥ 0.65` |
| Respuesta escrita (fallback) | `score ≥ 0.70` |
| Respuesta libre (`speak-free`) | `≥ needed` keywords presentes |

### 2.4 Voz generada por IA — `js/aivoice.js`

Módulo opcional que sustituye el TTS del navegador por **voces de IA vía
API REST**, manteniendo la misma interfaz. `Speech.speak()` delega en
`AIVoice.speak(text, accent)` cuando `AIVoice.enabled()` es `true`
(proveedor ≠ navegador **y** API Key presente); ante cualquier error hace
**fallback silencioso** a la voz local (speech.js:62-71).

**API pública:** `AIVoice.speak(text, accent) → Promise` ·
`AIVoice.stop()` · `AIVoice.enabled() → bool`.

| Proveedor | Endpoint | Estrategia de acento |
|---|---|---|
| `openai` | `POST api.openai.com/v1/audio/speech` (modelo `gpt-4o-mini-tts`) | Voz por acento (`nova/fable/shimmer/alloy`) + campo `instructions` ("Speak with a British accent…") |
| `google` | `POST texttospeech.googleapis.com/v1/text:synthesize?key=…` | Voces **Neural2 nativas por región**: `en-US-Neural2-F`, `en-GB-Neural2-B`, `en-AU-Neural2-A`, `en-IN-Neural2-A` (respuesta base64 → Blob) |
| `eleven` | `POST api.elevenlabs.io/v1/text-to-speech/{voiceId}` (`eleven_multilingual_v2`) | **Voice ID configurable por acento** desde el panel ⚙️ |
| `browser` | — | Web Speech API local (por defecto, gratis) |

Detalles de implementación:

- **Configuración persistente** en `localStorage` clave **`eta-voice-config`**:
  `{ provider, apiKey, eleven: {accent → voiceId} }`. La clave **nunca sale
  del dispositivo** salvo hacia el proveedor elegido (llamada directa
  browser → API, sin backend intermedio).
- **Caché LRU de audio** (`Map` de 60 entradas, `URL.createObjectURL`):
  textos repetidos (replay 🔊, reintentos) no vuelven a facturar contra la API.
- **Panel ⚙️** (`#settings-overlay`): selector de proveedor, campo API Key
  (tipo password con toggle 👁), voice IDs de ElevenLabs por acento, selector
  de acento + botón **🔊 Probar voz** (genera un sample real y reporta
  éxito/error), y guardado. Accesible desde la pantalla de inicio y el HUD;
  un **puntito verde** sobre ⚙️ indica "voz IA activa".
- Anthropic (Claude) no ofrece API de TTS, por lo que no figura como
  proveedor (se aclara en el propio panel).

> ⚠️ **Seguridad**: exponer una API Key en el navegador es aceptable para
> uso personal/local. Para publicar el juego, crear un proxy backend que
> custodie la clave y aplique rate-limiting.

---

## 3. Contenido del juego — `js/data.js`

### 3.1 Mapa (`MAP_ROWS`)

Tilemap ASCII de **44×30** celdas (1 carácter = 1 tile de 48 px).
Distritos: parque + café + **mercado** + **escuela** (norte), **bosque** (este),
cine + **biblioteca** (calle), **clínica** + **hotel** (sur),
**granja con campos** (sureste) y **playa con muelle** (costa inferior).

| Carácter | Tile | ¿Sólido? |
|---|---|---|
| `G` | Césped | No |
| `.` | Plaza (ajedrezada) | No |
| `S` | Acera | No |
| `R` | Calle | No |
| `d` | Tapete de entrada (puerta) | No |
| `A` | Arena de playa | No |
| `P` | Muelle de madera (sobre agua) | No |
| `#` | Muro de edificio | Sí |
| `a-z` | Letra de letrero (cafe/cinema/stop/market/library/clinic/hotel/school/farm) | Sí |
| `T` | Árbol | Sí |
| `W` | Agua (estanque / mar) | Sí |
| `F` | Fuente | Sí |
| `B` | Banca (fondo césped/plaza/arena según vecinos) | Sí |

> ⚠️ Los letreros usan **minúsculas** para no colisionar con los códigos de
> tile en mayúsculas, y **nunca contienen la letra `d`** (reservada para
> puertas transitables). El renderizador los dibuja en mayúsculas
> (game.js, rama `default` de `drawTile`).
>
> La línea amarilla central de la calle es genérica: se dibuja en el tile `R`
> cuyo vecino inferior también es `R` y el superior no (funciona con cualquier
> calle de 2 filas, sin filas hardcodeadas).

### 3.2 NPCs (`NPCS`)

```js
{ name, accent, flag, label, color, x, y, role }
```
`x, y` en coordenadas de tile. El acento del NPC define el `lang` del TTS
y del ASR durante sus pasos.

**13 NPCs**: lin 🇦🇺, eddy 🇦🇺, zari 🇺🇸 (café), oscar 🇬🇧 (cine),
priya 🇮🇳 (turista), duo 🇺🇸 (entrevistador + gym), raj 🇮🇳 (mercado),
maya 🇬🇧 (biblioteca), sam 🇺🇸 (clínica), felix 🇬🇧 (hotel),
chloe 🇦🇺 (socorrista de playa), **amara 🇮🇳 (maestra de la escuela)** y
**bo 🇺🇸 (granjero)**. Cada uno tiene su `IDLE_LINES[key]`.

### 3.3 Misiones (`QUESTS`)

```js
{
  id: 'coffee-crisis',
  npc: 'zari',            // NPC que da la misión
  requires: 'muddy-map',  // gating: misión previa obligatoria (opcional)
  title, titleEs,
  xp, coins,              // recompensa al completar
  gem,                    // opcional: gemas 💎 extra al completar
  steps: [ ... ]          // secuencia lineal de pasos
}
```

**Tipos de paso** (contrato consumido por `Dialog.renderStep`, ui.js:187):

| `type` | Campos propios | Mecánica |
|---|---|---|
| `info` | `npcText`, `translationHint?` | Narrativa; TTS + botón *Continuar*. |
| `vocab` | `word`, `question`, `options[]`, `explain` | Deducción de vocabulario por contexto. La frase del paso anterior **permanece visible** con la palabra subrayada (`<v>…</v>`). |
| `choice` | `npcText?`, `question`, `options[]`, `explain` | Selección de la mejor respuesta B2. |
| `listen` | `audioText`, `accent`, `speaker`, `question`, `options[]`, `explain` | **Texto oculto**: solo audio + pregunta de comprensión. Al acertar se revela la transcripción. |
| `speak` | `say`, `expected[]`, `prompt`, `hint?` | Repetir frase por micrófono; evaluación difusa. |
| `speak-free` | `prompt`, `keywords[]`, `needed`, `sample` | Producción oral libre validada por keywords. |
| `colloc` | `s` (frase con `___`), `w[]` (opciones), `ok` (correcta), `explain` | Gap-fill de **collocations**: elegir la palabra que combina naturalmente. Al acertar se rellena el hueco y se reproduce la frase completa por TTS. |
| `find` | `npcText`, `prompt`, `items[]` = `{id, emoji, name, x, y}` | **Búsqueda de pistas en el mundo**: el diálogo se cierra y los objetos aparecen flotando en el mapa (coordenadas de tile). El jugador los recoge con E/💬 (`Hunt`, game.js). Al recoger el último, la misión avanza sola al siguiente paso y se avisa con un toast "vuelve con el NPC". Reabrir el diálogo a mitad muestra la lista con los ya encontrados ✔. |

Convenciones:
- `options[]` = `{ t: 'texto', ok: bool }` — se barajan al renderizar.
- `<v>palabra</v>` dentro de `npcText` → se transforma en
  `<span class="vocab-word">` (subrayado punteado clicable).
- `speaker` permite que hable un NPC distinto al dueño de la misión
  (usado en *The Big Interview* para rotar los 4 acentos).

### 3.x Banco de collocations (`COLLOCATIONS` — data.js)

Array de 24 ítems B2 con el mismo contrato que un paso `colloc`
(`{ s, w, ok, explain }`), enfocados en errores típicos de hispanohablantes
(make/do/take, heavy rain, strong coffee, adverbio + adjetivo…).

Se consume desde dos lugares:
1. **Misiones**: las 12 quests incluyen 1 paso `colloc` temático embebido.
2. **Collocation Gym** (`Dialog.buildGymQuest()` en ui.js): misión sintética
   `{ id: 'colloc-gym', repeatable: true, xp: 15, coins: 10 }` con 1 paso `info`
   (Duo) + 5 ítems aleatorios del banco. `repeatable: true` hace que
   `completeQuest` **no** la marque en `State.done`, por lo que puede jugarse
   infinitas veces. Se lanza con `Dialog.startGym()` desde:
   - el botón **💪** del HUD (`btn-gym`), o
   - hablando con **Duo** cuando no tiene misión pendiente (game.js `tryInteract`).
   Si el jugador cierra el gym a medias, la sesión se reutiliza
   (`Dialog.gymQuest` + `Dialog.progress['colloc-gym']`) para no mezclar sets.

### 3.y Datos del sistema de recompensas (data.js)

- **`RANKS`** (10): título de rango por nivel (`Newcomer` → `English Master`);
  `State.rank` = `RANKS[min(level−1, 9)]`.
- **`CHEST_SPOTS`** (14): coordenadas transitables donde pueden aparecer los
  cofres misteriosos 🎁 (consumidas por `Chests`, game.js).
- **`BADGES`** (11): logros `{id, emoji, name, desc}` — misiones, rachas,
  búsquedas, cofres, gemas, gym, quiz, nivel, monedas y final de historia.

### 3.z Banco del Grammar Quiz Show (`QUIZ_BANK` — data.js)

Array de **32 preguntas B2** (procedentes del cuestionario de referencia
`inputs/English_Quiz_Reference.docx`): collocations, comparativos, reported
speech, modales (must/need/had to/shall), artículos, phrasal verbs, relativos,
presente continuo vs. simple y tag questions.

Contrato por ítem: `{ q, options: [{t, ok?}×3], explain }` — mismo esquema de
opciones que un paso `choice` (exactamente una `ok: true`); los distractores
son errores típicos del hispanohablante (*cooker*, *assist*, *must to*,
*more easier*, *a complain*…) y `explain` está en español.

Se consume desde `Dialog.buildQuizQuest()` (ui.js): misión sintética
`{ id: 'quiz-show', npc: 'amara', repeatable: true, xp: 25, coins: 20 }` con
1 paso `info` + **8 preguntas aleatorias** del banco convertidas a pasos
`choice` con `label` de progreso (`📺 QUIZ SHOW — Pregunta n/8`). Se lanza con
`Dialog.startQuiz()` desde:
- el botón **📺** del HUD (`btn-quiz`), o
- hablando con **Amara** cuando no tiene misión pendiente (game.js `tryInteract`).

**Ronda perfecta**: `Dialog.start` reinicia `this.fails = 0` y cada opción
errónea lo incrementa (`renderOptions`); si al llegar a `completeQuest`
`fails === 0`, se otorga **+1 💎** ("🌟 ¡RONDA PERFECTA!"). `State.quizCount`
cuenta rondas completadas y alimenta el logro `quiz-3` (🧠 Cerebrito).
Como en el gym, la sesión a medias se reutiliza (`Dialog.quizQuest` +
`Dialog.progress['quiz-show']`) y al completarla se regenera con preguntas
nuevas.

---

## 4. UI y motor de ejercicios — `js/ui.js`

### 4.1 Estado persistente (`State` — ui.js:8)

```js
{ xp, coins, streak, hearts, gems, done: {questId: true},
  badges: {badgeId: true}, chestsOpened, huntsDone, gymCount, quizCount }
```
- Persistencia en `localStorage` bajo la clave **`eta-save`**
  (auto-guardado en cada `updateHUD`).
- `level` es un getter derivado: `floor(xp / 100) + 1`;
  `rank` deriva de `RANKS` según el nivel.
- Al cargar, si `hearts ≤ 0` se restauran a 5.

### 4.2 Audio de feedback (`Sfx` — ui.js:28)

Sintetizado en tiempo real con **WebAudio** (osciladores; sin archivos):
`ok`, `bad`, `coin`, `fanfare`, `pop`. El `AudioContext` se crea perezosamente
tras el primer gesto del usuario (requisito de autoplay de los navegadores).

### 4.3 Gamificación

| Regla | Implementación |
|---|---|
| +5 XP por ejercicio correcto (+2 si racha ≥ 3) | `Dialog.onCorrect` (ui.js:177) |
| Racha +1 por acierto; se reinicia a 0 al fallar | `onCorrect` / `loseHeart` |
| −1 ❤️ por fallo en `vocab`/`choice`/`listen`, por respuesta escrita incorrecta y por usar el fallback de teclado | `loseHeart` (ui.js:72) |
| 0 ❤️ → overlay *game over* con recarga | `#gameover-overlay` |
| Recompensa de misión: XP + monedas (+💎 si `q.gem`) + fanfarria | `Dialog.completeQuest` |
| Animación de XP flotante | `gainXP` crea un `div.float-xp` efímero |

**Motivación por recompensas** (aleatorias / crecientes / diversas):

| Mecánica | Implementación |
|---|---|
| 🎲 Bonus sorpresa al acertar: 15% → +3..8 🪙, 3% → +1 💎 | `Dialog.onCorrect` |
| 🎲 Botín extra al completar misión (~30%, 10–30 🪙) | `Dialog.completeQuest` |
| 🎁 Cofres misteriosos: aparición aleatoria (45–120 s) y loot ponderado que **escala con el nivel** (monedas / XP / 💎 / ❤️ / jackpot 5%) | `Chests` (game.js) |
| 🏅 Subida de nivel: banner con **rango** (`RANKS`), +nivel×10 🪙 y +1 💎 cada 3 niveles | `onLevelUp` (ui.js) |
| 🏆 Logros/insignias con toast dorado; grid en el libro de misiones | `awardBadge` / `checkBadges` / `renderQuestLog` |
| 💎 Gemas: moneda rara (misiones finales, cofres, sorpresas, hitos de nivel) | `State.gems` + `#hud-gems` |
| 📺 Ronda perfecta del Quiz Show (0 fallos) → +1 💎 | `Dialog.fails` + `completeQuest` |

### 4.4 `Dialog` — máquina de estados de conversación (ui.js:107)

```
start(quest) ──► renderStep() ──► [interacción del usuario]
     ▲                                   │
     │        onCorrect() → next() ◄─────┤ acierto
     │                                   └ fallo → feedback + loseHeart()
     └── progress[questId]  (reanudación si el jugador cierra el diálogo)
```

- `progress` (en memoria) guarda el índice de paso por misión: si el jugador
  cierra la conversación, **reanuda donde iba** al volver a hablar con el NPC.
  Se borra al completar (`completeQuest`).
- **Avance manual con CONTINUAR ▶**: `onCorrect` ya **no auto-avanza**
  (ni con timer ni con `Speech.wait()`): renderiza en `#dialog-feedback`
  la respuesta correcta destacada (`.fb-answer`), un bloque
  «💡 ¿Por qué es la respuesta correcta?» (`.fb-why`, solo cuando el paso
  tiene `explain` y se pasó `answer`) y un botón **CONTINUAR ▶**
  (`#btn-continue-fb`, `.fb-continue`). El jugador lee a su ritmo y el
  audio nunca se corta. El click lleva guard de quest/paso/diálogo
  abierto. Firma: `onCorrect(explain, answer?)` — `renderOptions` pasa
  `opt.t` y `renderColloc` la frase completa; speaking no pasa `answer`
  (feedback simple `.fb-sub`). `Speech.wait()` queda disponible en
  speech.js aunque sin uso actual.
- `setNpcLine` (ui.js:133) fija badge/acento del hablante, renderiza el texto
  (u oculta para `listen`) y dispara el TTS automáticamente. `lastText` /
  `lastAccent` alimentan el botón 🔊 *replay*.
- **Flujo de speaking** (`renderSpeak`, ui.js:261):
  1. Botón 🎤 → `Speech.listen(acento)` → `Speech.evaluate`.
  2. `score ≥ 0.65` → correcto; si no, feedback con % de coincidencia.
  3. Tras **2 intentos fallidos** → `offerAlternatives` ofrece teclear la
     respuesta a cambio de **−1 ❤️** (`typingFallback`).
  4. Si el navegador no soporta ASR → fallback de teclado directo (sin costo).

### 4.5 Degradación elegante (compatibilidad)

| Capacidad ausente | Comportamiento |
|---|---|
| `SpeechRecognition` (Firefox/Safari) | `Speech.supported = false` → todos los ejercicios orales pasan a modo escrito; aviso en pantalla de inicio. |
| Voz del acento no instalada | Fallback a cualquier voz `en-*`. |
| `speechSynthesis` ausente | `speak()` resuelve inmediatamente (el juego sigue jugable con texto, salvo pasos `listen`). |

---

## 5. Motor 2D — `js/game.js`

### 5.1 Render

- Canvas full-screen con corrección de `devicePixelRatio` (`resize`, game.js:12).
- **Culling**: solo se dibujan los tiles visibles en cámara (game.js draw loop).
- **Cámara**: sigue al jugador, con *clamp* a los bordes del mapa y centrado
  si el mapa es menor que el viewport.
- **Orden de profundidad**: jugador y NPCs se ordenan por `y` antes de
  dibujarse (z-sorting simple).
- Animaciones procedurales: agua ondulante, chorro de la fuente, *bob* de
  personajes, marcador ⭐ flotante — todas funciones de `performance.now()`.
- Los personajes se dibujan por código (formas canvas), sin sprites:
  `drawCharacter` (jugador = búho verde; NPC = cuerpo de color + cabeza).

### 5.2 Física y colisión

- Movimiento continuo (no por casillas) con velocidad normalizada en
  diagonal; `dt` limitado a 40 ms para evitar túneles tras pestañas inactivas.
- `canMoveTo` (game.js:38) prueba 4 esquinas de una AABB reducida
  (radio 13 px) contra `isSolid`, y además un radio de 26 px contra cada NPC.
- Ejes X e Y se resuelven **por separado** → permite deslizarse por paredes.

### 5.3 Entrada

- Teclado: WASD / flechas; `E` o `Espacio` para interactuar.
- Táctil: D-pad + botón 💬 (`#touch-controls`), oculto vía media query en
  dispositivos con puntero fino.
- Clic/tap en el canvas ≡ interactuar con el NPC más cercano.

### 5.4 Interacción (cofres → pistas → NPCs)

`tryInteract` resuelve por prioridad:
1. **Cofre** a < 1.25 tiles → `Chests.open()` (loot aleatorio).
2. **Pista de búsqueda** a < 1.25 tiles → `Hunt.collect(item)`.
3. **NPC** (`nearestNPC`, < 1.9 tiles): con misión disponible →
   `Dialog.start(quest)`; Duo sin misión → gym; resto → *toast* + frase
   ambiental por TTS (`IDLE_LINES`).

El hint inferior (`#interact-hint`) refleja la misma prioridad
(🎁 abrir / 🔍 recoger / ⭐ misión / 💪 gym / saludar).

- **`Hunt`** (game.js): estado de la búsqueda activa (`{questId, npcKey,
  stepIndex, items[]}`). Dibuja los objetos como emojis flotantes con halo,
  actualiza el banner de misión (`🔍 prompt (n/total)`), da +2 XP por objeto
  y, al completar, escribe `Dialog.progress[questId] = stepIndex + 1` para
  que la conversación se reanude ya avanzada.
- **`Chests`** (game.js): un cofre 🎁 como máximo; primer spawn ~20 s tras
  el arranque, respawn aleatorio 45–120 s tras abrirse, en una posición
  aleatoria de `CHEST_SPOTS`.
- Las burbujas *toast* usan **coordenadas de mundo** (`worldToast(wx, wy,
  line)` / `npcToast(key, line)`), lo que permite anclar mensajes a objetos,
  cofres o NPCs.

### 5.5 Bucle principal

```js
requestAnimationFrame(loop)   // iniciado al pulsar JUGAR
loop(t):  dt = clamp(t - last) / 16.6   // normalizado a "frames de 60fps"
          Chests.update(now)             // spawn de cofres por temporizador
          update(dt)                     // pausado si Dialog.open
          draw(t)
```

---

## 6. Seguridad y privacidad

- **Sin backend**: ningún dato sale del dispositivo. El audio del micrófono
  lo procesa el motor de ASR del navegador (en Chrome puede usar servicios
  de Google, según configuración del propio navegador).
- Progreso solo en `localStorage`.
- El contenido de misiones se inyecta vía `innerHTML` pero es **estático y
  de primera parte** (data.js); no se interpola entrada del usuario en HTML
  (lo transcrito se inserta con `textContent`).
- Micrófono: requiere permiso explícito del usuario y contexto seguro
  (`localhost` o HTTPS).

## 7. Requisitos y despliegue

| Requisito | Detalle |
|---|---|
| Navegador recomendado | **Chrome/Edge de escritorio o Android** (ASR + mejores voces) |
| Servidor | Cualquier estático: `python3 -m http.server 8765` |
| URL local | `http://localhost:8765` |
| HTTPS | Obligatorio si se publica (micrófono). En local basta `localhost`. |

## 8. Guía de extensión

**Añadir una misión:** agregar un objeto a `QUESTS` en `data.js` con `npc`,
`requires` (opcional) y `steps[]` siguiendo los contratos de §3.3.
No requiere tocar código.

**Añadir un NPC:** nueva entrada en `NPCS` (posición sobre tile transitable),
frase en `IDLE_LINES` y, si aporta acento nuevo, lista de voces en
`PREFERRED` (speech.js).

**Añadir un tipo de ejercicio:** nuevo `case` en `Dialog.renderStep`
(ui.js:187) + su función `renderX`; reutilizar `onCorrect`/`loseHeart`
para mantener la economía del juego.

**Modificar el mapa:** editar `MAP_ROWS` respetando 44 columnas
(o ajustar libremente: `MAP_W/MAP_H` se derivan). Validar que los NPCs
queden en tiles transitables.

## 9. Limitaciones conocidas

- El ASR de Chrome puede transcribir números como dígitos ("8:15");
  el scoring lo mitiga con frases `expected` alternativas.
- `SpeechRecognition` no funciona en Firefox ni Safari iOS → modo escrito.
- `Dialog.progress` no se persiste (reiniciar la página reinicia la misión
  en curso, no las completadas).
- Sin gestión de idioma de UI (interfaz fija en español).

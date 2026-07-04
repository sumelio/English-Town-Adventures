# English Town Adventures — Documentación Funcional

> Especificación funcional del juego: objetivos pedagógicos, mecánicas,
> reglas, misiones y experiencia de usuario.

**Audiencia:** producto, diseño instruccional, QA.

---

## 1. Visión del producto

**English Town Adventures** es un RPG 2D de navegador, inspirado en
*Duolingo Adventures*, en el que el jugador vive situaciones cotidianas
(pedir un café, comprar entradas de cine, dar indicaciones, una entrevista
de trabajo) **completamente en inglés nivel B2**.

### Objetivos pedagógicos

| Objetivo | Cómo lo cumple el juego |
|---|---|
| **Exposición obligatoria al inglés B2** | Todo diálogo, misión y ejercicio está en inglés con estructuras B2: condicionales (*If I were you…*), *would rather*, *as long as*, phrasal verbs (*run out of, turn up, cope with*), modismos (*catch you off guard, think on your feet*). |
| **Listening con acentos variados** | 4 personajes con 4 acentos (🇺🇸 🇬🇧 🇦🇺 🇮🇳). En los ejercicios de listening **el texto está oculto**: el jugador debe comprender solo por audio. |
| **Speaking obligatorio** | Ejercicios con micrófono: repetir frases modelo y **producción oral libre** (responder preguntas abiertas). Sin hablar no se avanza (el fallback escrito cuesta un corazón). |
| **Vocabulario en contexto (como el mundo real)** | Palabras desconocidas aparecen subrayadas dentro de situaciones; el jugador deduce el significado por pistas contextuales — igual que el ejemplo del mapa con lodo y "water". |
| **Motivación / adicción positiva** | XP, niveles, monedas, racha, corazones, misiones encadenadas, recompensas animadas y progreso persistente. |

### Público objetivo
Estudiantes de inglés intermedio (B1 alto – B2), hispanohablantes
(la interfaz e instrucciones están en español; el contenido de aprendizaje,
en inglés).

---

## 2. Mundo y personajes

El juego transcurre en **English Town**, un pueblo con:

| Zona | Ubicación en mapa | Uso |
|---|---|---|
| 🌳 Parque (estanque, bancas) | Noroeste | Misión 1 |
| ☕ Café "The Golden Bean" | Norte | Misión 2 |
| 🍎 Mercado "MARKET" | Noreste | Misión 6 |
| ⛲ Plaza con fuente | Centro | Punto de encuentro / misión 5 |
| 🚌 Parada "STOP" | Oeste (calle) | Misión 4 |
| 🎬 Cine "CINEMA" | Centro (calle) | Misión 3 |
| 📚 Biblioteca "LIBRARY" | Este (calle) | Misión 7 |
| 🏥 Clínica "CLINIC" | Suroeste | Misión 8 |
| 🏨 Hotel "HOTEL" | Sur | Misión 9 |
| 🏖️ Playa con muelle | Costa sur | Misión 10 (final) |
| 🛣️ Calle con aceras | Franja central | Conexión entre zonas |

### Personajes (NPCs)

| NPC | Acento | Rol | Misión que entrega |
|---|---|---|---|
| **DUO** 🦉 | en-US | Guía del jugador | The Big Interview (final) |
| **EDDY** | 🇦🇺 australiano | Niño del parque | The Muddy Map |
| **LIN** | 🇦🇺 australiano | Guardabosques | (participa en misión 1) |
| **ZARI** | 🇺🇸 americano | Barista | Coffee Crisis |
| **OSCAR** | 🇬🇧 británico | Taquillero del cine | Movie Night |
| **PRIYA** | 🇮🇳 indio | Turista perdida | The Lost Tourist |
| **RAJ** | 🇮🇳 indio | Vendedor del mercado | Market Day |
| **MAYA** | 🇬🇧 británico | Bibliotecaria | The Overdue Book |
| **SAM** | 🇺🇸 americano | Doctora de la clínica | Under the Weather |
| **FELIX** | 🇬🇧 británico | Conserje del hotel | The VIP Guest |
| **CHLOE** | 🇦🇺 australiano | Socorrista de la playa | Beach Patrol (final) |

- Un NPC con **⭐ flotante** tiene misión disponible.
- Hablar con un NPC sin misión reproduce una **frase ambiental por voz**
  en su acento (exposición pasiva adicional).

---

## 3. Controles

| Acción | Escritorio | Móvil/táctil |
|---|---|---|
| Moverse | WASD o flechas | D-pad en pantalla |
| Interactuar / hablar | `E`, `Espacio` o clic | Botón 💬 o tap |
| Repetir audio | Botón 🔊 en el diálogo | Ídem |
| Configurar voz IA | ⚙️ (inicio o HUD) | Ídem |
| Hablar (speaking) | Botón 🎤 (requiere permiso de micrófono) | Ídem |
| Ver misiones | Botón 📜 del HUD | Ídem |
| Salir de conversación | ✕ (se guarda el paso; se reanuda al volver) | Ídem |

---

## 4. Tipos de ejercicio

Cada misión es una conversación compuesta por pasos de estos tipos:

### 4.1 💬 Diálogo narrativo (`info`)
El NPC habla (audio + texto). Puede contener **palabras nuevas subrayadas**.
El jugador pulsa *Continuar*.

### 4.2 🧠 Vocabulario en contexto (`vocab`)
Sobre la frase anterior, se pregunta el significado de la palabra subrayada
con 3 opciones. **La respuesta se deduce de las pistas del contexto**
(ej.: si el mapa está cubierto de lodo y no ven los nombres, *make out* =
distinguir). Tras responder se muestra una explicación breve.

### 4.3 💬 Elección de respuesta (`choice`)
El jugador elige **la respuesta más natural y correcta en registro B2**
entre distractores con errores típicos (gramática incorrecta, registro
grosero, "inglés de traductor"). Refuerza pragmática y cortesía.

### 4.4 🎧 Comprensión auditiva (`listen`) — *texto oculto*
1. Suena el audio en el acento del hablante (repetible con 🔊, ilimitado).
2. El texto NO se muestra: solo "🎧 Escucha con atención…".
3. Pregunta de comprensión con 3 opciones (detalle, hora, intención…).
4. **Al acertar, se revela la transcripción** (confirmación del aprendizaje).

### 4.5 🎤 Speaking guiado (`speak`)
1. Se muestra la frase objetivo y un botón para **escuchar el modelo**.
2. El jugador pulsa 🎤 y dice la frase.
3. El sistema muestra *"Te escuché: …"* y valida con tolerancia
   (contracciones, pequeñas variaciones y errores leves se aceptan;
   umbral de coincidencia 65%).
4. Fallos: puede reintentar sin límite. Tras 2 intentos se ofrece
   **escribir la respuesta a cambio de 1 ❤️** (vía de escape accesible
   pero penalizada, para mantener el speaking como camino principal).

### 4.6 🎤 Speaking libre (`speak-free`)
Pregunta abierta (*"How would you describe your perfect cup of coffee?"*).
No hay frase única: se valida que la respuesta contenga **vocabulario del
tema** (palabras clave). Siempre se muestra un ejemplo de respuesta modelo.
Es el ejercicio de mayor exigencia productiva.

### 4.7 🧩 Collocations (`colloc`)
Frase con un hueco (`I need to ___ a decision`) y 3 palabras candidatas.
Solo una **combina de forma natural** en inglés (collocation). Al acertar:
- el hueco se rellena con animación,
- se **escucha la frase completa** con el acento del NPC,
- la explicación contrasta el error típico del hispanohablante
  (*make/do/take*, *heavy rain* y no ~~strong rain~~, etc.).
Fallar cuesta 1 ❤️, como en los demás ejercicios de opciones.

**Dónde aparecen:**
1. **En las misiones** — cada una de las 5 misiones incluye 1 collocation
   temática integrada en la historia (p. ej. *freshly brewed coffee* en el café).
2. **Collocation Gym 💪 (repetible)** — entrenamiento rápido de 5 collocations
   aleatorias de un banco de 24 (verbo+sustantivo, adjetivo+sustantivo,
   adverbio+adjetivo, expresiones idiomáticas). Recompensa: **+15 XP y +10 🪙
   cada vez**, jugable sin límite. Se accede de dos formas:
   - botón **💪** en el HUD,
   - hablando con **Duo** cuando no tiene misión que darte.

---

## 5. Reglas de juego (economía)

### Corazones ❤️ (vidas) — máx. 5
| Evento | Efecto |
|---|---|
| Fallar `vocab` / `choice` / `listen` | −1 ❤️ (puede reintentar la misma pregunta) |
| Fallar respuesta escrita | −1 ❤️ |
| Cambiar de voz a teclado en speaking | −1 ❤️ |
| Llegar a 0 ❤️ | Se cierra la conversación y aparece pantalla de recarga; al recargar vuelven los 5 ❤️ |

> El speaking por voz **no** quita corazones al fallar: se incentiva
> intentar hablar sin miedo.

### XP ⚡ y nivel 🏅
| Fuente | XP |
|---|---|
| Ejercicio correcto | +5 |
| Bonus por racha 🔥 ≥ 3 | +2 extra por ejercicio |
| Completar misión | +30 a +80 según misión |
| Collocation Gym 💪 (repetible) | +15 (+10 🪙) por sesión de 5 collocations |

**Nivel** = 1 + (XP ÷ 100). Se muestra en el HUD.

### Racha 🔥
+1 por cada ejercicio correcto consecutivo; **se reinicia a 0 con cualquier
fallo**. A partir de 3 activa el bonus de XP y feedback especial
("¡Correcto! 🔥 Racha x5").

### Monedas 🪙
Se otorgan al completar misiones (20–60). Reservadas para futuras tiendas
de personalización (v2).

### Persistencia
XP, monedas, corazones, racha y misiones completadas se guardan
automáticamente en el dispositivo. El paso exacto de una misión en curso se
conserva durante la sesión (si cierras el diálogo, se reanuda donde ibas).

---

## 6. Misiones (contenido B2)

Las misiones se desbloquean **en cadena** (⭐ disponible, 🔒 bloqueada,
✅ completada — visible en el libro de misiones 📜).

### M1 · The Muddy Map — Parque · 🇦🇺 · +30 XP, +20 🪙
> Réplica de la aventura de referencia: un mapa cubierto de lodo que se
> limpia con un cubo de agua.

| Contenido | Detalle |
|---|---|
| Vocabulario en contexto | *make out*, *rinse off*, *for good* |
| Gramática B2 | Consejo con *If I were you, I'd…* |
| Speaking | *"Could you hand me that bucket of water, please?"* |
| Listening (texto oculto, AU) | Advertencia de Lin: verter despacio o la tinta se corre |
| Speaking libre | Describir cómo quedó el mapa |

### M2 · Coffee Crisis — Café · 🇺🇸 · +40 XP, +25 🪙
| Contenido | Detalle |
|---|---|
| Vocabulario | *run out of*, *break down* |
| Pragmática B2 | Pedido cortés: *"I'll settle for… instead"* |
| Listening (US) | Precio ($4.75) y ofrecimiento (*shall I heat up…?*) |
| Speaking | Pedir agua *to take away / to go* |
| Speaking libre | Describir tu café perfecto |

### M3 · Movie Night — Cine · 🇬🇧 · +40 XP, +25 🪙
| Contenido | Detalle |
|---|---|
| Vocabulario | *catch you off guard*, *rave reviews*, *turn up* |
| Listening (GB) | Hora *"a quarter past eight"* + consejo de llegar antes |
| Speaking | Comprar 2 entradas para la función de las 8:15 |
| Gramática B2 | *Would you rather…* / *I'd rather… as long as…* |
| Speaking libre | Géneros de cine favoritos |

### M4 · The Lost Tourist — Parada de bus · 🇮🇳 · +45 XP, +30 🪙
| Contenido | Detalle |
|---|---|
| Vocabulario | *get off*, *within walking distance* |
| Función comunicativa | Dar indicaciones (imperativos + *across from*) |
| Speaking | Repetir las indicaciones clave |
| Listening (IN) | ¿Caminar o taxi? |
| Gramática B2 | *…wouldn't be worth it* |

### M5 · The Big Interview — Final · los 4 acentos · +80 XP, +60 🪙
> Entrevista de trabajo como guía turístico: **un panel con los 4 acentos**.
> Evalúa todo lo aprendido.

| Panelista | Acento | Ejercicio |
|---|---|---|
| Zari | 🇺🇸 | Listening: *"what sets you apart?"* + speaking (venderte) |
| Oscar | 🇬🇧 | Listening hipotético (*Suppose a tourist turned up late…*) + choice profesional |
| Lin | 🇦🇺 | Listening: *think on your feet*, *cope with pressure* + speaking |
| Priya | 🇮🇳 | Listening final: *"the day after tomorrow"* → ¡contratado! 🏆 |

### M6 · Market Day — Mercado · 🇮🇳 · +45 XP, +30 🪙
| Contenido | Detalle |
|---|---|
| Vocabulario | *bargain*, *knock off*, *that comes to…* |
| Función comunicativa | Comprar con cantidades naturales (*half a kilo*, *a couple of*) |
| Listening (IN) | Oferta: 3 mangos → 50 p de descuento |
| Speaking | Aceptar el trato (*"That sounds like a great deal…"*) |
| Collocation | **give** a discount |
| Speaking libre | Frutas que comes normalmente |

### M7 · The Overdue Book — Biblioteca · 🇬🇧 · +45 XP, +30 🪙
| Contenido | Detalle |
|---|---|
| Vocabulario | *overdue*, *it slipped my mind*, *waive* |
| Pragmática B2 | Disculpa formal + promesa |
| Listening (GB) | Multa condonada *provided* que devuelvas el libro el viernes |
| Speaking | Agradecer y comprometerse (*by Friday*) |
| Collocation | **meet** the deadline |
| Speaking libre | Qué te gusta leer |

### M8 · Under the Weather — Clínica · 🇺🇸 · +50 XP, +35 🪙
| Contenido | Detalle |
|---|---|
| Idiom B2 | *feel under the weather* |
| Speaking | Describir síntomas (*sore throat*, *coughing all night*) |
| Listening (US) | Posología: jarabe *twice a day after meals* |
| Función comunicativa | Pedir consejo con *Should I…?* |
| Collocation | **take** medicine |
| Speaking libre | Hábitos saludables |

### M9 · The VIP Guest — Hotel · 🇬🇧 · +50 XP, +35 🪙
| Contenido | Detalle |
|---|---|
| Vocabulario | *run through*, *flawless*, *lift* (🇬🇧) |
| Registro formal | Saludo de hotel (*madam*, *Do you have a reservation with us?*) |
| Listening (GB) | Desayuno de 7:00 a *half past ten*, habitación *overlooking the sea* |
| Speaking | Gestionar una queja (*a quieter room right away*) |
| Collocation | **make** a reservation |
| Speaking libre | Describir el hotel perfecto |

### M10 · Beach Patrol — Playa · 🇦🇺 · +90 XP, +70 🪙 (final)
> Gran final: ayudas a la socorrista Chloe a vigilar la bahía.

| Contenido | Detalle |
|---|---|
| Idiom B2 | *keep an eye on* |
| Listening (AU) | Seguridad: *rip current* → nadar *parallel to the shore* |
| Speaking | Advertir a un nadador (*swim between the flags*) |
| Pragmática B2 | Consejo con tacto (*I'd avoid… apparently… on the way*) |
| Collocation | **strong** current (vs. *heavy*) |
| Speaking libre | Qué te gusta de la playa |

**Total del contenido:** 10 misiones · 73 pasos · ~19 ejercicios de listening
con texto oculto · 14+ de speaking · 20+ ítems de vocabulario B2 ·
10 collocations embebidas + banco de 24 en el Gym.

---

## 7. Flujo de usuario (UX)

```
Pantalla de inicio ▶ JUGAR
   │  (activa audio; aviso si el navegador no soporta micrófono)
   ▼
Mundo abierto — Duo da la bienvenida por voz y señala la primera misión
   │  explorar → acercarse a NPC con ⭐
   ▼
Conversación (panel inferior estilo chat)
   │  pasos: info → vocab → choice → listen → speak → speak-free → colloc…
   │  feedback inmediato ✅/❌ + explicación gramatical breve
   ▼
Recompensa 🎉 (+XP, +monedas, nivel) → "Nueva misión desbloqueada"
   │
   ▼
…repite hasta M10 (Beach Patrol) → pantalla final "¡AVENTURA COMPLETADA!" 🏆
```

Estados especiales:
- **Sin corazones:** overlay 💔 con botón de recarga.
- **Micrófono denegado:** mensaje "⚠️ Permite el acceso al micrófono".
- **Navegador sin ASR:** los ejercicios orales se resuelven escribiendo
  (sin costo de corazón), avisado desde la pantalla de inicio.

---

## 7.1 Configuración de voz IA (⚙️)

Sección opcional que permite que los personajes hablen con **voces
generadas por IA** en lugar de las del navegador. Accesible desde la
pantalla de inicio ("⚙️ Voz IA (API)") y desde el HUD del juego.

**Campos del panel:**

| Campo | Descripción |
|---|---|
| Proveedor de voz | Voz del navegador (por defecto, gratis) · OpenAI TTS · Google Cloud TTS · ElevenLabs |
| API Key | Campo tipo contraseña con botón 👁 para mostrar/ocultar. Se guarda solo en el dispositivo. |
| Voice IDs (solo ElevenLabs) | Un voice ID por acento (🇺🇸/🇬🇧/🇦🇺/🇮🇳), prellenados con voces públicas. |
| Probar voz | Selector de acento + 🔊: genera un audio real con la configuración actual y muestra ✅/❌ con el detalle del error. |
| Guardar | Valida (exige API Key si el proveedor no es el navegador) y activa la voz IA. |

**Comportamiento:**
- Con voz IA activa aparece un **puntito verde** sobre el botón ⚙️.
- Todos los audios del juego (diálogos, listening, frases ambientales,
  modelos de speaking) pasan a generarse con el proveedor elegido,
  **manteniendo el acento de cada personaje**.
- Si la API falla (clave inválida, sin saldo, sin red), el juego **no se
  interrumpe**: recae automáticamente en la voz del navegador.
- Los audios se cachean: repetir 🔊 no consume API de nuevo.
- Nota mostrada al usuario: Anthropic (Claude) no ofrece TTS por API.

---

## 8. Criterios de aceptación (QA)

1. ▶ JUGAR muestra el mundo, HUD con 5 ❤️ y saludo por voz de Duo.
2. Solo EDDY muestra ⭐ al inicio; el resto de misiones aparecen 🔒 en 📜.
3. En pasos `listen` el texto permanece oculto hasta acertar; 🔊 repite el
   audio ilimitadamente y con el acento correcto del hablante.
4. En `speak`, decir la frase correctamente (o variante con contracciones)
   avanza el paso; decir algo distinto muestra % de coincidencia y permite
   reintentar; al 2.º fallo aparece la opción de teclado con costo −1 ❤️.
5. Fallar una opción resta 1 ❤️, reinicia 🔥 y permite reintentar; con 0 ❤️
   se muestra el overlay de recarga.
6. Completar una misión: fanfarria, +XP/+🪙, desbloqueo de la siguiente
   (⭐ en el NPC correspondiente).
7. Recargar la página conserva XP, nivel, monedas y misiones completadas.
8. Cerrar un diálogo a mitad y volver a hablar con el NPC reanuda en el
   mismo paso (dentro de la misma sesión).
9. En móvil: D-pad y botón 💬 visibles y funcionales.
10. Tras completar M5 (Big Interview), RAJ muestra ⭐ en el mercado y se
    abre el segundo arco (M6→M10) por los nuevos distritos.
11. Tras completar M10 (Beach Patrol) se muestra "¡AVENTURA COMPLETADA!".

---

## 9. Roadmap sugerido (v2)

- 🛒 Tienda: gastar 🪙 en atuendos/mascotas.
- 🔁 Modo "repaso de errores" (SRS de los ítems fallados).
- 🐢 Botón de audio lento en listening.
- 🗓️ Racha diaria (días consecutivos) además de la racha por respuesta.
- 🏆 Logros (ej. "Entendiste 10 audios australianos").
- 🌍 Más acentos (Escocia, Sudáfrica, Irlanda).
- 🎙️ Feedback de pronunciación por fonema (si se integra un servicio externo).

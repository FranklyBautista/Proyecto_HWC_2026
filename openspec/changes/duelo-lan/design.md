# Design

## Idea central: el anfitrión manda, el invitado controla

Un `Fighter` ya no sabe quién lo controla: solo recibe una "intención"
`{ left, right, jump, crouch, block, attack }`. Eso permite que el jugador 2 sea
**otra fuente de intenciones**.

```
 LAPTOP ANFITRIONA (jugador 1)                   LAPTOP INVITADA (jugador 2)
 ┌────────────────────────────┐                  ┌───────────────────────────┐
 │ teclado ─► intención 1 ──┐ │                  │ teclado ─► intención 2    │
 │                          ▼ │   intención 2    │                │          │
 │ intención 2 ◄────────────────────────────────────────────────────┘         │
 │   (llega por la red)     │ │                  │                           │
 │ simula ambos Fighter     │ │   estado (30/s)  │ dibuja el estado recibido │
 │ resuelve golpes y fin ───────────────────────────► (no simula nada)        │
 └────────────────────────────┘                  └───────────────────────────┘
        ▲                                                   ▲
        └───────── servidor de Vite de la anfitriona ───────┘
              (reenvía los mensajes entre las dos)
```

Solo el anfitrión simula, así que **no hay desincronización** posible. En una red
local el retraso del invitado es de pocos milisegundos.

## Archivos

```
vite.config.js                     registra el plugin del duelo (archivo nuevo)
server/duelo-plugin.js             plugin de Vite: conecta el canal con las salas
server/rooms.js                    lógica pura de salas (crear, unir, reenviar, caídas)
server/rooms.test.js
src/net/client.js                  cliente: crear/unir sala, enviar y recibir mensajes
src/net/protocol.js                nombres de mensajes y forma del estado (lógica pura)
src/net/protocol.test.js
src/data/roster.js                 los 5 personajes elegibles (deriva de fighters.js)
src/systems/controls.js            controles nuevos (ya existe)
src/entities/Fighter.js            + snapshot() y applySnapshot() (ya existe)
src/scenes/LobbyScene.js           crear sala / unirse
src/scenes/SelectScene.js          elegir personaje
src/scenes/DueloScene.js           el combate entre personas (anfitrión simula / invitado dibuja)
```

`DueloScene` es una escena aparte a propósito: no se toca `FightScene` (la torre contra
la IA) mientras otras personas la modifican. Hay algo de código parecido (barras de
vida, intro, separar luchadores); se puede unificar después.

## Conexión sin dependencias nuevas

Vite ya mantiene un WebSocket entre su servidor y cada navegador. Con un plugin
pequeño (`configureServer`) usamos sus mensajes personalizados:

- Navegador -> servidor: `import.meta.hot.send('duelo:...', datos)`.
- Servidor -> navegador: `client.send('duelo:...', datos)` (con
  `server.ws.on(evento, (datos, client) => ...)`).

Las dos personas abren **la misma dirección**: la de la laptop anfitriona
(`http://<IP>:5173`, la línea *Network* de `npm run dev`). Solo funciona con
`npm run dev`, algo suficiente para la demo.

**Si el canal de Vite no sirviera:** la alternativa es el paquete `ws` (dependencia
nueva). Se pide permiso antes de añadirla.

## Mensajes

Todos llevan el prefijo `duelo:`. El servidor solo mantiene salas y reenvía.

| Dirección | Mensaje | Contenido |
|---|---|---|
| navegador -> servidor | `crear` | (nada) -> responde `sala` con `{ code }` |
| navegador -> servidor | `unir` | `{ code }` -> responde `sala` o `error` |
| servidor -> navegador | `rival-unido` | al anfitrión cuando el invitado entra |
| servidor -> navegador | `rival-salio` | al que queda cuando el otro se cae |
| navegador -> navegador | `msg` | `{ type, payload }`, reenviado al otro de la sala |

Tipos de `msg`: `pick` (personaje elegido), `ready`, `start` (anfitrión: personajes y
escenario), `intent` (invitado -> anfitrión), `state` (anfitrión -> invitado), `fin`
(resultado), `rematch`.

**Latidos:** cada navegador envía un `ping` cada 2 s; el servidor da por caído a quien
lleve 6 s en silencio (y también si el socket se cierra). Así se detecta que el otro
cerró la pestaña o perdió la red.

## Estado que viaja (anfitrión -> invitado, 30 veces por segundo)

```js
{
  t: 1234,                       // contador, para descartar mensajes viejos
  phase: 'fight',                // 'intro' | 'fight' | 'over'
  f: [ { x, y, facing, hp, state, anim, seq }, ... ],  // jugador 1 y 2
  ev: [ { k: 'hit', x, y, blocked, ko } ],             // golpes desde el último estado
  winner: null                   // 0 | 1 | null
}
```

- `anim` y `seq`: la animación actual y un contador que sube cada vez que se reinicia
  (así el invitado reinicia una animación aunque sea la misma, p. ej. dos golpes
  seguidos).
- `ev` lleva los golpes para que el invitado dibuje la chispa, el temblor y el
  destello igual que el anfitrión.
- El invitado **suaviza** la posición (se acerca poco a poco a la última recibida)
  para que no se vea a saltos.

La intención del invitado se envía **cada frame** (son ~60 bytes): una pulsación de
golpe o de salto nunca se pierde y no hay que adivinar nada.

## Controles nuevos

Mano derecha en las flechas, mano izquierda en las letras:

| Acción | Tecla |
|---|---|
| Mover / saltar / agacharse | Flechas `←` `→` / `↑` / `↓` |
| Puñetazo ligero / fuerte | `A` / `S` |
| Patada ligera / fuerte | `Z` / `X` |
| Bloquear (mantener) | `D` |
| (reservada para el especial) | `F` |

Se **reemplazan** WASD y J/K/U/I/L: como cada jugador tiene su laptop, un solo esquema
evita confusiones.

## Selección de personaje

- Se eligen entre los 5 personajes con `←` `→`; `Enter` o `A` confirma.
- Todos tienen las mismas reglas (100 de vida, mismos golpes y daños); cambia el
  sprite y el alcance exacto de cada golpe (su `hitPoint`).
- Si los dos eligen el mismo, el jugador 2 usa un cambio de color para distinguirse.
- El anfitrión sortea el escenario entre los 4 fondos de la torre.

## Puntaje del duelo

Cada jugador suma: **10 por golpe que acierta + el daño que causa + 100 si gana**. El
anfitrión lo calcula y lo envía con `fin`. Se muestra al final; guardarlo en los
récords lo hace la spec `records`.

## Suposición a confirmar

"El anfitrión da el jugador" se interpreta así: **quien crea la sala es el jugador 1**
(izquierda) y es quien ejecuta la simulación; quien se une es el jugador 2 (derecha).

# Chigüire — La Torre del Código

Juego de pelea 1 contra 1 hecho para el **Hello World; Cup 2026 · Reto A**. Eres el **chigüire**, un dev senior que sube una torre de 4 pisos llena de bugs con patas: en cada piso te espera un rival y en la cúpula, el jefe final **PAJARITO.EXE**. También puedes **retar a otra persona en red local**, cada una en su laptop.

Hecho con JavaScript, Phaser 3 y Vite. Todo el sonido y la música se generan por código: no hay archivos de audio.

---

## Cómo jugar

1. **Arranca el juego** (ver [Cómo correrlo](#cómo-correrlo)) y ábrelo en el navegador: `http://localhost:5173`.
2. **Menú de inicio.** Elige con `↑` `↓` y confirma con `Enter`:
   - **JUGAR** empieza la torre. Si ya tienes una partida guardada verás **CONTINUAR** y **NUEVA PARTIDA** (`N`).
   - **DUELO EN RED** es el modo de 2 jugadores.
   - `R` abre la tabla de **récords** y `M` silencia o activa el sonido.
3. **La torre.** Ves los 4 rivales de abajo hacia arriba. Los pisos que aún no alcanzas están **bloqueados** (silueta con candado). Con `↑` `↓` eliges un piso ya abierto y con cualquier botón pasas a la pantalla **VS**; con otro botón empieza el combate. `Esc` vuelve al menú.
4. **El combate.** Deja al rival sin vida antes de que te la quite a ti. Golpea, bloquea y salta; cuando el rival intenta algo, respóndele.
5. **Ganar** abre el siguiente piso y suma puntos. **Perder** (o abandonar con `Esc`) te cuesta **una vida**. Empiezas con **3 vidas**.
6. **El final.** Sin vidas, **GAME OVER**. Si vences al jefe, **¡NÚCLEO RESTAURADO!**: la torre queda completada y ganas 1000 puntos por cada vida que te sobre. Si tu puntaje entra en el **top 5**, escribe tus 3 iniciales. Cualquier botón empieza una partida nueva.

### Controles

| Acción | Tecla |
|---|---|
| Moverse a izquierda / derecha | `←` `→` |
| Saltar | `↑` |
| Agacharse | `↓` |
| Puñetazo ligero | `A` |
| Puñetazo fuerte | `S` |
| Patada ligera | `Z` |
| Patada fuerte | `X` |
| Bloquear (mantener) | `D` |
| Abandonar el combate (cuenta como derrota) | `Esc` |
| Silenciar / activar sonido y música | `M` (en cualquier pantalla) |

En los menús: `↑` `↓` para elegir, `Enter` o `Espacio` para confirmar, `Esc` para volver. Solo se usa el teclado.

### Consejos

- Los golpes **ligeros** son rápidos y los **fuertes** pegan más pero te dejan expuesto un momento. Los rivales aprovechan los golpes que fallas.
- **Bloquear** (`D`) reduce mucho el daño; no lo mantengas siempre, porque algunos rivales esperan para castigarte.
- Saltar sirve para esquivar, pero el rival puede recibirte con un golpe fuerte si caes cerca.
- Cada rival pelea distinto: la **mariposa** presiona, la **rata** se defiende y contraataca, el **perro** alterna ambos y el **jefe** usa patrones.
- Si pierdes varias veces en el mismo piso, el juego te lo pone **un poco más fácil** (hasta 3 derrotas).

### Power-ups

Durante el combate aparece un **power-up** en la arena. Lo recoge **quien lo toque primero** (tú o el rival), y desaparece si nadie lo toma:

| Power-up | Efecto |
|---|---|
| **CAFÉ** | Recupera 25 de vida |
| **TURBO** | Velocidad ×1.35 durante 6 segundos |
| **OVERCLOCK** | Tu daño ×1.5 durante 6 segundos |

### El jefe final

**PAJARITO.EXE** ataca con tres patrones que se repiten, y antes de cada uno **avisa en pantalla**:

- **Ráfaga:** se acerca, encadena golpes y se retira.
- **Engranajes:** toma distancia y lanza engranajes.
- **Emboscada:** salta hacia ti y remata con una patada fuerte.

Con menos de la mitad de su vida se **enfurece**: la música se acelera y sus patrones son más rápidos y fuertes.

### Puntaje y récords

| Concepto | Cuándo | Puntos |
|---|---|---|
| Golpes | siempre | 10 por punto de vida quitado |
| K.O. | al ganar | 1000 × número de piso |
| Vida | al ganar | hasta 1000 según la vida que te quede |
| Rapidez | al ganar | 20 por segundo por debajo de 60 |
| Perfecto | al ganar sin recibir daño | 2000 |

Repetir un piso ya vencido no suma puntos. El **top 5** se guarda en el navegador, así que sigue ahí al cerrar y volver a abrir el juego (es por navegador y por dirección: `localhost` y una IP de red guardan tablas distintas).

---

## Duelo en red local (2 jugadores, 2 laptops)

Es el giro del reto: dos personas pelean 1 contra 1, **cada una en su laptop y con su teclado**, y cada una elige su personaje entre los 5 (chigüire, mariposa, rata, perro mecánico y pajarito).

1. En **una** laptop (la anfitriona) ejecuta `npm run dev`. La terminal mostrará una línea **Network**, por ejemplo `http://192.168.1.20:5173`.
2. Las dos laptops deben estar en la **misma red**. **Las dos** abren esa dirección **Network** en el navegador (la anfitriona también, no `localhost`). La segunda laptop **no necesita instalar nada**, solo un navegador.
3. En el menú, las dos eligen **DUELO EN RED**.
4. La anfitriona elige **CREAR SALA** y ve un código de 4 dígitos. La otra persona elige **UNIRSE A UNA SALA** y lo escribe.
5. Cada una elige su personaje con `←` `→` y confirma con `Enter` o `A`. Cuando las dos están listas empieza el combate, en un escenario sorteado.
6. Se pelea con los mismos controles de arriba. Al terminar se muestran el ganador y el puntaje de cada una (10 por golpe + el daño causado + 100 si gana). `R` pide la **revancha** y `Esc` sale de la sala.

La anfitriona (jugador 1) simula todo el combate y la invitada (jugador 2) envía sus controles y dibuja lo que recibe, así que no se desincronizan. Solo funciona con `npm run dev` (usa el canal de Vite, sin dependencias nuevas).

**Si algo falla:**

| Síntoma | Qué hacer |
|---|---|
| A la otra laptop no le carga la página | Comprobar que están en la misma red y que el Wi-Fi no aísla a los dispositivos (en eventos o universidades suele hacerlo; un hotspot del celular lo resuelve) |
| "EL SERVIDOR NO RESPONDE" | Detener `npm run dev` con `Ctrl+C` y volver a ejecutarlo (pasa si se cambia de rama con el servidor encendido) |
| "ESA SALA NO EXISTE" | Revisar el código; si la sala se cerró, crear otra |
| El cortafuegos bloquea la conexión | Permitir el puerto 5173 en la laptop anfitriona (`sudo firewall-cmd --add-port=5173/tcp` en Fedora) |

---

## Cómo correrlo

Necesitas [Node.js](https://nodejs.org) 20 o superior.

```bash
npm install
npm run dev      # juego en http://localhost:5173 (también visible en la red local)
npm run build    # versión final en dist/
npm test         # pruebas de la lógica pura (combate, IA, dificultad, puntaje, red, audio...)
npm run dificultad           # tabla con la dificultad de cada piso
npm run sprites:especiales   # regenera las hojas de especiales
```

Atajos de desarrollo: `?scene=Tower&level=2` abre la torre con 2 rivales vencidos (también `?scene=Versus&level=3` y `?scene=Fight&level=3`), y `?scene=Specials` muestra la galería de movimientos especiales.

---

## Qué incluye

- Menú de inicio, torre de 4 pisos con avance guardado, pantalla VS, game over y reinicio.
- Combate 1 contra 1 con 4 golpes, bloqueo, salto y agacharse.
- **Dificultad creciente** por piso, con rivales de 3 comportamientos (agresivo, defensivo y mixto) y reflejos.
- **Jefe final con 3 patrones de ataque** y fase enfurecida.
- **Power-ups** en el combate.
- Partida con **3 vidas**, puntaje por combate y **tabla de récords** guardada al cerrar.
- **Sonido y música** sintetizados con Web Audio.
- **Duelo en red local** para 2 jugadores con selección de personaje.
- 2 movimientos especiales por personaje, con arte y galería (`?scene=Specials`), **sin conectar todavía al combate**.

## Estructura

```
src/
  main.js              configuración de Phaser y lista de escenas
  config.js            tamaño, colores, audio y estilos de texto
  ui.js                piezas de interfaz arcade (paneles, botones, teclas)
  fx.js                sprites, retratos y cambios de color de los personajes
  input.js             "presiona cualquier botón"
  backdrop.js          fondo de cuadrícula con lluvia de código
  progress.js          avance y partida (puntos y vidas) guardados en el navegador
  hud.js               puntos y vidas en pantalla
  records.js           tabla de récords guardada en el navegador
  recordsTable.js      tabla de récords y editor de iniciales
  audio.js / music.js  efectos de sonido y música sintetizados (Web Audio)
  scenes/              Boot · Title · Tower · Versus · Fight · GameOver · Records ·
                       Lobby · Select · Duelo (red) · Specials (galería)
  entities/Fighter.js  luchador (máquina de estados) para el jugador y los rivales
  ai/                  aggressive · defensive · boss (3 patrones) · reflexes · index (createBrain)
  systems/             combat · controls y controlMap · difficulty · score · powerups ·
                       duelScore · sfx · music · records · motionInput
  net/                 cliente y protocolo del duelo en red
  data/                fighters · moves · roster · specials · sounds · music
server/                salas del duelo y plugin de Vite (sin dependencias nuevas)
public/assets/         sprites 96×96, fondos de los pisos y del menú
scripts/               tabla de dificultad y generador de hojas de especiales
openspec/              especificaciones y tareas de cada función
docs/                  hoja de ruta, trabajo en pareja y prompts de arte
```

Sprites por piso: 1 mariposa · 2 rata · 3 perro mecánico · jefe: pajarito (con cambio de color y resplandor rojo). Se declaran en `src/data/fighters.js`, junto con el `behavior` de cada rival.

## Dificultad progresiva

Toda la dificultad sale de **una sola función**: `getDifficulty(level, { style, retries })` en [`src/systems/difficulty.js`](src/systems/difficulty.js). Los cerebros (`src/ai/`) y la escena de combate no llevan números propios. El algoritmo:

1. **Curva por piso:** cada parámetro va del rival más fácil (piso 1) al más difícil (piso 3) con una curva suave.
2. **Estilo del rival:** el `behavior` de `fighters.js` ajusta la curva; el agresivo presiona más y bloquea menos, el defensivo al revés y el mixto usa la curva tal cual.
3. **Jefe:** valores propios y, con menos de la mitad de vida, se **enfurece** (aviso en pantalla): ataca más seguido y bloquea menos.
4. **Ayuda al perder:** cada derrota en un piso lo hace un 15 % más fácil, hasta 3 derrotas; ganar lo reinicia.

| | Piso 1 (agresivo) | Piso 2 (defensivo) | Piso 3 (mixto) | Jefe | Jefe enfurecido |
|---|---|---|---|---|---|
| Vida (`rivalHp`) | 100 | 111 | 125 | 170 | 170 |
| Reacción (`reactionMs`) | 300 | 243 | 170 | 125 | 125 |
| Entre ataques (`attackCooldown`) | 978 | 1026 | 650 | 520 | 416 |
| Bloquea (`blockChance`) | 25 % | 53 % | 60 % | 65 % | 50 % |
| Castiga tus fallos (`punishChance`) | 25 % | 50 % | 60 % | 75 % | 75 % |
| Antiaéreo (`antiAirChance`) | 25 % | 38 % | 55 % | 70 % | 70 % |
| Daño (`damageMult`) | ×1 | ×1.07 | ×1.15 | ×1.3 | ×1.43 |

`npm run dificultad` imprime la tabla completa (con `-- 3`, tras 3 derrotas) y `npm test` comprueba que cada piso sea más difícil que el anterior. Todos los rivales tienen **reflejos** (`src/ai/reflexes.js`): bloquean tus golpes, te reciben con un golpe fuerte si saltas cerca, castigan tus golpes fallados y, el agresivo, salta por encima de ti para cambiar de lado. Solo el ajuste en vivo (±10 %) queda sin usar. Detalles en `openspec/changes/dificultad-torre/design.md`.

## Movimientos especiales

| Personaje | Proyectil | Especial propio |
|---|---|---|
| Capibara | Hola Mundo · ↓↘→ + puño | Reinicio Ascendente · →↓↘ + puño (gancho que sube) |
| Pajarito | Engranaje Express · ↓↘→ + puño | Torbellino Industrial · ↓↙← + patada (patada giratoria) |
| Mariposa | Proyección Hipnótica · ↓↘→ + puño | Aleteo Relámpago · patada ×3 rápido |
| Rata | Chispa de Ohm · ↓↘→ + puño | Cortocircuito · puño ×3 rápido (descarga) |
| Perro mecánico | Pistón Cohete · ↓↘→ + puño | Turbo Embestida · cargar ←, luego → + puño |

Hoy existen como datos, con su arte y la galería (`?scene=Specials`), pero **no están conectados al combate**. Detalles en `openspec/changes/movimientos-especiales/design.md`.

**Stack:** JavaScript, Phaser 3, Vite.

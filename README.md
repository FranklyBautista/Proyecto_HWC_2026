# Chigüire — La Torre del Código

Juego de pelea 1 contra 1 para el **Hello World Cup 2026 · Reto A**. El chigüire sube una torre de 4 combates; el último es el jefe final.

## Cómo correrlo

```bash
npm install
npm run dev      # abre http://localhost:5173 (también visible en la red local)
npm run build    # versión final en dist/
npm test         # pruebas de la lógica pura (combate, dificultad, IA y entradas de especiales)
npm run dificultad           # tabla con la dificultad de cada piso
npm run sprites:especiales   # regenera las hojas de especiales
```

Atajos de desarrollo: `?scene=Tower&level=2` abre la torre con 2 rivales vencidos y fija el avance en 2 (también `?scene=Versus&level=3` y `?scene=Fight&level=3`), y `?scene=Specials` muestra la galería de movimientos especiales.

## Controles

| Acción | Tecla |
|---|---|
| Mover / saltar / agacharse | `←` `→` / `↑` / `↓` |
| Puñetazo ligero / fuerte | `A` / `S` |
| Patada ligera / fuerte | `Z` / `X` |
| Bloquear | `D` (mantener) |
| Abandonar el combate (cuenta como derrota) | `Esc` |
| Silenciar / activar el sonido y la música | `M` (en cualquier pantalla) |

## Duelo en red local (2 jugadores, 2 laptops)

Es el giro del reto: dos personas pelean 1 contra 1, cada una en su laptop y con su teclado.

1. En **una** laptop (la anfitriona) ejecuta `npm run dev`. La terminal mostrará una línea **Network**, por ejemplo `http://192.168.1.20:5173`.
2. Las dos laptops deben estar en la **misma red**. Las dos abren esa dirección **Network** en el navegador (la anfitriona también, no `localhost`).
3. En el menú elige **DUELO EN RED**.
4. La anfitriona elige **CREAR SALA** y ve un código de 4 dígitos. La otra persona elige **UNIRSE A UNA SALA** y escribe ese código.
5. Cada una elige su personaje con las flechas `←` `→` y confirma con `Enter` o `A`. Cuando las dos están listas empieza el combate.
6. Al terminar se muestran el ganador y el puntaje de cada una (10 por golpe + el daño causado + 100 si gana). `R` pide la revancha y `Esc` sale de la sala.

La anfitriona (jugador 1) simula todo el combate y la invitada (jugador 2) envía sus controles y dibuja lo que recibe, así que no se desincronizan. Solo funciona con `npm run dev` (usa el canal de Vite, sin dependencias nuevas). Si algo falla: comprueba que las dos usan la misma dirección y que el cortafuegos de la laptop anfitriona permite el puerto 5173 (Fedora Workstation ya permite los puertos altos; si no, `sudo firewall-cmd --add-port=5173/tcp`). La otra laptop solo necesita un navegador: no hace falta instalar nada en ella.

## Estado

- [x] Pantalla de inicio con "Presiona cualquier botón" (teclado, clic/toque o gamepad); `N` empieza una partida nueva
- [x] Torre con los 4 rivales (retratos, rival actual, rivales vencidos con K.O.)
- [x] Pisos altos bloqueados (silueta y candado) y avance guardado en el navegador; flechas para elegir piso
- [x] Presentación "VS" antes de cada combate, con el escenario del piso
- [ ] Imágenes de escenarios y del menú (ver [`docs/arte-prompts.md`](docs/arte-prompts.md)); si faltan, se usa el fondo de cuadrícula
- [x] Combate 1 contra 1: moverse, saltar, agacharse, 4 golpes, bloqueo, vida, KO y resultado
- [x] Rivales con 3 comportamientos: agresivo (presiona, se retira, salta), defensivo (mantiene distancia, bloquea y contraataca) y mixto; cada piso tiene su sprite
- [x] Dificultad progresiva: curva por piso, estilo de cada rival, jefe que se enfurece y ayuda al perder (ver abajo)
- [x] 2 movimientos especiales por personaje, con su arte y galería (`?scene=Specials`); falta usarlos en el combate
- [x] Partida con 3 vidas y puntaje por combate; GAME OVER o torre completada, y reinicio (ver abajo)
- [x] Récords: top 5 con iniciales, guardado al cerrar el juego; `R` en el inicio abre la tabla
- [x] Efectos de sonido sintetizados con Web Audio, sin archivos (golpes, bloqueo, KO, saltos, menús), en estéreo; `M` silencia
- [x] Música chiptune original, sintetizada: tema de menú, de combate y del jefe (se acelera al enfurecer)
- [ ] Siguiente: 2 jugadores, especiales en combate, jefe con patrones

## Estructura

```
src/
  main.js            configuración de Phaser
  config.js          tamaño, colores y estilos de texto
  data/fighters.js   protagonista y rivales de la torre
  fx.js              sprites, retratos y cambios de color de los personajes
  input.js           "presiona cualquier botón"
  backdrop.js        fondo de cuadrícula con lluvia de código
  progress.js        avance y partida (puntos y vidas) guardados en el navegador
  hud.js             puntos y vidas en pantalla
  records.js         tabla de récords guardada en el navegador
  recordsTable.js    tabla de récords y editor de iniciales
  scenes/            Boot · Title · Tower · Versus · Fight · GameOver · Records · Specials (galería)
  systems/score.js   puntaje de cada combate y vidas de la partida
  systems/records.js reglas del top 5 (entrar, ordenar, validar)
  entities/Fighter.js  luchador (máquina de estados) para el jugador y los rivales
  systems/           combat.js (golpes y daño, con pruebas) · controls.js (teclado)
  systems/difficulty.js  TODA la dificultad: getDifficulty(level)
  ai/                aggressive.js · defensive.js · index.js (createBrain y el modo mixto)
  data/moves.js      tabla de golpes: daño, alcance, aturdimiento
  data/specials.js   2 movimientos especiales por personaje
  systems/motionInput.js  lector de entradas de arcade (↓↘→, →↓↘, cargar, pulsar rápido)
  inputIcons.js      entradas de los especiales dibujadas con flechas
  audio.js           efectos de sonido sintetizados (Web Audio) y silencio con M
  data/sounds.js     receta de cada sonido: ondas, tonos y envolvente
  systems/sfx.js     qué sonido toca cada golpe, límite de repetición, paneo (con pruebas)
  music.js           secuenciador de la música (Web Audio)
  data/music.js      los 3 temas, escritos como patrones de notas
  systems/music.js   notas, patrones y tiempos de la música (con pruebas)
public/assets/sprites/  hojas de sprites 96×96 con su JSON (capibara, mariposa, rata, perro mecánico y pajarito) y sus hojas `_especiales`
scripts/tabla-dificultad.js  `npm run dificultad`: tabla con la dificultad de cada piso
scripts/generar-especiales.js  `npm run sprites:especiales`: genera las hojas de especiales (sin dependencias)
```

Sprites por piso: 1 mariposa · 2 rata · 3 perro mecánico · jefe: pajarito (con cambio de color y resplandor rojo). Se declaran en `src/data/fighters.js`, junto con el `behavior` de cada rival.

## Puntaje, vidas y game over

Cada partida empieza con **3 vidas** y 0 puntos. Perder un combate (o abandonarlo con `Esc`) cuesta una vida; sin vidas, **GAME OVER**. Vencer al jefe termina la partida con **¡TORRE COMPLETADA!** y 1000 puntos por vida que sobre. En ambos finales, cualquier botón empieza una partida nueva en el piso 1.

| Concepto | Cuándo | Puntos |
|---|---|---|
| Golpes | siempre | 10 por punto de vida quitado |
| K.O. | al ganar | 1000 × piso |
| Vida | al ganar | hasta 1000 según la vida que te quede |
| Rapidez | al ganar | 20 por segundo por debajo de 60 |
| Perfecto | al ganar sin recibir daño | 2000 |

Repetir un piso ya vencido (revancha) no suma puntos. Las reglas están en `src/systems/score.js`.

**Récords:** si el puntaje final entra en el top 5, la pantalla final pide 3 iniciales (se escriben o se eligen con las flechas; Enter confirma) y muestra la tabla con el récord nuevo resaltado. La tabla se guarda en el navegador, así que sigue ahí al cerrar y volver a abrir el juego. En el inicio se ve el mejor puntaje y `R` abre la tabla.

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

Detalles en `openspec/changes/movimientos-especiales/design.md`.

**Stack:** JavaScript, Phaser 3, Vite.

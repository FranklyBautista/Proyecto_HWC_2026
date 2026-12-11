# Chigüire — La Torre del Código

Juego de pelea 1 contra 1 para el **Hello World Cup 2026 · Reto A**. El chigüire sube una torre de 4 combates; el último es el jefe final.

## Cómo correrlo

```bash
npm install
npm run dev      # abre http://localhost:5173 (también visible en la red local)
npm run build    # versión final en dist/
```

Atajo de desarrollo: `?scene=Tower&level=2` abre la torre con 2 rivales vencidos y fija el avance en 2 (también `?scene=Versus&level=3`).

```bash
npm test         # pruebas de la lógica de combate (golpes y daño)
```

## Controles

| Acción | Tecla |
|---|---|
| Mover / saltar / agacharse | `A` `D` / `W` / `S` (también las flechas) |
| Puñetazo ligero / fuerte | `J` / `K` |
| Patada ligera / fuerte | `U` / `I` |
| Bloquear | `L` (mantener) |
| Abandonar el combate | `Esc` |

## Estado

- [x] Pantalla de inicio con "Presiona cualquier botón" (teclado, clic/toque o gamepad); `N` empieza una partida nueva
- [x] Torre con los 4 rivales (retratos, rival actual, rivales vencidos con K.O.)
- [x] Pisos altos bloqueados (silueta y candado) y avance guardado en el navegador; flechas para elegir piso
- [x] Presentación "VS" antes de cada combate, con el escenario del piso
- [ ] Imágenes de escenarios y del menú (ver [`docs/arte-prompts.md`](docs/arte-prompts.md)); si faltan, se usa el fondo de cuadrícula
- [x] Combate 1 contra 1: moverse, saltar, agacharse, 4 golpes, bloqueo, vida, KO y resultado
- [x] Rivales con 3 comportamientos: agresivo (presiona, se retira, salta), defensivo (mantiene distancia, bloquea y contraataca) y mixto; cada piso tiene su sprite
- [ ] Algoritmo de dificultad progresiva (ver abajo)
- [ ] Siguiente: game over con reinicio, récords, audio, jefe con patrones

## Estructura

```
src/
  main.js            configuración de Phaser
  config.js          tamaño, colores y estilos de texto
  data/fighters.js   protagonista y rivales de la torre
  fx.js              sprites, retratos y cambios de color de los personajes
  input.js           "presiona cualquier botón"
  backdrop.js        fondo de cuadrícula con lluvia de código
  progress.js        avance guardado en el navegador
  scenes/            Boot · Title · Tower · Versus · Fight
  entities/Fighter.js  luchador (máquina de estados) para el jugador y los rivales
  systems/           combat.js (golpes y daño, con pruebas) · controls.js (teclado)
  systems/difficulty.js  TODA la dificultad: getDifficulty(level)
  ai/                aggressive.js · defensive.js · index.js (createBrain y el modo mixto)
  data/moves.js      tabla de golpes: daño, alcance, aturdimiento
public/assets/sprites/  hojas de sprites 96×96 con su JSON de animaciones (capibara, mariposa, rata, perro mecánico y pajarito)
```

Sprites por piso: 1 mariposa · 2 rata · 3 perro mecánico · jefe: pajarito (con cambio de color y resplandor rojo). Se declaran en `src/data/fighters.js`, junto con el `behavior` de cada rival.

## Dificultad progresiva (para aplicar el algoritmo)

Toda la dificultad sale de **una sola función**: `getDifficulty(level)` en [`src/systems/difficulty.js`](src/systems/difficulty.js). `level` va de 0 (primer piso) a 3 (jefe) y devuelve:

| Campo | Qué controla |
|---|---|
| `rivalHp` | vida del rival |
| `attackCooldown` | ms entre ataques del rival |
| `reactionMs` | ms que tarda el rival defensivo en reaccionar para bloquear |
| `blockChance` | probabilidad (0 a 1) de que el defensivo bloquee un ataque |
| `aggression` | tendencia (0 a 1) del agresivo a presionar y a saltar hacia el jugador |

Para aplicar el algoritmo basta con **cambiar el cuerpo de `getDifficulty`**: ni los cerebros (`src/ai/`) ni la escena de combate llevan números de dificultad propios. Respeta los límites (`blockChance` y `aggression` entre 0 y 1) y ejecuta `npm test`: `src/systems/difficulty.test.js` comprueba que el nivel 3 sea más difícil que el 0 y que las fórmulas documentadas se cumplan, así que habrá que actualizar esos tests si cambian las fórmulas. Cuánto daño hace cada golpe está aparte, en `src/data/moves.js`.

**Stack:** JavaScript, Phaser 3, Vite.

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
- [x] Combate 1 contra 1: moverse, saltar, agacharse, 4 golpes, bloqueo, vida, KO y resultado; el rival es agresivo (más rápido en pisos altos)
- [ ] Siguiente: rival defensivo, game over con reinicio, récords, audio, jefe con patrones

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
  ai/aggressive.js   cerebro del rival agresivo
  data/moves.js      tabla de golpes: daño, alcance, aturdimiento
public/assets/sprites/  hojas de sprites 96×96 (capibara y pajarito) con su JSON de animaciones
```

Los 3 rivales pajarito y el jefe salen de las mismas 2 hojas de sprites con cambios de color, para no depender de más arte.

**Stack:** JavaScript, Phaser 3, Vite.

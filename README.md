# Chigüire — La Torre del Código

Juego de pelea 1 contra 1 para el **Hello World Cup 2026 · Reto A**. El chigüire sube una torre de 4 combates; el último es el jefe final.

## Cómo correrlo

```bash
npm install
npm run dev      # abre http://localhost:5173 (también visible en la red local)
npm run build    # versión final en dist/
npm test         # pruebas de la lógica pura (dificultad e IA)
npm run dificultad   # tabla con la dificultad de cada piso
```

Atajo de desarrollo: `?scene=Tower&level=2` abre la torre con 2 rivales vencidos (también `?scene=Versus&level=3`).

## Estado

- [x] Pantalla de inicio con "Presiona cualquier botón" (teclado, clic/toque o gamepad)
- [x] Torre con los 4 rivales (retratos, rival actual, rivales vencidos con K.O.)
- [x] Presentación "VS" antes de cada combate
- [x] Dificultad por piso e IA de los rivales (agresivo y defensivo), lista para conectar al combate
- [ ] Combate (siguiente fase)

## Estructura

```
src/
  main.js            configuración de Phaser
  config.js          tamaño, colores y estilos de texto
  data/fighters.js   protagonista y rivales de la torre
  fx.js              sprites, retratos y cambios de color de los personajes
  input.js           "presiona cualquier botón"
  backdrop.js        fondo de cuadrícula con lluvia de código
  scenes/            Boot · Title · Tower · Versus
  systems/           lógica pura sin Phaser: difficulty.js (dificultad por piso), aiBrain.js (IA del rival)
tests/               pruebas con `node --test`
scripts/             herramientas (tabla de dificultad)
public/assets/sprites/  hojas de sprites 96×96 (capibara y pajarito) con su JSON de animaciones
```

Los 3 rivales pajarito y el jefe salen de las mismas 2 hojas de sprites con cambios de color, para no depender de más arte.

## Dificultad de la torre

Cada piso genera por código el perfil de su rival: reacción, bloqueo, castigo, agresividad, errores, vida y daño suben de piso en piso; el jefe tiene una segunda fase enfurecida con menos de la mitad de vida. Cada derrota en un piso lo hace un poco más fácil (hasta 3). Detalles en `openspec/changes/dificultad-torre/design.md`.

**Stack:** JavaScript, Phaser 3, Vite.

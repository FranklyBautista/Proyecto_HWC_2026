# Chigüire — La Torre del Código

Juego de pelea 1 contra 1 para el **Hello World Cup 2026 · Reto A**. El chigüire sube una torre de 4 combates; el último es el jefe final.

## Cómo correrlo

```bash
npm install
npm run dev      # abre http://localhost:5173 (también visible en la red local)
npm run build    # versión final en dist/
npm test         # pruebas de la lógica pura
npm run sprites:especiales   # regenera las hojas de especiales
```

Atajos de desarrollo: `?scene=Tower&level=2` abre la torre con 2 rivales vencidos (también `?scene=Versus&level=3`), y `?scene=Specials` muestra la galería de movimientos especiales.

## Estado

- [x] Pantalla de inicio con "Presiona cualquier botón" (teclado, clic/toque o gamepad)
- [x] Torre con los 4 rivales (retratos, rival actual, rivales vencidos con K.O.)
- [x] Presentación "VS" antes de cada combate
- [x] 2 movimientos especiales por personaje, con su arte y galería (falta usarlos en el combate)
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
  data/specials.js   movimientos especiales de cada personaje
  inputIcons.js      entradas de los especiales con flechas
  systems/           lógica pura sin Phaser (motionInput.js: lector de entradas de arcade)
  scenes/            Boot · Title · Tower · Versus · Specials
scripts/             generador de las hojas de especiales (sin dependencias)
tests/               pruebas con `node --test`
public/assets/sprites/  hojas de sprites 96×96 de los 5 personajes y sus hojas de especiales, con su JSON
```

Los 3 rivales pajarito y el jefe salen de las mismas 2 hojas de sprites con cambios de color, para no depender de más arte.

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

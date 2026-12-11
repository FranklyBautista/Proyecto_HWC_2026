# Proposal

## Why

Un juego de pelea se reconoce por sus especiales. Los 5 personajes (capibara,
pajarito, mariposa, rata y perro mecánico) solo tienen un proyectil cada uno, y
todos se juegan igual. Hace falta que cada uno tenga una herramienta propia y
que el jugador pueda ejecutarlos con entradas de arcade.

## What Changes

- Cada personaje tiene **2 especiales**, inspirados en los clásicos del género:
  - Su proyectil (ya tenía el arte): `↓↘→ + puño`.
  - Uno propio, de un tipo distinto para cada personaje:

| Personaje | Especial propio | Entrada | Tipo |
|---|---|---|---|
| Capibara · Informática | Reinicio Ascendente | `→↓↘ + puño` | gancho que sube, invencible al inicio (antiaéreo) |
| Pajarito · Industrial | Torbellino Industrial | `↓↙← + patada` | patada giratoria que avanza por el aire |
| Mariposa · Psicología | Aleteo Relámpago | patada ×3 rápido | ráfaga de patadas |
| Rata · Electrónica | Cortocircuito | puño ×3 rápido | descarga eléctrica alrededor del cuerpo |
| Perro mecánico · Mecánica | Turbo Embestida | cargar `←`, luego `→ + puño` | embestida cargada |

- Hojas de sprites nuevas `public/assets/sprites/<personaje>_especiales.png/.json`
  con la animación `special2`, generadas por `npm run sprites:especiales` a
  partir de los cuadros originales. Las hojas originales no se tocan.
- `src/data/specials.js`: datos de cada especial (entrada, daño, cuadros).
- `src/systems/motionInput.js`: lector de entradas de arcade (cuarto de
  círculo, z, carga, pulsar rápido), lógica pura con pruebas.
- Escena `Specials` (`?scene=Specials`): galería con los 10 especiales en bucle
  y sus entradas con flechas.

## Out of scope

- Ejecutar los especiales dentro del combate (depende de `combate-basico`; el
  contrato queda en `design.md`).
- Combos, barra de especial/súper y especiales de la IA (la IA puede usarlos
  después enviando las mismas entradas).

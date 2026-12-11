# Design

## Estructura nueva

```
src/
  scenes/FightScene.js     la arena: crea luchadores, HUD y fin del combate
  entities/Fighter.js      un luchador: estado, movimiento, ataque, vida
  data/moves.js            tabla de golpes: daño, cuadros activos, alcance
  systems/combat.js        lógica pura: ¿el golpe alcanza?, ¿cuánto daño?
  systems/controls.js      teclado del jugador (y luego gamepad)
```

## Decisiones

- **Sin motor de física (`arcade`).** Un juego de pelea necesita control exacto;
  basta con posición X/Y, una velocidad vertical para el salto y rectángulos.
- **Máquina de estados por luchador:** `idle`, `walk`, `crouch`, `jump`,
  `block`, `attack`, `hit`, `ko`. Solo un estado a la vez. Esto es lo que hará
  después que el jugador y la IA compartan el mismo `Fighter`.
- **Un "cerebro" por luchador:** el jugador lo manda el teclado; el rival, la IA
  (por ahora, ninguno). `Fighter` solo recibe órdenes (`mover`, `atacar`...).
- **Golpes en una tabla (`moves.js`):** daño, qué cuadros de la animación están
  activos (donde duele), alcance y tiempo de recuperación. Ajustar la sensación
  es editar números, no código.
- **Hitbox solo en los cuadros activos** del golpe, delante del luchador y
  según hacia dónde mira.
- **Lógica pura en `combat.js`** (alcance y daño), sin Phaser, para poder
  probarla con tests. Probarla con un ejecutor de tests (vitest) requiere una
  dependencia nueva: se pide permiso antes de añadirla.
- **Suelo en Y=430**, igual que la escena `Versus`. Los luchadores quedan dentro
  de la pantalla (X entre 60 y 900).
- **Controles:** A/D mover, W saltar, S agacharse, J puñetazo ligero, K
  puñetazo fuerte, U patada ligera, I patada fuerte, L bloquear.
- **Los sprites no se tocan.** Se usan sus animaciones por nombre
  (`capibara_punch_light`, etc.) y el punto entre los pies del JSON.

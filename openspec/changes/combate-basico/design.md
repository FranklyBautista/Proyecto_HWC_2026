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
- **Un "cerebro" por luchador:** el jugador lo manda el teclado; el rival, la IA. `Fighter` solo recibe órdenes (`mover`, `atacar`...).
- **Golpes en una tabla (`moves.js`):** daño, qué cuadros de la animación están
  activos (donde duele), alcance y tiempo de recuperación. Ajustar la sensación
  es editar números, no código.
- **Hitbox solo en el cuadro activo** del golpe (`activeFrame` del JSON), centrada
  en su `hitPoint` y según hacia dónde mira el luchador. Se golpea una sola vez
  por ataque.
- **Pruebas con `node --test`** (viene con Node, sin dependencias nuevas): la
  lógica pura vive en `combat.js` y su prueba está al lado (`combat.test.js`).
  `npm test` las ejecuta.
- **IA agresiva en `src/ai/aggressive.js`:** devuelve la misma "intención" que
  el teclado (izquierda, derecha, ataque), así `Fighter` no sabe quién lo
  controla.
- **Suelo en Y=430**, igual que la escena `Versus`. Los luchadores quedan dentro
  de la pantalla (X entre 60 y 900).
- **Controles:** A/D mover, W saltar, S agacharse, J puñetazo ligero, K
  puñetazo fuerte, U patada ligera, I patada fuerte, L bloquear.
- **Los sprites no se tocan.** Se usan sus animaciones por nombre
  (`capibara_punch_light`, etc.) y el punto entre los pies del JSON.

## Salto

Sube ~230 px (gravedad 3000 px/s², impulso 1175 px/s) y avanza ~225 px en ~0,8 s
(290 px/s en el aire). El alto de un luchador es ~230 px y el ancho de los dos cuerpos
juntos ~155 px, así que saltando hacia el rival se pasa por encima y se cae a su
espalda: en el aire los cuerpos no chocan (`separate` solo actúa en el suelo).
La dirección se toma al despegar: el jugador puede corregirla con las flechas, y la IA
(que no da órdenes en el aire) sigue la de despegue.


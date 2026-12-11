# Design

## Archivos

```
src/systems/difficulty.js        getDifficulty(level): todos los números de dificultad
src/systems/difficulty.test.js
src/ai/aggressive.js             comportamiento agresivo (ya existe, se amplía)
src/ai/defensive.js              comportamiento defensivo (nuevo)
src/ai/index.js                  createBrain(behavior, opts) + comportamiento "mixed"
src/ai/ai.test.js                pruebas de las decisiones
```

## Contrato de un cerebro

Un cerebro es una función `(self, foe, dt) => intent`:

- `self` y `foe` solo se **leen**. Los campos que puede usar son los de `Fighter`:
  `x`, `y`, `state`, `free` (bool), `isKO` (bool). Nada más.
- `dt` son milisegundos desde el frame anterior.
- `intent` es `{ left, right, jump, crouch, block, attack }`. `attack` es el
  nombre de un golpe (`'punch_light'`, `'kick_heavy'`...) o ausente. `block` se
  mantiene mientras sea `true`.
- Si `self.isKO`, `foe.isKO` o `!self.free`, devuelve `{}`.
- Puro y determinista: el azar viene de un parámetro `rng` (por defecto
  `Math.random`) y no importa nada de Phaser. Así se prueba con objetos
  simulados y un `rng` fijo.

## Dificultad en un solo sitio

`getDifficulty(level)` (`level` de 0 a 3) devuelve:

| Campo | Significado | Fórmula actual |
|---|---|---|
| `rivalHp` | vida del rival | `70 + 25 * level` |
| `attackCooldown` | ms entre ataques | `max(500, 2000 - 400 * level)` |
| `reactionMs` | ms que tarda el defensivo en reaccionar | `max(120, 400 - 80 * level)` |
| `blockChance` | probabilidad de bloquear un ataque (0 a 1) | `min(0.9, 0.35 + 0.15 * level)` |
| `aggression` | tendencia a presionar y a saltar (0 a 1) | `min(0.9, 0.3 + 0.2 * level)` |

**Ningún cerebro ni escena lleva números de dificultad propios**: todo sale de aquí.
Franklin reemplazará el cuerpo de esta función con su algoritmo sin tocar nada más.
Reemplaza a `rivalHp` de `moves.js` y a `attackCooldown` de `aggressive.js`.

## Comportamientos

- **aggressive:** se acerca; al estar a tiro ataca cuando termina su espera; tras
  atacar, con probabilidad `1 - aggression` se retira unos 400 a 700 ms para
  tomar distancia, y si no sigue presionando; si el chigüire está lejos
  (más de 260 px) puede saltar hacia él con probabilidad ligada a `aggression`.
- **defensive:** mantiene entre 200 y 300 px de distancia; cuando el chigüire
  empieza un ataque y está cerca, tras `reactionMs` bloquea con probabilidad
  `blockChance` durante unos 450 ms; al terminar de bloquear, o si el chigüire
  está recuperándose de un golpe (`state === 'recover'`), contraataca con un
  golpe ligero; si no, lanza un golpe ligero de vez en cuando
  (cada `attackCooldown * 1.5`).
- **mixed:** empieza agresivo y cambia de comportamiento cada 4 a 7 segundos.
- **Un comportamiento desconocido** cae en `aggressive`.

## Cada rival declara su comportamiento

`TOWER[i].behavior` (en `src/data/fighters.js`, lo escribe el orquestador):
`'aggressive'`, `'defensive'` o `'mixed'`. Si falta, se usa `aggressive`.

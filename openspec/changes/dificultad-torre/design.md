# Design

## Estructura nueva

```
src/systems/difficulty.js   perfil de dificultad de cada piso (lógica pura)
src/systems/aiBrain.js      cerebro del rival: observación -> órdenes (lógica pura)
tests/difficulty.test.js    la curva sube, el jefe es el más difícil, topes
tests/aiBrain.test.js       reacción, bloqueo, castigo, antiaéreo, fase 2
scripts/tabla-dificultad.js `npm run dificultad`: tabla de la torre
```

## Algoritmo de dificultad

Para el piso `f` de una torre de `N` pisos (el último es el jefe):

1. **Curva base.** `t = (f / (N - 2)) ^ 1.2` y cada parámetro es
   `FACIL + (DIFICIL - FACIL) * t`. El exponente hace que los primeros pisos
   suban más despacio.
2. **Estilo.** `agresivo` o `defensivo` suma o resta a la curva. El estilo sale
   de `fighter.style` si existe; si no, alterna (agresivo, defensivo, agresivo).
   Los cambios del estilo son menores que la subida entre pisos, así que el piso
   siguiente siempre bloquea, castiga y reacciona mejor.
3. **Jefe.** Usa `JEFE` (más vida y daño, reacción de 160 ms). Con menos de la
   mitad de vida pasa a `JEFE_FASE_2`: ataca más y pega más fuerte, pero bloquea
   menos, lo que le da al jugador una ventana para remontar.
4. **Reintentos.** Cada derrota en el piso acerca el perfil a `FACIL` un 15 %
   (tope: 3 derrotas, 45 %). El jefe nunca queda tan fácil como el piso 1.
5. **Ajuste en vivo.** Cada segundo, `factor = (vidaJugador% - vidaIA%) * 0.25`,
   acotado a ±0.1. Solo toca la habilidad (reacción, bloqueo, agresividad,
   errores), nunca la vida ni el daño, para que no se sienta como trampa.

Todos los números están en constantes arriba de `difficulty.js`; ajustar la
sensación es cambiar números y mirar `npm run dificultad`.

## Cómo "piensa" la IA

- **Ve tarde:** guarda lo que hace el jugador y lo "ve" con `reactionMs` de
  retraso. Es lo que más diferencia un piso de otro.
- **Al ver que empieza un golpe** en rango: bloquea con `blockChance` mientras lo
  siga viendo. Si el golpe no llega (está lejos): castiga con `punishChance`.
- **Al ver un salto** cerca: golpe fuerte con `antiAirChance`.
- **Neutral**, cada `thinkEveryMs`: con `mistakeChance` hace algo al azar; si
  está en rango y pasó `attackCooldownMs`, ataca con `aggression` (puñetazo de
  cerca, patada más lejos, fuerte según `heavyRatio`); si no, se acerca o se
  aleja para quedar en `preferredDistance`.
- Mientras recibe un golpe, ataca o está en KO, o si el jugador cayó: no hace nada.

## Contrato con el combate (`combate-basico`)

La IA no conoce a Phaser ni a `Fighter`. `FightScene` le pasa una observación y
aplica las órdenes al rival, igual que hace con el teclado del jugador:

```js
import { getDifficulty } from '../systems/difficulty.js';
import { AiBrain } from '../systems/aiBrain.js';

// create()
const retries = this.registry.get('retries')?.[level] ?? 0;
const profile = getDifficulty(level, { floors: TOWER.length, style: rival.style, retries });
rival.maxHp = BASE_HP * profile.hpMult;          // y damageMult / speedMult
this.brain = new AiBrain(profile, { ranges });   // ranges: alcances de moves.js

// update(time)
const cmd = this.brain.update({
  self: { x: rival.x, hp: rival.hp, maxHp: rival.maxHp, state: rival.state, onGround: rival.onGround },
  foe:  { x: player.x, hp: player.hp, maxHp: player.maxHp, state: player.state, onGround: player.onGround },
}, time);
rival.applyCommands(cmd); // { move: -1|0|1, jump, crouch, block, attack: null|'punch_light'|... }
```

- `src/systems/controls.js` debería devolver la misma forma de órdenes.
- Los estados esperados son los de la máquina de `Fighter`: `idle`, `walk`,
  `crouch`, `jump`, `block`, `attack`, `hit`, `ko`.
- `brain.phase === 2` indica que el jefe se enfureció (para mostrar un aviso).
- Al perder, sumar 1 a los reintentos de ese piso; al ganar, reiniciarlos.

## Decisiones

- **Lógica pura y aleatoriedad inyectable** (`rng`): las pruebas son exactas y
  repetibles, sin abrir el juego.
- **`node --test` en vez de vitest:** no agrega dependencias (regla de `AGENTS.md`).
- **Distancias provisionales** (`DEFAULT_RANGES`, en px entre los pies): se
  reemplazan por los alcances de `moves.js` cuando exista.

# Design

## Estructura nueva

```
src/systems/difficulty.js       getDifficulty(level, { style, retries }): perfil de cada piso
src/systems/difficulty.test.js  la curva sube, el jefe es el más difícil, topes
scripts/tabla-dificultad.js     `npm run dificultad`: tabla de la torre
src/scenes/FightScene.js        aplica el perfil, la fase 2 del jefe y los reintentos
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

## Integración con el combate (`ia-rivales`)

Se mantiene la firma de `ia-rivales`: `getDifficulty(level)` devuelve `rivalHp`,
`attackCooldown`, `reactionMs`, `blockChance` y `aggression`, que leen los
cerebros de `src/ai/`. Ahora esos números salen de este algoritmo.

- `FightScene` llama `getDifficulty(level, { floors, style: rival.behavior, retries })`
  y pasa el perfil a `createBrain(behavior, { level, difficulty })`.
- `behavior` de `fighters.js` se traduce a estilo: `aggressive` -> agresivo,
  `defensive` -> defensivo, `mixed` -> mixto (sin modificador).
- **Fase 2 del jefe:** al bajar del 50 % de vida, `FightScene` crea un cerebro nuevo
  con `difficulty.phase2` y muestra "¡ENFURECIDO!".
- **Reintentos:** el `registry` guarda `retries[piso]`; perder suma 1 y ganar lo reinicia.
- `rivalHp = 100 × hpMult`; `attackCooldown` tiene un mínimo de 350 ms y
  `reactionMs`, de 100 ms.

## Cómo se usa cada parámetro

| Parámetro | Dónde |
|---|---|
| `attackCooldown`, `aggression` | cerebros agresivo y defensivo (`src/ai/`) |
| `heavyRatio` | el agresivo elige golpe fuerte con esa probabilidad |
| `reactionMs`, `blockChance` | guardia: el defensivo y los reflejos de los demás |
| `antiAirChance` | reflejos: golpe fuerte a quien salta cerca |
| `punishChance` | reflejos: golpe a quien falló y se está recuperando |
| `mistakeChance` | reflejos: cada uno puede fallar con esta probabilidad |
| `damageMult`, `speedMult` | `Fighter`: daño de sus golpes y velocidad al caminar y saltar |

Los **reflejos** (`src/ai/reflexes.js`) envuelven a cualquier cerebro en `createBrain`:
si ninguno actúa, decide el cerebro de siempre. El agresivo, además, a veces salta
por encima del jugador cuando está cerca esperando su turno (`aggression × 0.35`).

Solo `preferredDistance` y el ajuste en vivo (`adaptProfile`) siguen sin usarse.

## Más difícil (ajuste tras jugarlo)

El juego resultaba fácil: el agresivo nunca bloqueaba, nadie castigaba ni hacía
antiaéreos y el rival pegaba como el jugador. Además de conectar todo lo anterior,
los perfiles subieron: el piso 1 queda cerca de lo que antes era el piso 2, y el jefe
reacciona en 125 ms, bloquea el 65 % y pega un 30 % más que el chigüire.

## Decisiones

- **Lógica pura**: las pruebas son exactas y repetibles, sin abrir el juego.
- **Un solo cerebro**: la IA de `ia-rivales` (`src/ai/`) ya estaba conectada al
  combate; el cerebro propio de esta spec se descartó al unificar.
- **`node --test` en vez de vitest:** no agrega dependencias (regla de `AGENTS.md`).
- **Distancias provisionales** (`DEFAULT_RANGES`, en px entre los pies): se
  reemplazan por los alcances de `moves.js` cuando exista.

# Tasks

Cada tarea se hace con la prueba primero (verla fallar, luego el código). Las pruebas
usan `node --test` (`npm test`), nombres en inglés y objetos simulados para `self` y `foe`.

## 1. Dificultad

- [x] 1.1 Crear `src/systems/difficulty.js` con `getDifficulty(level)` (fórmulas de `design.md`) y `src/systems/difficulty.test.js`
- [x] 1.2 Quitar `rivalHp` de `src/data/moves.js` y `attackCooldown` de `src/ai/aggressive.js`; que todo lea de `getDifficulty`

## 2. Comportamientos

- [x] 2.1 Ampliar `src/ai/aggressive.js` (retirada tras atacar, salto hacia el rival) con `createAggressiveBrain({ level, rng })`
- [x] 2.2 Crear `src/ai/defensive.js` con `createDefensiveBrain({ level, rng })`
- [x] 2.3 Crear `src/ai/index.js` con `createBrain(behavior, { level, rng })` y el comportamiento `mixed`
- [x] 2.4 Escribir `src/ai/ai.test.js` con un test por cada escenario de `specs/ia-rivales/spec.md`

## 3. Conexión

- [x] 3.1 En `src/scenes/FightScene.js`: crear el cerebro con `createBrain(rivalData.behavior, { level })` y la vida del rival con `getDifficulty(level).rivalHp`

## 4. Verificación

- [x] 4.1 `npm test` y `npm run build` sin errores

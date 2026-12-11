# Proposal

## Why

El reto exige enemigos con al menos 2 comportamientos distintos, y el combate
actual solo tiene uno (agresivo, simple). Además hace falta más dinamismo: hoy el
rival camina recto hacia el chigüire y pega, sin variar. Y Franklin va a aplicar
su propio algoritmo de dificultad progresiva, así que la dificultad debe estar en
**un solo sitio fácil de reemplazar**.

## What Changes

- **Dos comportamientos:** `aggressive` (presiona, se retira un momento, a veces
  salta hacia el chigüire) y `defensive` (mantiene la distancia, bloquea cuando el
  chigüire ataca y contraataca después de bloquear).
- **Un tercero, `mixed`**, que alterna entre los dos cada cierto tiempo, para los
  pisos altos y el jefe.
- **Fábrica de cerebros** `createBrain(behavior, opts)` y cada rival de la torre
  declara su `behavior`.
- **`src/systems/difficulty.js`:** una función `getDifficulty(level)` que devuelve
  todos los números de dificultad (vida del rival, espera entre ataques, tiempo de
  reacción, probabilidad de bloquear, agresividad). Es el punto donde Franklin
  conectará su algoritmo.
- Pruebas con `node --test` para la dificultad y las decisiones de la IA.

## Out of scope

- Patrones de ataque especiales del jefe (spec `jefe-y-powerups`).
- Cambios en `Fighter`, `combat.js` o los golpes: la IA solo usa la "intención"
  que ya existe (`left`, `right`, `jump`, `crouch`, `block`, `attack`).
- El algoritmo de dificultad en sí (lo aplica Franklin sobre `getDifficulty`).

# Proposal

## Why

El reto pide "al menos 3 niveles, o dificultad que va subiendo" y "enemigos con
al menos 2 comportamientos distintos". La torre ya tiene 4 pisos, pero todos los
rivales serían iguales: falta decidir **qué tan difícil es cada piso** y una IA
que lo aplique. Sin esto el combate no tiene progresión y el jefe no se siente
como jefe.

## What Changes

- Nuevo `src/systems/difficulty.js`: genera por código el perfil de dificultad
  de cada piso (tiempo de reacción, probabilidad de bloquear, agresividad,
  errores, vida y daño...). Sube con una curva de FACIL a DIFICIL; el jefe tiene
  valores propios y una segunda fase enfurecida.
- Dos comportamientos de rival: **agresivo** (se pega al jugador y ataca) y
  **defensivo** (guarda distancia, bloquea y castiga los golpes fallados).
- Misericordia: cada derrota en el mismo piso lo hace un poco más fácil (tope
  de 3 derrotas), para que la demo nunca se atasque.
- Ajuste en vivo acotado a ±10 % según quién va ganando el combate.
- Se aplica en el combate a través de `getDifficulty(level)`, la función que ya
  leen los cerebros de `ia-rivales`, más la fase 2 del jefe y los reintentos.
- Pruebas con el ejecutor de Node (`npm test`, sin dependencias nuevas) y la
  tabla `npm run dificultad` para ajustar números.

## Out of scope

- Que los cerebros usen castigo, antiaéreo, errores, daño, velocidad y el ajuste
  en vivo (el perfil ya los trae).
- Combos y especial, patrones de ataque propios del jefe y power-ups (specs
  `combos-y-especial` y `jefe-y-powerups`).
- Mostrar la dificultad en la torre.

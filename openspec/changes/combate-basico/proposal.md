# Proposal

## Why

La torre ya muestra a los rivales y la presentación VS, pero al terminar el VS no
pasa nada: falta el combate, que es el corazón del juego. Sin él no hay niveles
ni puntaje ni nada que cumplir del reto.

## What Changes

- Nueva escena `Fight` que sigue a `Versus`: arena con el chigüire contra el
  rival del piso actual.
- El chigüire se mueve, salta, se agacha, bloquea y ataca con 4 golpes (puñetazo
  ligero y fuerte, patada ligera y fuerte), con las animaciones que ya existen.
- Barras de vida de ambos, daño al golpear, reacción al recibir un golpe y KO.
- Fin del combate: si gana el chigüire, el siguiente rival de la torre queda
  como actual; si pierde, ve el resultado y vuelve a la torre.
- En esta spec el rival **no se mueve ni ataca** (es un maniquí). Su IA es la
  spec `ia-rivales`.

## Out of scope

- IA de los rivales, combos y especial, game over con reinicio, récords, audio,
  jefe con patrones, power-ups y 2 jugadores (cada uno tiene su spec).

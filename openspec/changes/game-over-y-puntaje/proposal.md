# Proposal

## Why

El reto exige menú de inicio, **game over y reinicio**, y un **puntaje** con tabla de
récords. Hoy perder un combate solo devuelve a la torre para reintentar sin límite:
no hay forma de perder la partida ni puntos que guardar.

## What Changes

- **Partida con vidas:** cada partida empieza con 3 vidas y 0 puntos. Perder un
  combate (o abandonarlo con `Esc`) cuesta una vida; sin vidas, **GAME OVER**.
- **Puntaje por combate** (lógica pura en `src/systems/score.js`): puntos por daño
  hecho y, al ganar, por KO según el piso, vida restante, rapidez y combate perfecto.
  Volver a pelear un piso ya vencido (revancha) no suma puntos.
- **Desglose en pantalla** al terminar cada combate, y puntaje y vidas en el HUD y
  en la torre.
- **Escena `GameOver`** con dos finales: derrota (GAME OVER) o victoria (torre
  completada, con bonus por vidas que sobran). Muestra el puntaje final y el piso
  alcanzado y **reinicia** la partida desde el piso 1.
- La partida (puntos y vidas) se guarda con el avance, para continuar tras cerrar.
  `N` en el inicio empieza una partida nueva.

## Out of scope

- La tabla de récords (spec `records`): esta spec deja listo el puntaje final que
  `GameOver` recibe, para que `records` lo guarde ahí.
- Audio (spec `audio`) y 2 jugadores (spec `coop-2-jugadores`); el cálculo del
  puntaje es por jugador, así que sirve para ambos.

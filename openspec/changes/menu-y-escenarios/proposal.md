# Proposal

## Why

La pantalla de inicio y la torre ya existen, pero todos los rivales se ven por
igual, el avance no se guarda y todos los combates tienen el mismo fondo. Para un
juego "completo" hace falta que la torre se sienta como progreso: los pisos
altos bloqueados y cada piso con su escenario.

## What Changes

- **Pisos bloqueados:** los rivales aún no alcanzados se ven en silueta, con
  candado y sin nombre.
- **Progreso guardado** en el navegador: sobrevive al cerrar y reabrir el juego.
- **Elegir piso** con las flechas entre los pisos ya abiertos.
- **Nueva partida:** tecla para empezar de cero desde la pantalla de inicio.
- **Escenarios:** cada rival tiene su fondo en pixel art (`public/assets/fondos/`),
  que se ve en la presentación VS y luego en el combate.
- **Menú con arte:** la pantalla de inicio usa un fondo propio
  (`public/assets/menu/fondo_menu.png`).
- Si falta una imagen, el juego usa el fondo de cuadrícula actual y sigue
  funcionando.
- Hasta que exista el combate, una tecla de prueba en la presentación VS "gana"
  el piso para poder ver el desbloqueo.

## Out of scope

- El combate (spec `combate-basico`), game over, récords y audio.
- Modo de 2 jugadores.

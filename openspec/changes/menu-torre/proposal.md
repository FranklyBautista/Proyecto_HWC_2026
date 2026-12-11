# Proposal

## Why

El menú actual es provisional. Para que el juego se vea completo, el menú debe
mostrar la torre con sus pisos y rivales, con los pisos aún no alcanzados
bloqueados, y dejar elegir desde dónde jugar. El progreso se guarda.

## What Changes

- Nueva pantalla de selección de piso con la torre vertical: 4 pisos con el
  retrato del rival en cada uno; el piso 1 abajo y la cúpula arriba.
- Pisos bloqueados: silueta oscura con candado y sin nombre del rival.
- Al ganar el piso N se desbloquea el N+1. El progreso se guarda en
  `user://progreso.json` y sobrevive al cerrar el juego.
- Menú principal pulido: fondo en pixel art, Capi como mascota y botones con
  animación suave.
- Hasta que exista la pelea, una tecla de prueba en la torre gana el piso.

## Out of scope

- La pelea en sí y la tabla de récords (specs propias).
- Modo de 2 jugadores.

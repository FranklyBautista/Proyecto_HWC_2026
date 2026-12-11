# Proposal

## Why

El reto exige un **puntaje con tabla de récords que se guarde al cerrar el juego**.
Con `game-over-y-puntaje` ya existe un puntaje final por partida, pero no se guarda
en ningún sitio.

## What Changes

- **Top 5** de récords guardado en el navegador (`localStorage`): sigue ahí al cerrar
  y volver a abrir el juego.
- **Iniciales estilo arcade:** si el puntaje final entra en el top 5, la pantalla
  final pide 3 letras antes de mostrar la tabla.
- **Tabla** en la pantalla final, con el récord nuevo resaltado, y una **escena
  `Records`** a la que se llega desde el inicio con `R`.
- El inicio muestra el **mejor puntaje**.
- Lógica pura en `src/systems/records.js` (insertar, ordenar, validar), con pruebas.

## Out of scope

- Un récord por jugador en el modo de 2 jugadores (spec `coop-2-jugadores`): cada
  récord ya guarda sus iniciales, así que la tabla sirve para ambos.
- Récords compartidos por red.

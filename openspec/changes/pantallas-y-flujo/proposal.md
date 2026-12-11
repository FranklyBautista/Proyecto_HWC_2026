# Proposal

## Why

Capi necesita un esqueleto jugable antes de añadir la pelea: un menú de inicio,
una pantalla de juego (la torre) y un game over desde el que se pueda reiniciar.
Es la base obligatoria del reto (menú, game over y reinicio) y permite probar
cada paso con facilidad.

## What Changes

- Proyecto Godot 4 de 960x540 con el menú como escena inicial.
- Menú con los botones "Jugar", "Récords" y "Salir".
- Escena `torre` provisional: muestra el piso y el puntaje, y una tecla de prueba
  para perder (sustituye a la pelea hasta la Fase 2).
- Pantalla de game over con el puntaje, "Reiniciar" y "Menú".
- Estado global (`autoload/game.gd`): puntaje y cambio de escena.
- Paleta azul noche con acentos naranja.

## Out of scope

- Pelea, combos, IA, sprites, audio y récords (cada uno tiene su propia spec).
- Modo de 2 jugadores.

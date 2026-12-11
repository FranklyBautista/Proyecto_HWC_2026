# Proposal

## Why

Cada piso de la torre necesita su propio escenario para que la subida se sienta
como progreso y para cumplir "al menos 3 niveles" de forma visible. Los fondos
son imágenes fijas, el arte que se puede conseguir rápido con IA (Nano Banana)
sin los problemas de animación de los sprites.

## What Changes

- 4 fondos en pixel art (`assets/fondos/piso1.png` ... `piso4.png`): sótano del
  Bug, sala de servidores, cafetería del Dev y la cúpula.
- La torre muestra el fondo del piso actual y el nombre del piso.
- Datos de los pisos en un solo sitio (`game/torre/pisos.gd`): nombre, fondo,
  rival y retrato. El menú de la torre y la torre leen de ahí.
- Los prompts para generar el arte quedan en `docs/arte-prompts.md`.

## Out of scope

- Sprites animados de Capi y los rivales (spec `sprites`).
- La pelea (spec `luchador-y-combate`).

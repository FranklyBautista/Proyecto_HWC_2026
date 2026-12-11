# Capi · La torre del capibara

Juego de pelea 2D hecho en **Godot 4** para la **Hello World; Cup 2026** (Reto A: videojuego con el chigüire).

## Temática

Capi es un capibara programador con lentes y pañuelo (el chigüire de la Hello World; Cup) que sube una
**torre de 4 pisos** peleando 1 contra 1. En cada piso lo espera un rival de la oficina friki
(un bug, un servidor caído, un dev con 10 cafés) y, en la cúpula, el **jefe final**.

- **Combate:** golpe ligero y fuerte, bloqueo, combos y una barra de especial.
- **Reto:** menú, game over y reinicio, 4 pisos con dificultad creciente, 2 tipos de IA (agresiva y defensiva), puntaje con récords guardados, música y sonido.
- **Giro:** modo cooperativo de 2 jugadores (en la cúpula pelean juntos contra el jefe).

## Cómo ejecutarlo

Necesitas [Godot 4.7](https://godotengine.org/download) (versión estándar, no .NET).

```bash
godot --path .            # jugar
godot --path . --editor   # abrir el editor
```

Desde el editor: abre la carpeta con `project.godot` y pulsa F5.

## Cómo contribuir

Somos dos y trabajamos en zonas separadas para no pisarnos:

| | Qué toca | Carpetas | Rama |
|---|---|---|---|
| **Código** | escenas y scripts | `game/`, `autoload/`, `openspec/`, `docs/` | `feature/<función>` |
| **Arte** | sprites y fondos | `assets/sprites/`, `assets/fondos/` | `arte/<qué>` |

1. Actualiza `dev`: `git switch dev && git pull`.
2. Crea tu rama desde `dev`: `git switch -c feature/mi-cambio` (o `arte/capi-sprites`).
3. Haz commits pequeños en español con prefijo: `feat:`, `fix:`, `docs:`, `chore:`.
4. Sube tu rama y abre un **Pull Request hacia `dev`** (nunca directo a `main`).
5. `main` solo recibe `dev` cuando el juego está probado.

Formato de los sprites (celdas, orden de animaciones, nombres): [`docs/trabajo-en-pareja.md`](docs/trabajo-en-pareja.md).

## Estructura

```
project.godot   configuración del proyecto
autoload/       estado global y paleta (game.gd)
game/           una carpeta por pantalla o función, con su .tscn y su .gd
assets/         sprites, fondos, audio y fuentes
docs/           hoja de ruta y trabajo en pareja
openspec/       specs y tareas de cada función
```

Plan de funciones: [`docs/roadmap.md`](docs/roadmap.md).

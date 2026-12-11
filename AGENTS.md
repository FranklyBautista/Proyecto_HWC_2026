# Capi: guía para agentes

- Juego de pelea 2D en Godot 4.7 (GDScript). Se ejecuta con `godot --path .`.
- Todo el texto del juego, los comentarios, los commits y la documentación van en **español**.
- Una spec de OpenSpec por función (`openspec/changes/`). Sin spec aprobada, no se cambia varios archivos.
- Estructura: una carpeta por responsabilidad en `game/`, con la escena y su script juntos. Lo global va en `autoload/`. No reorganizar sin spec.
- La paleta y las rutas de escena están en `autoload/game.gd`: no repetir colores en las escenas.
- Los sprites los pone el equipo de arte en `assets/sprites/`. No tocar sus archivos.
- Validar con `godot --headless --path . --quit-after 10 res://game/<pantalla>/<pantalla>.tscn`.
- Commits con Conventional Commits en español. Ramas: `feature/*` -> `dev` -> `main`, todo por PR.

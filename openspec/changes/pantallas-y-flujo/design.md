# Design

## Estructura

```
project.godot
autoload/game.gd
game/menu/       menu.tscn  menu.gd
game/torre/      torre.tscn  torre.gd
game/gameover/   gameover.tscn  gameover.gd
```

## Decisiones

- **Un autoload (`Game`)** guarda el puntaje y cambia de escena. Sobrevive al
  cambio de escena, así que la torre le deja el puntaje y el game over lo lee.
- **Botones `Button` de Godot**: ya funcionan con ratón, teclado y mando, sin
  código de interfaz propio.
- **Colores y tamaños en un solo sitio** (constantes de `game.gd`), para
  iterar la paleta sin tocar cada escena.
- **La escena `torre` es provisional.** Su tecla de prueba (`Espacio` suma
  puntos, `Esc` pierde) se elimina cuando llegue la pelea.
- **Resolución 960x540** con el modo de estiramiento `canvas_items` y aspecto
  `keep`, para que escale bien en laptops de otras resoluciones.

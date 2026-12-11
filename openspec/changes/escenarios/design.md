# Design

## Decisiones

- **Un solo archivo de datos (`pisos.gd`)** con un arreglo de 4 pisos
  (`nombre`, `fondo`, `rival`, `retrato`). Añadir o cambiar un piso es editar una
  línea, y el menú y la torre no repiten datos.
- **Las imágenes se generan en 16:9 con cualquier tamaño** y Godot las ajusta a
  960x540 (`TextureRect` con `expand` y `stretch_mode = keep_aspect_covered`).
  No hace falta que midan exacto.
- **Si falta una imagen, el juego no se rompe:** la torre usa un color liso del
  piso (`color_respaldo`), así se puede avanzar sin esperar el arte.
- **Estilo único:** pixel art 16-bit, paleta azul noche con acentos naranja. La
  frase de estilo está en `docs/arte-prompts.md` y se pega en cada prompt.

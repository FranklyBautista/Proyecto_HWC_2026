# Design

## Archivos

```
src/progress.js             avance guardado (localStorage)
src/backdrop.js             acepta un fondo de imagen (con respaldo)
src/data/fighters.js        cada rival lleva su `stage`
src/scenes/BootScene.js     carga las imágenes de fondo si existen
src/scenes/TitleScene.js    fondo del menú y "N: nueva partida"
src/scenes/TowerScene.js    pisos bloqueados, elegir piso
src/scenes/VersusScene.js   fondo del piso y tecla de prueba para ganar
public/assets/fondos/       piso1.png ... piso4.png
public/assets/menu/         fondo_menu.png
```

## Decisiones

- **El avance es un solo número** (`maxLevel`, de 0 a 3: el piso más alto
  abierto). Es lo mínimo y lo más difícil de corromper. Se guarda en
  `localStorage` con `try/catch`: si el navegador lo bloquea, el juego funciona
  sin guardar.
- **`progress.js` no usa Phaser.** Solo lee y escribe el número, así se puede
  probar aparte.
- **Un piso bloqueado es el mismo retrato en silueta negra** (`setTintFill`) con
  un candado dibujado. No hace falta arte extra.
- **Elegir piso reinicia la escena `Tower`** con el nuevo nivel. Es lo más simple
  y no duplica el dibujo de la torre.
- **Los fondos son opcionales:** `createBackdrop` usa la imagen solo si existe la
  textura. Una capa oscura encima mantiene legibles textos y personajes.
- **Imágenes 16:9 de cualquier tamaño:** Phaser las ajusta a 960x540.
- **El atajo `?scene=Tower&level=N` sigue funcionando** y fija el avance a N.
- **Tecla de prueba:** en `Versus`, `G` marca el piso como ganado. Se elimina
  cuando exista el combate.

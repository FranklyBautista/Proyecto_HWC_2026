# Tasks

## 1. Avance

- [x] 1.1 Crear `src/progress.js` (leer, abrir siguiente piso, reiniciar; tolera `localStorage` bloqueado)

## 2. Torre

- [x] 2.1 Pisos bloqueados: silueta, candado y "???"
- [x] 2.2 Elegir piso con flechas entre los abiertos
- [x] 2.3 El atajo `?scene=Tower&level=N` fija el avance

## 3. Escenarios y menú

- [x] 3.1 `createBackdrop` acepta una imagen de fondo con capa oscura y respaldo si falta
- [x] 3.2 Añadir `stage` a cada rival y cargar las imágenes en `BootScene`
- [x] 3.3 Mostrar el fondo del piso en `Versus`
- [x] 3.4 Mostrar `fondo_menu.png` en el inicio y la tecla `N` de nueva partida

## 4. Prueba y arte

- [x] 4.1 Tecla `G` provisional en `Versus` para ganar el piso
- [ ] 4.2 Generar los 5 fondos con los prompts de `docs/arte-prompts.md` y revisarlos a 960x540
- [x] 4.3 Recorrer inicio -> torre -> VS -> ganar -> torre y recargar la página (comprobado en un navegador real; falta tu prueba a mano)

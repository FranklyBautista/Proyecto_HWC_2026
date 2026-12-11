# Tasks

## 1. Datos y entradas

- [x] 1.1 Crear `src/data/specials.js` con 2 especiales por personaje
- [x] 1.2 Crear `src/systems/motionInput.js` (secuencias, carga, pulsar rápido, prioridad)
- [x] 1.3 Pruebas en `src/systems/motionInput.test.js` (`npm test`)

## 2. Arte

- [x] 2.1 Script `npm run sprites:especiales` con PNG y dibujo sin dependencias
- [x] 2.2 Generar `special2` de los 5 personajes y revisarlos en la vista previa
- [x] 2.3 Cargar las hojas en `Boot` (5 personajes, hoja original + especiales)

## 3. Galería

- [x] 3.1 Escena `Specials` con los 10 especiales en bucle
- [x] 3.2 Entradas con flechas dibujadas (`src/inputIcons.js`)

## 4. Integración (cuando exista `combate-basico`)

- [ ] 4.1 Leer especiales con `MotionReader` en el control del jugador
- [ ] 4.2 `Fighter.doSpecial()` con los 6 tipos de `design.md`
- [ ] 4.3 Proyectiles: moverlos, chocarlos entre sí y hacer daño
- [ ] 4.4 Que la IA use especiales enviando las mismas entradas

# Tasks

## 0. Rama

- [x] 0.1 Crear `feature/audio` desde `dev`

## 1. Lógica y datos

- [x] 1.1 Añadir `AUDIO` a `src/config.js` (volumen, límite de 40 ms, variación de tono)
- [x] 1.2 Crear `src/data/sounds.js` con las recetas de la tabla de `design.md`
- [x] 1.3 Crear `src/systems/sfx.js` (`hitSound`, `whooshSound`, `panFor`, `detune`, `createLimiter`)
- [x] 1.4 Pruebas en `src/systems/sfx.test.js`: sonido por golpe, bloqueo y KO; límite; paneo; que todo id usado exista en el catálogo

## 2. Sintetizador

- [x] 2.1 Crear `src/audio.js` con `playSfx` (capas, envolvente, ruido, paneo, limpieza de nodos)
- [x] 2.2 `installMute` en `main.js`: `M`, aviso y preferencia guardada
- [x] 2.3 `onAnyInput` ignora `m`/`M` por defecto

## 3. Combate

- [x] 3.1 `Fighter`: golpe al aire, salto y caída
- [x] 3.2 `FightScene`: impacto, bloqueo y KO en `resolveHit`
- [x] 3.3 `FightScene`: intro, jefe enfurecido, jingle de victoria y de derrota

## 4. Menús

- [x] 4.1 `TitleScene`: confirmar
- [x] 4.2 `TowerScene`: mover piso (solo si cambia), confirmar, volver
- [x] 4.3 `VersusScene`: golpe de entrada, confirmar, volver

## 5. Cierre

- [x] 5.1 `npm test` y `npm run build` sin errores
- [x] 5.2 Probar en el navegador: cada escenario de la spec, `M` y recarga en silencio
- [x] 5.3 Marcar el audio en el README (sección de avance y controles)

## 6. Después (cuando `game-over-y-puntaje` esté en `dev`)

- [x] 6.1 `GameOver`: sonar `gameover` o `tower_clear` según el final
- [x] 6.2 Sonidos de menú en `GameOver`, `Records`, la tecla `R` del inicio y al confirmar las iniciales
- [x] 6.3 `holdMuteKey()`: la `M` no silencia mientras se escriben las iniciales de un récord

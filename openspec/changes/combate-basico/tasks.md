# Tasks

## 1. Datos y lógica

- [ ] 1.1 Crear `src/data/moves.js` con los 4 golpes (daño, cuadros activos, alcance, recuperación)
- [ ] 1.2 Crear `src/systems/combat.js` (alcance de un golpe y daño con y sin bloqueo) y verificarlo con pruebas exactas (pedir permiso para añadir vitest)

## 2. Luchador

- [ ] 2.1 Crear `src/entities/Fighter.js`: sprite, estados, caminar, mirar al rival y límites de la arena
- [ ] 2.2 Añadir salto y agacharse
- [ ] 2.3 Añadir ataques con cuadros activos y daño una sola vez por golpe
- [ ] 2.4 Añadir bloqueo, reacción `hit`, KO y victoria

## 3. Escena

- [ ] 3.1 Crear `src/systems/controls.js` (teclado del jugador)
- [ ] 3.2 Crear `src/scenes/FightScene.js` con arena, dos luchadores (el rival, maniquí) y las barras de vida
- [ ] 3.3 Enlazar `Versus` -> `Fight` y el resultado -> `Tower`, avanzando el nivel si gana

## 4. Verificación

- [ ] 4.1 Recorrer a mano torre -> VS -> combate -> ganar/perder -> torre
- [ ] 4.2 Anotar en `README.md` los controles y el estado

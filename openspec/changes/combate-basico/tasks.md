# Tasks

## 1. Datos y lógica

- [x] 1.1 Crear `src/data/moves.js` con los 4 golpes (daño, cuadros activos, alcance, recuperación)
- [x] 1.2 Crear `src/systems/combat.js` (alcance de un golpe y daño con y sin bloqueo) y verificarlo con pruebas exactas (`node --test`, sin dependencias)

## 2. Luchador

- [x] 2.1 Crear `src/entities/Fighter.js`: sprite, estados, caminar, mirar al rival y límites de la arena
- [x] 2.2 Añadir salto y agacharse
- [x] 2.3 Añadir ataques con cuadros activos y daño una sola vez por golpe
- [x] 2.4 Añadir bloqueo, reacción `hit`, KO y victoria

## 3. Rival y escena

- [x] 3.0 Crear `src/ai/aggressive.js` (acercarse, atacar, espera menor en pisos altos)
- [x] 3.1 Crear `src/systems/controls.js` (teclado del jugador)
- [x] 3.2 Crear `src/scenes/FightScene.js` con arena, dos luchadores y las barras de vida
- [x] 3.3 Enlazar `Versus` -> `Fight` y el resultado -> `Tower`, avanzando el nivel si gana

## 4. Verificación

- [ ] 4.1 Recorrer torre -> VS -> combate -> ganar/perder -> torre (recorrido hecho en un navegador real; falta tu prueba a mano y ajustar el balance)
- [x] 4.2 Anotar en `README.md` los controles y el estado

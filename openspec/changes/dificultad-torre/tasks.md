# Tasks

## 1. Dificultad

- [x] 1.1 Crear `src/systems/difficulty.js` con la curva FACIL -> DIFICIL, estilos, jefe y fase 2
- [x] 1.2 Añadir misericordia por reintentos y ajuste en vivo acotado
- [x] 1.3 Pruebas en `tests/difficulty.test.js` (`npm test`)
- [x] 1.4 Tabla `npm run dificultad` para ajustar números

## 2. Cerebro de la IA

- [x] 2.1 Crear `src/systems/aiBrain.js`: percepción con retraso, bloqueo, castigo, antiaéreo y neutral
- [x] 2.2 Fase 2 del jefe y ajuste en vivo dentro del cerebro
- [x] 2.3 Pruebas en `tests/aiBrain.test.js`, incluida una simulación de bloqueo por piso

## 3. Integración (cuando exista `combate-basico`)

- [ ] 3.1 En `FightScene`, crear el perfil del piso y el `AiBrain` del rival (ver `design.md`)
- [ ] 3.2 Aplicar `hpMult`, `damageMult` y `speedMult` a las estadísticas del rival
- [ ] 3.3 Pasar los alcances reales de `moves.js` en `ranges`
- [ ] 3.4 Contar reintentos por piso en el `registry` y mostrar un aviso cuando `brain.phase === 2`
- [ ] 3.5 Jugar los 4 pisos y ajustar los números con `npm run dificultad`

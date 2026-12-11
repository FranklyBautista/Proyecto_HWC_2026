# Tasks

## 1. Dificultad

- [x] 1.1 Crear `src/systems/difficulty.js` con la curva FACIL -> DIFICIL, estilos, jefe y fase 2
- [x] 1.2 Añadir ayuda por reintentos y ajuste en vivo acotado
- [x] 1.3 Pruebas en `src/systems/difficulty.test.js` (`npm test`)
- [x] 1.4 Tabla `npm run dificultad` para ajustar números

## 2. Integración con `ia-rivales`

- [x] 2.1 Mantener la firma `getDifficulty(level)` y sus 5 campos
- [x] 2.2 Pasar el perfil con el `behavior` del rival y los reintentos desde `FightScene`
- [x] 2.3 Fase 2 del jefe con aviso "¡ENFURECIDO!"
- [x] 2.4 Contar derrotas por piso en el `registry`

## 3. Pendiente

- [x] 3.1 Que los cerebros usen `punishChance`, `antiAirChance`, `mistakeChance` y `heavyRatio` (reflejos)
- [x] 3.2 Aplicar `damageMult` y `speedMult` en `Fighter`
- [ ] 3.3 Aplicar el ajuste en vivo (`adaptProfile`) durante el combate
- [ ] 3.4 Jugar los 4 pisos y ajustar los números con `npm run dificultad`

# Design

## Archivos

```
src/systems/score.js        puntaje de un combate y estado de la partida (lógica pura)
src/systems/score.test.js
src/progress.js             guarda también la partida (puntos y vidas)
src/scenes/FightScene.js    mide el combate, muestra el desglose y decide adónde ir
src/scenes/GameOverScene.js final de la partida (derrota o torre completada)
src/scenes/TowerScene.js    muestra puntos y vidas
src/scenes/TitleScene.js    muestra los puntos de la partida guardada
```

## Puntaje de un combate

`scoreFight({ level, won, damageDealt, damageTaken, playerHpRatio, seconds, rematch })`
devuelve `{ items: [{ id, label, points }], total }`. Solo aparecen las partidas con
puntos.

| Concepto | Cuándo | Puntos |
|---|---|---|
| Golpes | siempre | 10 por punto de vida quitado al rival |
| K.O. | al ganar | 1000 × (piso + 1) |
| Vida | al ganar | 1000 × vida restante (0 a 1) |
| Rapidez | al ganar | 20 por cada segundo por debajo de 60 |
| Perfecto | al ganar sin recibir daño | 2000 |

Una **revancha** (piso por debajo del más alto abierto) da 0 puntos: así no se
pueden sumar puntos repitiendo el piso 1.

## Partida

- `newRun()` -> `{ score: 0, lives: START_LIVES }` (3).
- `applyFight(run, fight, won)` suma los puntos y, si perdió, resta una vida.
- `isGameOver(run)` cuando `lives <= 0`.
- `finalBonus(run)` al completar la torre: 1000 por vida que sobra.

Las funciones no modifican `run`: devuelven uno nuevo.

## Flujo

```
Fight ── gana (no jefe) ──────────────► Tower (siguiente piso)
      ── gana al jefe ────────────────► GameOver { victory: true }
      ── pierde / Esc, quedan vidas ──► Tower (mismo piso)
      ── pierde / Esc, sin vidas ─────► GameOver { victory: false }
GameOver ── cualquier botón ──► nueva partida, Tower en el piso 1
         ── Esc ──────────────► nueva partida, Title
```

`GameOver` recibe `{ victory, score, floor, items }`. Es el punto donde `records`
guardará el puntaje. Al reiniciar se borran el avance, la partida y los reintentos
de dificultad.

## Decisiones

- **Esc cuenta como derrota:** si no, se podría huir de un combate perdido sin coste.
- **Sin reloj de ronda:** la rapidez premia sin obligar; un reloj cambiaría el combate.
- **Partida guardada con el avance:** coherente con "continuar" en el inicio.

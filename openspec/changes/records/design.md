# Design

## Archivos

```
src/systems/records.js       lógica pura: ¿entra?, insertar, ordenar, validar
src/systems/records.test.js
src/records.js               guarda y lee la tabla y las últimas iniciales (localStorage)
src/recordsTable.js          dibuja la tabla y el editor de iniciales (Phaser)
src/scenes/GameOverScene.js  pide iniciales si el puntaje entra y muestra la tabla
src/scenes/RecordsScene.js   la tabla sola, desde el inicio con R
src/scenes/TitleScene.js     muestra el mejor puntaje y "R: RECORDS"
```

## Récord

`{ name, score, floor, victory, date }`:

- `name`: 3 caracteres `A-Z` o `0-9` (`sanitizeName` limpia lo demás).
- `floor`: piso donde terminó (0 a 3); `victory`: si completó la torre.
- `date`: `AAAA-MM-DD`.

## Reglas

- `MAX_RECORDS = 5`, orden de mayor a menor puntaje.
- Con empate, el récord más antiguo queda arriba (el nuevo tiene que superarlo).
- `qualifies(list, score)`: puntaje mayor que 0 y, con la tabla llena, mayor que el
  último.
- `insertRecord(list, entry)` devuelve `{ list, rank }` sin modificar `list`;
  `rank` es la posición (0 a 4) o -1 si no entró.
- `parseRecords(raw)` acepta cualquier cosa (JSON roto, campos que faltan) y devuelve
  solo récords válidos, ordenados y como mucho 5.

## Editor de iniciales

Tres casillas; la activa parpadea.

| Tecla | Acción |
|---|---|
| Letra o número | escribe en la casilla y avanza |
| ↑ ↓ | cambia la letra (A-Z y 0-9, en ciclo) |
| ← → | cambia de casilla |
| Retroceso | vuelve una casilla |
| Enter | confirma |

Todas las letras escriben, también las de pelear (W, A, S, D, J...), para que se
pueda poner cualquier inicial.

Las iniciales por defecto son las últimas usadas (al principio `CHI`).
Mientras se escriben, "cualquier botón para reiniciar" no está activo.

## Decisiones

- **`localStorage`** cumple "se guarda al cerrar el juego" sin servidor ni
  dependencias. Si el navegador no deja guardar, la tabla vive en memoria mientras
  la página siga abierta (igual que `progress.js`).
- **Iniciales de 3 letras:** clásico de arcade y caben en la fuente pixel.

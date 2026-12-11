# Proposal

## Why

El reto exige **sonido y música**. Los efectos ya están (`audio`), pero el juego no
tiene música de fondo: los menús quedan en silencio y el combate pierde ritmo.

## What Changes

- **Tres temas originales estilo chiptune**, sintetizados con Web Audio igual que los
  efectos: sin archivos, sin licencias, sin dependencias.
  - `menu`: inicio, torre, récords y galería de especiales. Alegre, en Do mayor.
  - `combate`: pisos 1 a 3. Rápido, en La menor.
  - `jefe`: contra el jefe. Más oscuro, en Re menor. Cuando el jefe se **enfurece**,
    el tema se acelera.
- **Secuenciador** con canales de melodía, bajo, arpegio y batería, que programa las
  notas con antelación para que no se atrase aunque el juego vaya lento.
- **Transiciones:** el tema sigue sin cortarse al cambiar entre pantallas que usan el
  mismo; se apaga con un fundido en la presentación "VS" y al terminar un combate
  (ahí suenan los jingles de victoria o derrota de `audio`).
- `M` silencia también la música (usa el mismo canal que los efectos).
- Temas como datos en `src/data/music.js` y la lógica pura (notas, patrones, tiempos)
  en `src/systems/music.js`, con pruebas.

## Out of scope

- Control de volumen en pantalla y silenciar solo la música.
- Música propia de la pantalla final (ya suenan los jingles `gameover` y `tower_clear`).

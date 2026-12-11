# Proposal

## Why

El juego está mudo. Un juego de pelea depende del sonido para que los golpes se
sientan: sin él, no se distingue un golpe que entra de uno bloqueado, ni se nota
el KO o el cambio de pantalla. El roadmap pide sonido (spec 5, `audio`) y es parte
de lo obligatorio.

## What Changes

- **Efectos de sonido sintetizados con Web Audio**, generados por código en el
  momento. No hay archivos de audio ni dependencias nuevas: no se toca
  `public/assets/`, no hay licencias que revisar y el juego sigue funcionando sin
  internet.
- **Combate:** golpe al aire (puño y patada, ligero y fuerte), golpe que entra
  (ligero y fuerte), golpe bloqueado, salto, caída al suelo, KO, "¡A PELEAR!",
  jefe enfurecido, y un jingle al ganar y otro al perder.
- **Menús:** mover el piso en la torre, confirmar (empezar, elegir piso, entrar al
  combate), volver con `Esc` y el golpe de entrada en la pantalla de versus.
- **Sonido en estéreo:** los sonidos de cada luchador salen por el lado de la
  pantalla donde está.
- **Variación:** cada golpe cambia un poco de tono para que no suene repetido, y
  un mismo sonido no se apila si se dispara muchas veces seguidas.
- **Silenciar con `M`** en cualquier pantalla, con un aviso breve. Se guarda la
  preferencia para la próxima vez.
- Catálogo de sonidos como datos en `src/data/sounds.js` y la lógica pura (qué
  sonido toca cada golpe, límite de repetición, variación) en
  `src/systems/sfx.js`, con pruebas.

## Out of scope

- **Música de fondo:** queda para un cambio aparte (`musica`), que reusará el
  mismo canal de volumen y el silencio con `M`.
- Sonidos de los movimientos especiales: todavía no se usan en el combate. El
  catálogo deja el hueco (`special_*`) para cuando se integren.
- Sonidos de la escena `GameOver`: esa escena llega con `game-over-y-puntaje`.
  Esta spec deja listos los sonidos `gameover` y `tower_clear` y la tarea para
  conectarlos cuando las dos ramas estén en `dev`.
- Control de volumen en pantalla (más allá de silenciar).

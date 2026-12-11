# Design

## Estructura nueva

```
src/data/sounds.js        catálogo: una receta por sonido (datos puros)
src/systems/sfx.js        lógica pura: sonido de cada golpe, límite de repetición,
                          variación de tono y paneo según la posición
src/systems/sfx.test.js   pruebas (npm test)
src/audio.js              sintetizador Web Audio y silencio con M (depende de Phaser)
src/config.js             + AUDIO: volumen general y tiempos (límite, variación)
```

Archivos que cambian: `main.js` (silencio global), `Fighter.js` (golpe al aire,
salto, caída), `FightScene.js` (impactos, KO, intro, jefe, resultado),
`TitleScene.js`, `TowerScene.js`, `VersusScene.js` (menús) e `input.js` (`M`
fuera de "cualquier botón").

## Por qué sintetizar

- AGENTS.md pide no añadir dependencias y no tocar `public/assets/` sin el equipo
  de arte. Sintetizar no necesita ninguna de las dos cosas.
- Pesa 0 KB, no hay licencias y encaja con la estética retro (pixel art, fuente
  arcade).
- Si el equipo quiere después sonidos grabados, basta con cambiar la receta por
  un archivo en `audio.js`: las escenas solo llaman a `playSfx(scene, id)`.

## Recetas (`src/data/sounds.js`)

Cada sonido es una o varias capas. Una capa es un oscilador (`square`,
`triangle`, `sawtooth`, `sine`) o ruido blanco, con:

```js
{ type: 'square' | 'triangle' | 'sawtooth' | 'sine' | 'noise',
  freq: 220, freqEnd: 80,          // barrido de tono (Hz); en ruido, filtro paso banda
  attack: 0.005, decay: 0.12,      // envolvente (s)
  gain: 0.6, delay: 0 }            // volumen de la capa y retraso (s), para jingles
```

Sonidos previstos:

| id | cuándo | idea |
|---|---|---|
| `whoosh_light`, `whoosh_heavy` | lanzar golpe | ruido con barrido de filtro, corto / largo |
| `hit_light`, `hit_heavy` | golpe que entra | ruido + seno grave que cae |
| `block` | golpe bloqueado | cuadrada aguda y corta, "clac" |
| `ko` | golpe final | impacto fuerte + barrido descendente largo |
| `jump`, `land` | saltar / caer | cuadrada que sube / ruido sordo |
| `round_start` | "¡A PELEAR!" | dos notas cuadradas ascendentes |
| `enrage` | jefe al 50 % | diente de sierra grave que sube |
| `win`, `lose` | fin del combate | arpegio mayor ascendente / notas que caen |
| `ui_move`, `ui_confirm`, `ui_back` | menús | blips de cuadrada |
| `versus_hit` | entrada en versus | impacto grave |
| `gameover`, `tower_clear` | escena GameOver (después) | jingles largos |

## Lógica pura (`src/systems/sfx.js`)

```js
hitSound(move, { blocked, ko })   // -> 'ko' | 'block' | 'hit_heavy' | 'hit_light'
whooshSound(move)                 // -> 'whoosh_heavy' | 'whoosh_light'
panFor(x, width)                  // -> -1..1, recortado a ±0.8 para no ir a un solo altavoz
detune(rng)                       // -> cents en ±DETUNE (config), rng inyectable para probar
createLimiter(minGapMs)           // -> (id, nowMs) => boolean: ¿puede sonar?
```

"Fuerte" es `damage >= 12` (hoy `punch_heavy` y `kick_heavy`), para no atar el
sonido al nombre del golpe y que valga para los especiales.

## Sintetizador (`src/audio.js`)

```js
playSfx(scene, id, { x } = {})   // x opcional: paneo según la posición en pantalla
installMute(game)                // M global + aviso + preferencia guardada
```

- Usa el `AudioContext` del gestor de sonido de Phaser (`scene.sound.context`) y
  conecta todo a `scene.sound.destination`. Así el silencio y el volumen de Phaser
  (`game.sound.mute`, `game.sound.volume`) valen también para la futura música.
  Si el gestor no es Web Audio (`NoAudioSoundManager`), `playSfx` no hace nada.
- Phaser desbloquea el contexto con el primer toque o tecla; los sonidos pedidos
  antes se pierden sin error (solo afecta a la pantalla de carga).
- El buffer de ruido blanco se crea una sola vez y se reusa.
- Cada nodo se desconecta al terminar (`onended`), para no acumular nodos en
  combates largos.

## Silencio con M

- `installMute(game)` en `main.js`, con un `keydown` en `window`: funciona en
  cualquier escena sin repetirlo en cada una.
- Guarda `chiguire-torre:silencio` en `localStorage` con `try/catch`, igual que
  `progress.js`.
- El aviso es un texto en la escena activa que se desvanece en 1 s.
- `onAnyInput` ignora `m` y `M` por defecto, para que silenciar no avance de
  pantalla.

## Quién dispara cada sonido

- `Fighter`: golpe al aire en `startAttack`, salto en `startJump`, caída en
  `physics` al tocar el suelo. Pasa `x` para el paneo.
- `FightScene.resolveHit`: `hitSound(move, result)` en el punto del impacto.
- `FightScene`: `round_start` en `showIntro`, `enrage` en `checkEnrage`,
  `win`/`lose` en `finish` (con 500 ms de retraso, tras el KO).
- Menús: `ui_move` en `TowerScene.choose` (solo si el piso cambia),
  `ui_confirm` al empezar o elegir, `ui_back` con `Esc`, `versus_hit` cuando
  tiembla la cámara en versus.

## Riesgos

- **Volumen entre navegadores:** la síntesis suena distinto según el equipo. Se
  ajusta todo desde `AUDIO.volume` y el `gain` de cada receta, sin tocar código.
- **Conflicto con `game-over-y-puntaje`:** las dos ramas tocan `FightScene.finish`.
  Los cambios de audio ahí son de una línea, así que el merge debería ser simple.

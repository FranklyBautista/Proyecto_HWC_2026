# Design

## Archivos

```
src/data/music.js          los 3 temas (patrones de notas por canal)
src/systems/music.js       lógica pura: notas a frecuencia, leer patrones, armar el tema
src/systems/music.test.js
src/music.js               secuenciador con Web Audio: playMusic, stopMusic, setMusicTempo
src/config.js              AUDIO.musicVolume y AUDIO.musicFadeMs
```

## Formato de un tema

```js
{ bpm: 140, channels: [
  { voice: 'lead', pattern: 'A4 - C5 - . . E5 -  ...' },
  { voice: 'drums', pattern: 'k . h . s . h .  ...' },
] }
```

- Cada palabra del patrón es un paso de semicorchea (4 por pulso, 16 por compás).
- Nota (`C4`, `F#5`, `Bb3`): empieza una nota. `-`: alarga la anterior. `.`: silencio.
- En la batería: `k` bombo, `s` caja, `h` charles.
- Todos los canales de un tema tienen la misma longitud, múltiplo de 16 (compases
  completos). `buildTrack` lo comprueba y falla si no.

## Voces

| Voz | Onda | Uso |
|---|---|---|
| `lead` | cuadrada | melodía |
| `bass` | triangular | bajo |
| `arp` | cuadrada, más baja | arpegio |
| `saw` | diente de sierra | melodía del jefe |
| `drums` | ruido y seno | bombo, caja y charles |

## Secuenciador

- Un único reproductor para todo el juego (la música sigue entre escenas).
- Cada 25 ms programa las notas de los próximos 120 ms con el reloj de Web Audio:
  así el ritmo no depende de los fotogramas.
- Si el navegador aún no deja sonar (antes del primer clic o tecla) espera, y
  empieza en cuanto puede.
- Si la pestaña estuvo oculta y se quedó atrás, salta al presente en vez de tocar de
  golpe todas las notas atrasadas.
- `playMusic(scene, id)`: si ya suena ese tema, no lo reinicia.
- `stopMusic()`: fundido de `AUDIO.musicFadeMs`.
- `setMusicTempo(mult)`: el jefe enfurecido usa 1.15.
- Se conecta a `sound.destination` de Phaser, así que `M` y el volumen general valen.

## Dónde suena

| Escena | Música |
|---|---|
| Title, Tower, Records, Specials | `menu` |
| Versus | se apaga (fundido) |
| Fight | `combate` o `jefe`; se acelera al enfurecer; se apaga al terminar |
| GameOver | nada (suena el jingle de `audio`) |

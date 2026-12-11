# Spec Delta

## Purpose

Define los efectos de sonido del juego: cuándo suena cada uno, cómo se generan y
cómo se silencian.

## ADDED Requirements

### Requirement: Sonidos sin archivos
Los efectos de sonido SHALL generarse con Web Audio a partir de recetas en
`src/data/sounds.js`. El juego MUST NOT cargar archivos de audio ni añadir
dependencias para los efectos.

#### Scenario: Cargar el juego
- **WHEN** arranca la escena `Boot`
- **THEN** no se pide ningún archivo de audio y la barra de carga no cambia

#### Scenario: Navegador sin Web Audio
- **WHEN** el navegador no tiene Web Audio
- **THEN** el juego funciona igual, en silencio y sin errores en la consola

### Requirement: Sonidos del combate
El combate SHALL sonar en estos momentos:
- al lanzar un golpe, un sonido de golpe al aire, distinto para ligero y fuerte;
- al acertar, un impacto distinto para ligero y fuerte;
- al bloquear, un sonido de bloqueo en lugar del impacto;
- al saltar y al caer al suelo;
- en el KO, un sonido propio en lugar del impacto;
- al aparecer "¡A PELEAR!", al enfurecerse el jefe, y al terminar el combate un
  jingle de victoria o de derrota.

#### Scenario: Golpe fuerte que entra
- **WHEN** el chigüire acierta un `punch_heavy` y el rival no bloquea
- **THEN** suena el impacto fuerte, y no el ligero ni el de bloqueo

#### Scenario: Golpe bloqueado
- **WHEN** el rival bloquea un golpe
- **THEN** suena el bloqueo, sea el golpe ligero o fuerte

#### Scenario: Golpe que gana el combate
- **WHEN** un golpe deja al rival en KO
- **THEN** suena el KO y no el impacto, y después el jingle de victoria

#### Scenario: Golpe que no toca
- **WHEN** un luchador lanza una patada que no alcanza al rival
- **THEN** solo suena el golpe al aire

### Requirement: Sonidos de los menús
El inicio, la torre, la pantalla de versus, el final de partida (`GameOver`) y la
tabla de récords SHALL sonar al confirmar (también al confirmar las iniciales de
un récord), al mover la selección de piso y al volver con `Esc`. Mover la
selección hacia un piso cerrado o fuera de la torre MUST NOT sonar.

#### Scenario: Final de partida
- **WHEN** se abre `GameOver`
- **THEN** suena el jingle de torre completada si se venció al jefe, o el de GAME OVER si no

#### Scenario: Elegir piso
- **WHEN** en la torre el jugador pulsa arriba y hay un piso abierto encima
- **THEN** suena el cursor una vez

#### Scenario: Tope de la torre
- **WHEN** el jugador pulsa arriba en el piso más alto abierto
- **THEN** no suena nada

### Requirement: Posición en estéreo
Los sonidos de un luchador SHALL sonar hacia el lado de la pantalla donde está:
a la izquierda del todo, por la izquierda; a la derecha, por la derecha.

#### Scenario: Rival a la derecha
- **WHEN** el rival, en la mitad derecha, lanza un golpe
- **THEN** su golpe al aire suena más por el altavoz derecho

### Requirement: Variedad y sin acumulación
Cada sonido de combate SHALL variar un poco de tono en cada reproducción. El mismo
sonido MUST NOT reproducirse dos veces en menos de 40 ms; la segunda vez se ignora.

#### Scenario: Golpes seguidos
- **WHEN** el mismo golpe suena dos veces seguidas
- **THEN** las dos suenan con un tono ligeramente distinto

#### Scenario: Dos impactos a la vez
- **WHEN** los dos luchadores se golpean en el mismo cuadro
- **THEN** el impacto suena una sola vez

### Requirement: Silenciar
La tecla `M` SHALL activar y desactivar el sonido en cualquier escena, mostrando
un aviso breve ("SONIDO: SÍ" / "SONIDO: NO"). La preferencia SHALL guardarse y
recuperarse al volver a abrir el juego. Pulsar `M` MUST NOT contar como
"cualquier botón" para avanzar de pantalla. Mientras se escriben las iniciales de
un récord, `M` MUST escribir la letra y MUST NOT silenciar.

#### Scenario: M en las iniciales
- **WHEN** el jugador escribe una M en las iniciales de un récord
- **THEN** la casilla muestra la M y el sonido no cambia

#### Scenario: Silenciar y recargar
- **WHEN** el jugador pulsa `M` y recarga la página
- **THEN** el juego empieza en silencio

#### Scenario: M en la pantalla de inicio
- **WHEN** el jugador pulsa `M` en el inicio
- **THEN** cambia el sonido y el juego no pasa a la torre

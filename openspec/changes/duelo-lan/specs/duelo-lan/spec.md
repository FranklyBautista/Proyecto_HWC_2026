# Spec Delta

## Purpose

Define el duelo 1 contra 1 entre dos personas en red local, con selección de
personaje, y los controles nuevos del juego.

## ADDED Requirements

### Requirement: Controles
El juego SHALL usar las flechas para moverse, saltar y agacharse, y las letras `A` `S` (puñetazo ligero y fuerte), `Z` `X` (patada ligera y fuerte) y `D` (bloquear, mantener). WASD y J/K/U/I/L NO SHALL seguir funcionando.

#### Scenario: Golpear con letras
- **WHEN** el jugador pulsa `A`
- **THEN** su luchador lanza el puñetazo ligero

#### Scenario: Controles antiguos
- **WHEN** el jugador pulsa `J`
- **THEN** no pasa nada

#### Scenario: Pista en pantalla
- **WHEN** se abre un combate
- **THEN** la pista de controles de la parte baja muestra los controles nuevos

### Requirement: Crear y unirse a una sala
Un jugador SHALL poder crear una sala y recibir un código de 4 dígitos, y otro SHALL poder unirse escribiéndolo. Una sala SHALL tener como máximo 2 personas: quien la crea es el anfitrión (jugador 1) y quien se une, el invitado (jugador 2).

#### Scenario: Crear
- **WHEN** el jugador elige crear sala
- **THEN** ve su código y el mensaje de que espera a un rival, junto con la dirección que debe abrir el rival

#### Scenario: Unirse
- **WHEN** el otro jugador escribe un código existente
- **THEN** ambos pasan a elegir personaje

#### Scenario: Código inexistente
- **WHEN** alguien escribe un código que no existe
- **THEN** ve un aviso de que la sala no existe y puede reintentar

#### Scenario: Sala llena
- **WHEN** un tercer jugador intenta unirse a una sala con 2 personas
- **THEN** ve un aviso de que la sala está llena

### Requirement: Selección de personaje
Cada jugador SHALL elegir uno de los 5 personajes y SHALL ver en vivo la elección del otro. El combate SHALL empezar cuando ambos hayan confirmado.

#### Scenario: Elegir
- **WHEN** el jugador mueve el cursor con `←` `→` y confirma con `Enter` o `A`
- **THEN** su personaje queda confirmado y el otro jugador lo ve

#### Scenario: Ambos listos
- **WHEN** los dos jugadores confirmaron
- **THEN** empieza el combate con los dos personajes elegidos

#### Scenario: Mismo personaje
- **WHEN** los dos eligen el mismo personaje
- **THEN** el jugador 2 se ve con otro color para distinguirlo

### Requirement: Combate entre personas
El anfitrión SHALL simular el combate con su propio teclado para el jugador 1 y los controles recibidos para el jugador 2. El invitado SHALL enviar sus controles y dibujar el estado recibido, sin simular. Las reglas de golpes, bloqueo y vida SHALL ser las del combate contra la IA.

#### Scenario: Controlar cada uno su luchador
- **WHEN** cada jugador pulsa sus teclas en su laptop
- **THEN** su propio luchador se mueve y ataca en las dos pantallas

#### Scenario: Golpe visible en ambas pantallas
- **WHEN** un jugador acierta un golpe
- **THEN** en las dos laptops baja la barra de vida del golpeado y se ve la chispa de impacto

#### Scenario: Movimiento suave del invitado
- **WHEN** el invitado recibe estados cada 33 ms
- **THEN** los luchadores se mueven sin saltos visibles

#### Scenario: Escenario
- **WHEN** empieza el combate
- **THEN** ambas pantallas muestran el mismo escenario, sorteado por el anfitrión

### Requirement: Fin del duelo
El combate SHALL terminar cuando la vida de un luchador llega a 0. Ambas pantallas SHALL mostrar quién ganó y el puntaje de cada jugador (10 por golpe acertado + el daño causado + 100 si gana).

#### Scenario: Ganador
- **WHEN** el jugador 2 deja al jugador 1 sin vida
- **THEN** ambas pantallas muestran "GANASTE" para el jugador 2 y "PERDISTE" para el jugador 1, con los puntajes

#### Scenario: Revancha
- **WHEN** ambos jugadores piden revancha
- **THEN** vuelven a la selección de personaje con la misma sala

#### Scenario: Salir
- **WHEN** un jugador pulsa `Esc` en el resultado
- **THEN** sale de la sala y el otro ve que su rival salió

### Requirement: Conexión caída
El juego SHALL detectar que el rival se desconectó y SHALL avisarlo, sin quedarse colgado.

#### Scenario: El rival cierra la pestaña
- **WHEN** un jugador cierra su pestaña en medio del combate
- **THEN** el otro ve "RIVAL DESCONECTADO" en menos de 7 segundos y puede volver al menú

### Requirement: Servidor de salas
El servidor SHALL reenviar los mensajes de una sala solo al otro miembro, SHALL liberar la sala cuando queda vacía, y NO SHALL requerir dependencias nuevas.

#### Scenario: Aislamiento entre salas
- **WHEN** hay dos salas distintas
- **THEN** un mensaje de una sala nunca llega a la otra

#### Scenario: Sala liberada
- **WHEN** los dos miembros de una sala se van
- **THEN** su código deja de existir

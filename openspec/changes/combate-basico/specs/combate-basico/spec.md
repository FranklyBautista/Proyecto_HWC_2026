# Spec Delta

## Purpose

Define el combate 1 contra 1: movimiento, ataques, daño, vida y fin del combate.

## ADDED Requirements

### Requirement: Entrada al combate
Al terminar la presentación VS, el juego SHALL abrir la escena de combate con el chigüire a la izquierda y el rival del piso actual a la derecha, ambos mirándose.

#### Scenario: Entrar desde el VS
- **WHEN** el jugador presiona un botón en la presentación VS del nivel 2
- **THEN** empieza un combate contra el rival del nivel 2, con ambas barras de vida llenas

### Requirement: Movimiento del chigüire
El chigüire SHALL poder caminar a izquierda y derecha, saltar, agacharse y bloquear, sin salir de la arena. Siempre SHALL mirar hacia el rival.

#### Scenario: Caminar
- **WHEN** el jugador mantiene `D`
- **THEN** el chigüire camina a la derecha con la animación `walk` y se detiene en el borde de la arena

#### Scenario: Saltar
- **WHEN** el jugador pulsa `W` en el suelo
- **THEN** el chigüire sube y vuelve a caer al suelo, y no puede saltar de nuevo en el aire

#### Scenario: Saltar por encima del rival
- **WHEN** el chigüire o el rival saltan hacia el otro estando pegados
- **THEN** pasan por encima, caen del otro lado y ambos se giran para mirarse

#### Scenario: Mirar al rival
- **WHEN** el chigüire pasa al otro lado del rival
- **THEN** su sprite se voltea y queda de frente al rival

### Requirement: Ataques
El chigüire SHALL tener 4 ataques (puñetazo ligero, puñetazo fuerte, patada ligera, patada fuerte). Un ataque SHALL tener cuadros activos donde hace daño, y el chigüire SHALL quedar sin poder actuar hasta que termine.

#### Scenario: Golpe que acierta
- **WHEN** el chigüire ataca con puñetazo ligero y el rival está al alcance en los cuadros activos
- **THEN** el rival pierde el daño del puñetazo ligero y reproduce `hit`

#### Scenario: Golpe que falla
- **WHEN** el rival está fuera de alcance en los cuadros activos
- **THEN** no hay daño

#### Scenario: Un golpe, un daño
- **WHEN** los cuadros activos de un mismo ataque duran varios cuadros
- **THEN** el ataque hace daño una sola vez

#### Scenario: Fuerte contra ligero
- **WHEN** se comparan los dos puñetazos
- **THEN** el fuerte hace más daño y tarda más en recuperarse que el ligero

### Requirement: Bloqueo
Mientras el chigüire bloquea, los golpes SHALL hacerle solo una parte del daño.

#### Scenario: Bloquear un golpe
- **WHEN** el chigüire mantiene `L` y el rival le acierta un golpe
- **THEN** recibe menos daño que sin bloquear

### Requirement: Vida y HUD
Cada luchador SHALL tener vida con una barra visible con su nombre. La vida SHALL NO bajar de 0.

#### Scenario: Barra de vida
- **WHEN** un luchador recibe daño
- **THEN** su barra baja en proporción a la vida que le queda

### Requirement: Rival agresivo
El rival SHALL acercarse al chigüire, atacar cuando está al alcance y esperar un tiempo entre ataques que SHALL ser menor en los pisos más altos.

#### Scenario: Acercarse
- **WHEN** el chigüire está lejos del rival
- **THEN** el rival camina hacia él

#### Scenario: Atacar
- **WHEN** el rival está al alcance y terminó su espera
- **THEN** lanza uno de sus ataques y vuelve a esperar

#### Scenario: Más agresivo arriba
- **WHEN** se compara la espera entre ataques del nivel 1 y la del nivel 4
- **THEN** la del nivel 4 es menor

### Requirement: Fin del combate
El combate SHALL terminar cuando la vida de un luchador llega a 0: el derrotado reproduce `ko`, el vencedor `victory`, y se muestra el resultado.

#### Scenario: Gana el chigüire
- **WHEN** la vida del rival llega a 0
- **THEN** se muestra "GANASTE" y, al continuar, la torre marca ese rival como vencido y el siguiente como actual

#### Scenario: Pierde el chigüire
- **WHEN** la vida del chigüire llega a 0
- **THEN** se muestra "PERDISTE" y, al continuar, se vuelve a la torre en el mismo rival

#### Scenario: Sin acciones tras el KO
- **WHEN** un luchador está en KO
- **THEN** ningún luchador puede mover ni atacar

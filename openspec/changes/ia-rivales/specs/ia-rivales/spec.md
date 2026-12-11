# Spec Delta

## Purpose

Define los comportamientos de los rivales (agresivo, defensivo y mixto) y el punto
único donde vive la dificultad.

## ADDED Requirements

### Requirement: Dificultad en un solo lugar
`getDifficulty(level)` SHALL devolver `rivalHp`, `attackCooldown`, `reactionMs`, `blockChance` y `aggression`, y los cerebros y la escena de combate SHALL leer esos valores de ahí y no llevar números de dificultad propios.

#### Scenario: Más difícil en pisos altos
- **WHEN** se compara `getDifficulty(0)` con `getDifficulty(3)`
- **THEN** el nivel 3 tiene más `rivalHp`, menos `attackCooldown`, menos `reactionMs`, más `blockChance` y más `aggression`

#### Scenario: Límites
- **WHEN** se pide la dificultad de cualquier nivel de 0 a 3
- **THEN** `blockChance` y `aggression` están entre 0 y 1, y `attackCooldown` y `reactionMs` nunca bajan de su mínimo

### Requirement: Contrato de un cerebro
Un cerebro SHALL ser una función `(self, foe, dt)` que devuelve una intención `{ left, right, jump, crouch, block, attack }`, SHALL devolver `{}` si alguno está en KO o si `self` no puede actuar, y NO SHALL modificar a `self` ni a `foe`.

#### Scenario: Sin actuar en KO
- **WHEN** el chigüire está en KO
- **THEN** el cerebro devuelve una intención vacía

#### Scenario: Sin modificar a los luchadores
- **WHEN** el cerebro decide durante varios frames
- **THEN** `self` y `foe` quedan exactamente como estaban

### Requirement: Comportamiento agresivo
El rival agresivo SHALL acercarse al chigüire, atacar al tenerlo a tiro cuando termine su espera, y variar su juego retirándose a veces tras atacar y saltando hacia él cuando está lejos.

#### Scenario: Acercarse
- **WHEN** el chigüire está a más de 175 px
- **THEN** la intención avanza hacia él y no ataca

#### Scenario: Atacar y esperar
- **WHEN** el chigüire está a tiro y la espera terminó
- **THEN** la intención incluye un golpe, y en los frames siguientes no vuelve a atacar hasta que pase la espera

#### Scenario: Retirarse tras atacar
- **WHEN** el rival termina un ataque y el azar cae en retirarse (probabilidad `1 - aggression`)
- **THEN** durante un tiempo la intención se aleja del chigüire en lugar de acercarse

#### Scenario: Saltar hacia el chigüire
- **WHEN** el chigüire está a más de 260 px y el azar cae en saltar
- **THEN** la intención incluye `jump` y avanza hacia él

### Requirement: Comportamiento defensivo
El rival defensivo SHALL mantener la distancia, bloquear cuando el chigüire ataca de cerca, y contraatacar tras bloquear o cuando el chigüire se está recuperando.

#### Scenario: Mantener la distancia
- **WHEN** el chigüire está a menos de 200 px
- **THEN** la intención se aleja de él, y a más de 300 px se acerca

#### Scenario: Bloquear un ataque
- **WHEN** el chigüire ataca a menos de 260 px, pasó `reactionMs` y el azar cae en bloquear
- **THEN** la intención mantiene `block` activo durante unos 450 ms

#### Scenario: No bloquea si no acierta el azar
- **WHEN** `blockChance` es 0
- **THEN** el rival defensivo nunca bloquea

#### Scenario: Contraatacar
- **WHEN** termina de bloquear, o el chigüire está en `recover` y a tiro
- **THEN** la intención incluye un golpe ligero

### Requirement: Comportamiento mixto
El rival mixto SHALL empezar agresivo y alternar entre agresivo y defensivo cada 4 a 7 segundos.

#### Scenario: Alternar
- **WHEN** pasan más de 7 segundos desde el inicio
- **THEN** el rival mixto ha cambiado de comportamiento al menos una vez

### Requirement: Fábrica de cerebros
`createBrain(behavior, opts)` SHALL devolver el cerebro de `'aggressive'`, `'defensive'` o `'mixed'`, y SHALL usar el agresivo si el comportamiento falta o es desconocido.

#### Scenario: Comportamiento desconocido
- **WHEN** se pide `createBrain('inexistente', { level: 0 })`
- **THEN** devuelve un cerebro agresivo y no falla

### Requirement: Cada rival declara su comportamiento
La escena de combate SHALL crear el cerebro del rival con el `behavior` de su entrada en la torre.

#### Scenario: Rival defensivo
- **WHEN** se pelea contra un rival cuyo `behavior` es `'defensive'`
- **THEN** su cerebro bloquea y contraataca, y no avanza sin parar

# Spec Delta

## Purpose

Define cómo sube la dificultad en cada piso de la torre y cómo se comporta la IA
de los rivales.

## ADDED Requirements

### Requirement: Dificultad creciente por piso
Cada piso de la torre SHALL ser más difícil que el anterior con el mismo estilo de rival: el rival SHALL reaccionar más rápido, bloquear y castigar más, equivocarse menos y tener más vida.

#### Scenario: Subir de piso
- **WHEN** se comparan los perfiles del piso 1 y del piso 2 con el mismo estilo
- **THEN** el del piso 2 tiene menor `reactionMs`, mayor `blockChance` y menor `mistakeChance`

#### Scenario: El jefe es el más difícil
- **WHEN** se compara el jefe con cualquier otro piso
- **THEN** el jefe reacciona más rápido y tiene más vida y daño

### Requirement: Dos comportamientos de rival
Cada rival normal SHALL tener un estilo `agresivo` o `defensivo`. El agresivo SHALL acercarse y atacar más; el defensivo SHALL guardar más distancia, bloquear más y castigar más.

#### Scenario: Agresivo contra defensivo
- **WHEN** ambos estilos empiezan a la misma distancia del jugador
- **THEN** el agresivo se acerca y el defensivo se aleja

### Requirement: Tiempo de reacción
La IA SHALL percibir las acciones del jugador con el retraso `reactionMs` de su perfil, y SHALL NOT reaccionar antes.

#### Scenario: Golpe del jugador
- **WHEN** el jugador empieza un golpe en rango en el tiempo T
- **THEN** la IA no puede bloquearlo antes de T + `reactionMs`

### Requirement: Defensa, castigo y antiaéreo
Al ver que empieza un golpe en rango, la IA SHALL bloquear con probabilidad `blockChance` mientras lo vea. Al ver un golpe fuera de rango, SHALL castigarlo con probabilidad `punishChance`. Al ver un salto cerca, SHALL responder con golpe fuerte con probabilidad `antiAirChance`.

#### Scenario: Bloqueo según el piso
- **WHEN** se simulan muchos golpes del jugador en rango
- **THEN** la proporción de golpes bloqueados se acerca a `blockChance` y es mayor en pisos más altos

### Requirement: Fase enfurecida del jefe
El jefe SHALL pasar a su fase 2 una sola vez al bajar de la mitad de vida: más agresivo y con más daño, pero bloqueando menos.

#### Scenario: El jefe se enfurece
- **WHEN** la vida del jefe baja del 50 %
- **THEN** su fase pasa a 2 y no vuelve a la 1 aunque recupere vida

### Requirement: Misericordia por reintentos
Cada derrota del jugador en un piso SHALL hacer ese piso más fácil, hasta un máximo de 3 derrotas.

#### Scenario: Perder varias veces
- **WHEN** el jugador pierde 3 veces contra el jefe
- **THEN** el jefe reacciona más lento y bloquea menos que en el primer intento, pero sigue siendo más difícil que el piso 1

### Requirement: Ajuste en vivo acotado
Durante el combate la IA SHALL ajustar su habilidad según la diferencia de vida, como máximo ±10 %, y SHALL NOT cambiar su vida ni su daño.

#### Scenario: El jugador va ganando
- **WHEN** el jugador tiene mucha más vida que la IA
- **THEN** la IA reacciona hasta un 10 % más rápido y bloquea un poco más

### Requirement: Inactividad sin control
La IA SHALL NOT dar órdenes mientras recibe un golpe, ataca o está en KO, ni cuando el jugador está en KO.

#### Scenario: Rival golpeado
- **WHEN** el rival está en estado `hit`
- **THEN** sus órdenes son no moverse, no bloquear y no atacar

# Spec Delta

## Purpose

Define el puntaje de cada combate, las vidas de la partida, el game over y el reinicio.

## ADDED Requirements

### Requirement: Puntaje de un combate
`scoreFight` SHALL dar 10 puntos por punto de vida quitado al rival y, solo al ganar, SHALL sumar K.O. (1000 × (piso + 1)), vida (1000 × vida restante), rapidez (20 por segundo por debajo de 60) y perfecto (2000 si no recibió daño).

#### Scenario: Victoria
- **WHEN** gana el piso 3 (`level` 2) quitando 110 de vida, con media vida y en 40 s
- **THEN** obtiene 1100 + 3000 + 500 + 400 = 5000 puntos

#### Scenario: Derrota
- **WHEN** pierde tras quitar 50 de vida
- **THEN** obtiene solo 500 puntos de golpes

#### Scenario: Perfecto
- **WHEN** gana sin recibir daño
- **THEN** el desglose incluye 2000 puntos de perfecto

#### Scenario: Revancha
- **WHEN** pelea un piso que ya había vencido
- **THEN** el combate da 0 puntos

### Requirement: Vidas y game over
Una partida SHALL empezar con 3 vidas y 0 puntos, perder un combate SHALL restar una vida y la partida SHALL terminar en game over al quedarse sin vidas.

#### Scenario: Perder con vidas
- **WHEN** pierde un combate con 3 vidas
- **THEN** le quedan 2 y vuelve a la torre en el mismo piso

#### Scenario: Game over
- **WHEN** pierde su última vida
- **THEN** ve la pantalla GAME OVER con su puntaje final

#### Scenario: Abandonar
- **WHEN** presiona Esc durante un combate
- **THEN** cuenta como derrota

### Requirement: Torre completada
Al vencer al jefe, la partida SHALL terminar con la pantalla de victoria y SHALL sumar 1000 puntos por cada vida que quede.

#### Scenario: Bonus de vidas
- **WHEN** vence al jefe con 2 vidas
- **THEN** el puntaje final incluye 2000 puntos de bonus

### Requirement: Reinicio
Desde el final de la partida, cualquier botón SHALL empezar una partida nueva en el piso 1 con 3 vidas y 0 puntos, y SHALL borrar el avance y los reintentos.

#### Scenario: Reiniciar
- **WHEN** presiona un botón en GAME OVER
- **THEN** aparece la torre en el piso 1 con 3 vidas y 0 puntos

# Spec Delta

## Purpose

Define los movimientos especiales de cada personaje, cómo se ejecutan y su arte.

## ADDED Requirements

### Requirement: Dos especiales por personaje
Cada personaje SHALL tener 2 especiales: un proyectil y uno propio. Los especiales propios de los 5 personajes SHALL ser de tipos distintos entre sí.

#### Scenario: Revisar el elenco
- **WHEN** se leen los datos de los especiales
- **THEN** cada personaje tiene exactamente un proyectil y un especial propio, y no hay dos especiales propios del mismo tipo

### Requirement: Entradas de arcade
El juego SHALL reconocer cuartos de círculo (`↓↘→`, `↓↙←`), la z (`→↓↘`), la carga (atrás y luego adelante) y pulsar un botón 3 veces rápido, relativas a hacia dónde mira el luchador.

#### Scenario: Proyectil
- **WHEN** el jugador hace `↓↘→` y pulsa puño en menos de 18 cuadros
- **THEN** sale el proyectil de su personaje

#### Scenario: Mirando a la izquierda
- **WHEN** el luchador mira a la izquierda y el jugador hace `↓↙←` en pantalla y pulsa puño
- **THEN** sale el proyectil, porque `←` es adelante

#### Scenario: Entrada lenta
- **WHEN** el jugador tarda más de la ventana en completar la entrada
- **THEN** no sale ningún especial

#### Scenario: La z gana al cuarto de círculo
- **WHEN** el jugador hace `→↓↘ + puño` con el capibara
- **THEN** sale Reinicio Ascendente y no el proyectil

#### Scenario: Carga insuficiente
- **WHEN** el jugador mantiene atrás menos de 40 cuadros y luego hace `→ + puño` con el perro mecánico
- **THEN** no sale la Turbo Embestida

### Requirement: Un especial por entrada
Una misma entrada SHALL disparar el especial una sola vez.

#### Scenario: Botón repetido
- **WHEN** el jugador hace `↓↘→ + puño` y vuelve a pulsar puño sin repetir el movimiento
- **THEN** el proyectil sale una sola vez

### Requirement: Arte de los especiales
Cada personaje SHALL tener la animación `special2` en `<personaje>_especiales.png`, con el mismo formato que su hoja original, sin modificar la hoja original.

#### Scenario: Galería
- **WHEN** se abre `?scene=Specials`
- **THEN** se ven los 5 personajes repitiendo sus 2 especiales con el nombre y la entrada de cada uno

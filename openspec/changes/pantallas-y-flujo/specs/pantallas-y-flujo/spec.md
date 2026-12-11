# Spec Delta

## Purpose

Define el flujo de pantallas de Capi: menú de inicio, torre y game over, con
reinicio.

## ADDED Requirements

### Requirement: Menú de inicio
El juego SHALL abrir en un menú con el título "Capi" y los botones "Jugar", "Récords" y "Salir". El menú SHALL poder usarse con teclado y ratón.

#### Scenario: Abrir el juego
- **WHEN** se ejecuta el juego
- **THEN** se muestra el menú con el título y los tres botones, y "Jugar" tiene el foco

#### Scenario: Jugar
- **WHEN** el jugador pulsa "Jugar"
- **THEN** se carga la torre con el puntaje en 0

#### Scenario: Salir
- **WHEN** el jugador pulsa "Salir"
- **THEN** el juego se cierra

### Requirement: Torre provisional
La torre SHALL mostrar el piso actual y el puntaje, y SHALL terminar la partida cuando el jugador pierde. Hasta la Fase 2, el puntaje sube y la partida se pierde con teclas de prueba.

#### Scenario: Sumar puntos
- **WHEN** el jugador pulsa `Espacio` en la torre
- **THEN** el puntaje sube 100 y se actualiza en pantalla

#### Scenario: Perder
- **WHEN** el jugador pulsa `Esc` en la torre
- **THEN** se muestra el game over con el puntaje conseguido

### Requirement: Game over y reinicio
El game over SHALL mostrar el puntaje final y los botones "Reiniciar" y "Menú".

#### Scenario: Reiniciar
- **WHEN** el jugador pulsa "Reiniciar" (o `Enter`)
- **THEN** se carga la torre con el puntaje en 0

#### Scenario: Volver al menú
- **WHEN** el jugador pulsa "Menú"
- **THEN** se muestra el menú de inicio

### Requirement: Estado global
El autoload `Game` SHALL guardar el puntaje de la partida y SHALL ser la única vía para cambiar de escena.

#### Scenario: Puntaje entre escenas
- **WHEN** la torre termina con 300 puntos
- **THEN** el game over muestra 300 y al reiniciar el puntaje vuelve a 0

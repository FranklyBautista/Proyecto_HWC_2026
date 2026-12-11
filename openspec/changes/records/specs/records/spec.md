# Spec Delta

## Purpose

Define la tabla de récords: qué puntajes entran, cómo se ordenan, cómo se guardan
y cómo se ven.

## ADDED Requirements

### Requirement: Top 5 ordenado
La tabla SHALL guardar como mucho 5 récords, ordenados de mayor a menor puntaje, y con empate el récord más antiguo SHALL quedar arriba.

#### Scenario: Insertar en medio
- **WHEN** la tabla tiene 9000, 5000 y 1000 y entra un 6000
- **THEN** queda 9000, 6000, 5000, 1000 y el nuevo está en la posición 2

#### Scenario: Tabla llena
- **WHEN** la tabla tiene 5 récords y entra uno mayor que el último
- **THEN** el último sale de la tabla y siguen siendo 5

#### Scenario: Empate
- **WHEN** entra un puntaje igual a uno que ya está
- **THEN** el nuevo queda debajo del existente

### Requirement: Qué puntaje entra
Un puntaje SHALL entrar en la tabla si es mayor que 0 y, con la tabla llena, mayor que el último récord.

#### Scenario: No entra
- **WHEN** la tabla está llena y el puntaje es igual o menor que el último
- **THEN** no se piden iniciales y la tabla no cambia

#### Scenario: Cero puntos
- **WHEN** el puntaje final es 0
- **THEN** no entra en la tabla

### Requirement: Se guarda al cerrar
La tabla SHALL guardarse en el navegador y SHALL leerse al abrir el juego; datos dañados SHALL ignorarse sin romper el juego.

#### Scenario: Reabrir
- **WHEN** se cierra y se vuelve a abrir el juego
- **THEN** la tabla tiene los mismos récords

#### Scenario: Datos dañados
- **WHEN** lo guardado no es JSON válido o tiene récords incompletos
- **THEN** se descartan los inválidos y se conservan los válidos

### Requirement: Iniciales
Al entrar en la tabla, el jugador SHALL escribir 3 iniciales (`A-Z`, `0-9`) antes de ver la tabla, y por defecto SHALL proponerse las últimas usadas.

#### Scenario: Nuevo récord
- **WHEN** termina la partida con un puntaje que entra en la tabla
- **THEN** escribe sus iniciales, confirma con Enter y ve la tabla con su récord resaltado

### Requirement: Consultar la tabla
El inicio SHALL mostrar el mejor puntaje y SHALL abrir la tabla con `R`.

#### Scenario: Ver récords
- **WHEN** presiona R en el inicio
- **THEN** ve la tabla de récords y vuelve al inicio con cualquier botón

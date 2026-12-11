# Spec Delta

## Purpose

Define el avance por la torre (pisos bloqueados y guardados) y los escenarios y el
fondo del menú.

## ADDED Requirements

### Requirement: Pisos bloqueados
La torre SHALL mostrar los pisos aún no alcanzados bloqueados: el retrato en silueta, un candado y sin el nombre del rival. Un piso bloqueado NO SHALL poder elegirse.

#### Scenario: Primera partida
- **WHEN** no hay avance guardado y se abre la torre
- **THEN** solo el nivel 1 está abierto y los niveles 2, 3 y 4 aparecen bloqueados

#### Scenario: Rival oculto
- **WHEN** un piso está bloqueado
- **THEN** su tarjeta muestra "???" en lugar del nombre y la silueta en lugar del retrato

### Requirement: Elegir piso
El jugador SHALL poder moverse entre los pisos abiertos con las flechas arriba y abajo, y el rival mostrado SHALL ser el del piso elegido.

#### Scenario: Cambiar de piso
- **WHEN** el jugador tiene abiertos los niveles 1 y 2 y pulsa la flecha arriba
- **THEN** se elige el nivel 2 y se muestra su rival

#### Scenario: No pasar de lo abierto
- **WHEN** el jugador está en el nivel más alto abierto y pulsa la flecha arriba
- **THEN** la selección no cambia

### Requirement: Progreso guardado
Al ganar un piso, el juego SHALL abrir el siguiente y guardar el avance. El avance SHALL cargarse al abrir el juego.

#### Scenario: Ganar el nivel 1
- **WHEN** el jugador gana el nivel 1
- **THEN** el nivel 2 queda abierto y elegido en la torre

#### Scenario: Cerrar y reabrir
- **WHEN** el jugador tiene abiertos los niveles 1 y 2 y recarga la página
- **THEN** los niveles 1 y 2 siguen abiertos

#### Scenario: Navegador sin almacenamiento
- **WHEN** el navegador no permite guardar
- **THEN** el juego funciona igual, solo que el avance no sobrevive al recargar

### Requirement: Nueva partida
Desde la pantalla de inicio, cuando hay avance guardado, el jugador SHALL poder pulsar `N` para borrar el avance y empezar de cero.

#### Scenario: Empezar de nuevo
- **WHEN** hay avance guardado y el jugador pulsa `N` en la pantalla de inicio
- **THEN** el avance vuelve al nivel 1 y se entra a la torre con los niveles 2 a 4 bloqueados

### Requirement: Escenario por piso
Cada rival SHALL tener un fondo propio en `public/assets/fondos/` (`piso1.png` a `piso4.png`) que se muestra en la presentación VS y en el combate de ese piso.

#### Scenario: Fondo del piso
- **WHEN** se abre la presentación VS del nivel 3
- **THEN** se ve `piso3.png` con una capa oscura suave y los textos legibles

#### Scenario: Fondo ausente
- **WHEN** falta la imagen de un piso
- **THEN** se usa el fondo de cuadrícula actual y el juego sigue funcionando

### Requirement: Fondo del menú
La pantalla de inicio SHALL mostrar `public/assets/menu/fondo_menu.png` si existe.

#### Scenario: Menú sin imagen
- **WHEN** falta `fondo_menu.png`
- **THEN** la pantalla de inicio se ve como hoy, con la cuadrícula

### Requirement: Ganar de prueba
Mientras no exista el combate, la presentación VS SHALL permitir ganar el piso con la tecla `G`.

#### Scenario: Ganar con la tecla de prueba
- **WHEN** el jugador pulsa `G` en la presentación VS del nivel 1
- **THEN** el nivel 1 se marca como ganado, se abre el nivel 2 y se vuelve a la torre

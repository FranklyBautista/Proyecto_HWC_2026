# Spec Delta

## Purpose

Define la selección de piso con la torre, los pisos bloqueados y el progreso
guardado.

## ADDED Requirements

### Requirement: Torre de selección
Al pulsar "Jugar" en el menú, el juego SHALL mostrar la torre con los 4 pisos, el piso 1 abajo y la cúpula arriba, cada uno con el retrato de su rival.

#### Scenario: Primera vez
- **WHEN** no existe progreso guardado y se abre la selección
- **THEN** solo el piso 1 está abierto y los pisos 2, 3 y 4 aparecen bloqueados

### Requirement: Pisos bloqueados
Un piso bloqueado SHALL verse oscurecido con un candado, SHALL ocultar el nombre de su rival y NO SHALL poder elegirse.

#### Scenario: Elegir un piso bloqueado
- **WHEN** el jugador intenta elegir el piso 3 estando bloqueado
- **THEN** no pasa nada (no entra a la torre)

### Requirement: Desbloqueo secuencial
Al ganar el piso N, el juego SHALL desbloquear el piso N+1 y guardar el progreso.

#### Scenario: Ganar el piso 1
- **WHEN** el jugador gana el piso 1
- **THEN** el piso 2 queda abierto en la selección

### Requirement: Progreso persistente
El progreso SHALL guardarse en `user://progreso.json` y SHALL cargarse al abrir el juego.

#### Scenario: Cerrar y reabrir
- **WHEN** el jugador tiene abiertos los pisos 1 y 2, cierra el juego y lo abre otra vez
- **THEN** los pisos 1 y 2 siguen abiertos

#### Scenario: Archivo dañado
- **WHEN** el archivo de progreso no se puede leer
- **THEN** el juego empieza con solo el piso 1 abierto, sin errores

### Requirement: Elegir con teclado
La selección SHALL poder usarse con flechas arriba y abajo, Enter para jugar y Esc para volver al menú.

#### Scenario: Jugar el piso abierto
- **WHEN** el jugador elige el piso 2 abierto y pulsa Enter
- **THEN** entra a la torre en el piso 2

### Requirement: Menú pulido
El menú principal SHALL mostrar un fondo en pixel art y la mascota Capi.

#### Scenario: Sin arte aún
- **WHEN** falta la imagen del menú o de la mascota
- **THEN** el menú usa el fondo liso de la paleta y sigue funcionando

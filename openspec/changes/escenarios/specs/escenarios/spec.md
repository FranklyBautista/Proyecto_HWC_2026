# Spec Delta

## Purpose

Define los 4 escenarios de la torre y los datos de cada piso.

## ADDED Requirements

### Requirement: Datos de los pisos
El juego SHALL definir los 4 pisos en un solo archivo, con nombre, fondo, rival, retrato y color de respaldo.

#### Scenario: Cuatro pisos
- **WHEN** se consulta la lista de pisos
- **THEN** hay 4 pisos y el cuarto es la cúpula con el jefe

### Requirement: Fondo del piso
La torre SHALL mostrar el fondo del piso actual ocupando toda la pantalla y el nombre del piso.

#### Scenario: Piso con fondo
- **WHEN** se entra al piso 2
- **THEN** se ve la imagen `piso2.png` y el texto con el nombre del piso 2

#### Scenario: Fondo ausente
- **WHEN** falta la imagen del piso
- **THEN** la torre usa el color de respaldo del piso y el juego sigue funcionando sin errores

### Requirement: Arte del equipo
Las imágenes SHALL estar en `assets/fondos/` con los nombres `piso1.png` a `piso4.png`, en pixel art y formato 16:9.

#### Scenario: Cambiar un fondo
- **WHEN** el equipo de arte reemplaza `piso3.png` por otra imagen 16:9
- **THEN** la torre la usa sin cambiar código

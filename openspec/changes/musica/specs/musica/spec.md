# Spec Delta

## Purpose

Define la música de fondo: qué tema suena en cada pantalla, cómo se escribe un tema
y cómo se reproduce.

## ADDED Requirements

### Requirement: Un tema por momento del juego
El juego SHALL tocar `menu` en el inicio, la torre, los récords y la galería; `combate` en los pisos 1 a 3; y `jefe` contra el jefe. La música SHALL apagarse con un fundido en la presentación "VS" y al terminar un combate.

#### Scenario: Cambiar de pantalla con el mismo tema
- **WHEN** se pasa del inicio a la torre
- **THEN** el tema `menu` sigue sonando sin reiniciarse

#### Scenario: Combate contra el jefe
- **WHEN** empieza el combate del último piso
- **THEN** suena el tema `jefe`

#### Scenario: Jefe enfurecido
- **WHEN** el jefe baja de la mitad de vida
- **THEN** el tema se acelera

### Requirement: Patrones de notas
Un patrón SHALL leerse como pasos de semicorchea donde una nota empieza, `-` la alarga y `.` es silencio, y todos los canales de un tema SHALL tener la misma longitud en compases completos.

#### Scenario: Nota alargada
- **WHEN** se lee `C4 - - . E4`
- **THEN** hay un Do4 de 3 pasos en el paso 0 y un Mi4 de 1 paso en el paso 4

#### Scenario: Longitudes distintas
- **WHEN** un canal mide 16 pasos y otro 32
- **THEN** armar el tema falla con un error que nombra el tema

### Requirement: Silencio y volumen compartidos
La música SHALL usar la misma salida que los efectos, de modo que `M` la silencie.

#### Scenario: Silenciar
- **WHEN** se presiona `M` con música sonando
- **THEN** la música deja de oírse y vuelve al presionar `M` otra vez

# Tasks

Cada tarea con lógica se hace con la prueba primero (`node --test`, nombres en inglés).
Los grupos A, B y C no comparten archivos, así que se pueden hacer a la vez.

## A. Controles (independiente)

- [x] A.1 Reemplazar los controles en `src/systems/controls.js` (flechas + `A S Z X D`) y cambiar la pista de `FightScene` y la tabla del README

## B. Servidor y red (independiente)

- [x] B.1 `server/rooms.js` + `server/rooms.test.js`: crear, unir (inexistente, llena), reenviar solo al otro, caídas y sala liberada
- [x] B.2 `server/duelo-plugin.js` y `vite.config.js`: conectar el canal de Vite con `rooms.js`, con latidos de 2 s y caída a los 6 s
- [x] B.3 `src/net/protocol.js` + `src/net/protocol.test.js`: nombres de mensajes y forma del estado, y la suavización de posición
- [x] B.4 `src/net/client.js`: crear/unir sala, `send`, `on` y aviso de rival caído
- [x] B.5 Probar que se crea la sala, se une y se intercambian mensajes (hecho con 3 conexiones reales al canal de Vite: 9 de 9 comprobaciones)

## C. Datos (independiente)

- [x] C.1 `src/data/roster.js`: los 5 personajes elegibles, deriva de `fighters.js` y no lo modifica
- [x] C.2 `Fighter.snapshot()` y `Fighter.applySnapshot()` (contador `seq` de animación)

## D. Pantallas (necesita A, B y C)

- [x] D.1 `LobbyScene`: crear (muestra código y dirección) o unirse (escribe el código), con los avisos de error
- [x] D.2 `SelectScene`: elegir personaje, ver la elección del otro, confirmar y empezar
- [x] D.3 `DueloScene` como anfitrión: simula, resuelve golpes, envía el estado y los eventos
- [x] D.4 `DueloScene` como invitado: envía su intención y dibuja el estado, con suavizado
- [x] D.5 Fin del duelo: ganador, puntajes, revancha y salir
- [x] D.6 Rival caído: aviso "RIVAL DESCONECTADO" y volver al menú
- [x] D.7 Registrar las escenas en `main.js` y añadir "DUELO EN RED" al menú de inicio (coordinar, `TitleScene` la editan otras personas)

## E. Verificación

- [x] E.1 Duelo completo con 2 navegadores (anfitrión e invitado) de principio a fin (comprobado: crear, unir, elegir, pelear, resultado, revancha y desconexión)
- [ ] E.2 Duelo completo con 2 laptops reales en la misma red
- [ ] E.3 Actualizar el README (cómo jugar un duelo en red) y `docs/roadmap.md`

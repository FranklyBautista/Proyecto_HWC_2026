# Proposal

## Why

El giro del reto pide **2 jugadores al mismo tiempo**, y el puntaje máximo es **en
red local, con 2 laptops**. Hoy el juego es solo contra la IA. Decidimos empezar por
lo más simple que cumple el giro: un **duelo 1 contra 1** entre dos personas, cada una
en su laptop y con su teclado, eligiendo su personaje.

(El coop en la torre queda para después, si sobra tiempo.)

## What Changes

- **Duelo en red local:** una persona crea la sala (anfitrión, jugador 1) y la otra se
  une (invitado, jugador 2). Ambas abren el juego desde el servidor de la laptop
  anfitriona.
- **Selección de personaje:** cada jugador elige uno de los 5 personajes (capibara,
  mariposa, rata, perro mecánico y pajarito). Se ve la elección del otro en vivo.
- **Combate entre personas:** el anfitrión simula todo el combate y el invitado envía
  sus controles y dibuja lo que recibe. Resultado con ganador, puntaje de cada uno y
  revancha.
- **Controles nuevos** (para todos los modos): flechas para moverse y letras para
  atacar, en lugar de WASD y J/K/U/I.
- **Sin dependencias nuevas:** el canal entre las dos laptops usa el WebSocket que ya
  trae el servidor de Vite (`npm run dev`).

## Out of scope

- Modo cooperativo en la torre y 2 jugadores en una misma laptop.
- Guardar el puntaje del duelo en la tabla de récords (la hace la spec `records`, que
  construye Franklin). Aquí solo se calcula y se muestra.
- Movimientos especiales en el duelo (hoy no están conectados al combate).
- Juego por internet: solo red local.

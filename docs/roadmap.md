# Hoja de ruta de Capi

Una spec por función, en este orden. Cada una se puede jugar sola.

| # | Spec | Qué entrega | Obligatorio del reto |
|---|---|---|---|
| 1 | `pantallas-y-flujo` | Menú, torre provisional, game over y reinicio | Menú, game over, reinicio |
| 2 | `luchador-y-combate` | Capi se mueve, salta, golpea (ligero/fuerte), bloquea; vida y HUD | Base del juego |
| 3 | `rivales-ia` | Rival con IA agresiva y defensiva, daño y puntaje | 2 comportamientos de enemigo |
| 4 | `torre-y-niveles` | 4 pisos con dificultad creciente y fondos | 3 niveles |
| 5 | `combos-y-especial` | Cadena ligero-ligero-fuerte, barra de especial | (mejora la pelea) |
| 6 | `records` | Top 5 guardado en disco y nombre de 3 letras | Puntaje y récords |
| 7 | `audio` | Música y efectos | Sonido y música |
| 8 | `sprites` | Integrar la hoja de sprites del compañero | (arte) |
| 9 | `jefe-y-powerups` | Jefe de la cúpula con patrones; 1-2 power-ups | Suma puntos |
| 10 | `coop-2-jugadores` | 2 capibaras; en la cúpula, juntos contra el jefe | Giro de 12:30 |
| 11 | `red-local` | 2 laptops por ENet | Giro (puntaje máximo) |

**Corte de seguridad:** las specs 1 a 8 cubren lo obligatorio en modo individual.
Las 9 a 11 suman puntos.

# Design

## Estructura

```
autoload/progreso.gd            pisos desbloqueados, guardar y cargar
game/seleccion/seleccion.tscn   la torre con los 4 pisos
game/seleccion/seleccion.gd
game/seleccion/piso_boton.gd    un piso de la torre (abierto o bloqueado)
```

## Decisiones

- **`Progreso` es un autoload aparte de `Game`.** Una responsabilidad: saber qué
  pisos están abiertos y guardarlo. `Game` sigue con puntaje y escenas.
- **El archivo guarda solo un número** (`piso_maximo`, de 1 a 4). Es lo mínimo
  que hace falta y lo más difícil de corromper.
- **Un piso bloqueado se dibuja con la misma imagen, oscurecida** (`modulate`) y
  un candado, sin necesitar un segundo arte.
- **La pantalla se arma desde `pisos.gd`** (spec `escenarios`), así no repite
  datos.
- **Navegación con teclado:** arriba/abajo cambian de piso, Enter lo juega.
  Los pisos bloqueados no se pueden elegir.
- **Primera partida:** `piso_maximo` es 1 si no existe el archivo.

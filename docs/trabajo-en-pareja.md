# Cómo trabajamos en pareja

Dos personas, dos zonas de trabajo separadas, para no pisarnos.

| | Código | Arte |
|---|---|---|
| **Quién** | José (con Claude) | Compañero |
| **Carpetas** | `game/`, `autoload/`, `openspec/`, `docs/` | `assets/sprites/`, `assets/fondos/` |
| **Rama** | `feature/<función>` | `arte/<qué>` (p. ej. `arte/capi-sprites`) |

Como cada quien toca carpetas distintas, casi nunca hay conflictos al unir las ramas.

## Flujo de ramas

```
feature/* o arte/*  ->  dev  ->  main
```

- `main` solo tiene versiones estables (la que se entrega).
- Todo entra a `dev` por **Pull Request**; `dev` pasa a `main` solo con el juego probado.
- Antes de empezar: `git pull` de `dev`. Después de terminar: PR a `dev`.

## Contrato de sprites (para que encajen sin retoques)

Lo acordamos una vez y no se cambia:

- **Celda por frame:** 96x96 px, fondo transparente, PNG.
- **Una hoja por personaje**, un renglón por animación, en este orden: `idle`, `caminar`, `saltar`, `golpe_ligero`, `golpe_fuerte`, `bloqueo`, `golpeado`, `ko`.
- **Nombre del archivo:** `assets/sprites/<personaje>.png` (p. ej. `capi.png`, `bug.png`, `servidor.png`, `dev.png`, `jefe.png`).
- **Mirando a la derecha.** El código lo voltea cuando hace falta.
- Si se usa Sprixel: exportar con formato `sheet` y `json_format` `aseprite`.
- **Fondos:** 960x540 px, `assets/fondos/piso1.png` ... `piso4.png`.

Mientras llegan los sprites, el juego usa rectángulos de color: no bloquean al código.

## Rutina durante la hackatón

1. Cada quien trabaja en su rama y avisa cuando sube algo ("subí capi.png").
2. José integra el arte nuevo en la siguiente spec que lo use (`sprites`).
3. Cada cierto rato se ejecuta el juego completo en `dev` para ver que todo se ve bien junto.
4. Antes de entregar: probar `main` en la laptop de la presentación.

## Si algo no encaja

El código se adapta al arte, no al revés: si un sprite sale con otro tamaño, se avisa y se ajusta una constante, no se vuelve a dibujar.

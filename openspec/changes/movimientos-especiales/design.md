# Design

## Estructura nueva

```
src/data/specials.js                 2 especiales por personaje (por id de sprite)
src/systems/motionInput.js           lector de entradas de arcade (lógica pura)
src/inputIcons.js                    dibuja la entrada con flechas (la fuente no trae flechas)
src/scenes/SpecialsScene.js          galería ?scene=Specials
scripts/generar-especiales.js        genera las hojas <personaje>_especiales
scripts/lib/png.js, draw.js          PNG y pixel art sin dependencias
public/assets/sprites/*_especiales.* hojas generadas (animación special2)
src/systems/motionInput.test.js            entradas y datos de los especiales
```

## Hojas de especiales

Mismo contrato que las originales: celdas de 96×96, 4 columnas, mirando a la
derecha, origen entre los pies (40, 90), y un JSON con `animations`. `Boot` carga
ambas hojas y crea las animaciones con el mismo prefijo: `capibara_special2`
vive junto a `capibara_idle`.

Se generan con código (combinan cuadros existentes y dibujan efectos: arcos,
aros de viento, sombras de patadas, rayos, llamas). Si el equipo de arte dibuja
una versión mejor, basta con reemplazar el PNG respetando la grilla y el JSON.

## Entradas

Notación de teclado numérico relativa a hacia dónde mira el luchador
(6 = adelante, 4 = atrás, 2 = abajo, 3 = abajo-adelante...).

- **Secuencias** (`qcf`, `qcb`, `dp`): las direcciones deben aparecer en orden
  dentro de 18 cuadros; se permiten direcciones de más en medio.
- **Carga** (`chargeBackForward`): mantener atrás (4, 1 o 7) 40 cuadros; la carga
  dura 10 cuadros después de soltar.
- **Pulsar rápido** (`mash`): 3 pulsaciones del botón en 24 cuadros.
- **Prioridad:** z > carga > cuartos de círculo > pulsar rápido. La z contiene
  un cuarto de círculo, así que va primero.
- Tras salir un especial se consume su entrada para que no salga dos veces.

## Contrato con el combate

```js
import { specialsFor } from '../data/specials.js';
import { MotionReader } from '../systems/motionInput.js';

// create()
this.reader = new MotionReader(specialsFor(fighter.sprite));

// update(), una vez por cuadro, antes de los ataques normales:
const special = this.reader.update(
  { left, right, up, down, punch: justPressed(J), kick: justPressed(U) },
  fighter.facing, // 1 derecha, -1 izquierda
);
if (special && fighter.canAct()) fighter.doSpecial(special); // si no, el ataque normal
```

`doSpecial` reproduce `${sprite}_${special.animation}` y aplica según `type`:

| `type` | Qué hace `Fighter` |
|---|---|
| `projectile` | tras `startup` cuadros crea `${sprite}_projectile` con `projectile.speed` |
| `rising` | sube con `rise.velocityY`; invencible en `invulnerable`; golpea al subir |
| `travel` | avanza `travel.speedX` elevado `liftY`, golpea `hits` veces |
| `flurry` | golpea `hits` veces cada `hitEveryFrames` delante de sí |
| `aura` | golpea a quien esté a menos de `aura.radius`, `hits` veces |
| `dash` | avanza `travel.speedX` durante `durationFrames` y golpea una vez |

`damage` es el daño total del especial (repartido entre sus golpes) y `chip`, el
daño que hace aunque el rival bloquee.

## Decisiones

- **Un especial propio de tipo distinto por personaje**: cada uno se juega
  diferente sin necesitar más arte que un renglón de 4 cuadros.
- **Proyectil igual para todos (`↓↘→ + puño`)**: es lo primero que prueba
  cualquiera que conoce el género.
- **Sin dependencias nuevas**: PNG con `zlib` de Node y pruebas con `node --test`.

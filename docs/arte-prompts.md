# Prompts de arte (Nano Banana)

Para generar los escenarios, la torre y los retratos con el mismo estilo.

## Cómo usarlos

1. Genera **primero solo el piso 1** con la frase de estilo. Si te gusta, **sube esa imagen como referencia** en todas las demás y añade: "mismo estilo, misma paleta y mismo nivel de detalle que la imagen de referencia".
2. Pide **16:9** y la mayor resolución posible. No hace falta que midan 960x540 exactos.
3. Nombra los archivos exactamente como se indica y guárdalos en la carpeta indicada.
4. Si una imagen sale con texto o letras raras, repite el prompt añadiendo "sin texto ni letras".

## Frase de estilo (pégala al inicio de TODOS los prompts)

> Pixel art 16-bit estilo videojuego de pelea retro, paleta azul noche y acentos naranja cálido, contornos oscuros, iluminación dramática, mucho detalle de fondo, sin texto ni letras.

## Personaje: Capi (referencia para todos los retratos)

> Un capibara marrón simpático con lentes redondos de montura verde y un pañuelo azul al cuello, con aspecto de programador amigable.

## Escenarios (carpeta `assets/fondos/`, formato 16:9)

El suelo debe verse como una franja plana en el tercio inferior, donde luego pelean los personajes. Nada importante en el centro-abajo.

| Archivo | Prompt (tras la frase de estilo) |
|---|---|
| `piso1.png` | Sótano de una oficina vieja: monitores apagados apilados, cables colgando, tuberías, una luz fluorescente parpadeando, un bug (insecto) pixelado asomando por una grieta. Suelo plano de concreto. |
| `piso2.png` | Sala de servidores: filas de racks con luces rojas y verdes parpadeando, cables de colores, pantallas con errores (sin texto legible), neblina fría. Suelo metálico plano. |
| `piso3.png` | Cafetería de una oficina de programadores: tazas y cafeteras por todas partes, una pizarra con garabatos de código, ventana con la ciudad de noche. Suelo de madera plano. |
| `piso4.png` | Cúpula en lo alto de la torre: terraza circular de cristal bajo un cielo nocturno con estrellas y luna enorme, circuitos luminosos naranja en el suelo, ambiente épico de jefe final. Suelo plano de baldosas. |

## Menú (carpeta `assets/menu/`)

| Archivo | Formato | Prompt (tras la frase de estilo) |
|---|---|---|
| `fondo_menu.png` | 16:9 | Una torre altísima de oficinas con una cúpula de cristal iluminada en la cima, vista desde abajo, ciudad de noche, cielo estrellado. Centro de la imagen más oscuro y despejado para poner botones. |
| `capi_mascota.png` | 1:1, fondo liso de un solo color | Capi (descripción arriba) de cuerpo entero sentado con una laptop, pose confiada, listo para pelear. |

## Retratos de rivales (carpeta `assets/retratos/`, formato 1:1, fondo liso oscuro)

Cada retrato muestra al personaje de busto, mirando de frente y con aspecto amenazante pero cómico.

| Archivo | Prompt (tras la frase de estilo) |
|---|---|
| `bug.png` | Un bug gigante, insecto robótico con antenas y alas, ojos rojos brillantes, circuitos en el caparazón. |
| `servidor.png` | Un robot servidor torpe y cuadrado, con luces de error rojas en el pecho, humo saliendo de la cabeza, puños grandes. |
| `dev.png` | Un programador agotado y eufórico con ojeras enormes, rodeado de diez tazas de café, ojos muy abiertos, camiseta con un símbolo de código. |
| `jefe.png` | El jefe final: una inteligencia artificial rebelde, un enorme cerebro-robot flotante dentro de una cúpula de cristal, con ojos naranja luminosos y cables como tentáculos. |
| `capi.png` | Capi (descripción arriba) de busto, expresión decidida, puños arriba. |

## Lista de entrega

```
assets/
  fondos/     piso1.png piso2.png piso3.png piso4.png
  menu/       fondo_menu.png capi_mascota.png
  retratos/   bug.png servidor.png dev.png jefe.png capi.png
```

Si falta alguna imagen el juego sigue funcionando (usa colores lisos): no bloquea el código.

# Prompts de arte (Nano Banana)

Para generar los 4 escenarios y el fondo del menú con el mismo estilo del juego.

## Cómo usarlos

1. **Sube como referencia** `public/assets/sprites/capibara_spritesheet.png` en cada generación y añade: *"usa la referencia solo para copiar el estilo del pixel art y la paleta; no dibujes personajes"*. Así los fondos combinan con los sprites de Franklin.
2. **Genera primero solo `piso1`.** Si te gusta, **súbelo también como referencia** en los demás: *"mismo estilo, misma paleta y mismo nivel de detalle que esta imagen"*.
3. Pide **16:9** y la mayor resolución posible. No hace falta que midan 960x540: el juego las ajusta.
4. Si sale texto o letras raras, repite añadiendo *"sin texto, sin letras, sin números"*.
5. Guarda con el nombre exacto en la carpeta indicada.

## Frase de estilo (pégala al inicio de TODOS los prompts)

> Pixel art 16-bit para un videojuego de pelea retro, vista lateral, paleta azul noche (#0b1430), cian (#5ad1e6) y naranja cálido (#f28c38), con pequeños acentos de rojo (#ff4466), contornos oscuros, iluminación dramática, sin texto, sin letras, sin números y sin personajes.

## Reglas de composición (para que se pueda pelear encima)

Añádelas al final de cada prompt de escenario:

> Composición para un juego de pelea: el suelo es una franja plana y horizontal en el 20% inferior de la imagen, de color oscuro y sin objetos encima. Los dos lados de la imagen (izquierda y derecha) tienen los detalles y el color; el centro y la zona de arriba son más oscuros, simples y de bajo contraste, para que se lean los personajes y los textos.

## Escenarios (carpeta `public/assets/fondos/`, 16:9)

Cada piso encaja con su rival.

| Archivo | Rival | Prompt (tras la frase de estilo) |
|---|---|---|
| `piso1.png` | Pio Becario, *junior sin café* | Una oficina de becarios de noche: escritorios con monitores encendidos, tazas de café vacías, notas adhesivas pegadas, una lámpara de escritorio, cajas de pizza, ventanal con una ciudad lejana. Ambiente cansado y acogedor, tonos azules. |
| `piso2.png` | Cardenal Spam, *rey del correo basura* | Un centro de correo electrónico: un buzón gigante de pared, sobres y avioncitos de papel flotando, antenas y servidores con luces rojas y naranjas, cables que cruzan el techo. Ambiente saturado y caótico, con rojo y naranja. |
| `piso3.png` | Loro Overflow, *copia y pega sin leer* | Una sala llena de pantallas con ventanas de código idénticas repetidas, hojas impresas pegadas en la pared, una enorme pantalla central con bloques de código, pilas de libros y manuales, un reloj de pared. Ambiente verde-cian, mucho "copiar y pegar". |
| `piso4.png` | CHIGÜIRE.EXE, *versión corrupta* | La cúpula en lo alto de la torre: una cúpula de cristal agrietada bajo un cielo nocturno con luna enorme, píxeles y bloques corruptos flotando, glitch rojo y magenta, circuitos rojos brillando en el suelo, ambiente épico de jefe final. |

## Menú (carpeta `public/assets/menu/`, 16:9)

| Archivo | Prompt (tras la frase de estilo) |
|---|---|
| `fondo_menu.png` | Una torre altísima de oficinas en el centro, muy tenue y de bajo contraste, con una cúpula de cristal con luz roja en la cima, ciudad de noche a los lados, cielo estrellado, lluvia suave de símbolos de código (`{ } ; </>`) cayendo. Una franja plana de suelo en el 20% inferior. La parte superior central es más oscura y despejada, porque ahí va el título del juego. |

## Lista de entrega

```
public/assets/
  fondos/   piso1.png piso2.png piso3.png piso4.png
  menu/     fondo_menu.png
```

Si falta alguna imagen, el juego usa el fondo de cuadrícula de siempre: no bloquea.

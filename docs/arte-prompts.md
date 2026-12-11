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
| `piso1.png` | Mariposa Bug, *primer bug en producción* | Lobby nocturno de desarrollo (Frontend · Jardín de Glitch): ventanales con ciudad de noche, monitores CRT y plantas pixeladas en los costados, cuadros de glitch rosa y cian flotando cerca de las ventanas. Centro más oscuro y limpio para pelear. |
| `piso2.png` | Rata de Circuitos, *cortocircuita tus placas* | Sótano de hardware (Backend · Sótano de Circuitos): muros de placa madre PCB verde gigante con pistas doradas, microchips, cables gruesos colgando en las esquinas y chispas eléctricas pixeladas. |
| `piso3.png` | Perro Firewall, *guardián del puerto 443* | Bóveda de seguridad (Seguridad · Cortafuegos Root): pilares blindados de servidores con franjas de peligro, láseres de seguridad naranja/rojo al fondo, balizas de alarma y escapes de vapor pixelado. |
| `piso4.png` | PAJARITO.EXE, *admin en bucle infinito* | Cúpula de cristal agrietada en lo alto de la torre (La Cúpula · Núcleo main): cielo nocturno con luna pixelada detrás del vidrio roto, engranajes gigantes a los lados, cuadros de glitch rojo-magenta y circuitos fracturados. |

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

# Chigüire — La Torre del Código

Juego de pelea 1 contra 1 para el **Hello World Cup 2026 · Reto A**. El chigüire sube una torre de 4 combates; el último es el jefe final.

## Cómo correrlo

```bash
npm install
npm run dev      # abre http://localhost:5173 (también visible en la red local)
npm run build    # versión final en dist/
```

Atajo de desarrollo: `?scene=Tower&level=2` abre la torre con 2 rivales vencidos y fija el avance en 2 (también `?scene=Versus&level=3`).

Mientras no exista el combate: en la presentación "VS", la tecla `G` "gana" el piso y abre el siguiente.

## Estado

- [x] Pantalla de inicio con "Presiona cualquier botón" (teclado, clic/toque o gamepad); `N` empieza una partida nueva
- [x] Torre con los 4 rivales (retratos, rival actual, rivales vencidos con K.O.)
- [x] Pisos altos bloqueados (silueta y candado) y avance guardado en el navegador; flechas para elegir piso
- [x] Presentación "VS" antes de cada combate, con el escenario del piso
- [ ] Imágenes de escenarios y del menú (ver [`docs/arte-prompts.md`](docs/arte-prompts.md)); si faltan, se usa el fondo de cuadrícula
- [ ] Combate (siguiente fase)

## Estructura

```
src/
  main.js            configuración de Phaser
  config.js          tamaño, colores y estilos de texto
  data/fighters.js   protagonista y rivales de la torre
  fx.js              sprites, retratos y cambios de color de los personajes
  input.js           "presiona cualquier botón"
  backdrop.js        fondo de cuadrícula con lluvia de código
  scenes/            Boot · Title · Tower · Versus
public/assets/sprites/  hojas de sprites 96×96 (capibara y pajarito) con su JSON de animaciones
```

Los 3 rivales pajarito y el jefe salen de las mismas 2 hojas de sprites con cambios de color, para no depender de más arte.

**Stack:** JavaScript, Phaser 3, Vite.

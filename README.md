# Chigüire — La Torre del Código

Juego de pelea 1 contra 1 para el **Hello World Cup 2026 · Reto A**. El chigüire sube una torre de 4 combates; el último es el jefe final.

## Cómo correrlo

```bash
npm install
npm run dev      # abre http://localhost:5173 (también visible en la red local)
npm run build    # versión final en dist/
```

Atajo de desarrollo: `?scene=Tower&level=2` abre la torre con 2 rivales vencidos (también `?scene=Versus&level=3`).

## Estado

- [x] Pantalla de inicio con "Presiona cualquier botón" (teclado, clic/toque o gamepad)
- [x] Torre con los 4 rivales (retratos, rival actual, rivales vencidos con K.O.)
- [x] Presentación "VS" antes de cada combate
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

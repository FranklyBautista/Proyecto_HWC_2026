# Chigüire: La Torre del Código · guía para agentes

- Juego de pelea 2D en **JavaScript, Phaser 3 y Vite**. Se ejecuta con `npm install` y `npm run dev`; `npm run build` debe compilar siempre.
- Todo el texto, los comentarios, los commits y la documentación van en **español**.
- Una spec de OpenSpec por función (`openspec/changes/`). Sin spec aprobada, no se cambian varios archivos.
- Reparto: código en `src/`; arte en `public/assets/`. No tocar los sprites ni sus JSON sin avisar al equipo de arte.
- Los colores y tamaños están en `src/config.js`; los personajes en `src/data/fighters.js`. No repetirlos en las escenas.
- La lógica de combate pura (alcance, daño) va en `src/systems/` sin depender de Phaser.
- No añadir dependencias sin preguntar.
- Commits con Conventional Commits en español. Ramas: `feature/*` -> `dev` -> `main`, todo por PR.

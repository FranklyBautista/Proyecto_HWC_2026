/**
 * Personajes del juego.
 * Cada uno usa su hoja de sprites (public/assets/sprites/<sprite>_spritesheet.png).
 * `skin` cambia el color encima del sprite (rotación de tono, brillo, resplandor).
 *
 * `behavior` es cómo pelea el rival (ver src/ai/): 'aggressive', 'defensive' o 'mixed'.
 */

export const PLAYER = {
  id: 'chiguire',
  sprite: 'capibara',
  name: 'CHIGÜIRE',
  title: 'Dev Senior',
  skin: { hue: 0 },
};

/** La torre, de abajo (índice 0) hacia arriba. El último es el jefe final. */
export const TOWER = [
  {
    id: 'mariposa',
    stage: 'piso1',
    sprite: 'mariposa',
    name: 'MARIPOSA BUG',
    title: 'Bug en producción',
    behavior: 'aggressive',
    skin: { hue: 0 },
  },
  {
    id: 'rata',
    stage: 'piso2',
    sprite: 'rata',
    name: 'RATA DE LOGS',
    title: 'Roe tus archivos',
    behavior: 'defensive',
    skin: { hue: 0 },
  },
  {
    id: 'perro',
    stage: 'piso3',
    sprite: 'perro_mecanico',
    name: 'PERRO ROOT',
    title: 'Guardián del servidor',
    behavior: 'mixed',
    skin: { hue: 0 },
  },
  {
    id: 'pajarito',
    stage: 'piso4',
    sprite: 'pajarito',
    name: 'PAJARITO.EXE',
    title: 'El jefe de la torre',
    boss: true,
    behavior: 'mixed',
    skin: { hue: 290, saturate: 0.2, brightness: 0.8, glow: 0xff2255 },
  },
];

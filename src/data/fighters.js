/**
 * Personajes del juego.
 * Solo hay 2 hojas de sprites (capibara y pajarito); los rivales se diferencian
 * con cambios de color (rotación de tono) para no depender de más arte.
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
    id: 'pio',
    stage: 'piso1',
    sprite: 'pajarito',
    name: 'PIO BECARIO',
    title: 'Junior sin café',
    skin: { hue: 0 },
  },
  {
    id: 'cardenal',
    stage: 'piso2',
    sprite: 'pajarito',
    name: 'CARDENAL SPAM',
    title: 'Rey del correo basura',
    skin: { hue: 145, saturate: 0.3 },
  },
  {
    id: 'loro',
    stage: 'piso3',
    sprite: 'pajarito',
    name: 'LORO OVERFLOW',
    title: 'Copia y pega sin leer',
    skin: { hue: 250, saturate: 0.2 },
  },
  {
    id: 'corrupto',
    stage: 'piso4',
    sprite: 'capibara',
    name: 'CHIGÜIRE.EXE',
    title: 'Versión corrupta',
    boss: true,
    skin: { hue: 200, brightness: 0.75, glow: 0xff2255 },
  },
];

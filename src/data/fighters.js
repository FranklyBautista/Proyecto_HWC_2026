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
    zone: 'PISO 1 · FRONTEND',
    sprite: 'mariposa',
    name: 'MARIPOSA BUG',
    title: 'Primer bug en producción',
    taunt: '"¡No fue un bug, es feature!"',
    accent: '#ff66aa',
    accentHex: 0xff66aa,
    behavior: 'aggressive',
    skin: { hue: 0 },
  },
  {
    id: 'rata',
    stage: 'piso2',
    zone: 'PISO 2 · BACKEND',
    sprite: 'rata',
    name: 'RATA DE CIRCUITOS',
    title: 'Cortocircuita tus placas',
    taunt: '"¿Seguro que hiciste backup?"',
    accent: '#2ecc71',
    accentHex: 0x2ecc71,
    behavior: 'defensive',
    skin: { hue: 0 },
  },
  {
    id: 'perro',
    stage: 'piso3',
    zone: 'PISO 3 · FIREWALL',
    sprite: 'perro_mecanico',
    name: 'PERRO FIREWALL',
    title: 'Guardián del puerto 443',
    taunt: '"Acceso denegado: solo root."',
    accent: '#f28c38',
    accentHex: 0xf28c38,
    behavior: 'mixed',
    skin: { hue: 0 },
  },
  {
    id: 'pajarito',
    stage: 'piso4',
    zone: 'CÚPULA · NÚCLEO MAIN',
    sprite: 'pajarito',
    name: 'PAJARITO.EXE',
    title: 'Admin en bucle infinito',
    taunt: '"¡Nadie toca mi rama main!"',
    accent: '#ff4466',
    accentHex: 0xff4466,
    boss: true,
    behavior: 'mixed',
    skin: { hue: 290, saturate: 0.2, brightness: 0.8, glow: 0xff2255 },
  },
];

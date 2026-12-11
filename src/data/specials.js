/**
 * Movimientos especiales de cada personaje, inspirados en los clásicos de los
 * juegos de pelea de arcade (bola de energía, gancho ascendente, patada giratoria,
 * patadas relámpago, electricidad, embestida cargada).
 *
 * Cada personaje tiene 2:
 *   - `projectile`: lanza su proyectil (animaciones `special` + `projectile` de su hoja).
 *   - `special2`: su especial propio (animación `special2` de `<sprite>_especiales.png`).
 *
 * Entradas en notación de teclado numérico, relativas a hacia dónde mira el luchador:
 *   7 8 9      4 = atrás, 6 = adelante, 2 = abajo, 8 = arriba, 5 = neutro
 *   4 5 6      3 = abajo-adelante, 1 = abajo-atrás
 *   1 2 3
 *
 * Datos de cuadros a 60 fps: `startup` (antes de que pegue), `active` (pega),
 * `recovery` (vulnerable al terminar). El daño es sobre una vida base de 100.
 */

/** Tipos de entrada que entiende `src/systems/motionInput.js`. */
export const MOTIONS = {
  qcf: { sequence: [2, 3, 6], notation: '↓↘→', name: 'cuarto de círculo adelante' },
  qcb: { sequence: [2, 1, 4], notation: '↓↙←', name: 'cuarto de círculo atrás' },
  dp: { sequence: [6, 2, 3], notation: '→↓↘', name: 'z adelante' },
  chargeBackForward: { charge: [1, 4, 7], release: 6, notation: '[←] →', name: 'cargar atrás, luego adelante' },
  mash: { notation: '×3', name: 'pulsar 3 veces rápido' },
};

/** Botones: ataques del jugador según `combate-basico`. */
export const BUTTONS = { punch: 'puño', kick: 'patada' };

export const SPECIALS = {
  capibara: [
    {
      id: 'hola_mundo',
      name: 'HOLA MUNDO',
      description: 'Lanza un </> que cruza la pantalla.',
      type: 'projectile',
      motion: 'qcf',
      button: 'punch',
      animation: 'special',
      projectile: { animation: 'projectile', speed: 6, lifetime: 120 },
      startup: 13, active: 1, recovery: 30,
      damage: 10, chip: 2,
    },
    {
      id: 'reinicio_ascendente',
      name: 'REINICIO ASCENDENTE',
      description: 'Gancho que sube; invencible al empezar. Ideal contra saltos.',
      type: 'rising',
      motion: 'dp',
      button: 'punch',
      animation: 'special2',
      rise: { velocityY: -11, forwardX: 2 },
      invulnerable: [1, 8],
      antiAir: true,
      startup: 4, active: 10, recovery: 28,
      damage: 14, chip: 2,
    },
  ],
  pajarito: [
    {
      id: 'engranaje_express',
      name: 'ENGRANAJE EXPRESS',
      description: 'Lanza un engranaje giratorio.',
      type: 'projectile',
      motion: 'qcf',
      button: 'punch',
      animation: 'special',
      projectile: { animation: 'projectile', speed: 7, lifetime: 110 },
      startup: 12, active: 1, recovery: 30,
      damage: 9, chip: 2,
    },
    {
      id: 'torbellino_industrial',
      name: 'TORBELLINO INDUSTRIAL',
      description: 'Patada giratoria que avanza por el aire y pasa por encima de los proyectiles bajos.',
      type: 'travel',
      motion: 'qcb',
      button: 'kick',
      animation: 'special2',
      travel: { speedX: 4, liftY: 14, durationFrames: 36 },
      hits: 3,
      startup: 8, active: 36, recovery: 18,
      damage: 12, chip: 3,
    },
  ],
  mariposa: [
    {
      id: 'proyeccion_hipnotica',
      name: 'PROYECCION HIPNOTICA',
      description: 'Lanza una onda hipnótica lenta que ocupa espacio.',
      type: 'projectile',
      motion: 'qcf',
      button: 'punch',
      animation: 'special',
      projectile: { animation: 'projectile', speed: 4, lifetime: 160 },
      startup: 14, active: 1, recovery: 28,
      damage: 9, chip: 2,
    },
    {
      id: 'aleteo_relampago',
      name: 'ALETEO RELAMPAGO',
      description: 'Ráfaga de patadas muy rápidas; se alarga si se sigue pulsando.',
      type: 'flurry',
      motion: 'mash',
      button: 'kick',
      animation: 'special2',
      hits: 5,
      hitEveryFrames: 5,
      startup: 6, active: 25, recovery: 16,
      damage: 13, chip: 3,
    },
  ],
  rata: [
    {
      id: 'chispa_de_ohm',
      name: 'CHISPA DE OHM',
      description: 'Lanza una chispa veloz.',
      type: 'projectile',
      motion: 'qcf',
      button: 'punch',
      animation: 'special',
      projectile: { animation: 'projectile', speed: 8, lifetime: 100 },
      startup: 12, active: 1, recovery: 32,
      damage: 9, chip: 2,
    },
    {
      id: 'cortocircuito',
      name: 'CORTOCIRCUITO',
      description: 'Se electrifica: daña a quien lo toque y gana tiempo para respirar.',
      type: 'aura',
      motion: 'mash',
      button: 'punch',
      animation: 'special2',
      aura: { radius: 70, durationFrames: 40 },
      hits: 4,
      hitEveryFrames: 10,
      startup: 5, active: 40, recovery: 14,
      damage: 12, chip: 4,
    },
  ],
  perro_mecanico: [
    {
      id: 'piston_cohete',
      name: 'PISTON COHETE',
      description: 'Dispara un pistón con turbo.',
      type: 'projectile',
      motion: 'qcf',
      button: 'punch',
      animation: 'special',
      projectile: { animation: 'projectile', speed: 7, lifetime: 110 },
      startup: 14, active: 1, recovery: 30,
      damage: 11, chip: 2,
    },
    {
      id: 'turbo_embestida',
      name: 'TURBO EMBESTIDA',
      description: 'Carga hacia atrás y sale disparado de un extremo a otro.',
      type: 'dash',
      motion: 'chargeBackForward',
      button: 'punch',
      animation: 'special2',
      travel: { speedX: 10, durationFrames: 24 },
      startup: 6, active: 24, recovery: 22,
      damage: 15, chip: 3,
    },
  ],
};

/** Especiales de un personaje por su sprite (`fighter.sprite`). */
export function specialsFor(sprite) {
  return SPECIALS[sprite] ?? [];
}

/** Texto de la entrada para mostrar en pantalla, p. ej. "↓↘→ + PUÑO". */
export function inputLabel(special) {
  const button = BUTTONS[special.button].toUpperCase();
  return special.motion === 'mash' ? `${button} ×3 RAPIDO` : `${MOTIONS[special.motion].notation} + ${button}`;
}

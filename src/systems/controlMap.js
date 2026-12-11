// Tabla de teclas y armado de la "intención" del jugador. Puro: sin Phaser.
// Los nombres son los de Phaser (addKeys / createCursorKeys).
// La tecla F queda reservada (sin usar).
export const KEYS = {
  left: 'LEFT',
  right: 'RIGHT',
  jump: 'UP',
  crouch: 'DOWN',
  block: 'D',
  attacks: {
    A: 'punch_light',
    S: 'punch_heavy',
    Z: 'kick_light',
    X: 'kick_heavy',
  },
};

/**
 * @param {Set<string>} down  teclas mantenidas ahora
 * @param {Set<string>} just  teclas que se acaban de pulsar en este frame
 * @returns {{left, right, jump, crouch, block, attack}}
 */
export function buildIntent(down, just) {
  // Un golpe por pulsación: solo cuenta lo recién pulsado.
  let attack = null;
  for (const [key, id] of Object.entries(KEYS.attacks)) if (just.has(key)) attack = id;
  return {
    left: down.has(KEYS.left),
    right: down.has(KEYS.right),
    jump: just.has(KEYS.jump),
    crouch: down.has(KEYS.crouch),
    block: down.has(KEYS.block),
    attack,
  };
}

/**
 * Lógica pura de power-ups (sin depender de Phaser).
 * Cualquier luchador (jugador o rival) puede recogerlos durante el combate.
 */

export const POWERUP_TYPES = {
  cafe: {
    id: 'cafe',
    label: 'CAFE +25',
    badge: '+25 HP',
    icon: '+',
    color: '#2ecc71',
    colorHex: 0x2ecc71,
    heal: 25,
    durationMs: 0,
  },
  turbo: {
    id: 'turbo',
    label: 'TURBO',
    badge: 'VEL x1.35',
    icon: '>>',
    color: '#5ad1e6',
    colorHex: 0x5ad1e6,
    speedFactor: 1.35,
    durationMs: 6000,
  },
  overclock: {
    id: 'overclock',
    label: 'OVERCLOCK',
    badge: 'DAÑO x1.5',
    icon: '!',
    color: '#f28c38',
    colorHex: 0xf28c38,
    damageFactor: 1.5,
    durationMs: 6000,
  },
};

export const POWERUP_IDS = Object.keys(POWERUP_TYPES);
export const POWERUP_SIZE = 34;
export const SPAWN_MIN_MS = 8500;
export const SPAWN_SPAN_MS = 3500;
export const PICKUP_LIFETIME_MS = 9000;

/** Elige un tipo de power-up al azar y devuelve su definición. */
export function pickPowerupType(rng = Math.random) {
  const idx = Math.min(POWERUP_IDS.length - 1, Math.floor(rng() * POWERUP_IDS.length));
  return POWERUP_TYPES[POWERUP_IDS[idx]];
}

/** Calcula el siguiente tiempo de aparición (ms). */
export function nextSpawnDelay(rng = Math.random) {
  return Math.round(SPAWN_MIN_MS + rng() * SPAWN_SPAN_MS);
}

/** Caja de colisión de un power-up centrado en (x, y). */
export function powerupBox(x, y, size = POWERUP_SIZE) {
  return { x: x - size / 2, y: y - size / 2, w: size, h: size };
}

/**
 * Aplica un power-up sobre un luchador.
 * - `cafe`: cura vida sin superar `maxHp`.
 * - `turbo` / `overclock`: activa o refresca el temporizador del buff en `fighter.buffs`.
 * Devuelve un resumen `{ type, healed, durationMs }`.
 */
export function applyPowerup(fighter, typeId) {
  const def = POWERUP_TYPES[typeId];
  if (!def || fighter.isKO) return null;

  let healed = 0;
  if (def.heal) {
    const before = fighter.hp;
    fighter.hp = Math.min(fighter.maxHp, fighter.hp + def.heal);
    healed = fighter.hp - before;
  }

  if (def.durationMs > 0) {
    fighter.buffs = fighter.buffs ?? {};
    fighter.buffs[def.id] = def.durationMs;
  }

  return { type: def, healed, durationMs: def.durationMs };
}

/**
 * Avanza los temporizadores de buffs de un luchador y devuelve sus multiplicadores efectivos.
 */
export function tickBuffs(fighter, dt) {
  const buffs = fighter.buffs ?? {};
  for (const id of Object.keys(buffs)) {
    buffs[id] -= dt;
    if (buffs[id] <= 0) delete buffs[id];
  }
  const speedBoost = buffs.turbo > 0 ? POWERUP_TYPES.turbo.speedFactor : 1;
  const damageBoost = buffs.overclock > 0 ? POWERUP_TYPES.overclock.damageFactor : 1;
  return { speedBoost, damageBoost, active: Object.keys(buffs) };
}

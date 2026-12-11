import { getDifficulty } from '../systems/difficulty.js';
import { ATTACK_RANGE } from './aggressive.js';

/**
 * Reflejos que se suman a cualquier cerebro (agresivo, defensivo o mixto):
 *
 *   - Guardia:   al ver empezar un golpe cerca, bloquea tras `reactionMs`
 *                (probabilidad `blockChance`).
 *   - Antiaéreo: si el rival salta cerca, lo recibe con un golpe fuerte
 *                (probabilidad `antiAirChance`, una vez por salto).
 *   - Castigo:   si el rival falla un golpe y se queda recuperando a tiro, le pega
 *                (probabilidad `punishChance`).
 *   - Errores:   cada reflejo puede fallar con `mistakeChance`.
 *
 * Si ningún reflejo actúa, decide el cerebro de siempre. Mismo contrato que un
 * cerebro: `(self, foe, dt) => intent`, sin modificar a nadie.
 */

export const BLOCK_RANGE = 260;
export const BLOCK_MS = 450;
/** Distancia a la que el antiaéreo alcanza a quien salta encima. */
export const ANTI_AIR_RANGE = 200;

export function withReflexes(brain, { level = 0, rng = Math.random, difficulty = getDifficulty(level), guard = true } = {}) {
  const { reactionMs, blockChance, punishChance = 0, antiAirChance = 0, mistakeChance = 0, heavyRatio = 0 } = difficulty;
  const roll = (chance) => rng() < chance && rng() >= mistakeChance;

  let reaction = -1; // ms hasta empezar a bloquear (-1 = no va a bloquear)
  let blockLeft = 0;
  let antiAirReady = false;
  let punishReady = false;
  let prev = { attack: false, jump: false, recover: false };

  return (self, foe, dt) => {
    if (foe.isKO || self.isKO) return {};
    const dist = Math.abs(foe.x - self.x);

    // Qué empezó a hacer el rival en este frame.
    const now = { attack: foe.state === 'attack', jump: foe.state === 'jump', recover: foe.state === 'recover' };
    if (guard && now.attack && !prev.attack && dist < BLOCK_RANGE && reaction < 0 && blockLeft <= 0 && roll(blockChance)) {
      reaction = reactionMs;
    }
    if (now.jump && !prev.jump) antiAirReady = roll(antiAirChance);
    if (!now.jump) antiAirReady = false;
    if (now.recover && !prev.recover) punishReady = roll(punishChance);
    if (!now.recover) punishReady = false;
    prev = now;

    if (reaction >= 0) {
      reaction -= dt;
      if (reaction < 0) blockLeft = BLOCK_MS;
    }
    if (blockLeft > 0) blockLeft -= dt;

    if (!self.free) return brain(self, foe, dt);

    if (blockLeft > 0) return { block: true };
    if (antiAirReady && dist < ANTI_AIR_RANGE) {
      antiAirReady = false;
      return { attack: 'punch_heavy' };
    }
    if (punishReady && dist <= ATTACK_RANGE) {
      punishReady = false;
      return { attack: rng() < heavyRatio ? 'kick_heavy' : 'punch_light' };
    }
    return brain(self, foe, dt);
  };
}

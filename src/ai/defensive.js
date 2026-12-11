import { getDifficulty } from '../systems/difficulty.js';
import { ATTACK_RANGE } from './aggressive.js';

/** Distancia que intenta mantener del chigüire (px). */
const KEEP_MIN = 200;
const KEEP_MAX = 300;
/** Solo reacciona a ataques que empiezan más cerca que esto (px). */
const BLOCK_RANGE = 260;
/** Cuánto mantiene el bloqueo (ms). */
const BLOCK_MS = 450;
const LIGHT_MOVES = ['punch_light', 'kick_light'];

/**
 * Cerebro defensivo: mantiene la distancia, bloquea cuando el chigüire ataca de cerca
 * y contraataca con un golpe ligero tras bloquear o cuando el chigüire se recupera.
 * De vez en cuando se acerca y lanza un golpe ligero por su cuenta.
 */
export function createDefensiveBrain({ level = 0, rng = Math.random, difficulty = getDifficulty(level) } = {}) {
  const { attackCooldown, reactionMs, blockChance } = difficulty;
  const pokeEvery = attackCooldown * 1.5;
  const light = () => LIGHT_MOVES[Math.floor(rng() * LIGHT_MOVES.length)];

  let pokeWait = pokeEvery;
  let reacting = false; // vio un ataque y espera `reactionMs` antes de bloquear
  let reaction = 0;
  let blockLeft = 0; // ms que le quedan de bloqueo
  let counter = false; // acaba de bloquear: toca contraatacar
  let foeWasAttacking = false;

  return (self, foe, dt) => {
    if (foe.isKO || self.isKO || !self.free) return {};

    const dx = foe.x - self.x;
    const dist = Math.abs(dx);
    const toward = dx > 0 ? 'right' : 'left';
    const away = dx > 0 ? 'left' : 'right';
    pokeWait -= dt;

    // Reloj del bloqueo: primero la reacción, luego el bloqueo, al terminar el contraataque.
    if (reacting) {
      reaction -= dt;
      if (reaction <= 0) {
        reacting = false;
        blockLeft = BLOCK_MS;
      }
    } else if (blockLeft > 0) {
      blockLeft -= dt;
      if (blockLeft <= 0) counter = true;
    }

    // Solo reacciona cuando el ataque EMPIEZA (no en cada frame del ataque).
    const foeAttacking = foe.state === 'attack';
    if (foeAttacking && !foeWasAttacking && dist < BLOCK_RANGE && !reacting && blockLeft <= 0) {
      if (rng() < blockChance) {
        reacting = true;
        reaction = reactionMs;
      }
    }
    foeWasAttacking = foeAttacking;

    if (blockLeft > 0) return { block: true };

    if (counter || (foe.state === 'recover' && dist <= ATTACK_RANGE)) {
      counter = false;
      pokeWait = pokeEvery;
      return { attack: light() };
    }

    // De vez en cuando se acerca a tiro y lanza un golpe ligero.
    if (pokeWait <= 0) {
      if (dist > ATTACK_RANGE) return { [toward]: true };
      pokeWait = pokeEvery;
      return { attack: light() };
    }

    // Mantiene la distancia.
    if (dist < KEEP_MIN) return { [away]: true };
    if (dist > KEEP_MAX) return { [toward]: true };
    return {};
  };
}

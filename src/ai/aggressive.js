import { AI_MOVES } from '../data/moves.js';
import { getDifficulty } from '../systems/difficulty.js';

/** Distancia (px) a la que el rival deja de acercarse y empieza a atacar. */
export const ATTACK_RANGE = 175;
/** Si el chigüire está más lejos que esto, el rival puede saltar hacia él. */
const JUMP_RANGE = 260;
/** Cada cuántos ms decide si salta (para no tirar los dados en cada frame). */
const JUMP_CHECK_MS = 800;
/**
 * Cerca del chigüire, mientras espera para atacar, a veces salta por encima de él
 * para caerle por la espalda (probabilidad = aggression × este factor).
 */
export const CROSS_UP_FACTOR = 0.35;

const isHeavy = (id) => id.endsWith('_heavy');

/** Elige un ataque por su "peso"; `heavyRatio` (0 a 1) es la probabilidad de que sea fuerte. */
function pickMove(rng, heavyRatio) {
  const pool = AI_MOVES.filter((m) => isHeavy(m.id) === rng() < heavyRatio);
  const moves = pool.length ? pool : AI_MOVES;
  const total = moves.reduce((sum, m) => sum + m.weight, 0);
  let roll = rng() * total;
  for (const m of moves) {
    roll -= m.weight;
    if (roll <= 0) return m.id;
  }
  return moves[0].id;
}

/**
 * Cerebro agresivo: se acerca al chigüire y ataca cuando termina su espera.
 * Tras atacar a veces se retira un momento; si lo ve lejos puede saltar hacia él, y si
 * está cerca, saltar por encima para caerle por la espalda.
 * Devuelve la misma "intención" que el teclado, así `Fighter` no sabe quién lo controla.
 *
 * `rng` es el azar (se cambia en las pruebas); `difficulty` permite fijar números a mano.
 */
export function createAggressiveBrain({ level = 0, rng = Math.random, difficulty = getDifficulty(level) } = {}) {
  const { attackCooldown, aggression, heavyRatio = 0.3 } = difficulty;
  let wait = 900; // pausa inicial, para que el jugador se prepare
  let jumpCheck = 0;
  let retreatPending = false; // acaba de atacar y debe decidir si se retira
  let retreat = 0; // ms que le quedan de retirada

  return (self, foe, dt) => {
    const intent = {};
    if (foe.isKO || self.isKO || !self.free) return intent;

    const dx = foe.x - self.x;
    const toward = dx > 0 ? 'right' : 'left';
    const away = dx > 0 ? 'left' : 'right';
    wait -= dt;
    jumpCheck -= dt;

    // Al volver a estar libre tras un ataque, decide si se retira (probabilidad 1 - aggression).
    if (retreatPending) {
      retreatPending = false;
      if (rng() < 1 - aggression) retreat = 400 + rng() * 300;
    }

    if (retreat > 0) {
      retreat -= dt;
      if (retreat > 0) {
        intent[away] = true;
        return intent;
      }
    }

    const dist = Math.abs(dx);
    if (dist > ATTACK_RANGE) {
      intent[toward] = true;
      if (dist > JUMP_RANGE && jumpCheck <= 0) {
        jumpCheck = JUMP_CHECK_MS;
        if (rng() < aggression) intent.jump = true;
      }
    } else if (wait <= 0) {
      intent.attack = pickMove(rng, heavyRatio);
      wait = attackCooldown * (0.7 + rng() * 0.6); // un poco de variación para no ser predecible
      retreatPending = true;
    } else if (jumpCheck <= 0) {
      // Esperando a tiro: a veces salta por encima para cambiar de lado.
      jumpCheck = JUMP_CHECK_MS;
      if (rng() < aggression * CROSS_UP_FACTOR) {
        intent.jump = true;
        intent[toward] = true;
      }
    }
    return intent;
  };
}

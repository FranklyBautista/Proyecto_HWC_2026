import { AI_MOVES } from '../data/moves.js';

/** Distancia (px) a la que el rival deja de acercarse y empieza a atacar. */
const ATTACK_RANGE = 175;

/** Espera (ms) entre ataques: baja en los pisos altos, hasta un mínimo. */
export const attackCooldown = (level) => Math.max(500, 2000 - level * 400);

/** Elige un ataque al azar, con más probabilidad para los de más "peso". */
function pickMove() {
  const total = AI_MOVES.reduce((sum, m) => sum + m.weight, 0);
  let roll = Math.random() * total;
  for (const m of AI_MOVES) {
    roll -= m.weight;
    if (roll <= 0) return m.id;
  }
  return AI_MOVES[0].id;
}

/**
 * Cerebro agresivo: camina hacia el chigüire y, al tenerlo cerca, ataca cada cierto tiempo.
 * Devuelve la misma "intención" que el teclado, así `Fighter` no sabe quién lo controla.
 */
export function createAggressiveBrain({ level = 0 } = {}) {
  const cooldown = attackCooldown(level);
  let wait = 900; // pausa inicial, para que el jugador se prepare

  return (self, foe, dt) => {
    const intent = {};
    if (foe.isKO || self.isKO || !self.free) return intent;

    const dx = foe.x - self.x;
    wait -= dt;
    if (Math.abs(dx) > ATTACK_RANGE) {
      intent.right = dx > 0;
      intent.left = dx < 0;
    } else if (wait <= 0) {
      intent.attack = pickMove();
      wait = cooldown * (0.7 + Math.random() * 0.6); // un poco de variación para no ser predecible
    }
    return intent;
  };
}

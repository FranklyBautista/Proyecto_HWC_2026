/**
 * Puntaje y partida (lógica pura, sin Phaser).
 *
 * Una partida (`run`) es `{ score, lives }`: empieza con START_LIVES vidas y 0
 * puntos; cada combate suma puntos y, si se pierde, cuesta una vida. Sin vidas,
 * game over. Las funciones no modifican la partida: devuelven una nueva.
 *
 * Ver openspec/changes/game-over-y-puntaje/design.md.
 */

export const START_LIVES = 3;

/** Puntos de cada concepto. */
export const POINTS = {
  perDamage: 10, // por punto de vida quitado al rival
  koPerFloor: 1000, // K.O. × (piso + 1)
  fullHealth: 1000, // × vida restante (0 a 1)
  perFastSecond: 20, // por segundo por debajo de FAST_SECONDS
  perfect: 2000, // ganar sin recibir daño
  perLifeLeft: 1000, // al completar la torre
};

/** Por debajo de estos segundos, ganar da puntos de rapidez. */
export const FAST_SECONDS = 60;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Puntos de un combate.
 *
 * @param {object} f
 * @param {number} f.level         piso (0 = primero)
 * @param {boolean} f.won          si el jugador ganó
 * @param {number} f.damageDealt   vida quitada al rival
 * @param {number} f.damageTaken   vida perdida por el jugador
 * @param {number} f.playerHpRatio vida restante del jugador (0 a 1)
 * @param {number} f.seconds       duración del combate
 * @param {boolean} [f.rematch]    piso ya vencido: no da puntos
 * @returns {{ items: {id: string, label: string, points: number}[], total: number, rematch: boolean }}
 */
export function scoreFight({ level, won, damageDealt, damageTaken, playerHpRatio, seconds, rematch = false }) {
  if (rematch) return { items: [], total: 0, rematch: true };

  const items = [
    { id: 'golpes', label: 'GOLPES', points: Math.round(Math.max(0, damageDealt) * POINTS.perDamage) },
  ];
  if (won) {
    items.push(
      { id: 'ko', label: 'K.O.', points: POINTS.koPerFloor * (level + 1) },
      { id: 'vida', label: 'VIDA', points: Math.round(clamp(playerHpRatio, 0, 1) * POINTS.fullHealth) },
      { id: 'rapidez', label: 'RAPIDEZ', points: Math.round(Math.max(0, FAST_SECONDS - Math.max(0, seconds)) * POINTS.perFastSecond) },
      { id: 'perfecto', label: 'PERFECTO', points: damageTaken <= 0 ? POINTS.perfect : 0 },
    );
  }
  const shown = items.filter((i) => i.points > 0);
  return { items: shown, total: shown.reduce((sum, i) => sum + i.points, 0), rematch: false };
}

/** Partida nueva. */
export function newRun() {
  return { score: 0, lives: START_LIVES };
}

/** Suma el combate a la partida; perder cuesta una vida. */
export function applyFight(run, fight, won) {
  return {
    score: run.score + fight.total,
    lives: won ? run.lives : Math.max(0, run.lives - 1),
  };
}

export function isGameOver(run) {
  return run.lives <= 0;
}

/** Bonus al completar la torre: puntos por cada vida que sobra. */
export function finalBonus(run) {
  return run.lives * POINTS.perLifeLeft;
}

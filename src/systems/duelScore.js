/**
 * Puntaje de un jugador en el duelo (lógica pura, sin Phaser).
 *   10 por cada golpe que acierta + el daño que causa + 100 si gana.
 */
export const POINTS_PER_HIT = 10;
export const WIN_BONUS = 100;

export function duelScore({ hits = 0, damage = 0, won = false } = {}) {
  return hits * POINTS_PER_HIT + Math.round(damage) + (won ? WIN_BONUS : 0);
}

/**
 * Quién ganó: 0 (jugador 1), 1 (jugador 2) o null si hay empate (los dos en KO).
 * Devuelve `undefined` mientras nadie esté en KO.
 */
export function duelWinner(p1IsKO, p2IsKO) {
  if (p1IsKO && p2IsKO) return null;
  if (p2IsKO) return 0;
  if (p1IsKO) return 1;
  return undefined;
}

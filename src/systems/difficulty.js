/**
 * Toda la dificultad del juego vive aquí. Es el único sitio que hay que cambiar
 * para ajustar la progresión: los cerebros y la escena solo leen estos valores.
 *
 * `level` va de 0 (primer piso) a 3 (jefe).
 *
 * - rivalHp:        vida del rival.
 * - attackCooldown: ms entre ataques (mínimo 500).
 * - reactionMs:     ms que tarda el rival defensivo en reaccionar (mínimo 120).
 * - blockChance:    probabilidad de bloquear un ataque (0 a 1).
 * - aggression:     tendencia a presionar y a saltar (0 a 1).
 */
export function getDifficulty(level) {
  return {
    rivalHp: 70 + 25 * level,
    attackCooldown: Math.max(500, 2000 - 400 * level),
    reactionMs: Math.max(120, 400 - 80 * level),
    blockChance: Math.min(0.9, 0.35 + 0.15 * level),
    aggression: Math.min(0.9, 0.3 + 0.2 * level),
  };
}

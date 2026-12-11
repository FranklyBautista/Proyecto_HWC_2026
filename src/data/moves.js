/**
 * Tabla de golpes. Ajustar cómo se siente el combate es editar estos números.
 *
 * - anim:      nombre de la animación en la hoja de sprites (`capibara_punch_light`...).
 * - damage:    vida que quita si acierta.
 * - hitSize:   tamaño de la zona que golpea, en píxeles de sprite (se escala con el personaje).
 *              Va centrada en el `hitPoint` que trae el JSON de cada sprite.
 * - hitstun:   milisegundos que el rival queda sin poder actuar.
 * - knockback: empujón al rival (px/s).
 * - recovery:  milisegundos que el atacante queda sin actuar al terminar la animación.
 *
 * El cuadro de la animación donde duele (`activeFrame`) y el punto de impacto
 * (`hitPoint`) NO están aquí: se leen del JSON del sprite, para que coincidan con el dibujo.
 */
export const MOVES = {
  punch_light: { anim: 'punch_light', damage: 6, hitSize: { w: 16, h: 22 }, hitstun: 260, knockback: 160, recovery: 60 },
  punch_heavy: { anim: 'punch_heavy', damage: 13, hitSize: { w: 20, h: 26 }, hitstun: 380, knockback: 300, recovery: 160 },
  kick_light: { anim: 'kick_light', damage: 8, hitSize: { w: 18, h: 22 }, hitstun: 290, knockback: 200, recovery: 90 },
  kick_heavy: { anim: 'kick_heavy', damage: 15, hitSize: { w: 22, h: 26 }, hitstun: 400, knockback: 340, recovery: 200 },
  special: { anim: 'special', projectile: true, speed: 390, damage: 11, hitSize: { w: 20, h: 20 }, hitstun: 300, knockback: 220, recovery: 220 },
};

/** Ataques que puede lanzar la IA, con su "peso" (más peso = más probable). */
export const AI_MOVES = [
  { id: 'punch_light', weight: 4 },
  { id: 'kick_light', weight: 3 },
  { id: 'punch_heavy', weight: 2 },
  { id: 'kick_heavy', weight: 1 },
];

/** Vida del chigüire. La del rival sale de `getDifficulty` (src/systems/difficulty.js). */
export const PLAYER_HP = 100;

/** Qué parte del daño pasa cuando el golpe se bloquea. */
export const BLOCK_FACTOR = 0.2;

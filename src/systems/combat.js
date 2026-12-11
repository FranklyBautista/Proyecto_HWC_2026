/**
 * Lógica pura del combate: cajas de golpe y de cuerpo, y daño.
 * No usa Phaser, así se puede probar con `npm test`.
 *
 * Todas las posiciones son de pantalla (píxeles). Una "caja" es un rectángulo
 * { x, y, w, h } con (x, y) en su esquina superior izquierda.
 * La posición de un luchador (x, y) es el punto entre sus pies, apoyado en el suelo.
 */

/** Medio ancho y alto del cuerpo, en píxeles de sprite (se multiplican por la escala). */
export const BODY_HALF_W = 24;
export const BODY_H = 72;
export const CROUCH_H = 46;

/** ¿Se tocan dos cajas? Si solo comparten el borde, NO cuenta como tocarse. */
export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** Caja del cuerpo de un luchador: donde puede recibir golpes. */
export function bodyBox(x, y, scale, crouching = false) {
  const h = (crouching ? CROUCH_H : BODY_H) * scale;
  const w = BODY_HALF_W * 2 * scale;
  return { x: x - w / 2, y: y - h, w, h };
}

/**
 * Caja del golpe: centrada en el `hitPoint` del sprite.
 * - hitPoint: { x, y } dentro del cuadro del sprite (viene de su JSON).
 * - origin:   { x, y } punto de los pies dentro del cuadro (también del JSON).
 * - facing:   1 si mira a la derecha, -1 si mira a la izquierda.
 */
export function attackBox(x, y, facing, hitPoint, origin, size, scale) {
  const cx = x + (hitPoint.x - origin.x) * scale * facing;
  const cy = y + (hitPoint.y - origin.y) * scale;
  const w = size.w * scale;
  const h = size.h * scale;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

/** Daño que recibe quien defiende. Bloqueado pasa solo una parte, pero nunca menos de 1. */
export function calcDamage(base, blocked, blockFactor = 0.2) {
  if (!blocked) return base;
  return Math.max(1, Math.round(base * blockFactor));
}

/** Vida después de recibir daño: nunca baja de 0. */
export function applyDamage(hp, damage) {
  return Math.max(0, hp - damage);
}

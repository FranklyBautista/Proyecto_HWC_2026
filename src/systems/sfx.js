import { AUDIO } from '../config.js';

/**
 * Reglas de los efectos de sonido, sin Phaser ni Web Audio (se prueban con `npm test`).
 * Quién suena qué; cómo suena está en src/data/sounds.js y src/audio.js.
 */

const isHeavy = (move) => move.damage >= AUDIO.heavyDamage;

/** Sonido de un golpe que toca: KO, bloqueo o impacto ligero/fuerte. */
export function hitSound(move, { blocked = false, ko = false } = {}) {
  if (ko) return 'ko';
  if (blocked) return 'block';
  return isHeavy(move) ? 'hit_heavy' : 'hit_light';
}

/** Sonido de lanzar un golpe (al aire). */
export function whooshSound(move) {
  return isHeavy(move) ? 'whoosh_heavy' : 'whoosh_light';
}

/** Paneo estéreo (-1 izquierda .. 1 derecha) según la posición `x` en una pantalla de ancho `width`. */
export function panFor(x, width, max = AUDIO.maxPan) {
  const p = (x / width) * 2 - 1;
  return Math.min(max, Math.max(-max, p));
}

/** Variación de tono al azar, en centésimas de semitono. `rng` devuelve 0..1. */
export function detune(rng = Math.random, cents = AUDIO.detuneCents) {
  return (rng() * 2 - 1) * cents;
}

/**
 * Evita que un mismo sonido se apile: devuelve `(id, nowMs) => boolean`,
 * falso si ese id sonó hace menos de `minGapMs`.
 */
export function createLimiter(minGapMs = AUDIO.minGapMs) {
  const last = new Map();
  return (id, now) => {
    const prev = last.get(id);
    if (prev !== undefined && now - prev < minGapMs) return false;
    last.set(id, now);
    return true;
  };
}

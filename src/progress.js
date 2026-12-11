import { TOWER } from './data/fighters.js';

/**
 * Avance del jugador por la torre.
 * Se guarda un solo número: el piso más alto abierto (0 = solo el primero).
 * Si el navegador no deja guardar (navegación privada, etc.) el juego sigue
 * funcionando y recuerda el avance mientras la página siga abierta.
 */

const KEY = 'chiguire-torre:avance';
const LAST = TOWER.length - 1;

let enMemoria = 0;

const limitar = (n) => Math.min(Math.max(n, 0), LAST);

/** Piso más alto abierto (0 a 3). */
export function getMaxLevel() {
  try {
    const raw = localStorage.getItem(KEY);
    const n = Number(raw);
    if (raw !== null && Number.isInteger(n)) return limitar(n);
  } catch {
    // Sin almacenamiento: usamos la memoria.
  }
  return enMemoria;
}

/** Fija el avance (también lo usa el atajo `?level=N` de desarrollo). */
export function setMaxLevel(level) {
  enMemoria = limitar(level);
  try {
    localStorage.setItem(KEY, String(enMemoria));
  } catch {
    // Se queda solo en memoria.
  }
}

/** Marca un piso como ganado y abre el siguiente (sin retroceder nunca el avance). */
export function winLevel(level) {
  if (level >= getMaxLevel()) setMaxLevel(level + 1);
}

/** Borra el avance: vuelve al primer piso. */
export function resetProgress() {
  setMaxLevel(0);
}

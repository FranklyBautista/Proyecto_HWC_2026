import { TOWER } from './data/fighters.js';
import { newRun, START_LIVES } from './systems/score.js';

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

// --- Partida: puntos y vidas (ver src/systems/score.js) ---------------------

const RUN_KEY = 'chiguire-torre:partida';
let runEnMemoria = newRun();

const runValida = (r) =>
  r && Number.isInteger(r.score) && r.score >= 0 && Number.isInteger(r.lives) && r.lives >= 0 && r.lives <= START_LIVES;

/** Partida en curso: `{ score, lives }`. */
export function getRun() {
  try {
    const r = JSON.parse(localStorage.getItem(RUN_KEY));
    if (runValida(r)) return { score: r.score, lives: r.lives };
  } catch {
    // Sin almacenamiento o dato roto: usamos la memoria.
  }
  return { ...runEnMemoria };
}

export function saveRun(run) {
  runEnMemoria = { score: run.score, lives: run.lives };
  try {
    localStorage.setItem(RUN_KEY, JSON.stringify(runEnMemoria));
  } catch {
    // Se queda solo en memoria.
  }
}

/** Borra el avance y la partida: primer piso, 3 vidas y 0 puntos. */
export function resetProgress() {
  setMaxLevel(0);
  saveRun(newRun());
}

/**
 * Partida nueva: borra el avance y la partida guardados, y lo que la sesión
 * recuerda en el `registry` de Phaser (piso elegido y derrotas por piso).
 */
export function newGame(registry) {
  resetProgress();
  registry.set('towerLevel', 0);
  registry.set('retries', {});
}

import { insertRecord, parseRecords, sanitizeName } from './systems/records.js';

/**
 * Tabla de récords guardada en el navegador: sigue ahí al cerrar y volver a abrir
 * el juego. Si el navegador no deja guardar (navegación privada, etc.), vive en
 * memoria mientras la página siga abierta.
 */

const KEY = 'chiguire-torre:records';
const NAME_KEY = 'chiguire-torre:iniciales';

let enMemoria = [];
let nombreEnMemoria = 'CHI';

/** Récords guardados, de mayor a menor. */
export function getRecords() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== null) return parseRecords(raw);
  } catch {
    // Sin almacenamiento: usamos la memoria.
  }
  return [...enMemoria];
}

/** Mejor puntaje guardado (0 si no hay). */
export function getBestScore() {
  return getRecords()[0]?.score ?? 0;
}

/**
 * Guarda un récord si entra en la tabla.
 * @returns {{ list: object[], rank: number }} la tabla nueva y la posición (-1 si no entró).
 */
export function addRecord({ name, score, floor, victory }) {
  const date = new Date().toISOString().slice(0, 10);
  const result = insertRecord(getRecords(), { name, score, floor, victory, date });
  if (result.rank >= 0) {
    enMemoria = result.list;
    try {
      localStorage.setItem(KEY, JSON.stringify(result.list));
    } catch {
      // Se queda solo en memoria.
    }
  }
  return result;
}

/** Últimas iniciales usadas (para proponerlas en el siguiente récord). */
export function getLastName() {
  try {
    const raw = localStorage.getItem(NAME_KEY);
    if (raw) return sanitizeName(raw);
  } catch {
    // Sin almacenamiento.
  }
  return sanitizeName(nombreEnMemoria);
}

export function setLastName(name) {
  nombreEnMemoria = sanitizeName(name);
  try {
    localStorage.setItem(NAME_KEY, nombreEnMemoria);
  } catch {
    // Se queda solo en memoria.
  }
}

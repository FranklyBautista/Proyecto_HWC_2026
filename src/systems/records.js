/**
 * Tabla de récords (lógica pura, sin Phaser ni almacenamiento).
 *
 * Un récord es `{ name, score, floor, victory, date }`. La tabla guarda como mucho
 * MAX_RECORDS, de mayor a menor puntaje; con empate, el más antiguo queda arriba.
 * Ver openspec/changes/records/design.md.
 */

export const MAX_RECORDS = 5;
export const NAME_LENGTH = 3;

/** Caracteres de las iniciales, en el orden en que se recorren con las flechas. */
export const NAME_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/** Iniciales en mayúsculas, solo A-Z y 0-9, rellenas con espacios hasta 3. */
export function sanitizeName(name) {
  const clean = String(name ?? '')
    .toUpperCase()
    .split('')
    .filter((c) => NAME_CHARS.includes(c))
    .join('')
    .slice(0, NAME_LENGTH);
  return clean.padEnd(NAME_LENGTH, ' ');
}

/** Siguiente (o anterior) carácter de las iniciales, dando la vuelta. Un espacio pasa a 'A'. */
export function cycleChar(char, step) {
  const i = NAME_CHARS.indexOf(char);
  if (i < 0) return NAME_CHARS[0];
  const n = NAME_CHARS.length;
  return NAME_CHARS[(((i + step) % n) + n) % n];
}

/** ¿Entra este puntaje en la tabla? */
export function qualifies(list, score) {
  if (!(score > 0)) return false;
  if (list.length < MAX_RECORDS) return true;
  return score > list[list.length - 1].score;
}

/**
 * Inserta un récord. No modifica `list`.
 * @returns {{ list: object[], rank: number }} `rank` es la posición (0 a 4) o -1 si no entró.
 */
export function insertRecord(list, entry) {
  if (!qualifies(list, entry.score)) return { list, rank: -1 };
  // Debajo de todos los que tengan igual o más puntos: con empate gana el más antiguo.
  let rank = list.findIndex((r) => r.score < entry.score);
  if (rank < 0) rank = list.length;
  const out = [...list.slice(0, rank), { ...entry, name: sanitizeName(entry.name) }, ...list.slice(rank)];
  return { list: out.slice(0, MAX_RECORDS), rank };
}

const isRecord = (r) =>
  r !== null && typeof r === 'object' && Number.isInteger(r.score) && r.score > 0 && typeof r.name === 'string';

/** Lee la tabla guardada (texto JSON). Descarta lo inválido; nunca lanza error. */
export function parseRecords(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  return data
    .filter(isRecord)
    .map((r) => ({
      name: sanitizeName(r.name),
      score: r.score,
      floor: Number.isInteger(r.floor) ? r.floor : 0,
      victory: r.victory === true,
      date: typeof r.date === 'string' ? r.date.slice(0, 10) : '',
    }))
    .sort((a, b) => b.score - a.score) // sort es estable: con empate se respeta el orden guardado
    .slice(0, MAX_RECORDS);
}

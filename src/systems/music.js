/**
 * Música (lógica pura, sin Phaser ni Web Audio): notas, patrones y tiempos.
 * El reproductor está en src/music.js y los temas en src/data/music.js.
 * Ver openspec/changes/musica/design.md.
 */

/** Pasos (semicorcheas) por pulso y por compás. */
export const STEPS_PER_BEAT = 4;
export const STEPS_PER_BAR = 16;

export const DRUMS = { k: 'kick', s: 'snare', h: 'hat' };

const NOTE_BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** 'A4' -> 69, 'C#4' -> 61, 'Bb3' -> 58. Lanza error si la nota no es válida. */
export function noteToMidi(name) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`Nota no válida: ${name}`);
  const accidental = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  return (Number(m[3]) + 1) * 12 + NOTE_BASE[m[1]] + accidental;
}

/** Frecuencia en Hz de una nota MIDI (La4 = 69 = 440 Hz). */
export function midiToFreq(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

/** Duración de un paso en segundos. `tempo` multiplica la velocidad (1.15 = 15 % más rápido). */
export function stepSeconds(bpm, tempo = 1) {
  return 60 / (bpm * tempo) / STEPS_PER_BEAT;
}

/**
 * Lee un patrón: una palabra por paso. Nota = empieza, `-` = alarga, `.` = silencio.
 * Con `drums`, las palabras son `k`, `s` o `h` (no se alargan).
 * @returns {{ length: number, events: {step: number, len: number, midi?: number, drum?: string}[] }}
 */
export function parsePattern(pattern, { drums = false } = {}) {
  const tokens = pattern.trim().split(/\s+/);
  const events = [];
  let current = null;
  tokens.forEach((t, step) => {
    if (t === '.') {
      current = null;
    } else if (t === '-') {
      if (current) current.len++;
    } else if (drums) {
      if (!DRUMS[t]) throw new Error(`Golpe de batería no válido: ${t}`);
      events.push({ step, len: 1, drum: DRUMS[t] });
      current = null;
    } else {
      current = { step, len: 1, midi: noteToMidi(t) };
      events.push(current);
    }
  });
  return { length: tokens.length, events };
}

/**
 * Arma un tema: lee los canales, comprueba que midan lo mismo en compases completos
 * y agrupa las notas por paso para el secuenciador.
 * @returns {{ id: string, bpm: number, length: number, steps: {voice: string, len: number, midi?: number, drum?: string}[][] }}
 */
export function buildTrack(id, { bpm, channels }) {
  if (!(bpm > 0)) throw new Error(`Tema ${id}: bpm no válido`);
  const parsed = channels.map((c) => ({ voice: c.voice, ...parsePattern(c.pattern, { drums: c.voice === 'drums' }) }));
  const length = parsed[0]?.length ?? 0;
  if (!length || length % STEPS_PER_BAR !== 0) throw new Error(`Tema ${id}: debe medir compases completos de ${STEPS_PER_BAR} pasos`);
  for (const c of parsed) {
    if (c.length !== length) throw new Error(`Tema ${id}: el canal ${c.voice} mide ${c.length} pasos y no ${length}`);
  }
  const steps = Array.from({ length }, () => []);
  for (const c of parsed) {
    for (const e of c.events) steps[e.step].push({ voice: c.voice, len: e.len, midi: e.midi, drum: e.drum });
  }
  return { id, bpm, length, steps };
}

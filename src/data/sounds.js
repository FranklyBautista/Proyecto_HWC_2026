/**
 * Catálogo de efectos de sonido. No hay archivos: cada sonido se sintetiza con
 * Web Audio (src/audio.js) a partir de su receta.
 *
 * Un sonido es una lista de capas que suenan a la vez (o con `delay`). Cada capa:
 * - type:     'square' | 'triangle' | 'sawtooth' | 'sine' | 'noise'
 * - freq:     tono inicial en Hz. En 'noise' es el centro del filtro paso banda.
 * - freqEnd:  tono final (barrido). Si falta, el tono no cambia.
 * - attack:   segundos hasta el volumen máximo.
 * - decay:    segundos desde el máximo hasta el silencio.
 * - gain:     volumen de la capa (0..1).
 * - delay:    segundos de espera antes de empezar (para jingles).
 * - q:        en 'noise', lo estrecho del filtro (más alto = más "silbido").
 *
 * `vary: true` = sonido de combate: cambia un poco de tono cada vez.
 * Ajustar cómo suena el juego es editar estos números.
 *
 * Los especiales (cuando se usen en el combate) tendrán aquí `special_*`.
 */

// Notas (Hz), para los jingles.
const C4 = 261.63, E4 = 329.63, G4 = 392.0;
const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5;

const HIT_HEAVY = [
  { type: 'noise', freq: 1200, freqEnd: 300, attack: 0.001, decay: 0.12, gain: 0.85, q: 0.8 },
  { type: 'sine', freq: 140, freqEnd: 45, attack: 0.001, decay: 0.18, gain: 0.9 },
  { type: 'square', freq: 90, freqEnd: 40, attack: 0.001, decay: 0.08, gain: 0.2 },
];

export const SOUNDS = {
  // --- Combate ---------------------------------------------------------------
  whoosh_light: {
    vary: true,
    layers: [{ type: 'noise', freq: 900, freqEnd: 2600, attack: 0.02, decay: 0.09, gain: 1, q: 1 }],
  },
  whoosh_heavy: {
    vary: true,
    layers: [{ type: 'noise', freq: 450, freqEnd: 1800, attack: 0.04, decay: 0.16, gain: 1, q: 0.8 }],
  },
  hit_light: {
    vary: true,
    layers: [
      { type: 'noise', freq: 1800, freqEnd: 600, attack: 0.001, decay: 0.07, gain: 0.7, q: 0.8 },
      { type: 'sine', freq: 190, freqEnd: 70, attack: 0.001, decay: 0.09, gain: 0.6 },
    ],
  },
  hit_heavy: { vary: true, layers: HIT_HEAVY },
  block: {
    vary: true,
    layers: [
      { type: 'square', freq: 1400, freqEnd: 1100, attack: 0.001, decay: 0.05, gain: 0.25 },
      { type: 'triangle', freq: 700, freqEnd: 650, attack: 0.001, decay: 0.09, gain: 0.35 },
      { type: 'noise', freq: 4000, attack: 0.001, decay: 0.03, gain: 0.3, q: 2 },
    ],
  },
  ko: {
    vary: true,
    layers: [
      ...HIT_HEAVY.map((l) => ({ ...l, gain: Math.min(1, l.gain * 1.1), decay: l.decay * 1.4 })),
      { type: 'sawtooth', freq: 320, freqEnd: 40, attack: 0.01, decay: 0.7, gain: 0.3, delay: 0.05 },
    ],
  },
  jump: {
    vary: true,
    layers: [{ type: 'square', freq: 260, freqEnd: 620, attack: 0.005, decay: 0.12, gain: 0.25 }],
  },
  land: {
    vary: true,
    layers: [
      { type: 'noise', freq: 400, freqEnd: 150, attack: 0.001, decay: 0.07, gain: 0.4, q: 0.7 },
      { type: 'sine', freq: 90, freqEnd: 50, attack: 0.001, decay: 0.08, gain: 0.45 },
    ],
  },
  round_start: {
    layers: [
      { type: 'square', freq: C5, attack: 0.005, decay: 0.12, gain: 0.25 },
      { type: 'square', freq: G5, attack: 0.005, decay: 0.28, gain: 0.25, delay: 0.14 },
    ],
  },
  enrage: {
    layers: [
      { type: 'sawtooth', freq: 70, freqEnd: 220, attack: 0.05, decay: 0.6, gain: 0.35 },
      { type: 'noise', freq: 300, freqEnd: 900, attack: 0.1, decay: 0.5, gain: 0.25, q: 0.8 },
    ],
  },
  win: {
    layers: [C5, E5, G5, C6].map((freq, i) => ({
      type: 'square', freq, attack: 0.005, decay: i === 3 ? 0.45 : 0.11, gain: 0.2, delay: i * 0.1,
    })),
  },
  lose: {
    layers: [
      { type: 'triangle', freq: G4, attack: 0.005, decay: 0.2, gain: 0.35 },
      { type: 'triangle', freq: E4, attack: 0.005, decay: 0.2, gain: 0.35, delay: 0.22 },
      { type: 'triangle', freq: C4, freqEnd: C4 * 0.94, attack: 0.005, decay: 0.7, gain: 0.35, delay: 0.44 },
    ],
  },

  // --- Menús -----------------------------------------------------------------
  ui_move: { layers: [{ type: 'square', freq: 880, attack: 0.002, decay: 0.04, gain: 0.15 }] },
  ui_confirm: {
    layers: [
      { type: 'square', freq: 660, attack: 0.002, decay: 0.06, gain: 0.2 },
      { type: 'square', freq: 990, attack: 0.002, decay: 0.12, gain: 0.2, delay: 0.06 },
    ],
  },
  ui_back: { layers: [{ type: 'square', freq: 520, freqEnd: 330, attack: 0.002, decay: 0.1, gain: 0.18 }] },
  versus_hit: {
    layers: [
      { type: 'noise', freq: 900, freqEnd: 200, attack: 0.001, decay: 0.25, gain: 0.6, q: 0.7 },
      { type: 'sine', freq: 110, freqEnd: 40, attack: 0.001, decay: 0.35, gain: 0.8 },
    ],
  },

  // --- Fin de partida (escena GameOver, llega con game-over-y-puntaje) --------
  gameover: {
    layers: [G4, E4, C4, G4 / 2].map((freq, i) => ({
      type: 'triangle', freq, attack: 0.005, decay: i === 3 ? 0.9 : 0.22, gain: 0.32, delay: i * 0.26,
    })),
  },
  tower_clear: {
    layers: [
      ...[C5, E5, G5, C6].map((freq, i) => ({ type: 'square', freq, attack: 0.005, decay: 0.1, gain: 0.18, delay: i * 0.09 })),
      ...[C5, E5, G5].map((freq) => ({ type: 'square', freq, attack: 0.01, decay: 1.0, gain: 0.12, delay: 0.42 })),
    ],
  },
};

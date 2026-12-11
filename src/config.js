export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;

export const FRAME_SIZE = 96;

export const FONT = '"Press Start 2P", monospace';

export const COLORS = {
  bg: '#0b1430',
  bgDeep: 0x070c1f,
  grid: 0x5ad1e6,
  cyan: '#5ad1e6',
  cyanHex: 0x5ad1e6,
  orange: '#f28c38',
  orangeHex: 0xf28c38,
  red: '#ff4466',
  redHex: 0xff4466,
  text: '#e6edf7',
  dim: '#5b6b8c',
  panel: 0x111c3d,
  panelBorder: 0x2a3b6b,
};

/** Efectos de sonido (ver src/audio.js y src/data/sounds.js). */
export const AUDIO = {
  volume: 0.5, // volumen general de los efectos (0..1)
  minGapMs: 40, // el mismo sonido no se repite antes de este tiempo
  detuneCents: 60, // variación de tono de los sonidos de combate (± centésimas de semitono)
  maxPan: 0.8, // paneo estéreo máximo (1 = un solo altavoz)
  heavyDamage: 12, // desde este daño, un golpe suena "fuerte"
  muteKey: 'm', // tecla para silenciar
  musicVolume: 0.22, // volumen de la música (0..1), por debajo de los efectos
  musicFadeMs: 450, // fundido al apagar la música
  bossEnragedTempo: 1.15, // el tema del jefe se acelera al enfurecer
};

/** Estilo base de texto pixel. */
export function textStyle(size, color = COLORS.text, extra = {}) {
  return { fontFamily: FONT, fontSize: `${size}px`, color, ...extra };
}

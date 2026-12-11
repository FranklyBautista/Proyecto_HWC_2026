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

/** Estilo base de texto pixel. */
export function textStyle(size, color = COLORS.text, extra = {}) {
  return { fontFamily: FONT, fontSize: `${size}px`, color, ...extra };
}

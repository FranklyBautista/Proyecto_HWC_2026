import { COLORS, textStyle } from './config.js';
import { PLAYER } from './data/fighters.js';
import { addFace } from './fx.js';
import { START_LIVES } from './systems/score.js';

/** Puntos con ceros a la izquierda, estilo arcade: 1200 -> "0001200". */
export const formatScore = (n) => String(Math.max(0, Math.round(n))).padStart(7, '0');

/**
 * Vidas como caritas del chigüire; las perdidas se ven apagadas.
 * `align` 'left' crece hacia la derecha desde x; 'center' se centra en x.
 */
export function addLives(scene, x, y, lives, { align = 'left', depth = 21, size = 22 } = {}) {
  const gap = size + 4;
  const x0 = align === 'center' ? x - ((START_LIVES - 1) * gap) / 2 : x + size / 2;
  return Array.from({ length: START_LIVES }, (_, i) => {
    const face = addFace(scene, x0 + i * gap, y, PLAYER, { scale: size / 48 }).setDepth(depth);
    if (i >= lives) face.setTintFill(0x24304f).setAlpha(0.7);
    return face;
  });
}

/** Texto "PUNTOS 0001200". */
export function addScore(scene, x, y, score, { originX = 0, size = 10, depth = 21 } = {}) {
  return scene.add
    .text(x, y, `PUNTOS ${formatScore(score)}`, textStyle(size, COLORS.orange, { stroke: '#000', strokeThickness: 4 }))
    .setOrigin(originX, 0.5)
    .setDepth(depth);
}

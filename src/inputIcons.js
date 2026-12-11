import Phaser from 'phaser';
import { COLORS, textStyle } from './config.js';
import { MOTIONS, BUTTONS } from './data/specials.js';

/** Ángulo (grados, y hacia abajo) de cada dirección numérica, mirando a la derecha. */
const ANGLE = { 6: 0, 3: 45, 2: 90, 1: 135, 4: 180, 7: 225, 8: 270, 9: 315 };
const SIZE = 14;

/** Dibuja una flecha de pixel art dentro de un cuadro de SIZE×SIZE con centro en (cx, cy). */
function drawArrow(g, cx, cy, dir, color) {
  const a = (ANGLE[dir] * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const tip = { x: cx + ux * 6, y: cy + uy * 6 };
  g.lineStyle(2, color, 1).lineBetween(cx - ux * 5, cy - uy * 5, tip.x, tip.y);
  const side = (s) => ({ x: tip.x - ux * 5 + -uy * 4 * s, y: tip.y - uy * 5 + ux * 4 * s });
  const l = side(1);
  const r = side(-1);
  g.fillStyle(color, 1).fillTriangle(tip.x + ux, tip.y + uy, l.x, l.y, r.x, r.y);
}

/**
 * Muestra la entrada de un especial con flechas dibujadas (la fuente pixel no
 * trae flechas), p. ej. [↓][↘][→] + PUÑO. Devuelve un contenedor centrado en (x, y).
 */
export function addInputLabel(scene, x, y, special, color = COLORS.cyan) {
  const hexColor = Phaser.Display.Color.HexStringToColor(color).color;
  const container = scene.add.container(x, y);
  const g = scene.add.graphics();
  container.add(g);
  let cursor = 0;
  const gap = 3;
  const button = BUTTONS[special.button].toUpperCase();

  const arrow = (dir, boxed = false) => {
    const cx = cursor + SIZE / 2;
    if (boxed) g.lineStyle(1, hexColor, 0.8).strokeRect(cursor - 2, -SIZE / 2 - 2, SIZE + 4, SIZE + 4);
    drawArrow(g, cx, 0, dir, hexColor);
    cursor += SIZE + gap + (boxed ? 4 : 0);
  };
  const text = (str) => {
    if (cursor > 0) cursor += 3;
    const t = scene.add.text(cursor, 0, str, textStyle(8, color)).setOrigin(0, 0.5);
    container.add(t);
    cursor += t.width + gap;
  };

  const motion = MOTIONS[special.motion];
  if (special.motion === 'mash') {
    text(`${button} x3 RAPIDO`);
  } else {
    if (special.motion === 'chargeBackForward') {
      arrow(4, true); // mantener atrás
      arrow(motion.release);
    } else {
      motion.sequence.forEach((d) => arrow(d));
    }
    text(`+ ${button}`);
  }

  // Centrar el contenido.
  const width = cursor - gap;
  container.list.forEach((child) => { child.x -= width / 2; });
  return container;
}

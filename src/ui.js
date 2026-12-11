import { COLORS, textStyle } from './config.js';

/**
 * Dibuja un panel pixel-art biselado con esquinas cortadas, sombra dura y
 * placas metálicas opcionales en las 4 esquinas. Coordenadas centradas en (cx, cy).
 */
export function drawBevelPanel(
  scene,
  cx,
  cy,
  w,
  h,
  {
    bg = 0x0b122a,
    bgAlpha = 0.96,
    border = COLORS.cyanHex,
    inner = 0x1a2c58,
    cornerMetal = false,
    depth = 0,
  } = {},
) {
  const x = Math.round(cx - w / 2);
  const y = Math.round(cy - h / 2);
  const g = scene.add.graphics().setDepth(depth);

  // Sombra dura desplazada
  g.fillStyle(0x040814, 0.78);
  g.fillRect(x + 3, y + 3, w, h);

  // Borde exterior con esquinas cortadas (4px)
  g.fillStyle(border, 1);
  g.fillRect(x + 4, y, w - 8, h);
  g.fillRect(x, y + 4, w, h - 8);
  g.fillRect(x + 2, y + 2, w - 4, h - 4);

  // Relleno interior
  g.fillStyle(bg, bgAlpha);
  g.fillRect(x + 4, y + 2, w - 8, h - 4);
  g.fillRect(x + 2, y + 4, w - 4, h - 8);

  // Bisel superior interior
  g.fillStyle(inner, 0.9);
  g.fillRect(x + 6, y + 3, w - 12, 2);

  if (cornerMetal) {
    const hi = 0x7aa2cc;
    const lo = 0x304870;
    const corners = [
      [x - 2, y - 2],
      [x + w - 10, y - 2],
      [x - 2, y + h - 10],
      [x + w - 10, y + h - 10],
    ];
    for (const [mx, my] of corners) {
      g.fillStyle(0x0c1428, 1).fillRect(mx - 1, my - 1, 14, 14);
      g.fillStyle(lo, 1).fillRect(mx, my, 12, 12);
      g.fillStyle(hi, 1).fillRect(mx + 2, my + 2, 8, 3);
    }
  }

  return g;
}

/**
 * Dibuja corchetes de mira [ ] en las 4 esquinas alrededor de una tarjeta seleccionada.
 */
export function drawTargetBrackets(scene, cx, cy, w, h, { color = 0xffdf6b, pad = 6, len = 12, depth = 5 } = {}) {
  const x0 = Math.round(cx - w / 2 - pad);
  const y0 = Math.round(cy - h / 2 - pad);
  const x1 = Math.round(cx + w / 2 + pad);
  const y1 = Math.round(cy + h / 2 + pad);
  const g = scene.add.graphics().setDepth(depth);
  g.lineStyle(3, color, 1);

  const corners = [
    [x0, y0, len, len],
    [x1, y0, -len, len],
    [x0, y1, len, -len],
    [x1, y1, -len, -len],
  ];
  for (const [bx, by, dx, dy] of corners) {
    g.lineBetween(bx, by, bx + dx, by);
    g.lineBetween(bx, by, bx, by + dy);
  }
  return g;
}

/**
 * Botón arcade biselado con estado activo (naranja brillante + cursor ▶) e inactivo (panel oscuro).
 */
export function addArcadeButton(
  scene,
  cx,
  cy,
  w,
  h,
  label,
  { active = false, fontSize = 12, depth = 5, onHover, onClick } = {},
) {
  const g = scene.add.graphics().setDepth(depth);
  const arrow = scene.add
    .text(cx - w / 2 + 18, cy, '>', textStyle(fontSize, '#ffffff', { stroke: '#3c1806', strokeThickness: 3 }))
    .setOrigin(0.5)
    .setDepth(depth + 1);
  const text = scene.add
    .text(cx + 6, cy, label, textStyle(fontSize, COLORS.text, { stroke: '#040a18', strokeThickness: 3 }))
    .setOrigin(0.5)
    .setDepth(depth + 1);

  const hit = scene.add
    .rectangle(cx, cy, w, h, 0x000000, 0)
    .setDepth(depth + 2)
    .setInteractive({ useHandCursor: true });
  if (onHover) hit.on('pointerover', onHover);
  if (onClick) hit.on('pointerdown', onClick);

  const paint = (isActive) => {
    const x = Math.round(cx - w / 2);
    const y = Math.round(cy - h / 2);
    g.clear();
    if (isActive) {
      g.fillStyle(0x3c1806, 0.9).fillRect(x + 2, y + 3, w, h);
      g.fillStyle(0xffd682, 1).fillRect(x + 2, y, w - 4, h);
      g.fillRect(x, y + 2, w, h - 4);
      g.fillStyle(COLORS.orangeHex, 1).fillRect(x + 2, y + 2, w - 4, h - 4);
      g.fillStyle(0xffb95f, 1).fillRect(x + 4, y + 3, w - 8, 4);
      g.fillStyle(0xb85814, 1).fillRect(x + 4, y + h - 5, w - 8, 3);
      text.setColor('#ffffff').setStroke('#3c1806', 3);
      arrow.setVisible(true);
    } else {
      g.fillStyle(COLORS.panelBorder, 1).fillRect(x + 2, y, w - 4, h);
      g.fillRect(x, y + 2, w, h - 4);
      g.fillStyle(COLORS.panel, 0.95).fillRect(x + 2, y + 2, w - 4, h - 4);
      g.fillStyle(0x1b2d5e, 1).fillRect(x + 4, y + 3, w - 8, 2);
      text.setColor(COLORS.text).setStroke('#040a18', 3);
      arrow.setVisible(false);
    }
  };

  paint(active);
  return { setActive: paint, arrow, text, hit };
}

/**
 * Tecla pixelada ("keycap") + etiqueta corta para barras de controles inferiores.
 */
export function addKeycap(scene, x, cy, keyLabel, caption, { depth = 12 } = {}) {
  const kw = Math.max(32, keyLabel.length * 9 + 14);
  const kh = 22;
  drawBevelPanel(scene, x + kw / 2, cy, kw, kh, {
    bg: 0x162240,
    border: 0x7aa2cc,
    inner: 0x355080,
    depth,
  });
  scene.add
    .text(x + kw / 2, cy, keyLabel, textStyle(8, COLORS.text))
    .setOrigin(0.5)
    .setDepth(depth + 1);
  scene.add
    .text(x + kw + 10, cy, caption, textStyle(8, '#96aacd'))
    .setOrigin(0, 0.5)
    .setDepth(depth + 1);
  return x + kw + 10 + caption.length * 8 + 16;
}

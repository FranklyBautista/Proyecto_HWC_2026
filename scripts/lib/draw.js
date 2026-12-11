/**
 * Operaciones de pixel art sobre `Img` (ver png.js): recortar cuadros, voltear,
 * mover, pegar con transparencia, teñir y dibujar efectos (líneas, arcos, rayos).
 */
import { Img } from './png.js';

export const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

export function blank(w, h) {
  return new Img(w, h);
}

export function clone(img) {
  return new Img(img.width, img.height, Buffer.from(img.data));
}

/** Recorta un rectángulo. */
export function crop(img, x, y, w, h) {
  const out = blank(w, h);
  for (let j = 0; j < h; j++) {
    img.data.copy(out.data, j * w * 4, ((y + j) * img.width + x) * 4, ((y + j) * img.width + x + w) * 4);
  }
  return out;
}

/** Mezcla un color RGBA sobre el pixel (x, y). */
export function blendPixel(img, x, y, r, g, b, a) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= img.width || y >= img.height || a <= 0) return;
  const i = (y * img.width + x) * 4;
  const d = img.data;
  const sa = Math.min(1, a / 255);
  const da = d[i + 3] / 255;
  const oa = sa + da * (1 - sa);
  if (oa === 0) return;
  d[i] = Math.round((r * sa + d[i] * da * (1 - sa)) / oa);
  d[i + 1] = Math.round((g * sa + d[i + 1] * da * (1 - sa)) / oa);
  d[i + 2] = Math.round((b * sa + d[i + 2] * da * (1 - sa)) / oa);
  d[i + 3] = Math.round(oa * 255);
}

/** Pega `src` sobre `dst` en (dx, dy) con opacidad `alpha`; `filter(x, y)` decide qué pixeles copiar. */
export function paste(dst, src, dx = 0, dy = 0, alpha = 1, filter = null) {
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      if (filter && !filter(x, y)) continue;
      const i = (y * src.width + x) * 4;
      const a = src.data[i + 3];
      if (a) blendPixel(dst, x + dx, y + dy, src.data[i], src.data[i + 1], src.data[i + 2], a * alpha);
    }
  }
  return dst;
}

/** Copia desplazada (lo que sale de la celda se pierde). */
export function shift(img, dx, dy) {
  return paste(blank(img.width, img.height), img, dx, dy);
}

/** Espejo horizontal; `pivot` mantiene ese x en su lugar (p. ej. el punto entre los pies). */
export function flipH(img, pivot = (img.width - 1) / 2) {
  const out = blank(img.width, img.height);
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4;
      if (!img.data[i + 3]) continue;
      const nx = Math.round(2 * pivot - x);
      if (nx < 0 || nx >= img.width) continue;
      img.data.copy(out.data, (y * img.width + nx) * 4, i, i + 4);
    }
  }
  return out;
}

/** Mezcla todos los pixeles visibles hacia un color (0 = nada, 1 = silueta). */
export function tint(img, color, amount) {
  const out = clone(img);
  const [r, g, b] = hex(color);
  for (let i = 0; i < out.data.length; i += 4) {
    if (!out.data[i + 3]) continue;
    out.data[i] += (r - out.data[i]) * amount;
    out.data[i + 1] += (g - out.data[i + 1]) * amount;
    out.data[i + 2] += (b - out.data[i + 2]) * amount;
  }
  return out;
}

/** Línea de 1 px (Bresenham) con grosor opcional. */
export function line(img, x0, y0, x1, y1, color, alpha = 255, thick = 1) {
  const [r, g, b] = hex(color);
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    for (let t = 0; t < thick; t++) blendPixel(img, x0 + (dy < -dx ? t : 0), y0 + (dy < -dx ? 0 : t), r, g, b, alpha);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

/** Arco de elipse entre dos ángulos (radianes); el color puede variar a lo largo con `colorAt(t)`. */
export function arc(img, cx, cy, rx, ry, a0, a1, colorAt, { thick = 1, alphaAt = () => 255 } = {}) {
  const steps = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.5);
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const a = a0 + (a1 - a0) * t;
    const [r, g, b] = hex(colorAt(t));
    for (let k = 0; k < thick; k++) {
      blendPixel(img, cx + Math.cos(a) * (rx - k), cy + Math.sin(a) * (ry - k), r, g, b, alphaAt(t));
    }
  }
}

/** Rayo en zigzag desde (x0, y0) hasta (x1, y1). */
export function bolt(img, x0, y0, x1, y1, color, rng, { segments = 5, jitter = 4, glow = null } = {}) {
  const pts = [[x0, y0]];
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    pts.push([x0 + (x1 - x0) * t + (rng() - 0.5) * 2 * jitter, y0 + (y1 - y0) * t + (rng() - 0.5) * 2 * jitter]);
  }
  pts.push([x1, y1]);
  for (let i = 1; i < pts.length; i++) {
    if (glow != null) line(img, pts[i - 1][0] + 1, pts[i - 1][1], pts[i][0] + 1, pts[i][1], glow, 140);
    line(img, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], color);
  }
}

/** Destello de 4 puntas. */
export function sparkle(img, x, y, size, color, alpha = 255) {
  line(img, x - size, y, x + size, y, color, alpha);
  line(img, x, y - size, x, y + size, color, alpha);
  blendPixel(img, x, y, 255, 255, 255, alpha);
}

/** Aleatoriedad repetible (mulberry32), para que el script genere siempre la misma imagen. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Caja que contiene los pixeles visibles. */
export function bbox(img) {
  let x0 = img.width, y0 = img.height, x1 = -1, y1 = -1;
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      if (img.data[(y * img.width + x) * 4 + 3]) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  return { x0, y0, x1, y1 };
}

/** Escala entera con vecino más cercano (para vistas previas). */
export function scaleUp(img, k) {
  const out = blank(img.width * k, img.height * k);
  for (let y = 0; y < out.height; y++) {
    for (let x = 0; x < out.width; x++) {
      img.data.copy(out.data, (y * out.width + x) * 4, (((y / k) | 0) * img.width + ((x / k) | 0)) * 4, (((y / k) | 0) * img.width + ((x / k) | 0)) * 4 + 4);
    }
  }
  return out;
}

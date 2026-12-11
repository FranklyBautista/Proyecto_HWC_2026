/**
 * Genera las hojas de sprites de los especiales nuevos: `npm run sprites:especiales`.
 *
 * Por cada personaje lee su hoja original (sin modificarla), combina sus cuadros
 * y les dibuja efectos para crear la animación `special2`. Escribe:
 *   public/assets/sprites/<personaje>_especiales.png   (96×96 por cuadro, 4 columnas)
 *   public/assets/sprites/<personaje>_especiales.json  (mismo formato que la hoja original)
 *
 * Opcional: `npm run sprites:especiales -- --preview <carpeta>` guarda una vista
 * ampliada para revisarla. El resultado es siempre el mismo (aleatoriedad con semilla).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPng, writePng } from './lib/png.js';
import { blank, crop, paste, shift, flipH, tint, line, arc, bolt, sparkle, seeded, scaleUp, blendPixel, hex } from './lib/draw.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SPRITES = path.join(ROOT, 'public/assets/sprites');
const F = 96;
const COLUMNS = 4;
const ORIGIN_X = 40; // punto entre los pies, igual que las hojas originales

/** Carga la hoja original y devuelve una función para sacar cuadros por animación. */
function loadCharacter(id) {
  const meta = JSON.parse(fs.readFileSync(path.join(SPRITES, `${id}_spritesheet.json`), 'utf8'));
  const sheet = readPng(path.join(SPRITES, `${id}_spritesheet.png`));
  return { meta, frame: (anim, i = 0) => crop(sheet, i * F, meta.animations[anim].row * F, F, F) };
}

const dots = (img, pts, color, alpha = 255) => {
  const [r, g, b] = hex(color);
  for (const [x, y] of pts) blendPixel(img, x, y, r, g, b, alpha);
};

/** Capibara · "Reinicio Ascendente": gancho que sube (antiaéreo). */
function capibara({ frame }) {
  const CYAN = 0x5ad1e6;
  const WHITE = 0xffffff;
  const swoosh = (img, cx, cy, rx, ry, alpha, thick) =>
    arc(img, cx, cy, rx, ry, Math.PI * 0.55, -Math.PI * 0.5, (t) => (t < 0.6 ? CYAN : WHITE), {
      thick,
      alphaAt: (t) => alpha * (0.3 + 0.7 * t),
    });

  const f0 = frame('crouch');
  sparkle(f0, 70, 62, 2, CYAN);

  const f1 = shift(frame('punch_heavy', 1), 0, -6);
  swoosh(f1, 60, 52, 14, 30, 200, 1);

  const f2 = shift(frame('jump', 1), 0, -2);
  swoosh(f2, 56, 46, 22, 42, 255, 2);
  sparkle(f2, 62, 6, 3, WHITE);
  dots(f2, [[80, 30], [82, 22], [78, 16], [84, 40], [76, 46]], CYAN);

  const f3 = shift(frame('jump', 2), 0, -6);
  swoosh(f3, 56, 50, 22, 40, 90, 1);
  return { frames: [f0, f1, f2, f3], fps: 14, loop: false };
}

/** Pajarito · "Torbellino Industrial": patada giratoria que avanza por el aire. */
function pajarito({ frame }) {
  const ORANGE = 0xf28c38;
  const WHITE = 0xffffff;
  const kick = shift(frame('kick_heavy', 2), 0, -12);
  const mirrored = flipH(kick, ORIGIN_X + 6);
  return {
    frames: [kick, mirrored, kick, mirrored].map((base, i) => {
      const img = blank(F, F);
      const front = i % 2 === 0;
      // Aro de viento alrededor de las piernas: la mitad de adelante brilla.
      arc(img, 44, 66, 40, 9, Math.PI, Math.PI * 2, () => WHITE, { alphaAt: () => (front ? 70 : 150) });
      paste(img, base);
      arc(img, 44, 66, 40, 9, 0, Math.PI, (t) => (t < 0.5 ? ORANGE : WHITE), { thick: 2, alphaAt: () => (front ? 230 : 110) });
      for (let k = 0; k < 3; k++) line(img, 2 + k * 3, 48 + k * 9 + (i % 2) * 3, 12 + k * 3, 48 + k * 9 + (i % 2) * 3, WHITE, 150);
      return img;
    }),
    fps: 16,
    loop: true,
  };
}

/** Mariposa · "Aleteo Relámpago": ráfaga de patadas muy rápidas. */
function mariposa({ frame }) {
  const PINK = 0xff7ab8;
  const WHITE = 0xffffff;
  const base = frame('kick_light', 1);
  const leg = (x, y) => x >= 54 && y >= 56;
  const ghost = tint(base, 0xff8fcf, 0.6);
  const offsets = [[-12, 4], [-7, 9], [-14, 2], [-4, 11]];
  return {
    frames: offsets.map(([a, b], i) => {
      const img = blank(F, F);
      paste(img, ghost, 2, a, 0.9, leg);
      paste(img, ghost, 1, b, 0.65, leg);
      paste(img, base);
      for (let k = 0; k < 3; k++) line(img, 84, 62 + k * 6 + (i % 2) * 3, 92, 60 + k * 6 + (i % 2) * 3, k === 1 ? WHITE : PINK, 200);
      return img;
    }),
    fps: 18,
    loop: true,
  };
}

/** Rata · "Cortocircuito": descarga eléctrica alrededor del cuerpo. */
function rata({ frame }) {
  const YELLOW = 0xffe14d;
  const CYAN = 0x7ff5ff;
  const base = frame('block');
  const lit = tint(base, 0xfff7b0, 0.4);
  return {
    frames: [0, 1, 2, 3].map((i) => {
      const rng = seeded(1000 + i);
      const img = paste(blank(F, F), i % 2 ? lit : base);
      const bolts = 7;
      for (let k = 0; k < bolts; k++) {
        const ang = (k / bolts) * Math.PI * 2 + rng() * 0.6;
        const r0 = 14 + rng() * 6;
        const r1 = 36 + rng() * 10;
        const cx = 46;
        const cy = 62;
        bolt(img, cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 * 0.9, cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1 * 0.9,
          (k + i) % 2 ? YELLOW : CYAN, rng, { segments: 4, jitter: 3, glow: 0xffffff });
      }
      for (let k = 0; k < 6; k++) sparkle(img, 10 + rng() * 76, 20 + rng() * 70, 1, YELLOW, 220);
      return img;
    }),
    fps: 14,
    loop: true,
  };
}

/** Perro mecánico · "Turbo Embestida": carga y sale disparado hacia adelante. */
function perro_mecanico({ frame }) {
  const FLAME = [0xffe14d, 0xffb030, 0xff7a2a, 0xe04a1a];
  const STEAM = 0xd8e0ea;
  const flame = (img, seed) => {
    const rng = seeded(seed);
    for (let y = 56; y <= 78; y += 2) {
      const len = 10 + rng() * 14;
      for (let k = 0; k < FLAME.length; k++) {
        const x0 = 22 - (len * k) / FLAME.length;
        line(img, x0, y, x0 - len / FLAME.length, y, FLAME[k], 230 - k * 40);
      }
    }
  };
  const ghostOf = (img) => tint(img, 0xa8d8ff, 0.8);

  const f0 = frame('crouch');
  for (const [x, y, r] of [[16, 52, 3], [10, 46, 2], [20, 44, 2]]) arc(f0, x, y, r, r, 0, Math.PI * 2, () => STEAM, { alphaAt: () => 200 });

  const dash = (pose, seed, ghosts) => {
    const base = frame('punch_heavy', pose);
    const img = blank(F, F);
    ghosts.forEach(([dx, a]) => paste(img, ghostOf(base), dx, 0, a));
    flame(img, seed);
    paste(img, base);
    for (let k = 0; k < 4; k++) line(img, 4, 30 + k * 12, 18 - k * 2, 30 + k * 12, 0xffffff, 120);
    return img;
  };
  return {
    frames: [f0, dash(2, 7, [[-18, 0.12], [-9, 0.28]]), dash(2, 8, [[-15, 0.14], [-7, 0.3]]), dash(3, 9, [[-8, 0.15]])],
    fps: 14,
    loop: false,
  };
}

/** Nombre de cada especial nuevo (también en src/data/specials.js). */
const BUILDERS = {
  capibara: { build: capibara, label: 'especial 2: Reinicio Ascendente (gancho que sube)' },
  pajarito: { build: pajarito, label: 'especial 2: Torbellino Industrial (patada giratoria)' },
  mariposa: { build: mariposa, label: 'especial 2: Aleteo Relámpago (ráfaga de patadas)' },
  rata: { build: rata, label: 'especial 2: Cortocircuito (descarga eléctrica)' },
  perro_mecanico: { build: perro_mecanico, label: 'especial 2: Turbo Embestida (embestida cargada)' },
};

function main() {
  const previewDir = process.argv.includes('--preview') ? process.argv[process.argv.indexOf('--preview') + 1] : null;
  const rows = [];

  for (const [id, { build, label }] of Object.entries(BUILDERS)) {
    const character = loadCharacter(id);
    const { frames, fps, loop } = build(character);
    const sheet = blank(F * COLUMNS, F);
    frames.forEach((f, i) => paste(sheet, f, i * F, 0));
    const pngName = `${id}_especiales.png`;
    writePng(path.join(SPRITES, pngName), sheet);

    const json = {
      character: id,
      image: pngName,
      frameWidth: F,
      frameHeight: F,
      columns: COLUMNS,
      facing: 'right',
      origin: character.meta.origin,
      generatedBy: 'scripts/generar-especiales.js (no editar a mano: regenerar)',
      animations: {
        special2: {
          row: 0,
          frames: frames.length,
          fps,
          loop,
          label,
          rects: frames.map((_, i) => ({ x: i * F, y: 0, w: F, h: F })),
        },
      },
    };
    fs.writeFileSync(path.join(SPRITES, `${id}_especiales.json`), `${JSON.stringify(json, null, 2)}\n`);
    rows.push(sheet);
    console.log(`✔ ${pngName} (${frames.length} cuadros, ${fps} fps${loop ? ', en bucle' : ''})`);
  }

  if (previewDir) {
    const preview = blank(F * COLUMNS, F * rows.length);
    for (let i = 0; i < preview.data.length; i += 4) preview.data.set([24, 28, 40, 255], i);
    rows.forEach((r, i) => paste(preview, r, 0, i * F));
    const file = path.join(previewDir, 'especiales_preview.png');
    writePng(file, scaleUp(preview, 3));
    console.log(`Vista previa: ${file}`);
  }
}

main();

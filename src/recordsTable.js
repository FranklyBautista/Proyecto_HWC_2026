import Phaser from 'phaser';
import { COLORS, textStyle } from './config.js';
import { TOWER } from './data/fighters.js';
import { formatScore } from './hud.js';
import { MAX_RECORDS, NAME_LENGTH, NAME_CHARS, cycleChar, sanitizeName } from './systems/records.js';
import { holdMuteKey, playSfx } from './audio.js';

const ROW_H = 22;
const outline = { stroke: '#000', strokeThickness: 4 };

/** Piso donde terminó la partida, en corto: "N2", "JEFE" o "FIN" (torre completada). */
const floorLabel = (r) => (r.victory ? 'FIN' : TOWER[r.floor]?.boss ? 'JEFE' : `N${r.floor + 1}`);

/**
 * Tabla de récords centrada en `x`, empezando en `y`. `highlight` es la fila a
 * resaltar (el récord recién hecho) o -1. Devuelve un container.
 */
export function addRecordsTable(scene, x, y, list, { highlight = -1, depth = 5 } = {}) {
  const c = scene.add.container(0, 0).setDepth(depth);
  const cols = { rank: x - 170, name: x - 120, score: x + 60, floor: x + 170 };
  const header = textStyle(8, COLORS.dim);
  c.add([
    scene.add.text(cols.rank, y, '#', header).setOrigin(0, 0.5),
    scene.add.text(cols.name, y, 'NOMBRE', header).setOrigin(0, 0.5),
    scene.add.text(cols.score, y, 'PUNTOS', header).setOrigin(0.5),
    scene.add.text(cols.floor, y, 'PISO', header).setOrigin(1, 0.5),
  ]);

  for (let i = 0; i < MAX_RECORDS; i++) {
    const r = list[i];
    const rowY = y + 24 + i * ROW_H;
    const mine = i === highlight;
    const color = mine ? COLORS.orange : i === 0 ? COLORS.cyan : COLORS.text;
    const style = textStyle(12, r ? color : COLORS.dim, outline);
    if (mine) {
      const bar = scene.add.rectangle(x, rowY, 380, ROW_H - 2, COLORS.orangeHex, 0.18).setStrokeStyle(1, COLORS.orangeHex, 0.8);
      c.add(bar);
      scene.tweens.add({ targets: bar, alpha: 0.4, duration: 450, yoyo: true, repeat: -1 });
    }
    c.add([
      scene.add.text(cols.rank, rowY, `${i + 1}.`, style).setOrigin(0, 0.5),
      scene.add.text(cols.name, rowY, r ? r.name : '---', style).setOrigin(0, 0.5),
      scene.add.text(cols.score, rowY, r ? formatScore(r.score) : '-------', style).setOrigin(0.5),
      scene.add.text(cols.floor, rowY, r ? floorLabel(r) : '--', style).setOrigin(1, 0.5),
    ]);
  }
  return c;
}

/**
 * Editor de iniciales estilo arcade, centrado en (x, y).
 * Letras o números escriben y avanzan; ↑↓ cambian la letra; ←→ mueven;
 * Retroceso vuelve; Enter confirma y llama a `onDone(nombre)`.
 */
export function addNameEntry(scene, x, y, initial, onDone) {
  const chars = sanitizeName(initial).split('').map((ch) => (ch === ' ' ? 'A' : ch));
  let pos = 0;
  let done = false;
  const c = scene.add.container(0, 0).setDepth(6);

  c.add(scene.add.text(x, y - 34, '¡NUEVO RECORD! ESCRIBE TUS INICIALES', textStyle(10, COLORS.orange, outline)).setOrigin(0.5));
  const boxes = chars.map((_, i) => {
    const bx = x + (i - (NAME_LENGTH - 1) / 2) * 44;
    const box = scene.add.rectangle(bx, y + 4, 36, 40, COLORS.panel, 0.95).setStrokeStyle(2, COLORS.panelBorder);
    const letter = scene.add.text(bx, y + 4, '', textStyle(20, COLORS.text, outline)).setOrigin(0.5);
    c.add([box, letter]);
    return { box, letter };
  });
  c.add(scene.add.text(x, y + 44, 'ESCRIBE O USA LAS FLECHAS · ENTER: CONFIRMAR', textStyle(8, COLORS.dim)).setOrigin(0.5));

  let blinkTween = null; // parpadeo de la casilla activa
  const render = () => {
    boxes.forEach(({ box, letter }, i) => {
      letter.setText(chars[i]).setAlpha(1);
      box.setStrokeStyle(2, i === pos ? COLORS.cyanHex : COLORS.panelBorder);
    });
    blinkTween?.stop();
    blinkTween = scene.tweens.add({ targets: boxes[pos].letter, alpha: 0.3, duration: 300, yoyo: true, repeat: -1 });
  };

  const move = (step) => {
    pos = Phaser.Math.Clamp(pos + step, 0, NAME_LENGTH - 1);
    render();
  };
  const finish = () => {
    if (done) return;
    done = true;
    window.removeEventListener('keydown', onKey);
    releaseMute();
    playSfx(scene, 'ui_confirm');
    blinkTween?.stop();
    const name = chars.join('');
    boxes.forEach(({ box, letter }) => {
      letter.setAlpha(1).setColor(COLORS.orange);
      box.setStrokeStyle(2, COLORS.orangeHex);
    });
    scene.time.delayedCall(350, () => {
      c.destroy();
      onDone(name);
    });
  };

  const onKey = (e) => {
    if (done || e.repeat) return;
    const k = e.key;
    if (k === 'Enter') return finish();
    if (k === 'ArrowUp' || k === 'ArrowDown') {
      chars[pos] = cycleChar(chars[pos], k === 'ArrowUp' ? +1 : -1);
      return render();
    }
    if (k === 'ArrowLeft' || k === 'Backspace') return move(-1);
    if (k === 'ArrowRight') return move(+1);
    // Letras y números se escriben (todas: las de pelear no son controles aquí).
    const ch = k.length === 1 ? k.toUpperCase() : '';
    if (NAME_CHARS.includes(ch)) {
      chars[pos] = ch;
      if (pos < NAME_LENGTH - 1) move(+1);
      else render();
    }
  };

  // Teclado del navegador, no el de Phaser: al escribir rápido (varias teclas en un
  // mismo cuadro) la cola de Phaser puede repetir eventos y duplicar letras.
  // Mientras se escribe, la M es una letra y no silencia el juego.
  const releaseMute = holdMuteKey();
  window.addEventListener('keydown', onKey);
  scene.events.once('shutdown', () => {
    window.removeEventListener('keydown', onKey);
    releaseMute();
  });
  render();
  return c;
}

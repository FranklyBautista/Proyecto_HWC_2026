import Phaser from 'phaser';
import { playMusic } from '../music.js';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, textStyle } from '../config.js';
import { PLAYER, TOWER } from '../data/fighters.js';
import { addFighter, addFace } from '../fx.js';
import { onAnyInput, blink } from '../input.js';
import { createBackdrop } from '../backdrop.js';
import { getMaxLevel, getRun } from '../progress.js';
import { addLives, addScore } from '../hud.js';
import { playSfx } from '../audio.js';

const CX = GAME_WIDTH / 2;
const CARD_W = 300;
const CARD_H = 86;
const CARD_GAP = 12;
const TOWER_BOTTOM = 460;
const FLOOR = 410;

/** Centro vertical de la tarjeta del nivel `i` (0 = abajo). */
const cardY = (i) => TOWER_BOTTOM - CARD_H / 2 - i * (CARD_H + CARD_GAP);

export class TowerScene extends Phaser.Scene {
  constructor() {
    super('Tower');
  }

  create({ quick = false } = {}) {
    playMusic(this, 'menu');
    // La escena se reutiliza entre visitas: hay que reiniciar este indicador al entrar.
    this.leaving = false;
    this.updateBackdrop = createBackdrop(this, { rainAlpha: 0.1 });
    // Al cambiar de piso la escena se reinicia "rápido", sin el fundido de entrada.
    this.cameras.main.fadeIn(quick ? 1 : 350, 0, 0, 0);

    // `maxLevel` es el piso más alto abierto; `level`, el piso elegido (nunca más alto que `maxLevel`).
    const maxLevel = getMaxLevel();
    const level = Phaser.Math.Clamp(this.registry.get('towerLevel') ?? 0, 0, maxLevel);
    const rival = TOWER[level];

    this.drawTower(maxLevel);
    TOWER.forEach((f, i) => this.drawCard(f, i, level, maxLevel));

    // Protagonista (izquierda) contra el rival actual (derecha).
    this.drawSide(160, PLAYER, 'TU', COLORS.cyan, false);
    this.drawSide(800, rival, rival.boss ? 'JEFE FINAL' : `PISO ${level + 1}`, rival.accent ?? COLORS.orange, true);

    this.drawClimber(level);

    // Partida en curso: vidas y puntos, bajo "TU".
    const run = getRun();
    addLives(this, 160, 76, run.lives, { align: 'center', size: 24 });
    addScore(this, 160, 106, run.score, { originX: 0.5, size: 8 });

    const prompt = this.add
      .text(CX, 497, 'PRESIONA CUALQUIER BOTON PARA PELEAR', textStyle(12, COLORS.text, { stroke: '#000', strokeThickness: 4 }))
      .setOrigin(0.5);
    blink(this, prompt);
    const hint = maxLevel > 0 ? 'FLECHAS: ELEGIR PISO · ESC: VOLVER AL INICIO' : 'ESC: VOLVER AL INICIO';
    this.add.text(CX, 524, hint, textStyle(8, COLORS.dim)).setOrigin(0.5);

    this.input.keyboard.once('keydown-ESC', () => this.goTo('Title'));
    // Flecha arriba sube de piso, flecha abajo baja (también W y S), solo entre los abiertos.
    for (const key of ['UP', 'W']) this.input.keyboard.on(`keydown-${key}`, () => this.choose(level, +1, maxLevel));
    for (const key of ['DOWN', 'S']) this.input.keyboard.on(`keydown-${key}`, () => this.choose(level, -1, maxLevel));
    // Las teclas de elegir piso no cuentan como "cualquier botón" para pelear.
    onAnyInput(this, () => this.goTo('Versus', { level }), {
      delay: 900,
      ignore: ['Escape', 'ArrowUp', 'ArrowDown', 'w', 'W', 's', 'S'],
    });
  }

  /** Cambia el piso elegido (solo hasta el más alto abierto) y vuelve a dibujar la torre. */
  choose(level, step, maxLevel) {
    const next = Phaser.Math.Clamp(level + step, 0, maxLevel);
    if (next === level || this.leaving) return;
    playSfx(this, 'ui_move');
    this.registry.set('towerLevel', next);
    this.scene.restart({ quick: true });
  }

  drawTower(maxLevel = 0) {
    const left = CX - CARD_W / 2 - 18;
    const right = CX + CARD_W / 2 + 6;
    const top = cardY(TOWER.length - 1) - CARD_H / 2 - 14;
    const g = this.add.graphics();

    // Pilares de ladrillo.
    for (const x of [left, right]) {
      g.fillStyle(0x1b2a55, 1).fillRect(x, top, 12, TOWER_BOTTOM - top + 8);
      g.lineStyle(1, 0x0b1430, 1);
      for (let y = top; y < TOWER_BOTTOM + 8; y += 10) g.lineBetween(x, y, x + 12, y);
    }
    // Riel de energía cian en el pilar izquierdo que sube hasta el piso alcanzado.
    const reachedY = cardY(Math.min(maxLevel, TOWER.length - 1));
    g.fillStyle(COLORS.cyanHex, 0.85).fillRect(left + 4, reachedY, 4, TOWER_BOTTOM - reachedY + 6);

    // Almenas superiores y base.
    g.fillStyle(0x1b2a55, 1).fillRect(left, top - 6, right - left + 12, 8);
    for (let x = left; x <= right; x += 24) g.fillRect(x, top - 16, 12, 10);
    g.fillStyle(0x24366b, 1).fillRect(left - 10, TOWER_BOTTOM + 8, right - left + 32, 10);
  }

  /**
   * Tarjeta de un piso. Tres estados según el avance:
   * vencido (i < maxLevel), abierto (i === maxLevel) o bloqueado (i > maxLevel).
   * `level` es el piso elegido (el que tiene el marco que late).
   */
  drawCard(fighter, i, level, maxLevel) {
    const y = cardY(i);
    const x0 = CX - CARD_W / 2;
    const defeated = i < maxLevel;
    const locked = i > maxLevel;
    const current = i === level;
    const accentHex = fighter.accentHex ?? COLORS.cyanHex;
    const accent = fighter.accent ?? COLORS.cyan;
    const borderColor = locked ? COLORS.panelBorder : current ? accentHex : fighter.boss ? COLORS.redHex : COLORS.panelBorder;

    const card = this.add.container(0, 0);
    const bg = this.add.rectangle(CX, y, CARD_W, CARD_H, COLORS.panel, 0.95).setStrokeStyle(2, borderColor);
    const faceBg = this.add.rectangle(x0 + 46, y, 76, CARD_H - 12, 0x070c1f).setStrokeStyle(1, borderColor, 0.6);
    const face = addFace(this, x0 + 46, y + 2, fighter, { scale: 1.55, flip: true });
    // Bloqueado: el retrato se ve como una silueta negra, sin revelar al rival.
    if (locked) face.setTintFill(0x000000);
    const label = this.add.text(
      x0 + 96, y - 26,
      fighter.zone ?? (fighter.boss ? 'JEFE FINAL' : `NIVEL ${i + 1}`),
      textStyle(8, locked ? COLORS.dim : accent),
    );
    const name = this.add.text(x0 + 96, y - 8, locked ? '???' : fighter.name, textStyle(10, locked ? COLORS.dim : COLORS.text));
    const title = this.add.text(x0 + 96, y + 14, locked ? 'BLOQUEADO' : fighter.title, textStyle(8, locked ? COLORS.dim : COLORS.cyan));
    card.add([bg, faceBg, face, label, name, title]);

    if (locked) {
      card.setAlpha(0.7);
      this.drawPadlock(CX + 118, y + 2);
    } else {
      if (defeated) {
        this.add
          .text(CX + 124, y + 4, 'K.O.', textStyle(16, COLORS.red, { stroke: '#000', strokeThickness: 4 }))
          .setOrigin(0.5)
          .setAngle(-14);
      }
      card.setAlpha(current ? 1 : defeated ? 0.45 : 0.75);
    }

    if (current) {
      // Marco que late alrededor del combate actual.
      const glow = this.add.rectangle(CX, y, CARD_W + 10, CARD_H + 10).setStrokeStyle(3, accentHex);
      this.tweens.add({ targets: glow, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });
    }
  }

  /** Candado dibujado con formas simples, centrado en (x, y). */
  drawPadlock(x, y) {
    const color = 0x8fa3d6;
    const g = this.add.graphics();
    g.lineStyle(4, color, 1).beginPath().arc(x, y - 4, 8, Math.PI, 0, false).strokePath();
    g.fillStyle(color, 1).fillRect(x - 12, y - 4, 24, 18);
    g.fillStyle(0x070c1f, 1).fillRect(x - 2, y + 2, 4, 7);
  }

  drawSide(x, fighter, tag, tagColor, flip) {
    this.add.ellipse(x, FLOOR, 150, 20, 0x000000, 0.45);
    const scale = fighter.boss ? 3.3 : 2.8;
    addFighter(this, x, FLOOR, fighter, { scale, flip });
    this.add.text(x, 46, tag, textStyle(12, tagColor, { stroke: '#000', strokeThickness: 4 })).setOrigin(0.5);
    this.add.text(x, FLOOR + 26, fighter.name, textStyle(12, COLORS.text, { stroke: '#000', strokeThickness: 4 })).setOrigin(0.5);
    this.add.text(x, FLOOR + 46, fighter.title, textStyle(8, COLORS.dim)).setOrigin(0.5);
  }

  /** Retrato del chigüire que "escala" la torre hasta el combate actual. */
  drawClimber(level) {
    const x = CX - CARD_W / 2 - 52;
    const marker = this.add.container(x, TOWER_BOTTOM + 40);
    const frame = this.add.rectangle(0, 0, 50, 46, 0x070c1f).setStrokeStyle(2, COLORS.cyanHex);
    const face = addFace(this, 0, 2, PLAYER, { scale: 1 });
    const arrow = this.add.text(30, 0, '>', textStyle(12, COLORS.cyan)).setOrigin(0, 0.5);
    marker.add([frame, face, arrow]);

    this.tweens.add({
      targets: marker,
      y: cardY(level),
      duration: 700 + level * 250,
      ease: 'Cubic.Out',
      delay: 250,
      onComplete: () => this.tweens.add({ targets: arrow, x: 36, duration: 300, yoyo: true, repeat: -1 }),
    });
  }

  goTo(key, data) {
    if (this.leaving) return;
    this.leaving = true;
    // Esc vuelve al inicio; cualquier otra salida es elegir piso.
    playSfx(this, key === 'Title' ? 'ui_back' : 'ui_confirm');
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key, data));
  }

  update(_t, delta) {
    this.updateBackdrop(delta);
  }
}

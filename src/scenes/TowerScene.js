import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, textStyle } from '../config.js';
import { PLAYER, TOWER } from '../data/fighters.js';
import { addFighter, addFace } from '../fx.js';
import { onAnyInput, blink } from '../input.js';
import { createBackdrop } from '../backdrop.js';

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

  create() {
    this.updateBackdrop = createBackdrop(this, { rainAlpha: 0.1 });
    this.cameras.main.fadeIn(350, 0, 0, 0);

    const level = Phaser.Math.Clamp(this.registry.get('towerLevel') ?? 0, 0, TOWER.length - 1);
    const rival = TOWER[level];

    this.drawTower();
    TOWER.forEach((f, i) => this.drawCard(f, i, level));

    // Protagonista (izquierda) contra el rival actual (derecha).
    this.drawSide(160, PLAYER, 'TU', COLORS.cyan, false);
    this.drawSide(800, rival, rival.boss ? 'JEFE FINAL' : `RIVAL ${level + 1}`, rival.boss ? COLORS.red : COLORS.orange, true);

    this.drawClimber(level);

    const prompt = this.add
      .text(CX, 497, 'PRESIONA CUALQUIER BOTON PARA PELEAR', textStyle(12, COLORS.text, { stroke: '#000', strokeThickness: 4 }))
      .setOrigin(0.5);
    blink(this, prompt);
    this.add.text(CX, 524, 'ESC: VOLVER AL INICIO', textStyle(8, COLORS.dim)).setOrigin(0.5);

    this.input.keyboard.once('keydown-ESC', () => this.goTo('Title'));
    onAnyInput(this, () => this.goTo('Versus', { level }), { delay: 900 });
  }

  drawTower() {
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
    // Almenas superiores y base.
    g.fillStyle(0x1b2a55, 1).fillRect(left, top - 6, right - left + 12, 8);
    for (let x = left; x <= right; x += 24) g.fillRect(x, top - 16, 12, 10);
    g.fillStyle(0x24366b, 1).fillRect(left - 10, TOWER_BOTTOM + 8, right - left + 32, 10);
  }

  drawCard(fighter, i, level) {
    const y = cardY(i);
    const x0 = CX - CARD_W / 2;
    const defeated = i < level;
    const current = i === level;
    const borderColor = fighter.boss ? COLORS.redHex : current ? COLORS.cyanHex : COLORS.panelBorder;

    const card = this.add.container(0, 0);
    const bg = this.add.rectangle(CX, y, CARD_W, CARD_H, COLORS.panel, 0.95).setStrokeStyle(2, borderColor);
    const faceBg = this.add.rectangle(x0 + 46, y, 76, CARD_H - 12, 0x070c1f).setStrokeStyle(1, borderColor, 0.6);
    const face = addFace(this, x0 + 46, y + 2, fighter, { scale: 1.55, flip: true });
    const label = this.add.text(
      x0 + 96, y - 26,
      fighter.boss ? 'JEFE FINAL' : `NIVEL ${i + 1}`,
      textStyle(8, fighter.boss ? COLORS.red : COLORS.dim),
    );
    const name = this.add.text(x0 + 96, y - 8, fighter.name, textStyle(12, COLORS.text));
    const title = this.add.text(x0 + 96, y + 14, fighter.title, textStyle(8, COLORS.cyan));
    card.add([bg, faceBg, face, label, name, title]);

    if (defeated) {
      card.setAlpha(0.45);
      this.add
        .text(CX + 118, y + 4, 'K.O.', textStyle(20, COLORS.red, { stroke: '#000', strokeThickness: 4 }))
        .setOrigin(0.5)
        .setAngle(-14);
    } else if (!current) {
      card.setAlpha(0.75);
    }

    if (current) {
      // Marco que late alrededor del combate actual.
      const glow = this.add.rectangle(CX, y, CARD_W + 10, CARD_H + 10).setStrokeStyle(3, COLORS.cyanHex);
      this.tweens.add({ targets: glow, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });
    }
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
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key, data));
  }

  update(_t, delta) {
    this.updateBackdrop(delta);
  }
}

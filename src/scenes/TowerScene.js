import Phaser from 'phaser';
import { playMusic } from '../music.js';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, textStyle } from '../config.js';
import { PLAYER, TOWER } from '../data/fighters.js';
import { getDifficulty } from '../systems/difficulty.js';
import { addFighter, addFace } from '../fx.js';
import { onAnyInput } from '../input.js';
import { createBackdrop } from '../backdrop.js';
import { getMaxLevel, getRun } from '../progress.js';
import { addLives, addScore } from '../hud.js';
import { playSfx } from '../audio.js';
import { drawBevelPanel, drawTargetBrackets, addArcadeButton, addKeycap } from '../ui.js';

const CX = GAME_WIDTH / 2;
const CARD_W = 314;
const CARD_H = 80;
const CARD_GAP = 12;
const TOWER_BOTTOM = 446;
const FLOOR = 398;

const BEHAVIOR_LABEL = { aggressive: 'AGRESIVO', defensive: 'DEFENSIVO', mixed: 'MIXTO', boss: 'PATRONES' };

/** Centro vertical de la tarjeta del nivel `i` (0 = abajo). */
const cardY = (i) => TOWER_BOTTOM - CARD_H / 2 - i * (CARD_H + CARD_GAP);

export class TowerScene extends Phaser.Scene {
  constructor() {
    super('Tower');
  }

  create({ quick = false } = {}) {
    playMusic(this, 'menu');
    this.leaving = false;
    this.updateBackdrop = createBackdrop(this, { rainAlpha: 0.09 });
    this.cameras.main.fadeIn(quick ? 1 : 320, 0, 0, 0);

    const maxLevel = getMaxLevel();
    const level = Phaser.Math.Clamp(this.registry.get('towerLevel') ?? 0, 0, maxLevel);
    const rival = TOWER[level];
    const run = getRun();

    // Encabezado superior.
    drawBevelPanel(this, CX, 28, 340, 30, { bg: COLORS.bgDeep, border: COLORS.cyanHex, depth: 4 });
    this.add.text(CX, 28, 'LA TORRE DEL CODIGO', textStyle(12, COLORS.cyan)).setOrigin(0.5).setDepth(5);

    this.drawTower(maxLevel);
    TOWER.forEach((f, i) => this.drawCard(f, i, level, maxLevel));

    // Paneles laterales: TÚ (izquierda) y RIVAL seleccionado (derecha).
    this.drawPlayerSide(run);
    this.drawRivalSide(rival, level);
    this.drawClimber(level);

    // Barra inferior unificada con botón ¡PELEAR! y keycaps.
    this.add.rectangle(CX, GAME_HEIGHT - 32, GAME_WIDTH, 64, 0x070c1c, 0.94).setDepth(10);
    this.add.rectangle(CX, GAME_HEIGHT - 64, GAME_WIDTH, 2, COLORS.panelBorder, 1).setDepth(10);

    addArcadeButton(this, CX, GAME_HEIGHT - 32, 232, 38, 'ENTER · ¡PELEAR!', {
      active: true,
      fontSize: 10,
      depth: 11,
      onClick: () => this.goTo('Versus', { level }),
    });

    if (maxLevel > 0) addKeycap(this, 28, GAME_HEIGHT - 32, 'W/S', 'ELEGIR PISO', { depth: 12 });
    addKeycap(this, 742, GAME_HEIGHT - 32, 'ESC', 'VOLVER AL MENU', { depth: 12 });

    this.input.keyboard.once('keydown-ESC', () => this.goTo('Title'));
    for (const key of ['UP', 'W']) this.input.keyboard.on(`keydown-${key}`, () => this.choose(level, +1, maxLevel));
    for (const key of ['DOWN', 'S']) this.input.keyboard.on(`keydown-${key}`, () => this.choose(level, -1, maxLevel));
    onAnyInput(this, () => this.goTo('Versus', { level }), {
      delay: 700,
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
    const left = CX - CARD_W / 2 - 22;
    const right = CX + CARD_W / 2 + 8;
    const top = cardY(TOWER.length - 1) - CARD_H / 2 - 14;
    const g = this.add.graphics().setDepth(1);

    // Pilares metálicos con remaches.
    for (const x of [left, right]) {
      g.fillStyle(0x1b2a55, 1).fillRect(x, top, 14, TOWER_BOTTOM - top + 8);
      g.lineStyle(1, 0x0b1430, 1);
      for (let y = top + 6; y < TOWER_BOTTOM + 6; y += 14) {
        g.lineBetween(x, y, x + 14, y);
        g.fillStyle(0x405e94, 1).fillRect(x + 5, y - 5, 4, 2);
      }
    }

    // Riel de energía cian y nodos luminosos por piso en el pilar izquierdo.
    const reachedY = cardY(Math.min(maxLevel, TOWER.length - 1));
    g.fillStyle(COLORS.cyanHex, 0.9).fillRect(left + 5, reachedY, 4, TOWER_BOTTOM - reachedY + 6);
    for (let i = 0; i < TOWER.length; i++) {
      const ny = cardY(i);
      g.fillStyle(0x070c1f, 1).fillRect(left + 2, ny - 5, 10, 10);
      g.fillStyle(i <= maxLevel ? COLORS.cyanHex : COLORS.panelBorder, 1).fillRect(left + 3, ny - 4, 8, 8);
    }

    // Techo y base de la torre.
    g.fillStyle(0x24366b, 1).fillRect(left, top - 6, right - left + 14, 8);
    g.fillStyle(0x24366b, 1).fillRect(left - 10, TOWER_BOTTOM + 8, right - left + 34, 10);
    g.lineStyle(1, COLORS.cyanHex, 0.7).strokeRect(left - 10, TOWER_BOTTOM + 8, right - left + 34, 10);
  }

  /** Tarjeta biselada de un piso: vencido (K.O.), seleccionado (corchetes) o bloqueado (candado). */
  drawCard(fighter, i, level, maxLevel) {
    const y = cardY(i);
    const x0 = CX - CARD_W / 2;
    const defeated = i < maxLevel;
    const locked = i > maxLevel;
    const current = i === level;
    const accentHex = fighter.accentHex ?? COLORS.cyanHex;
    const accent = fighter.accent ?? COLORS.cyan;
    const borderColor = locked ? COLORS.panelBorder : current ? accentHex : fighter.boss ? COLORS.redHex : 0x465a82;

    const panel = drawBevelPanel(this, CX, y, CARD_W, CARD_H, {
      bg: current ? 0x122244 : locked ? 0x0b1228 : 0x0e162e,
      border: borderColor,
      inner: current ? accentHex : 0x182648,
      cornerMetal: current,
      depth: 2,
    });
    if (locked) panel.setAlpha(0.75);
    else if (defeated && !current) panel.setAlpha(0.7);

    const faceBg = this.add.rectangle(x0 + 44, y, 64, CARD_H - 16, 0x070c1f).setStrokeStyle(2, borderColor, 0.85).setDepth(3);
    const face = addFace(this, x0 + 44, y + 2, fighter, { scale: 1.35, flip: true }).setDepth(4);
    if (locked) face.setTintFill(0x000000);

    const label = this.add
      .text(x0 + 88, y - 22, fighter.zone ?? `PISO ${i + 1}`, textStyle(8, locked ? COLORS.dim : accent))
      .setOrigin(0, 0.5)
      .setDepth(4);
    const name = this.add
      .text(x0 + 88, y, locked ? '???' : fighter.name, textStyle(10, locked ? COLORS.dim : current ? '#ffffff' : COLORS.text))
      .setOrigin(0, 0.5)
      .setDepth(4);
    const title = this.add
      .text(x0 + 88, y + 22, locked ? 'BLOQUEADO' : fighter.title, textStyle(8, locked ? COLORS.dim : COLORS.cyan))
      .setOrigin(0, 0.5)
      .setDepth(4);

    if (defeated && !current) {
      [faceBg, face, label, name, title].forEach((o) => o.setAlpha(0.65));
    }

    if (locked) {
      this.drawPadlock(CX + 126, y + 2);
    } else if (defeated) {
      this.add.rectangle(CX + 120, y, 52, 26, 0x280a14, 0.95).setStrokeStyle(2, COLORS.redHex).setDepth(4);
      this.add.text(CX + 120, y, 'K.O.', textStyle(10, COLORS.red)).setOrigin(0.5).setDepth(5);
    }

    if (current) {
      const brackets = drawTargetBrackets(this, CX, y, CARD_W, CARD_H, { color: 0xffdf6b, pad: 6, len: 12, depth: 6 });
      this.tweens.add({ targets: brackets, alpha: 0.35, duration: 500, yoyo: true, repeat: -1 });
    }
  }

  /** Candado pixelado centrado en (x, y). */
  drawPadlock(x, y) {
    const color = 0x8fa3d6;
    const g = this.add.graphics().setDepth(4);
    g.lineStyle(3, color, 1).beginPath().arc(x, y - 4, 7, Math.PI, 0, false).strokePath();
    g.fillStyle(color, 1).fillRect(x - 10, y - 4, 20, 16);
    g.fillStyle(0x070c1f, 1).fillRect(x - 2, y + 1, 4, 6);
  }

  drawPlayerSide(run) {
    const x = 132;
    drawBevelPanel(this, x, 96, 208, 86, { bg: 0x0a122a, border: COLORS.cyanHex, cornerMetal: true, depth: 3 });
    this.add.text(x, 70, 'TU · CHIGUIRE', textStyle(9, COLORS.cyan)).setOrigin(0.5).setDepth(4);
    addLives(this, x, 96, run.lives, { align: 'center', size: 22 });
    addScore(this, x, 124, run.score, { originX: 0.5, size: 8 });

    // Pedestal y sprite del Chigüire.
    this.add.ellipse(x, FLOOR, 154, 24, 0x122244, 0.95).setStrokeStyle(2, COLORS.cyanHex).setDepth(1);
    this.add.ellipse(x, FLOOR, 122, 14, 0x050a18, 0.7).setDepth(2);
    addFighter(this, x, FLOOR, PLAYER, { scale: 2.7 }).setDepth(3);

    drawBevelPanel(this, x, 434, 178, 42, { bg: COLORS.bgDeep, border: COLORS.panelBorder, depth: 3 });
    this.add.text(x, 426, PLAYER.name, textStyle(9, COLORS.text)).setOrigin(0.5).setDepth(4);
    this.add.text(x, 444, PLAYER.title.toUpperCase(), textStyle(8, COLORS.cyan)).setOrigin(0.5).setDepth(4);
  }

  drawRivalSide(rival, level) {
    const x = GAME_WIDTH - 132;
    const accentHex = rival.accentHex ?? COLORS.orangeHex;
    const accent = rival.accent ?? COLORS.orange;
    const diff = getDifficulty(level);
    const styleLabel = BEHAVIOR_LABEL[rival.behavior] ?? 'AGRESIVO';

    drawBevelPanel(this, x, 96, 208, 86, { bg: 0x0a122a, border: accentHex, cornerMetal: true, depth: 3 });
    this.add.text(x, 70, rival.boss ? 'JEFE FINAL' : `RIVAL · PISO ${level + 1}`, textStyle(9, accent)).setOrigin(0.5).setDepth(4);
    this.add.rectangle(x, 97, 134, 20, 0x0e1c3a, 1).setStrokeStyle(2, accentHex).setDepth(4);
    this.add.text(x, 97, `IA: ${styleLabel}`, textStyle(8, COLORS.text)).setOrigin(0.5).setDepth(5);
    this.add.text(x, 124, `HP ${diff.rivalHp}`, textStyle(8, '#a0b9d2')).setOrigin(0.5).setDepth(4);

    // Pedestal y sprite del rival.
    this.add.ellipse(x, FLOOR, 154, 24, 0x122244, 0.95).setStrokeStyle(2, accentHex).setDepth(1);
    this.add.ellipse(x, FLOOR, 122, 14, 0x050a18, 0.7).setDepth(2);
    addFighter(this, x, FLOOR, rival, { scale: rival.boss ? 3.1 : 2.7, flip: true }).setDepth(3);

    drawBevelPanel(this, x, 434, 196, 42, { bg: COLORS.bgDeep, border: accentHex, depth: 3 });
    this.add.text(x, 426, rival.name, textStyle(8, COLORS.text)).setOrigin(0.5).setDepth(4);
    this.add.text(x, 444, rival.title, textStyle(7, accent)).setOrigin(0.5).setDepth(4);
  }

  /** Retrato del chigüire que "escala" la torre hasta el combate actual. */
  drawClimber(level) {
    const x = CX - CARD_W / 2 - 58;
    const marker = this.add.container(x, TOWER_BOTTOM + 30).setDepth(6);
    const frame = this.add.rectangle(0, 0, 48, 44, 0x070c1f).setStrokeStyle(2, COLORS.cyanHex);
    const face = addFace(this, 0, 2, PLAYER, { scale: 0.92 });
    const arrow = this.add.text(28, 0, '>', textStyle(12, COLORS.orange)).setOrigin(0, 0.5);
    marker.add([frame, face, arrow]);

    this.tweens.add({
      targets: marker,
      y: cardY(level),
      duration: 650 + level * 220,
      ease: 'Cubic.Out',
      delay: 180,
      onComplete: () => this.tweens.add({ targets: arrow, x: 33, duration: 300, yoyo: true, repeat: -1 }),
    });
  }

  goTo(key, data) {
    if (this.leaving) return;
    this.leaving = true;
    playSfx(this, key === 'Title' ? 'ui_back' : 'ui_confirm');
    this.cameras.main.fadeOut(280, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key, data));
  }

  update(_t, delta) {
    this.updateBackdrop(delta);
  }
}

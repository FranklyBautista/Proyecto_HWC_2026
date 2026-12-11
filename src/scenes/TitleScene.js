import Phaser from 'phaser';
import { playMusic } from '../music.js';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, textStyle } from '../config.js';
import { PLAYER, TOWER } from '../data/fighters.js';
import { addFighter } from '../fx.js';
import { createBackdrop } from '../backdrop.js';
import { getMaxLevel, getRun, newGame } from '../progress.js';
import { formatScore } from '../hud.js';
import { getBestScore } from '../records.js';
import { playSfx } from '../audio.js';
import { drawBevelPanel, addArcadeButton, addKeycap } from '../ui.js';

const CX = GAME_WIDTH / 2;
const FLOOR = 456;

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    playMusic(this, 'menu');
    const hasArt = this.textures.exists('menu_bg');
    this.updateBackdrop = createBackdrop(this, {
      image: 'menu_bg',
      shade: hasArt ? 0.14 : 0.2,
      rain: hasArt ? 16 : 36,
      rainAlpha: hasArt ? 0.12 : 0.18,
    });
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.starting = false;

    if (!hasArt) {
      const floor = this.add.graphics();
      floor.fillStyle(COLORS.cyanHex, 0.08).fillRect(0, FLOOR, GAME_WIDTH, GAME_HEIGHT - FLOOR);
      floor.lineStyle(2, COLORS.cyanHex, 0.5).lineBetween(0, FLOOR, GAME_WIDTH, FLOOR);
    }
    this.add.ellipse(165, FLOOR, 170, 22, 0x000000, 0.5);
    this.add.ellipse(800, FLOOR, 195, 24, 0x000000, 0.5);

    // Protagonista a la izquierda; jefe corrupto a la derecha.
    addFighter(this, 165, FLOOR, PLAYER, { scale: 3.3 });
    const boss = TOWER[TOWER.length - 1];
    addFighter(this, 800, FLOOR, boss, { scale: 3.7, flip: true }).setAlpha(0.95);

    // Badge superior de récord (estilo pastilla biselada).
    const best = getBestScore();
    const recordText = best > 0 ? `* RECORD ${formatScore(best)}` : 'HELLO WORLD; CUP 2026';
    drawBevelPanel(this, CX, 32, 260, 28, { bg: COLORS.bgDeep, border: best > 0 ? COLORS.orangeHex : COLORS.panelBorder, depth: 4 });
    this.add
      .text(CX, 32, recordText, textStyle(10, best > 0 ? COLORS.orange : COLORS.dim))
      .setOrigin(0.5)
      .setDepth(5);

    // Título principal + placa tech biselada del subtítulo.
    const title = this.add
      .text(CX, 108, 'CHIGÜIRE', textStyle(66, COLORS.orange, {
        stroke: '#2a1405',
        strokeThickness: 10,
        shadow: { offsetX: 0, offsetY: 7, color: '#000', blur: 0, fill: true, stroke: true },
      }))
      .setOrigin(0.5)
      .setDepth(5);

    const plaqueBg = drawBevelPanel(this, CX, 178, 430, 36, {
      bg: COLORS.bgDeep,
      border: COLORS.cyanHex,
      inner: 0x1e4a66,
      depth: 4,
    }).setAlpha(0);
    const plaqueText = this.add
      .text(CX, 178, 'LA TORRE DEL CODIGO', textStyle(17, COLORS.cyan))
      .setOrigin(0.5)
      .setDepth(5)
      .setAlpha(0);

    title.setScale(0.2).setAlpha(0);
    this.tweens.add({ targets: title, scale: 1, alpha: 1, duration: 520, ease: 'Back.Out' });
    this.tweens.add({ targets: [plaqueBg, plaqueText], alpha: 1, delay: 380, duration: 320 });
    this.tweens.add({ targets: title, y: 114, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: 560 });

    // Opciones del selector arcade.
    const saved = getMaxLevel();
    const run = getRun();
    const hasProgress = saved > 0 || run.score > 0;
    const options = [
      ...(hasProgress
        ? [
            { label: `CONTINUAR P${saved + 1}`, action: () => this.startGame() },
            {
              label: 'NUEVA PARTIDA',
              action: () => {
                newGame(this.registry);
                this.startGame();
              },
            },
          ]
        : [{ label: 'JUGAR', action: () => this.startGame() }]),
      { label: 'DUELO EN RED', action: () => this.goTo('Lobby') },
      { label: 'RECORDS', action: () => this.goTo('Records') },
    ];
    const newGameIndex = hasProgress ? 1 : -1;

    // Panel contenedor con esquinas metálicas y botones apilados.
    this.selected = 0;
    const btnW = 248;
    const btnH = options.length > 3 ? 32 : 36;
    const gap = options.length > 3 ? 7 : 10;
    const panelH = options.length * btnH + (options.length - 1) * gap + 24;
    const panelW = btnW + 26;
    const menuY = 392;

    drawBevelPanel(this, CX, menuY, panelW, panelH, {
      bg: 0x091026,
      border: COLORS.cyanHex,
      inner: 0x264470,
      cornerMetal: true,
      depth: 4,
    });

    this.buttons = options.map((o, i) => {
      const by = menuY + (i - (options.length - 1) / 2) * (btnH + gap);
      return addArcadeButton(this, CX, by, btnW, btnH, o.label, {
        active: i === 0,
        fontSize: options.length > 3 ? 11 : 12,
        depth: 5,
        onHover: () => this.selectOption(i),
        onClick: () => o.action(),
      });
    });

    // Barra inferior con keycaps.
    this.add.rectangle(CX, GAME_HEIGHT - 22, GAME_WIDTH, 44, 0x050918, 0.88).setDepth(10);
    this.add.rectangle(CX, GAME_HEIGHT - 44, GAME_WIDTH, 2, COLORS.panelBorder, 0.9).setDepth(10);
    const nextX = addKeycap(this, 316, GAME_HEIGHT - 22, 'W/S', 'ELEGIR', { depth: 12 });
    addKeycap(this, nextX + 12, GAME_HEIGHT - 22, 'ENTER', 'ACEPTAR', { depth: 12 });

    // Navegación por teclado.
    for (const k of ['UP', 'W']) {
      this.input.keyboard.on(`keydown-${k}`, () => this.selectOption((this.selected - 1 + options.length) % options.length));
    }
    for (const k of ['DOWN', 'S']) {
      this.input.keyboard.on(`keydown-${k}`, () => this.selectOption((this.selected + 1) % options.length));
    }
    if (newGameIndex >= 0) this.input.keyboard.on('keydown-N', () => options[newGameIndex].action());
    this.input.keyboard.on('keydown-R', () => this.goTo('Records'));
    this.input.keyboard.on('keydown-ENTER', () => options[this.selected].action());
    this.input.keyboard.on('keydown-SPACE', () => options[this.selected].action());
  }

  selectOption(index) {
    if (this.starting || index === this.selected) return;
    playSfx(this, 'ui_move');
    this.selected = index;
    this.buttons.forEach((b, i) => b.setActive(i === index));
  }

  goTo(key) {
    if (this.starting) return;
    this.starting = true;
    playSfx(this, 'ui_confirm');
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }

  startGame() {
    if (this.starting) return;
    this.starting = true;
    playSfx(this, 'ui_confirm');
    this.cameras.main.flash(140, 255, 255, 255);
    this.cameras.main.shake(180, 0.005);
    this.time.delayedCall(220, () => {
      this.cameras.main.fadeOut(350, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Tower'));
    });
  }

  update(_t, delta) {
    this.updateBackdrop(delta);
  }
}

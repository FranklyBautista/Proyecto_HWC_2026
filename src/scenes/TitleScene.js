import Phaser from 'phaser';
import { playMusic } from '../music.js';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, textStyle } from '../config.js';
import { PLAYER, TOWER } from '../data/fighters.js';
import { addFighter } from '../fx.js';
import { onAnyInput, blink } from '../input.js';
import { createBackdrop } from '../backdrop.js';
import { getMaxLevel, getRun, newGame } from '../progress.js';
import { formatScore } from '../hud.js';
import { getBestScore } from '../records.js';
import { playSfx } from '../audio.js';

const CX = GAME_WIDTH / 2;
const FLOOR = 470;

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
      rain: hasArt ? 18 : 36,
      rainAlpha: hasArt ? 0.14 : 0.18,
    });
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.starting = false;

    // Si no hay arte de fondo, dibujamos la franja del suelo; si hay arte, solo las sombras.
    if (!hasArt) {
      const floor = this.add.graphics();
      floor.fillStyle(COLORS.cyanHex, 0.08).fillRect(0, FLOOR, GAME_WIDTH, GAME_HEIGHT - FLOOR);
      floor.lineStyle(2, COLORS.cyanHex, 0.5).lineBetween(0, FLOOR, GAME_WIDTH, FLOOR);
    }
    this.add.ellipse(165, FLOOR, 170, 22, 0x000000, 0.5);
    this.add.ellipse(800, FLOOR, 195, 24, 0x000000, 0.5);

    // Protagonista a la izquierda; el jefe corrupto a la derecha.
    addFighter(this, 165, FLOOR, PLAYER, { scale: 3.4 });
    const boss = TOWER[TOWER.length - 1];
    addFighter(this, 800, FLOOR, boss, { scale: 3.8, flip: true }).setAlpha(0.95);

    // Título principal + placa cian del subtítulo (estilo arcade 16-bit).
    this.add.text(CX, 38, 'HELLO WORLD; CUP 2026', textStyle(10, COLORS.dim, { stroke: '#04101f', strokeThickness: 3 })).setOrigin(0.5);
    const title = this.add
      .text(CX, 114, 'CHIGÜIRE', textStyle(68, COLORS.orange, {
        stroke: '#2a1405',
        strokeThickness: 10,
        shadow: { offsetX: 0, offsetY: 7, color: '#000', blur: 0, fill: true, stroke: true },
      }))
      .setOrigin(0.5);

    const plaque = this.add.container(CX, 186).setAlpha(0);
    const plaqueBg = this.add.rectangle(0, 0, 444, 38, COLORS.bgDeep, 0.94).setStrokeStyle(2, COLORS.cyanHex);
    const plaqueText = this.add.text(0, 1, 'LA TORRE DEL CODIGO', textStyle(18, COLORS.cyan)).setOrigin(0.5);
    plaque.add([plaqueBg, plaqueText]);

    title.setScale(0.2).setAlpha(0);
    this.tweens.add({ targets: title, scale: 1, alpha: 1, duration: 550, ease: 'Back.Out' });
    this.tweens.add({ targets: plaque, alpha: 1, delay: 400, duration: 350 });
    this.tweens.add({ targets: title, y: 120, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: 600 });

    // Caja de menú arcade centrada entre ambos personajes.
    const saved = getMaxLevel();
    const run = getRun();
    const hasProgress = saved > 0 || run.score > 0;
    const options = [
      ...(hasProgress
        ? [
            { label: `CONTINUAR P${saved + 1}`, action: () => this.start(prompt) },
            {
              label: 'NUEVA PARTIDA',
              action: () => {
                newGame(this.registry); // borra avance, puntos y vidas
                this.start(prompt);
              },
            },
          ]
        : [{ label: 'JUGAR', action: () => this.start(prompt) }]),
      { label: 'DUELO EN RED', action: () => this.goTo('Lobby') },
    ];
    const newGameIndex = hasProgress ? 1 : -1;

    this.selected = 0;
    const boxH = 22 + options.length * 36;
    const boxW = 268;
    const menuY = options.length > 2 ? 402 : 418;
    this.add.rectangle(CX, menuY, boxW, boxH, COLORS.bgDeep, 0.94).setStrokeStyle(2, COLORS.cyanHex);

    const optTexts = options.map((o, i) => {
      const oy = menuY + (i - (options.length - 1) / 2) * 36;
      return this.add
        .text(CX + 12, oy, o.label, textStyle(14, i === 0 ? COLORS.orange : COLORS.text))
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => this.selectOption(i, optTexts, cursor))
        .on('pointerdown', () => o.action());
    });

    const cursor = this.add
      .text(CX - boxW / 2 + 22, optTexts[0].y, '>', textStyle(14, COLORS.orange))
      .setOrigin(0.5);
    this.tweens.add({ targets: cursor, x: cursor.x + 5, duration: 320, yoyo: true, repeat: -1 });

    const prompt = this.add
      .text(CX, 482, 'PRESIONA ENTER', textStyle(11, COLORS.cyan, { stroke: '#04101f', strokeThickness: 4 }))
      .setOrigin(0.5);
    blink(this, prompt);

    this.add
      .text(CX, GAME_HEIGHT - 18, 'PRODUCCION CAYO · SUBE LA TORRE · REINICIA EL NUCLEO', textStyle(8, COLORS.dim, { stroke: '#04101f', strokeThickness: 3 }))
      .setOrigin(0.5);

    // Mejor puntaje guardado; R abre la tabla de récords.
    const best = getBestScore();
    this.add
      .text(CX, 248, best > 0 ? `RECORD ${formatScore(best)} · R: VER RECORDS` : 'R: VER RECORDS', textStyle(10, COLORS.orange, { stroke: '#000', strokeThickness: 4 }))
      .setOrigin(0.5);
    this.input.keyboard.on('keydown-R', () => {
      if (this.starting) return;
      this.starting = true;
      playSfx(this, 'ui_confirm');
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Records'));
    });

    for (const k of ['UP', 'W']) {
      this.input.keyboard.on(`keydown-${k}`, () => this.selectOption((this.selected - 1 + options.length) % options.length, optTexts, cursor));
    }
    for (const k of ['DOWN', 'S']) {
      this.input.keyboard.on(`keydown-${k}`, () => this.selectOption((this.selected + 1) % options.length, optTexts, cursor));
    }
    if (newGameIndex >= 0) this.input.keyboard.on('keydown-N', () => options[newGameIndex].action());
    this.input.keyboard.on('keydown-ENTER', () => options[this.selected].action());
    this.input.keyboard.on('keydown-SPACE', () => options[this.selected].action());
  }

  /** Cambia de escena con un fundido (sin empezar la partida de la torre). */
  goTo(key) {
    if (this.starting) return;
    this.starting = true;
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }

  selectOption(index, optTexts, cursor) {
    if (this.starting || index === this.selected) return;
    this.selected = index;
    optTexts.forEach((t, i) => t.setColor(i === index ? COLORS.orange : COLORS.text));
    cursor.setY(optTexts[index].y);
  }

  start(prompt) {
    if (this.starting) return;
    this.starting = true;
    playSfx(this, 'ui_confirm');
    this.tweens.killTweensOf(prompt);
    prompt.setAlpha(1).setColor(COLORS.orange);
    this.cameras.main.flash(150, 255, 255, 255);
    this.cameras.main.shake(200, 0.006);
    this.time.delayedCall(250, () => {
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Tower'));
    });
  }

  update(_t, delta) {
    this.updateBackdrop(delta);
  }
}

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
    // Con `fondo_menu.png` en assets/menu/ se ve el arte; sin él, la cuadrícula de siempre.
    this.updateBackdrop = createBackdrop(this, { image: 'menu_bg', shade: 0.2 });
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.starting = false;

    // Suelo con brillo, como un escenario de pelea.
    const floor = this.add.graphics();
    floor.fillStyle(COLORS.cyanHex, 0.08).fillRect(0, FLOOR, GAME_WIDTH, GAME_HEIGHT - FLOOR);
    floor.lineStyle(2, COLORS.cyanHex, 0.5).lineBetween(0, FLOOR, GAME_WIDTH, FLOOR);
    this.add.ellipse(165, FLOOR, 170, 22, 0x000000, 0.45);
    this.add.ellipse(800, FLOOR, 200, 24, 0x000000, 0.45);

    // Protagonista a la izquierda; el jefe en silueta, como amenaza, a la derecha.
    addFighter(this, 165, FLOOR, PLAYER, { scale: 3.4 });
    const boss = TOWER[TOWER.length - 1];
    addFighter(this, 800, FLOOR, boss, { scale: 3.9, flip: true }).setAlpha(0.9);

    // Título.
    this.add.text(CX, 52, 'HELLO WORLD; CUP 2026', textStyle(12, COLORS.dim)).setOrigin(0.5);
    const title = this.add
      .text(CX, 130, 'CHIGÜIRE', textStyle(72, COLORS.orange, {
        stroke: '#2a1405',
        strokeThickness: 10,
        shadow: { offsetX: 0, offsetY: 8, color: '#000', blur: 0, fill: true, stroke: true },
      }))
      .setOrigin(0.5);
    const subtitle = this.add
      .text(CX, 205, 'LA TORRE DEL CODIGO', textStyle(20, COLORS.cyan, { stroke: '#04101f', strokeThickness: 6 }))
      .setOrigin(0.5);

    // Entrada del título y flotación suave.
    title.setScale(0.2).setAlpha(0);
    subtitle.setAlpha(0);
    this.tweens.add({ targets: title, scale: 1, alpha: 1, duration: 600, ease: 'Back.Out' });
    this.tweens.add({ targets: subtitle, alpha: 1, delay: 450, duration: 400 });
    this.tweens.add({ targets: title, y: 138, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: 600 });

    this.add.text(CX, 300, 'VS', textStyle(32, COLORS.red, { stroke: '#000', strokeThickness: 6 })).setOrigin(0.5);

    const prompt = this.add
      .text(CX, 395, 'PRESIONA CUALQUIER BOTON', textStyle(16, COLORS.text, { stroke: '#000', strokeThickness: 4 }))
      .setOrigin(0.5);
    blink(this, prompt);

    this.add
      .text(CX, GAME_HEIGHT - 22, '4 RIVALES · 1 TORRE · 1 CHIGÜIRE', textStyle(8, COLORS.dim))
      .setOrigin(0.5);

    // Con avance guardado: se puede continuar o empezar de cero con N.
    const saved = getMaxLevel();
    const run = getRun();
    const ignore = ['Escape', 'r', 'R'];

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
    if (saved > 0 || run.score > 0) {
      this.add
        .text(CX, 432, `AVANCE: NIVEL ${saved + 1} DE ${TOWER.length} · ${formatScore(run.score)} PTS · N: NUEVA PARTIDA`, textStyle(8, COLORS.cyan, { stroke: '#04101f', strokeThickness: 3 }))
        .setOrigin(0.5);
      ignore.push('n', 'N');
      this.input.keyboard.on('keydown-N', () => {
        newGame(this.registry);
        this.start(prompt);
      });
    }

    onAnyInput(this, () => this.start(prompt), { delay: 700, ignore });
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

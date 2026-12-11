import Phaser from 'phaser';
import { playMusic } from '../music.js';
import { GAME_WIDTH, COLORS, textStyle } from '../config.js';
import { PLAYER } from '../data/fighters.js';
import { addFighter } from '../fx.js';
import { onAnyInput, blink } from '../input.js';
import { createBackdrop } from '../backdrop.js';
import { getRecords } from '../records.js';
import { addRecordsTable } from '../recordsTable.js';
import { playSfx } from '../audio.js';

const CX = GAME_WIDTH / 2;

/** Tabla de récords, desde el inicio con R. Cualquier botón vuelve al inicio. */
export class RecordsScene extends Phaser.Scene {
  constructor() {
    super('Records');
  }

  create() {
    playMusic(this, 'menu');
    this.leaving = false;
    this.updateBackdrop = createBackdrop(this, { rainAlpha: 0.1 });
    this.cameras.main.fadeIn(300, 0, 0, 0);

    const title = this.add
      .text(CX, 80, 'RECORDS', textStyle(48, COLORS.orange, { stroke: '#2a1405', strokeThickness: 10 }))
      .setOrigin(0.5);
    this.tweens.add({ targets: title, y: 86, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.add.text(CX, 132, 'LOS 5 MEJORES PUNTAJES', textStyle(10, COLORS.cyan)).setOrigin(0.5);

    const list = getRecords();
    addRecordsTable(this, CX, 190, list);
    if (!list.length) {
      this.add.text(CX, 345, 'AUN NO HAY RECORDS: ¡SUBE LA TORRE!', textStyle(10, COLORS.dim)).setOrigin(0.5);
    }

    this.add.ellipse(110, 450, 120, 18, 0x000000, 0.45);
    addFighter(this, 110, 450, PLAYER, { scale: 2.2, anim: 'victory' });

    const prompt = this.add
      .text(CX, 497, 'PRESIONA CUALQUIER BOTON PARA VOLVER', textStyle(12, COLORS.text, { stroke: '#000', strokeThickness: 4 }))
      .setOrigin(0.5);
    blink(this, prompt);
    // Esc también vuelve (onAnyInput lo ignora por defecto).
    this.input.keyboard.once('keydown-ESC', () => this.back());
    onAnyInput(this, () => this.back(), { delay: 500 });
  }

  back() {
    if (this.leaving) return;
    this.leaving = true;
    playSfx(this, 'ui_back');
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Title'));
  }

  update(_t, delta) {
    this.updateBackdrop(delta);
  }
}

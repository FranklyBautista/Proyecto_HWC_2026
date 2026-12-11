import Phaser from 'phaser';
import { stopMusic } from '../music.js';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, textStyle } from '../config.js';
import { PLAYER, TOWER } from '../data/fighters.js';
import { addFighter } from '../fx.js';
import { onAnyInput, blink } from '../input.js';
import { createBackdrop } from '../backdrop.js';
import { playSfx } from '../audio.js';

const CX = GAME_WIDTH / 2;
const FLOOR = 430;

/**
 * Presentación del combate: ambos luchadores entran a escena con un "VS".
 * El combate en sí es la siguiente fase; por ahora vuelve a la torre.
 */
export class VersusScene extends Phaser.Scene {
  constructor() {
    super('Versus');
  }

  create({ level = 0 } = {}) {
    stopMusic(); // silencio antes de pelear: aquí manda el golpe del VS
    const rival = TOWER[level];
    // Escenario propio del piso (si falta la imagen, la cuadrícula de siempre).
    this.updateBackdrop = createBackdrop(this, { rainAlpha: 0.08, image: `stage_${rival.stage}`, shade: 0.35 });
    this.cameras.main.fadeIn(250, 0, 0, 0);
    this.leaving = false;

    // Franjas diagonales de cada bando y barras letterbox cinematográficas.
    const g = this.add.graphics();
    g.fillStyle(COLORS.cyanHex, 0.12).fillPoints(
      [{ x: 0, y: 0 }, { x: CX + 40, y: 0 }, { x: CX - 40, y: GAME_HEIGHT }, { x: 0, y: GAME_HEIGHT }], true,
    );
    g.fillStyle(rival.accentHex ?? (rival.boss ? COLORS.redHex : COLORS.orangeHex), 0.14).fillPoints(
      [{ x: CX + 40, y: 0 }, { x: GAME_WIDTH, y: 0 }, { x: GAME_WIDTH, y: GAME_HEIGHT }, { x: CX - 40, y: GAME_HEIGHT }], true,
    );

    // Barras negras arriba y abajo estilo presentación arcade.
    this.add.rectangle(CX, 14, GAME_WIDTH, 28, 0x05070f, 0.92).setDepth(10);
    this.add.rectangle(CX, GAME_HEIGHT - 14, GAME_WIDTH, 28, 0x05070f, 0.92).setDepth(10);

    // Destello diagonal al caer el VS.
    const slash = this.add.graphics().setDepth(5).setAlpha(0);
    slash.lineStyle(4, 0xffffff, 0.9).lineBetween(CX + 40, 0, CX - 40, GAME_HEIGHT);

    const p = addFighter(this, -150, FLOOR, PLAYER, { scale: 3.6 });
    const r = addFighter(this, GAME_WIDTH + 150, FLOOR, rival, { scale: rival.boss ? 4.2 : 3.6, flip: true });
    this.tweens.add({ targets: p, x: 230, duration: 450, ease: 'Cubic.Out' });
    this.tweens.add({ targets: r, x: 730, duration: 450, ease: 'Cubic.Out' });

    const nameStyle = textStyle(15, COLORS.text, { stroke: '#000', strokeThickness: 5 });
    this.add.text(230, FLOOR + 26, PLAYER.name, nameStyle).setOrigin(0.5);
    this.add.text(230, FLOOR + 48, PLAYER.title, textStyle(8, COLORS.cyan, { stroke: '#000', strokeThickness: 3 })).setOrigin(0.5);
    this.add.text(730, FLOOR + 26, rival.name, nameStyle).setOrigin(0.5);
    if (rival.taunt) {
      const taunt = this.add
        .text(730, FLOOR + 48, rival.taunt, textStyle(8, rival.accent ?? COLORS.orange, { stroke: '#000', strokeThickness: 3 }))
        .setOrigin(0.5)
        .setAlpha(0);
      this.tweens.add({ targets: taunt, alpha: 1, delay: 500, duration: 300 });
    }

    const header = rival.zone ?? (rival.boss ? 'JEFE FINAL' : `NIVEL ${level + 1} DE ${TOWER.length}`);
    this.add.text(CX, 56, header, textStyle(14, rival.accent ?? COLORS.cyan, { stroke: '#000', strokeThickness: 5 })).setOrigin(0.5);

    const vs = this.add
      .text(CX, 220, 'VS', textStyle(64, COLORS.orange, { stroke: '#2a1405', strokeThickness: 10 }))
      .setOrigin(0.5)
      .setScale(4)
      .setAlpha(0);
    this.tweens.add({
      targets: vs, scale: 1, alpha: 1, duration: 300, delay: 450, ease: 'Back.Out',
      onComplete: () => {
        this.cameras.main.shake(180, 0.008);
        playSfx(this, 'versus_hit');
        slash.setAlpha(0.85);
        this.tweens.add({ targets: slash, alpha: 0, duration: 350 });
      },
    });

    const fight = this.add
      .text(CX, 310, '¡A PELEAR!', textStyle(24, COLORS.text, { stroke: '#000', strokeThickness: 6 }))
      .setOrigin(0.5)
      .setAlpha(0);
    this.tweens.add({ targets: fight, alpha: 1, delay: 1000, duration: 200 });

    const note = this.add
      .text(CX, GAME_HEIGHT - 14, 'PRESIONA CUALQUIER BOTON PARA PELEAR · ESC: VOLVER', textStyle(8, COLORS.text))
      .setOrigin(0.5)
      .setDepth(11)
      .setAlpha(0);
    this.time.delayedCall(1300, () => blink(this, note.setAlpha(1)));

    this.input.keyboard.once('keydown-ESC', () => this.go('Tower'));
    onAnyInput(this, () => this.go('Fight', { level }), { delay: 1300 });
  }

  /** Pasa a otra escena con un fundido. */
  go(key, data) {
    if (this.leaving) return;
    this.leaving = true;
    playSfx(this, key === 'Tower' ? 'ui_back' : 'ui_confirm');
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key, data));
  }

  update(_t, delta) {
    this.updateBackdrop(delta);
  }
}

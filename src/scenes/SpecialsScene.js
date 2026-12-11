import Phaser from 'phaser';
import { playMusic } from '../music.js';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, FRAME_SIZE, textStyle } from '../config.js';
import { SPECIALS } from '../data/specials.js';
import { addInputLabel } from '../inputIcons.js';
import { createBackdrop } from '../backdrop.js';

const COLS = Object.keys(SPECIALS).length;
const CELL_W = GAME_WIDTH / COLS;
const ROWS = [{ y: 228, kind: 'projectile' }, { y: 452, kind: 'special2' }];
const SCALE = 1.7;
const LOOP_MS = 2400;

/**
 * Galería de movimientos especiales: cada personaje repite sus 2 especiales.
 * Sirve para revisar el arte y como pantalla de "cómo se juega". Se abre con `?scene=Specials`.
 */
export class SpecialsScene extends Phaser.Scene {
  constructor() {
    super('Specials');
  }

  create() {
    playMusic(this, 'menu');
    this.updateBackdrop = createBackdrop(this, { rainAlpha: 0.08 });
    this.add.text(GAME_WIDTH / 2, 26, 'MOVIMIENTOS ESPECIALES', textStyle(16, COLORS.orange, { stroke: '#000', strokeThickness: 5 })).setOrigin(0.5);

    Object.entries(SPECIALS).forEach(([sprite, list], col) => {
      const x = col * CELL_W + CELL_W / 2;
      const proj = list.find((s) => s.type === 'projectile');
      const own = list.find((s) => s.type !== 'projectile');
      this.addCell(x, ROWS[0].y, sprite, proj, col);
      this.addCell(x, ROWS[1].y, sprite, own, col);
    });

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 10, 'ESC: VOLVER', textStyle(8, COLORS.dim)).setOrigin(0.5, 1);
    this.input.keyboard.once('keydown-ESC', () => this.scene.start('Title'));
  }

  addCell(x, floorY, sprite, special, col) {
    const meta = this.cache.json.get(`${sprite}_meta`);
    this.add.ellipse(x - 10, floorY, 90, 12, 0x000000, 0.45);
    const s = this.add
      .sprite(x - 22, floorY, sprite, 0)
      .setOrigin(meta.origin.x / FRAME_SIZE, meta.origin.y / FRAME_SIZE)
      .setScale(SCALE)
      .play(`${sprite}_idle`);

    this.add.text(x, floorY + 14, special.name, textStyle(8, COLORS.text, { align: 'center', wordWrap: { width: CELL_W - 12 } })).setOrigin(0.5, 0);
    addInputLabel(this, x, floorY + 46, special);

    const run = () => this.perform(s, sprite, special);
    this.time.delayedCall(300 + col * 120, () => {
      run();
      this.time.addEvent({ delay: LOOP_MS, loop: true, callback: run });
    });
  }

  /** Reproduce un especial y su efecto en la galería (movimiento, proyectil). */
  perform(s, sprite, special) {
    const home = { x: s.getData('homeX') ?? s.x, y: s.getData('homeY') ?? s.y };
    s.setData('homeX', home.x).setData('homeY', home.y).setPosition(home.x, home.y);
    s.play(`${sprite}_${special.animation}`);
    const back = () => {
      s.setPosition(home.x, home.y);
      s.play(`${sprite}_idle`);
    };

    switch (special.type) {
      case 'projectile': {
        s.once('animationcomplete', back);
        this.time.delayedCall((special.startup / 60) * 1000, () => {
          const p = this.add.sprite(s.x + 40, s.y - 50, sprite, 0).setScale(1.2).play(`${sprite}_projectile`);
          this.tweens.add({ targets: p, x: p.x + 60, alpha: 0, duration: 700, onComplete: () => p.destroy() });
        });
        break;
      }
      case 'rising':
        this.tweens.add({ targets: s, y: home.y - 26, x: home.x + 6, duration: 240, yoyo: true, hold: 120, ease: 'Quad.Out', onComplete: back });
        break;
      case 'travel':
        this.tweens.add({ targets: s, x: home.x + 34, y: home.y - 10, duration: 600, yoyo: true, ease: 'Sine.InOut', onComplete: back });
        break;
      case 'dash':
        this.tweens.add({ targets: s, x: home.x + 40, duration: 300, delay: 120, yoyo: true, hold: 200, ease: 'Cubic.Out', onComplete: back });
        break;
      default: // flurry y aura: animación en bucle por un rato
        this.time.delayedCall(1300, back);
    }
  }

  update(_t, delta) {
    this.updateBackdrop(delta);
  }
}

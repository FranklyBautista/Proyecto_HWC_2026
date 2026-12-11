import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, FRAME_SIZE, textStyle } from '../config.js';

const CHARACTERS = ['capibara', 'pajarito'];
/** Recorte de la cabeza dentro del primer cuadro de "idle" (para los retratos). */
const FACE_RECT = { x: 30, y: 22, w: 48, h: 42 };

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const label = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'CARGANDO...', textStyle(16, COLORS.cyan))
      .setOrigin(0.5);
    this.load.on('progress', (p) => label.setText(`CARGANDO... ${Math.round(p * 100)}%`));

    for (const c of CHARACTERS) {
      this.load.spritesheet(c, `assets/sprites/${c}_spritesheet.png`, {
        frameWidth: FRAME_SIZE,
        frameHeight: FRAME_SIZE,
      });
      this.load.json(`${c}_meta`, `assets/sprites/${c}_spritesheet.json`);
    }
  }

  create() {
    for (const c of CHARACTERS) {
      const meta = this.cache.json.get(`${c}_meta`);
      // Una animación por fila del spritesheet, según el JSON que acompaña a los sprites.
      for (const [name, a] of Object.entries(meta.animations)) {
        const start = a.row * meta.columns;
        this.anims.create({
          key: `${c}_${name}`,
          frames: this.anims.generateFrameNumbers(c, { start, end: start + a.frames - 1 }),
          frameRate: a.fps,
          repeat: a.loop ? -1 : 0,
        });
      }
      this.textures.get(c).add('face', 0, FACE_RECT.x, FACE_RECT.y, FACE_RECT.w, FACE_RECT.h);
    }

    // Atajo de desarrollo: ?scene=Tower&level=2 abre esa pantalla con ese avance en la torre.
    const params = new URLSearchParams(window.location.search);
    const level = Number(params.get('level')) || 0;
    const start = params.get('scene') ?? 'Title';
    this.registry.set('towerLevel', level);
    this.scene.start(this.scene.get(start) ? start : 'Title', { level });
  }
}

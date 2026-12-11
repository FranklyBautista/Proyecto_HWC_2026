import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, FRAME_SIZE, textStyle } from '../config.js';

const CHARACTERS = ['capibara', 'pajarito', 'mariposa', 'rata', 'perro_mecanico'];
/** Hojas por personaje: la original y la de especiales nuevos (`npm run sprites:especiales`). */
const SHEETS = [
  { suffix: '', file: 'spritesheet' },
  { suffix: '_especiales', file: 'especiales' },
];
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
      for (const { suffix, file } of SHEETS) {
        this.load.spritesheet(c + suffix, `assets/sprites/${c}_${file}.png`, {
          frameWidth: FRAME_SIZE,
          frameHeight: FRAME_SIZE,
        });
        this.load.json(`${c}${suffix}_meta`, `assets/sprites/${c}_${file}.json`);
      }
    }
  }

  create() {
    for (const c of CHARACTERS) {
      // Una animación por fila de cada hoja, según su JSON: `capibara_idle`, `capibara_special2`...
      for (const { suffix } of SHEETS) {
        const texture = c + suffix;
        const meta = this.cache.json.get(`${texture}_meta`);
        for (const [name, a] of Object.entries(meta.animations)) {
          const start = a.row * meta.columns;
          this.anims.create({
            key: `${c}_${name}`,
            frames: this.anims.generateFrameNumbers(texture, { start, end: start + a.frames - 1 }),
            frameRate: a.fps,
            repeat: a.loop ? -1 : 0,
          });
        }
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

import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, FONT } from './config.js';

const CODE_BITS = ['{', '}', '</>', ';', '()', '=>', '0', '1', '[]', '!=', '++', '#', '&&'];

/**
 * Fondo común: cuadrícula tipo "editor de código" y lluvia de símbolos.
 * Si se pasa `image` (clave de una textura cargada), se usa esa imagen de fondo
 * con una capa oscura encima para que se lean los textos; si la imagen no
 * existe, se usa la cuadrícula de siempre.
 * Devuelve un updater que la escena debe llamar en update().
 */
export function createBackdrop(scene, { rain = 36, rainAlpha = 0.18, image, shade = 0.3 } = {}) {
  if (image && scene.textures.exists(image)) {
    scene.add.image(0, 0, image).setOrigin(0).setDisplaySize(GAME_WIDTH, GAME_HEIGHT).setDepth(-11);
    scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x05070f, shade).setOrigin(0).setDepth(-10);
  } else {
    const g = scene.add.graphics().setDepth(-10);
    g.fillGradientStyle(COLORS.bgDeep, COLORS.bgDeep, 0x0f1d45, 0x0f1d45, 1);
    g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    g.lineStyle(1, COLORS.grid, 0.05);
    for (let x = 0; x <= GAME_WIDTH; x += 32) g.lineBetween(x, 0, x, GAME_HEIGHT);
    for (let y = 0; y <= GAME_HEIGHT; y += 32) g.lineBetween(0, y, GAME_WIDTH, y);
  }

  const drops = [];
  for (let i = 0; i < rain; i++) {
    const t = scene.add
      .text(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(-GAME_HEIGHT, GAME_HEIGHT),
        Phaser.Utils.Array.GetRandom(CODE_BITS),
        { fontFamily: FONT, fontSize: `${Phaser.Math.RND.pick([8, 8, 16])}px`, color: COLORS.cyan },
      )
      .setAlpha(rainAlpha * Phaser.Math.FloatBetween(0.4, 1))
      .setDepth(-9);
    t.speed = Phaser.Math.FloatBetween(20, 60);
    drops.push(t);
  }

  return (delta) => {
    for (const t of drops) {
      t.y += (t.speed * delta) / 1000;
      if (t.y > GAME_HEIGHT + 20) {
        t.y = -20;
        t.x = Phaser.Math.Between(0, GAME_WIDTH);
        t.setText(Phaser.Utils.Array.GetRandom(CODE_BITS));
      }
    }
  };
}

import Phaser from 'phaser';
import { FRAME_SIZE } from './config.js';

/**
 * Aplica la "piel" de un personaje (cambio de color) a un sprite o imagen.
 * Usa ColorMatrix de WebGL; en Canvas cae a un tinte simple.
 */
export function applySkin(obj, skin = {}) {
  const { hue = 0, saturate = 0, brightness = 1, glow } = skin;
  if (obj.preFX) {
    if (hue || saturate || brightness !== 1) {
      const cm = obj.preFX.addColorMatrix();
      let multiply = false;
      if (hue) { cm.hue(hue, multiply); multiply = true; }
      if (saturate) { cm.saturate(saturate, multiply); multiply = true; }
      if (brightness !== 1) cm.brightness(brightness, multiply);
    }
    if (glow) obj.preFX.addGlow(glow, 3, 0, false, 0.1, 12);
  } else if (hue) {
    obj.setTint(Phaser.Display.Color.HSVToRGB(hue / 360, 0.5, 1).color);
  }
  return obj;
}

/** Crea un sprite de personaje con su origen entre los pies y su animación de reposo. */
export function addFighter(scene, x, y, fighter, { scale = 3, flip = false, anim = 'idle' } = {}) {
  const meta = scene.cache.json.get(`${fighter.sprite}_meta`);
  const s = scene.add
    .sprite(x, y, fighter.sprite, 0)
    .setOrigin(meta.origin.x / FRAME_SIZE, meta.origin.y / FRAME_SIZE)
    .setScale(scale)
    .setFlipX(flip);
  s.play(`${fighter.sprite}_${anim}`);
  return applySkin(s, fighter.skin);
}

/** Retrato (recorte de la cabeza) de un personaje. */
export function addFace(scene, x, y, fighter, { scale = 2, flip = false } = {}) {
  const img = scene.add.image(x, y, fighter.sprite, 'face').setScale(scale).setFlipX(flip);
  return applySkin(img, fighter.skin);
}

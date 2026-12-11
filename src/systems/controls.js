import Phaser from 'phaser';
import { KEYS, buildIntent } from './controlMap.js';

const { JustDown } = Phaser.Input.Keyboard;

/**
 * Teclado del jugador. Devuelve una función que, llamada una vez por frame,
 * entrega la "intención" { left, right, jump, crouch, block, attack }.
 * La tabla de teclas vive en controlMap.js (flechas para moverse,
 * A/S puño, Z/X patada, D bloquear).
 */
export function createPlayerControls(scene) {
  const names = [...Object.values(KEYS).filter((v) => typeof v === 'string'), ...Object.keys(KEYS.attacks)];
  const keys = scene.input.keyboard.addKeys(names.join(','));

  return () => {
    const down = new Set();
    const just = new Set();
    for (const name of names) {
      if (keys[name].isDown) down.add(name);
      // JustDown solo es verdadero en el frame en que se pulsa.
      if (JustDown(keys[name])) just.add(name);
    }
    return buildIntent(down, just);
  };
}

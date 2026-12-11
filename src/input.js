import { isMuteKey } from './audio.js';

/**
 * Llama a `cb` la primera vez que el jugador presiona cualquier tecla, clic/toque
 * o botón de gamepad. Se arma tras `delay` ms para evitar saltos accidentales
 * entre pantallas. Las teclas de `ignore` (p. ej. Escape) no cuentan, ni la de
 * silenciar (M).
 */
export function onAnyInput(scene, cb, { delay = 350, ignore = ['Escape'] } = {}) {
  let done = false;
  const fire = () => {
    if (done) return;
    done = true;
    cleanup();
    cb();
  };
  const onKey = (e) => {
    if (e.repeat || ignore.includes(e.key) || isMuteKey(e.key)) return;
    fire();
  };
  const onPointer = () => fire();
  const onPad = () => fire();

  const cleanup = () => {
    scene.input.keyboard?.off('keydown', onKey);
    scene.input.off('pointerdown', onPointer);
    scene.input.gamepad?.off('down', onPad);
  };

  scene.time.delayedCall(delay, () => {
    if (done) return;
    scene.input.keyboard?.on('keydown', onKey);
    scene.input.on('pointerdown', onPointer);
    scene.input.gamepad?.on('down', onPad);
  });
  scene.events.once('shutdown', cleanup);
}

/** Texto parpadeante tipo arcade. */
export function blink(scene, target, duration = 550) {
  return scene.tweens.add({ targets: target, alpha: 0.15, duration, yoyo: true, repeat: -1, ease: 'Stepped' });
}

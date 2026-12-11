/**
 * Lector de movimientos especiales. Lógica pura (sin Phaser).
 *
 * Cada cuadro recibe lo que el jugador tiene presionado y responde si con el
 * botón de ese cuadro completó algún especial. Funciona igual para el teclado,
 * el gamepad o la IA, porque solo mira direcciones y botones.
 *
 *   const reader = new MotionReader(specialsFor('capibara'));
 *   // en update(), una vez por cuadro:
 *   const special = reader.update({ left, right, up, down, punch, kick }, facing);
 *   if (special) fighter.doSpecial(special);
 *
 * `facing` es 1 si mira a la derecha y -1 si mira a la izquierda. `punch` y
 * `kick` deben ser true solo en el cuadro en que se presionan (no mientras se mantienen).
 */
import { MOTIONS } from '../data/specials.js';

export const DEFAULTS = {
  /** Cuadros (a 60 fps) que puede durar un cuarto de círculo o una z. */
  motionWindow: 18,
  /** Cuadros que hay que mantener atrás para cargar. */
  chargeFrames: 40,
  /** Cuadros que dura la carga después de soltar atrás. */
  chargeGrace: 10,
  /** Pulsaciones y ventana para los especiales de pulsar rápido. */
  mashCount: 3,
  mashWindow: 24,
};

/** Prioridad cuando una entrada completa varios especiales a la vez (la z contiene un cuarto de círculo). */
const PRIORITY = ['dp', 'chargeBackForward', 'qcf', 'qcb', 'mash'];

/**
 * Dirección en notación de teclado numérico, relativa a hacia dónde mira.
 * @returns {number} 1-9 (5 = neutro)
 */
export function toNumpad({ left = false, right = false, up = false, down = false }, facing = 1) {
  let h = (right ? 1 : 0) - (left ? 1 : 0);
  if (facing < 0) h = -h;
  const v = up && !down ? 1 : down && !up ? -1 : 0;
  return 5 + h + v * 3;
}

export class MotionReader {
  /**
   * @param {object[]} specials  especiales del personaje (`specialsFor(sprite)`)
   * @param {object} [opts]      ver DEFAULTS
   */
  constructor(specials, opts = {}) {
    this.specials = [...specials].sort((a, b) => PRIORITY.indexOf(a.motion) - PRIORITY.indexOf(b.motion));
    this.opts = { ...DEFAULTS, ...opts };
    this.reset();
  }

  reset() {
    this.frame = 0;
    this.dirs = []; // { frame, dir } solo cuando cambia la dirección
    this.chargeStart = null; // cuadro en que empezó a mantener atrás
    this.chargeReadyUntil = -1; // la carga sirve hasta este cuadro
    this.presses = { punch: [], kick: [] };
  }

  /**
   * Avanza un cuadro.
   * @returns {object|null} el especial completado en este cuadro, o null
   */
  update(input, facing = 1) {
    this.frame++;
    const f = this.frame;
    const dir = toNumpad(input, facing);

    if (this.dirs.at(-1)?.dir !== dir) this.dirs.push({ frame: f, dir });
    const oldest = f - Math.max(this.opts.motionWindow, this.opts.mashWindow) - 1;
    while (this.dirs.length > 1 && this.dirs[1].frame < oldest) this.dirs.shift();

    this.updateCharge(dir, f);

    for (const button of ['punch', 'kick']) {
      if (!input[button]) continue;
      const list = this.presses[button];
      list.push(f);
      while (list.length && list[0] < f - this.opts.mashWindow) list.shift();
      const special = this.match(button, dir, f);
      if (special) {
        this.consume(special);
        return special;
      }
    }
    return null;
  }

  updateCharge(dir, f) {
    const back = MOTIONS.chargeBackForward.charge.includes(dir);
    if (back) {
      this.chargeStart ??= f;
      if (f - this.chargeStart >= this.opts.chargeFrames) this.chargeReadyUntil = f + this.opts.chargeGrace;
    } else {
      this.chargeStart = null;
    }
  }

  match(button, dir, f) {
    for (const s of this.specials) {
      if (s.button !== button) continue;
      if (this.matches(s.motion, button, dir, f)) return s;
    }
    return null;
  }

  matches(motion, button, dir, f) {
    if (motion === 'mash') return this.presses[button].length >= this.opts.mashCount;
    if (motion === 'chargeBackForward') return dir === MOTIONS.chargeBackForward.release && f <= this.chargeReadyUntil;
    return this.sequenceInWindow(MOTIONS[motion].sequence, f);
  }

  /** ¿Aparecen las direcciones de `sequence` en orden dentro de la ventana? (se permiten otras en medio) */
  sequenceInWindow(sequence, f) {
    const from = f - this.opts.motionWindow;
    let i = 0;
    for (let k = 0; k < this.dirs.length; k++) {
      // La dirección cuenta si seguía presionada dentro de la ventana.
      const next = this.dirs[k + 1];
      if (next && next.frame < from) continue;
      if (this.dirs[k].dir === sequence[i]) i++;
      if (i === sequence.length) return true;
    }
    return false;
  }

  /** Evita que la misma entrada dispare el especial dos veces seguidas. */
  consume(special) {
    if (special.motion === 'mash') this.presses[special.button] = [];
    else if (special.motion === 'chargeBackForward') this.chargeReadyUntil = -1;
    else this.dirs = this.dirs.slice(-1);
  }
}

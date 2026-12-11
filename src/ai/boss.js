import { getDifficulty } from '../systems/difficulty.js';
import { ATTACK_RANGE } from './aggressive.js';

/** Distancia mínima cómoda para lanzar un engranaje sin estar pegado. */
const GEAR_MIN_DIST = 230;
/** Orden cíclico de patrones del jefe final. */
export const BOSS_PATTERNS = ['rush', 'gears', 'ambush'];

/**
 * Cerebro del jefe final (PAJARITO.EXE) con 3 patrones de ataque cíclicos y telegrafiados:
 *   1. `rush`   — Se acerca y encadena golpes (2 en fase 1, 3 en fase 2) y luego se retira.
 *   2. `gears`  — Toma distancia, telegrafía y lanza engranajes (1 en fase 1, 2 en fase 2).
 *   3. `ambush` — Salta hacia el chigüire, remata con patada fuerte al aterrizar y descansa.
 *
 * Devuelve la misma intención que el teclado más metadatos opcionales (`bossPattern`, `telegraph`)
 * para que la escena muestre señales visuales sin acoplar la IA a Phaser.
 */
export function createBossBrain({
  level = 3,
  difficulty = getDifficulty(level),
  enraged = false,
} = {}) {
  const rushCombo = enraged
    ? ['punch_light', 'kick_light', 'kick_heavy']
    : ['punch_light', 'punch_heavy'];
  const gearShots = enraged ? 2 : 1;
  const telegraphMs = enraged ? 220 : 380;
  const restMs = enraged ? 480 : 760;
  const stepGapMs = Math.max(120, Math.round((difficulty.attackCooldown ?? 450) * (enraged ? 0.35 : 0.55)));

  let patternIdx = 0;
  let step = 0; // avance dentro del patrón actual
  let timer = 500; // breve pausa inicial al empezar el combate
  let jumped = false;

  const advancePattern = () => {
    patternIdx = (patternIdx + 1) % BOSS_PATTERNS.length;
    step = 0;
    jumped = false;
    timer = restMs;
  };

  return (self, foe, dt) => {
    const pattern = BOSS_PATTERNS[patternIdx];
    const intent = { bossPattern: pattern };
    if (foe.isKO || self.isKO || !self.free) return intent;

    const dx = foe.x - self.x;
    const dist = Math.abs(dx);
    const toward = dx > 0 ? 'right' : 'left';
    const away = dx > 0 ? 'left' : 'right';

    if (timer > 0) {
      timer -= dt;
      // Mientras telegrafía un engranaje lo señaliza en el intent.
      if (pattern === 'gears' && step === 1) intent.telegraph = true;
      if (timer > 0) return intent;
    }

    // --- Patrón 1: Ráfaga de presión (cadena de golpes) ---
    if (pattern === 'rush') {
      if (step < rushCombo.length) {
        if (dist > ATTACK_RANGE) {
          intent[toward] = true;
          return intent;
        }
        intent.attack = rushCombo[step];
        step += 1;
        timer = step < rushCombo.length ? stepGapMs : 280;
        return intent;
      }
      // Breve retirada tras terminar la ráfaga.
      advancePattern();
      intent[away] = true;
      return intent;
    }

    // --- Patrón 2: Lluvia de engranajes (proyectil telegrafiado) ---
    if (pattern === 'gears') {
      if (step === 0) {
        if (dist < GEAR_MIN_DIST) {
          intent[away] = true;
          return intent;
        }
        step = 1;
        timer = telegraphMs;
        intent.telegraph = true;
        return intent;
      }
      if (step <= gearShots) {
        intent.attack = 'special';
        step += 1;
        timer = step <= gearShots ? 260 : 0;
        if (step > gearShots) advancePattern();
        return intent;
      }
    }

    // --- Patrón 3: Emboscada aérea (salto + patada fuerte) ---
    if (pattern === 'ambush') {
      if (!jumped) {
        jumped = true;
        intent.jump = true;
        intent[toward] = true;
        return intent;
      }
      if (dist > ATTACK_RANGE) {
        intent[toward] = true;
        return intent;
      }
      intent.attack = 'kick_heavy';
      advancePattern();
      return intent;
    }

    return intent;
  };
}

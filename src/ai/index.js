import { createAggressiveBrain } from './aggressive.js';
import { createDefensiveBrain } from './defensive.js';
import { createBossBrain } from './boss.js';
import { withReflexes } from './reflexes.js';

/** El rival mixto cambia de comportamiento cada 4 a 7 segundos. */
const SWITCH_MIN_MS = 4000;
const SWITCH_SPAN_MS = 3000;

/** Alterna entre agresivo y defensivo; empieza agresivo. */
function createMixedBrain(opts) {
  const rng = opts.rng ?? Math.random;
  const brains = [createAggressiveBrain(opts), createDefensiveBrain(opts)];
  let current = 0;
  let timer = SWITCH_MIN_MS + rng() * SWITCH_SPAN_MS;

  return (self, foe, dt) => {
    timer -= dt;
    if (timer <= 0) {
      current = 1 - current;
      timer = SWITCH_MIN_MS + rng() * SWITCH_SPAN_MS;
    }
    return brains[current](self, foe, dt);
  };
}

/**
 * Fábrica de cerebros. `behavior` es 'aggressive', 'defensive' o 'mixed';
 * si falta o no se conoce se usa el agresivo. Todos llevan reflejos (src/ai/reflexes.js).
 */
export function createBrain(behavior, opts = {}) {
  if (behavior === 'boss') return createBossBrain(opts);
  let brain;
  if (behavior === 'defensive') brain = createDefensiveBrain(opts);
  else if (behavior === 'mixed') brain = createMixedBrain(opts);
  else brain = createAggressiveBrain(opts);
  // Reflejos (guardia, antiaéreo, castigo) para todos. El defensivo ya trae su propia
  // guardia, así que a él no se le suma otra.
  return withReflexes(brain, { ...opts, guard: behavior !== 'defensive' });
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MotionReader, toNumpad, DEFAULTS } from '../src/systems/motionInput.js';
import { SPECIALS, MOTIONS, specialsFor, inputLabel } from '../src/data/specials.js';

/** Dirección numérica (para mirar a la derecha) -> teclas. */
const KEYS = {
  1: { down: true, left: true }, 2: { down: true }, 3: { down: true, right: true },
  4: { left: true }, 5: {}, 6: { right: true },
  7: { up: true, left: true }, 8: { up: true }, 9: { up: true, right: true },
};

/**
 * Juega una secuencia y devuelve los ids de los especiales que salieron.
 * Pasos: número = dirección por `hold` cuadros; 'P'/'K' = botón en el cuadro actual.
 */
function play(reader, steps, { facing = 1, hold = 3 } = {}) {
  const out = [];
  let dir = 5;
  const tick = (extra = {}) => {
    const keys = { ...KEYS[dir] };
    if (facing < 0) [keys.left, keys.right] = [keys.right, keys.left];
    const s = reader.update({ ...keys, ...extra }, facing);
    if (s) out.push(s.id);
  };
  for (const step of steps) {
    if (step === 'P') tick({ punch: true });
    else if (step === 'K') tick({ kick: true });
    else if (typeof step === 'object') { dir = step.dir; for (let i = 0; i < step.frames; i++) tick(); }
    else { dir = step; for (let i = 0; i < hold; i++) tick(); }
  }
  return out;
}

const reader = (sprite) => new MotionReader(specialsFor(sprite));

test('las direcciones se leen relativas a hacia dónde mira', () => {
  assert.equal(toNumpad({ right: true }, 1), 6);
  assert.equal(toNumpad({ right: true }, -1), 4);
  assert.equal(toNumpad({ down: true, right: true }, 1), 3);
  assert.equal(toNumpad({ down: true, left: true }, -1), 3);
  assert.equal(toNumpad({}, 1), 5);
  assert.equal(toNumpad({ left: true, right: true }, 1), 5, 'izquierda y derecha se anulan');
});

test('↓↘→ + puño lanza el proyectil', () => {
  assert.deepEqual(play(reader('capibara'), [2, 3, 6, 'P']), ['hola_mundo']);
});

test('funciona igual mirando a la izquierda', () => {
  assert.deepEqual(play(reader('capibara'), [2, 3, 6, 'P'], { facing: -1 }), ['hola_mundo']);
});

test('→↓↘ + puño es el gancho, aunque contenga un cuarto de círculo', () => {
  assert.deepEqual(play(reader('capibara'), [6, 2, 3, 'P']), ['reinicio_ascendente']);
});

test('un puño suelto o una entrada a medias no hace nada', () => {
  assert.deepEqual(play(reader('capibara'), ['P']), []);
  assert.deepEqual(play(reader('capibara'), [2, 6, 'P']), []);
  assert.deepEqual(play(reader('capibara'), [2, 3, 6, 'K']), [], 'patada no completa un especial de puño');
});

test('se permiten direcciones de más en medio', () => {
  assert.deepEqual(play(reader('capibara'), [2, 1, 2, 3, 6, 'P']), ['hola_mundo']);
});

test('la entrada vence si se hace muy lento', () => {
  const slow = Math.ceil(DEFAULTS.motionWindow / 2) + 1;
  assert.deepEqual(play(reader('capibara'), [2, 3, 6, 'P'], { hold: slow }), []);
});

test('no se dispara dos veces con la misma entrada', () => {
  assert.deepEqual(play(reader('capibara'), [2, 3, 6, 'P', 'P']), ['hola_mundo']);
});

test('↓↙← + patada es el torbellino del pajarito', () => {
  assert.deepEqual(play(reader('pajarito'), [2, 1, 4, 'K']), ['torbellino_industrial']);
});

test('patada ×3 rápido es la ráfaga de la mariposa; lenta no', () => {
  assert.deepEqual(play(reader('mariposa'), ['K', 5, 'K', 5, 'K']), ['aleteo_relampago']);
  assert.deepEqual(play(reader('mariposa'), ['K', { dir: 5, frames: 20 }, 'K', { dir: 5, frames: 20 }, 'K']), []);
});

test('puño ×3 rápido es el cortocircuito de la rata', () => {
  assert.deepEqual(play(reader('rata'), ['P', 5, 'P', 5, 'P']), ['cortocircuito']);
});

test('cargar atrás y luego adelante + puño es la embestida del perro', () => {
  const charged = [{ dir: 4, frames: DEFAULTS.chargeFrames + 2 }, 6, 'P'];
  assert.deepEqual(play(reader('perro_mecanico'), charged), ['turbo_embestida']);
});

test('sin carga suficiente no hay embestida', () => {
  const short = [{ dir: 4, frames: DEFAULTS.chargeFrames - 10 }, 6, 'P'];
  assert.deepEqual(play(reader('perro_mecanico'), short), []);
});

test('la carga también vale agachado hacia atrás (↙)', () => {
  assert.deepEqual(play(reader('perro_mecanico'), [{ dir: 1, frames: DEFAULTS.chargeFrames + 2 }, 6, 'P']), ['turbo_embestida']);
});

test('cada personaje tiene un proyectil y un especial propio con datos completos', () => {
  const ids = new Set();
  for (const [sprite, list] of Object.entries(SPECIALS)) {
    assert.equal(list.length, 2, sprite);
    assert.equal(list.filter((s) => s.type === 'projectile').length, 1, `${sprite}: un proyectil`);
    for (const s of list) {
      assert.ok(!ids.has(s.id), `id repetido: ${s.id}`);
      ids.add(s.id);
      assert.ok(MOTIONS[s.motion], `${s.id}: entrada desconocida`);
      assert.ok(['punch', 'kick'].includes(s.button));
      for (const k of ['startup', 'active', 'recovery', 'damage']) assert.ok(s[k] > 0, `${s.id}.${k}`);
      assert.ok(inputLabel(s).length > 0);
    }
  }
  const second = new Set(Object.values(SPECIALS).map((l) => l.find((s) => s.type !== 'projectile').type));
  assert.equal(second.size, 5, 'cada especial propio es de un tipo distinto');
});

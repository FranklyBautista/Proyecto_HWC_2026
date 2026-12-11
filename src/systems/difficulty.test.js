import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getDifficulty,
  getTowerDifficulty,
  adaptiveFactor,
  adaptProfile,
  FACIL,
  JEFE,
  RIVAL_BASE_HP,
  ADAPTIVE_MAX,
  MIN_ATTACK_COOLDOWN,
  MIN_REACTION_MS,
} from './difficulty.js';

/** Campos que usan los cerebros de src/ai/ y la escena de combate. */
const CONTRACT = ['rivalHp', 'attackCooldown', 'reactionMs', 'blockChance', 'aggression'];

test('devuelve los campos que usan los cerebros y el combate', () => {
  for (let level = 0; level < 4; level++) {
    const d = getDifficulty(level);
    for (const k of CONTRACT) assert.equal(typeof d[k], 'number', `${k} en el nivel ${level}`);
  }
});

test('el piso 1 sin reintentos parte de FACIL', () => {
  const d = getDifficulty(0, { style: 'mixed' });
  assert.equal(d.reactionMs, FACIL.reactionMs);
  assert.equal(d.attackCooldown, FACIL.attackCooldown);
  assert.equal(d.rivalHp, Math.round(RIVAL_BASE_HP * FACIL.hpMult));
});

test('el nivel 3 (jefe) es más difícil que el 0 en cada campo', () => {
  const easy = getDifficulty(0);
  const hard = getDifficulty(3);
  assert.ok(hard.rivalHp > easy.rivalHp);
  assert.ok(hard.attackCooldown < easy.attackCooldown);
  assert.ok(hard.reactionMs < easy.reactionMs);
  assert.ok(hard.blockChance > easy.blockChance);
  assert.ok(hard.aggression > easy.aggression);
});

for (const style of ['aggressive', 'defensive', 'mixed']) {
  test(`con comportamiento ${style}, cada piso es más difícil que el anterior`, () => {
    const [a, b, c] = [0, 1, 2].map((f) => getDifficulty(f, { style }));
    for (const [easier, harder] of [[a, b], [b, c]]) {
      assert.ok(harder.reactionMs < easier.reactionMs, 'reacciona más rápido');
      assert.ok(harder.blockChance > easier.blockChance, 'bloquea más');
      assert.ok(harder.aggression > easier.aggression, 'presiona más');
      assert.ok(harder.attackCooldown < easier.attackCooldown, 'ataca más seguido');
      assert.ok(harder.mistakeChance < easier.mistakeChance, 'se equivoca menos');
      assert.ok(harder.rivalHp > easier.rivalHp, 'tiene más vida');
    }
  });
}

test('el jefe es el más difícil de la torre', () => {
  const tower = getTowerDifficulty(4);
  const boss = tower[3];
  assert.equal(boss.boss, true);
  for (const d of tower.slice(0, 3)) {
    assert.ok(boss.reactionMs < d.reactionMs);
    assert.ok(boss.rivalHp > d.rivalHp);
    assert.ok(boss.damageMult > d.damageMult);
  }
});

test('la fase 2 del jefe ataca más y se cubre menos', () => {
  const boss = getDifficulty(3);
  assert.ok(boss.phase2.aggression > boss.aggression);
  assert.ok(boss.phase2.blockChance < boss.blockChance);
  assert.ok(boss.phase2.attackCooldown < boss.attackCooldown);
  assert.ok(boss.phase2.damageMult > boss.damageMult);
  assert.equal(getDifficulty(2).phase2, undefined, 'solo el jefe tiene fase 2');
});

test('agresivo y defensivo son distintos en el mismo piso; acepta los nombres de fighters.js', () => {
  const ag = getDifficulty(1, { style: 'aggressive' });
  const de = getDifficulty(1, { style: 'defensive' });
  assert.equal(ag.style, 'agresivo');
  assert.equal(de.style, 'defensivo');
  assert.ok(ag.aggression > de.aggression);
  assert.ok(de.blockChance > ag.blockChance);
  assert.ok(ag.attackCooldown < de.attackCooldown);
  assert.deepEqual(getDifficulty(1, { style: 'agresivo' }), ag);
  assert.throws(() => getDifficulty(0, { style: 'zen' }));
});

test('cada derrota en el piso lo hace más fácil, con un tope de 3', () => {
  const tries = [0, 1, 2, 3, 10].map((retries) => getDifficulty(3, { retries }));
  for (let i = 1; i < 4; i++) {
    assert.ok(tries[i].reactionMs > tries[i - 1].reactionMs);
    assert.ok(tries[i].blockChance < tries[i - 1].blockChance);
    assert.ok(tries[i].rivalHp < tries[i - 1].rivalHp);
  }
  const strip = ({ retries, phase2, ...rest }) => rest;
  assert.deepEqual(strip(tries[4]), strip(tries[3]), 'tope en 3 derrotas');
  assert.ok(tries[3].reactionMs < FACIL.reactionMs, 'el jefe nunca queda tan fácil como el piso 1');
});

test('probabilidades entre 0 y 1 y tiempos sobre su mínimo, incluso fuera de rango', () => {
  for (let level = -2; level <= 10; level++) {
    for (const retries of [0, 5]) {
      const d = getDifficulty(level, { retries });
      for (const p of [d, d.phase2].filter(Boolean)) {
        for (const k of ['blockChance', 'aggression', 'punishChance', 'antiAirChance', 'heavyRatio', 'mistakeChance']) {
          assert.ok(p[k] >= 0 && p[k] <= 1, `${k}=${p[k]}`);
        }
        assert.ok(p.attackCooldown >= MIN_ATTACK_COOLDOWN);
        assert.ok(p.reactionMs >= MIN_REACTION_MS);
      }
    }
  }
});

test('funciona con torres de otro tamaño', () => {
  assert.equal(getTowerDifficulty(6).length, 6);
  assert.ok(getTowerDifficulty(6)[5].boss);
  assert.equal(getDifficulty(1, { floors: 2 }).reactionMs, JEFE.reactionMs);
  assert.throws(() => getDifficulty(0, { floors: 1 }));
});

test('el ajuste en vivo está acotado y solo toca la habilidad', () => {
  assert.equal(adaptiveFactor(1, 0), ADAPTIVE_MAX);
  assert.equal(adaptiveFactor(0, 1), -ADAPTIVE_MAX);
  const d = getDifficulty(1);
  const harder = adaptProfile(d, 0.5);
  assert.ok(harder.reactionMs < d.reactionMs);
  assert.ok(harder.blockChance > d.blockChance);
  assert.equal(harder.rivalHp, d.rivalHp);
  assert.equal(harder.damageMult, d.damageMult);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDifficulty } from './difficulty.js';

test('level 0 matches the documented formulas', () => {
  assert.deepEqual(getDifficulty(0), {
    rivalHp: 70,
    attackCooldown: 2000,
    reactionMs: 400,
    blockChance: 0.35,
    aggression: 0.3,
  });
});

test('level 3 is harder than level 0 in every field', () => {
  const easy = getDifficulty(0);
  const hard = getDifficulty(3);
  assert.ok(hard.rivalHp > easy.rivalHp);
  assert.ok(hard.attackCooldown < easy.attackCooldown);
  assert.ok(hard.reactionMs < easy.reactionMs);
  assert.ok(hard.blockChance > easy.blockChance);
  assert.ok(hard.aggression > easy.aggression);
});

test('chances stay between 0 and 1 and times never go below their minimum', () => {
  // Se prueba también más allá del piso 3 para comprobar los topes.
  for (let level = 0; level <= 10; level++) {
    const d = getDifficulty(level);
    assert.ok(d.blockChance >= 0 && d.blockChance <= 1);
    assert.ok(d.aggression >= 0 && d.aggression <= 1);
    assert.ok(d.attackCooldown >= 500);
    assert.ok(d.reactionMs >= 120);
  }
});

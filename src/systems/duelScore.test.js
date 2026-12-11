import { test } from 'node:test';
import assert from 'node:assert/strict';
import { duelScore, duelWinner, POINTS_PER_HIT, WIN_BONUS } from './duelScore.js';

test('each landed hit is worth 10 points', () => {
  assert.equal(duelScore({ hits: 3, damage: 0, won: false }), 3 * POINTS_PER_HIT);
});

test('the damage dealt adds one point per hit point', () => {
  assert.equal(duelScore({ hits: 0, damage: 42, won: false }), 42);
});

test('winning adds the 100 point bonus and losing does not', () => {
  assert.equal(duelScore({ hits: 1, damage: 10, won: true }), 10 + 10 + WIN_BONUS);
  assert.equal(duelScore({ hits: 1, damage: 10, won: false }), 20);
});

test('missing numbers count as zero', () => {
  assert.equal(duelScore(), 0);
  assert.equal(duelScore({}), 0);
});

test('the winner is the player who is not in KO', () => {
  assert.equal(duelWinner(false, true), 0); // gana el jugador 1
  assert.equal(duelWinner(true, false), 1); // gana el jugador 2
});

test('two players in KO at once is a draw and nobody in KO is undecided', () => {
  assert.equal(duelWinner(true, true), null);
  assert.equal(duelWinner(false, false), undefined);
});

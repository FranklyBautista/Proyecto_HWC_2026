import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIntent } from './controlMap.js';

// buildIntent(pulsadas, recienPulsadas): ambos son conjuntos de nombres de tecla.
const intent = (down = [], just = []) => buildIntent(new Set(down), new Set(just));

test('no keys pressed gives an empty intent', () => {
  assert.deepEqual(intent(), {
    left: false, right: false, jump: false, crouch: false, block: false, attack: null,
  });
});

// Cada tecla de ataque debe producir su golpe (al pulsarla en ese frame).
for (const [key, move] of [
  ['A', 'punch_light'],
  ['S', 'punch_heavy'],
  ['Z', 'kick_light'],
  ['X', 'kick_heavy'],
]) {
  test(`${key} just pressed maps to ${move}`, () => {
    assert.equal(intent([key], [key]).attack, move);
  });
}

test('holding an attack key without a fresh press does not attack again', () => {
  assert.equal(intent(['A'], []).attack, null);
});

test('arrow keys move, jump and crouch', () => {
  assert.equal(intent(['LEFT']).left, true);
  assert.equal(intent(['RIGHT']).right, true);
  assert.equal(intent(['DOWN']).crouch, true);
  assert.equal(intent(['UP'], ['UP']).jump, true);
});

test('jump only fires on the frame the up arrow is pressed', () => {
  assert.equal(intent(['UP'], []).jump, false);
});

test('block is active while D is held', () => {
  assert.equal(intent(['D'], ['D']).block, true);
  assert.equal(intent(['D'], []).block, true);
  assert.equal(intent([]).block, false);
});

test('old keys J K U I L and WASD produce nothing', () => {
  for (const key of ['J', 'K', 'U', 'I', 'L', 'W']) {
    assert.deepEqual(intent([key], [key]), intent(), `la tecla ${key} no debe hacer nada`);
  }
});

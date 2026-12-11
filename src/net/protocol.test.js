import test from 'node:test';
import assert from 'node:assert/strict';
import { MSG, STATE_HZ, PING_MS, TIMEOUT_MS, smoothValue, isNewer } from './protocol.js';

test('MSG exposes the seven message types', () => {
  assert.deepEqual(MSG, {
    PICK: 'pick', READY: 'ready', START: 'start', INTENT: 'intent',
    STATE: 'state', FIN: 'fin', REMATCH: 'rematch',
  });
});

test('timing constants match the design', () => {
  assert.equal(STATE_HZ, 30);
  assert.equal(PING_MS, 2000);
  assert.equal(TIMEOUT_MS, 6000);
});

test('smoothValue moves part of the way to the target', () => {
  assert.equal(smoothValue(0, 100, 0.25), 25);
  assert.equal(smoothValue(100, 0, 0.5), 50);
});

test('smoothValue snaps to the target when the gap is under 0.5', () => {
  assert.equal(smoothValue(10, 10.4, 0.1), 10.4);
  assert.equal(smoothValue(10, 9.6, 0.1), 9.6);
});

test('isNewer accepts only strictly newer states', () => {
  assert.equal(isNewer(5, 6), true);
  assert.equal(isNewer(5, 5), false);
  assert.equal(isNewer(5, 4), false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  POWERUP_TYPES,
  pickPowerupType,
  powerupBox,
  applyPowerup,
  tickBuffs,
} from './powerups.js';

const mockFighter = (overrides = {}) => ({
  hp: 60,
  maxHp: 100,
  isKO: false,
  buffs: {},
  ...overrides,
});

test('pickPowerupType returns a valid powerup definition across rng bounds', () => {
  assert.equal(pickPowerupType(() => 0).id, 'cafe');
  assert.equal(pickPowerupType(() => 0.5).id, 'turbo');
  assert.equal(pickPowerupType(() => 0.99).id, 'overclock');
});

test('powerupBox is centered on x and y', () => {
  assert.deepEqual(powerupBox(400, 380, 40), { x: 380, y: 360, w: 40, h: 40 });
});

test('cafe heals up to maxHp without overflowing', () => {
  const f = mockFighter({ hp: 85, maxHp: 100 });
  const res = applyPowerup(f, 'cafe');
  assert.equal(f.hp, 100);
  assert.equal(res.healed, 15);
});

test('turbo and overclock boost speed and damage and expire after their duration', () => {
  const f = mockFighter();
  applyPowerup(f, 'turbo');
  applyPowerup(f, 'overclock');

  const mid = tickBuffs(f, 3000);
  assert.equal(mid.speedBoost, POWERUP_TYPES.turbo.speedFactor);
  assert.equal(mid.damageBoost, POWERUP_TYPES.overclock.damageFactor);
  assert.deepEqual(mid.active.sort(), ['overclock', 'turbo']);

  const end = tickBuffs(f, 3500);
  assert.equal(end.speedBoost, 1);
  assert.equal(end.damageBoost, 1);
  assert.deepEqual(end.active, []);
});

test('KO fighters cannot pick up powerups', () => {
  const f = mockFighter({ hp: 0, isKO: true });
  assert.equal(applyPowerup(f, 'cafe'), null);
  assert.equal(f.hp, 0);
});

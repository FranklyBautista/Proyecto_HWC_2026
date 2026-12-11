import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROSTER, getCharacter, altSkin, fighterFor } from './roster.js';

test('the roster has the 5 playable characters with unique ids and a sprite each', () => {
  assert.equal(ROSTER.length, 5);
  assert.equal(new Set(ROSTER.map((c) => c.id)).size, 5);
  for (const c of ROSTER) {
    assert.ok(c.sprite, `${c.id} needs a sprite`);
    assert.ok(c.name, `${c.id} needs a name`);
  }
});

test('an unknown character id falls back to the first one', () => {
  assert.equal(getCharacter('no-existe'), ROSTER[0]);
  assert.equal(getCharacter(undefined), ROSTER[0]);
});

test('an alternate skin changes the hue and keeps the other fields', () => {
  const alt = altSkin({ hue: 0, brightness: 0.8 });
  assert.notEqual(alt.hue, 0);
  assert.equal(alt.brightness, 0.8);
});

test('the alternate hue stays inside 0 to 359', () => {
  assert.ok(altSkin({ hue: 290 }).hue < 360);
  assert.ok(altSkin({}).hue >= 0);
});

test('a player repeating the same character gets another color, otherwise the original', () => {
  const normal = fighterFor('rata');
  const repeated = fighterFor('rata', { sameAsOpponent: true });
  assert.equal(normal.skin.hue ?? 0, getCharacter('rata').skin.hue ?? 0);
  assert.notEqual(repeated.skin.hue, normal.skin.hue ?? 0);
  assert.equal(repeated.sprite, normal.sprite); // mismo personaje, otro color
});

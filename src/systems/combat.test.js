import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rectsOverlap, bodyBox, attackBox, calcDamage, applyDamage } from './combat.js';

// Datos reales del sprite del chigüire (public/assets/sprites/capibara_spritesheet.json).
const ORIGIN = { x: 40, y: 90 };
const PUNCH_HIT_POINT = { x: 72, y: 67 };
const PUNCH_SIZE = { w: 16, h: 22 };
const SCALE = 3.2;
const FLOOR = 430;

test('boxes that share an area overlap', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  const b = { x: 5, y: 5, w: 10, h: 10 };
  assert.equal(rectsOverlap(a, b), true);
  assert.equal(rectsOverlap(b, a), true); // el orden no importa
});

test('boxes that only touch at an edge do not overlap', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  const b = { x: 10, y: 0, w: 10, h: 10 };
  assert.equal(rectsOverlap(a, b), false);
});

test('boxes that are far apart do not overlap', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  const b = { x: 100, y: 100, w: 10, h: 10 };
  assert.equal(rectsOverlap(a, b), false);
});

test('the body box is centered on x and stands on the floor', () => {
  const box = bodyBox(400, FLOOR, SCALE);
  assert.equal(box.x + box.w / 2, 400); // centrada en x
  assert.equal(box.y + box.h, FLOOR); // la parte de abajo toca el suelo
});

test('a crouching body box is shorter but still on the floor', () => {
  const standing = bodyBox(400, FLOOR, SCALE);
  const crouching = bodyBox(400, FLOOR, SCALE, true);
  assert.ok(crouching.h < standing.h);
  assert.equal(crouching.y + crouching.h, FLOOR);
});

test('a punch facing right lands in front of the fighter, at the hit point', () => {
  const box = attackBox(300, FLOOR, 1, PUNCH_HIT_POINT, ORIGIN, PUNCH_SIZE, SCALE);
  const center = box.x + box.w / 2;
  assert.equal(center, 300 + (72 - 40) * SCALE); // 32 px de sprite hacia adelante
  assert.ok(center > 300);
});

test('the same punch facing left is the mirror image', () => {
  const right = attackBox(300, FLOOR, 1, PUNCH_HIT_POINT, ORIGIN, PUNCH_SIZE, SCALE);
  const left = attackBox(300, FLOOR, -1, PUNCH_HIT_POINT, ORIGIN, PUNCH_SIZE, SCALE);
  const centerRight = right.x + right.w / 2;
  const centerLeft = left.x + left.w / 2;
  // Mismo alcance, lado contrario (con tolerancia: los decimales de JS redondean).
  assert.ok(Math.abs(centerLeft - 300 + (centerRight - 300)) < 1e-9);
  assert.ok(centerLeft < 300);
  assert.equal(left.y, right.y); // la altura no cambia
});

test('a punch hits an opponent that is close and misses one that is far', () => {
  const punch = attackBox(300, FLOOR, 1, PUNCH_HIT_POINT, ORIGIN, PUNCH_SIZE, SCALE);
  const close = bodyBox(300 + 160, FLOOR, SCALE);
  const far = bodyBox(300 + 400, FLOOR, SCALE);
  assert.equal(rectsOverlap(punch, close), true);
  assert.equal(rectsOverlap(punch, far), false);
});

test('a punch misses an opponent standing behind the attacker', () => {
  const punch = attackBox(300, FLOOR, 1, PUNCH_HIT_POINT, ORIGIN, PUNCH_SIZE, SCALE);
  const behind = bodyBox(300 - 160, FLOOR, SCALE);
  assert.equal(rectsOverlap(punch, behind), false);
});

test('an unblocked hit does the full damage', () => {
  assert.equal(calcDamage(13, false), 13);
});

test('a blocked hit does less damage, but never less than 1', () => {
  assert.equal(calcDamage(10, true), 2); // 20 % de 10
  assert.equal(calcDamage(1, true), 1); // el mínimo es 1
  assert.ok(calcDamage(13, true) < 13);
});

test('health goes down by the damage and never below zero', () => {
  assert.equal(applyDamage(100, 6), 94);
  assert.equal(applyDamage(5, 15), 0);
  assert.equal(applyDamage(0, 10), 0);
});

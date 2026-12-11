import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_RECORDS, qualifies, insertRecord, parseRecords, sanitizeName, cycleChar } from './records.js';

const rec = (score, name = 'AAA', extra = {}) => ({ name, score, floor: 3, victory: false, date: '2026-12-11', ...extra });

test('insertar en medio deja la tabla ordenada', () => {
  const list = [rec(9000), rec(5000), rec(1000)];
  const { list: out, rank } = insertRecord(list, rec(6000, 'NEW'));
  assert.deepEqual(out.map((r) => r.score), [9000, 6000, 5000, 1000]);
  assert.equal(rank, 1);
  assert.equal(out[1].name, 'NEW');
  assert.equal(list.length, 3, 'no modifica la lista original');
});

test('con la tabla llena, el último sale', () => {
  const list = [5000, 4000, 3000, 2000, 1000].map((s) => rec(s));
  const { list: out, rank } = insertRecord(list, rec(1500, 'NEW'));
  assert.equal(out.length, MAX_RECORDS);
  assert.equal(rank, 4);
  assert.deepEqual(out.map((r) => r.score), [5000, 4000, 3000, 2000, 1500]);
});

test('con empate, el récord más antiguo queda arriba', () => {
  const { list: out, rank } = insertRecord([rec(3000, 'OLD'), rec(1000)], rec(3000, 'NEW'));
  assert.deepEqual(out.map((r) => r.name), ['OLD', 'NEW', 'AAA']);
  assert.equal(rank, 1);
});

test('un puntaje que no entra no cambia la tabla', () => {
  const list = [5000, 4000, 3000, 2000, 1000].map((s) => rec(s));
  assert.equal(qualifies(list, 1000), false, 'igual al último no entra');
  assert.equal(qualifies(list, 999), false);
  assert.equal(qualifies(list, 1001), true);
  const { list: out, rank } = insertRecord(list, rec(1000, 'NEW'));
  assert.equal(rank, -1);
  assert.deepEqual(out, list);
});

test('cero puntos no entra, ni con la tabla vacía', () => {
  assert.equal(qualifies([], 0), false);
  assert.equal(qualifies([], 1), true);
  assert.equal(insertRecord([], rec(0)).rank, -1);
});

test('datos dañados: se ignoran sin romper', () => {
  assert.deepEqual(parseRecords('no es json'), []);
  assert.deepEqual(parseRecords(null), []);
  assert.deepEqual(parseRecords('{"score": 5}'), []);
  const raw = JSON.stringify([rec(100), { name: 'BAD' }, rec(-5), rec(300, 'x!y'), 'basura', rec(200)]);
  const out = parseRecords(raw);
  assert.deepEqual(out.map((r) => r.score), [300, 200, 100], 'válidos y ordenados');
  assert.equal(out[0].name, 'XY ', 'nombre limpiado');
});

test('nunca más de 5 al leer', () => {
  const raw = JSON.stringify([1, 2, 3, 4, 5, 6, 7].map((s) => rec(s * 100)));
  assert.deepEqual(parseRecords(raw).map((r) => r.score), [700, 600, 500, 400, 300]);
});

test('iniciales: 3 caracteres A-Z o 0-9, en mayúsculas', () => {
  assert.equal(sanitizeName('abc'), 'ABC');
  assert.equal(sanitizeName('chigüire'), 'CHI');
  assert.equal(sanitizeName('a-1'), 'A1 ');
  assert.equal(sanitizeName(''), '   ');
  assert.equal(sanitizeName(undefined), '   ');
});

test('cambiar letra con las flechas da la vuelta', () => {
  assert.equal(cycleChar('A', +1), 'B');
  assert.equal(cycleChar('A', -1), '9');
  assert.equal(cycleChar('9', +1), 'A');
  assert.equal(cycleChar('Z', +1), '0');
  assert.equal(cycleChar(' ', +1), 'A');
});

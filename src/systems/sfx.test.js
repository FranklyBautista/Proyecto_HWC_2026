import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hitSound, whooshSound, panFor, detune, createLimiter } from './sfx.js';
import { SOUNDS } from '../data/sounds.js';
import { MOVES } from '../data/moves.js';

test('golpe que entra: ligero o fuerte según el daño', () => {
  assert.equal(hitSound(MOVES.punch_light), 'hit_light');
  assert.equal(hitSound(MOVES.kick_light), 'hit_light');
  assert.equal(hitSound(MOVES.punch_heavy), 'hit_heavy');
  assert.equal(hitSound(MOVES.kick_heavy), 'hit_heavy');
});

test('bloqueo suena igual sea ligero o fuerte', () => {
  assert.equal(hitSound(MOVES.punch_light, { blocked: true }), 'block');
  assert.equal(hitSound(MOVES.kick_heavy, { blocked: true }), 'block');
});

test('el KO gana al impacto y al bloqueo', () => {
  assert.equal(hitSound(MOVES.punch_light, { ko: true }), 'ko');
  assert.equal(hitSound(MOVES.kick_heavy, { blocked: true, ko: true }), 'ko');
});

test('golpe al aire: ligero o fuerte', () => {
  assert.equal(whooshSound(MOVES.punch_light), 'whoosh_light');
  assert.equal(whooshSound(MOVES.kick_heavy), 'whoosh_heavy');
});

test('paneo: izquierda, centro, derecha y tope', () => {
  assert.equal(panFor(480, 960), 0);
  assert.ok(panFor(100, 960) < 0);
  assert.ok(panFor(800, 960) > 0);
  assert.equal(panFor(0, 960), -0.8);
  assert.equal(panFor(960, 960), 0.8);
  assert.equal(panFor(2000, 960), 0.8);
});

test('variación de tono dentro del rango', () => {
  assert.equal(detune(() => 0.5, 60), 0);
  assert.equal(detune(() => 0, 60), -60);
  assert.equal(detune(() => 1, 60), 60);
  assert.notEqual(detune(() => 0.2), detune(() => 0.7));
});

test('el mismo sonido no se repite antes de 40 ms', () => {
  const canPlay = createLimiter(40);
  assert.equal(canPlay('hit_light', 1000), true);
  assert.equal(canPlay('hit_light', 1020), false); // dos impactos en el mismo cuadro
  assert.equal(canPlay('block', 1020), true); // otro sonido sí
  assert.equal(canPlay('hit_light', 1040), true);
});

test('recetas válidas', () => {
  const types = ['square', 'triangle', 'sawtooth', 'sine', 'noise'];
  for (const [id, sound] of Object.entries(SOUNDS)) {
    assert.ok(sound.layers.length > 0, id);
    for (const l of sound.layers) {
      assert.ok(types.includes(l.type), `${id}: tipo ${l.type}`);
      assert.ok(l.freq > 0 && (l.freqEnd ?? 1) > 0, `${id}: frecuencia`);
      assert.ok(l.decay > 0 && l.gain > 0 && l.gain <= 1, `${id}: envolvente`);
    }
  }
});

test('todo sonido que se usa existe en el catálogo', () => {
  const used = new Set();
  for (const move of Object.values(MOVES)) {
    used.add(whooshSound(move));
    for (const blocked of [false, true]) for (const ko of [false, true]) used.add(hitSound(move, { blocked, ko }));
  }
  // Ids escritos a mano en las llamadas a playSfx del código.
  const walk = (dir) =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : [];
    });
  for (const file of walk(fileURLToPath(new URL('..', import.meta.url)))) {
    for (const m of readFileSync(file, 'utf8').matchAll(/playSfx\([^,]+,\s*'([a-z_]+)'/g)) used.add(m[1]);
  }
  for (const id of used) assert.ok(SOUNDS[id], `falta el sonido ${id}`);
});

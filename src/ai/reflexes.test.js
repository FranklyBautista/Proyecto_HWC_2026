import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReflexes, BLOCK_MS } from './reflexes.js';
import { createAggressiveBrain } from './aggressive.js';
import { createBrain } from './index.js';
import { getDifficulty } from '../systems/difficulty.js';

const fighter = (x, extra = {}) => ({ x, y: 430, state: 'idle', free: true, isKO: false, ...extra });
const always = () => 0;
const never = () => 0.99;
/** Cerebro de relleno: siempre camina a la derecha, para saber cuándo decide él. */
const walker = () => ({ right: true });
const profile = (extra = {}) => ({ ...getDifficulty(1), mistakeChance: 0, ...extra });

test('guardia: bloquea tras su tiempo de reacción y luego suelta', () => {
  const d = profile({ blockChance: 1, reactionMs: 200 });
  const brain = withReflexes(walker, { difficulty: d, rng: always });
  const self = fighter(500);
  assert.deepEqual(brain(self, fighter(400, { state: 'attack' }), 16), { right: true }); // aún reacciona
  assert.deepEqual(brain(self, fighter(400, { state: 'attack' }), 200), { block: true }); // ya bloquea
  assert.deepEqual(brain(self, fighter(400), BLOCK_MS), { right: true }); // terminó el bloqueo
});

test('guardia: con blockChance 0 o con errores seguros, no bloquea', () => {
  for (const d of [profile({ blockChance: 0 }), profile({ blockChance: 1, mistakeChance: 1 })]) {
    const brain = withReflexes(walker, { difficulty: d, rng: always });
    brain(fighter(500), fighter(400, { state: 'attack' }), 16);
    assert.deepEqual(brain(fighter(500), fighter(400, { state: 'attack' }), 1000), { right: true });
  }
});

test('guardia: desactivada (cerebro defensivo) no bloquea por su cuenta', () => {
  const brain = withReflexes(walker, { difficulty: profile({ blockChance: 1 }), rng: always, guard: false });
  brain(fighter(500), fighter(400, { state: 'attack' }), 16);
  assert.deepEqual(brain(fighter(500), fighter(400, { state: 'attack' }), 1000), { right: true });
});

test('antiaéreo: recibe con golpe fuerte a quien salta cerca, una vez por salto', () => {
  const brain = withReflexes(walker, { difficulty: profile({ antiAirChance: 1 }), rng: always });
  assert.deepEqual(brain(fighter(500), fighter(420, { state: 'jump' }), 16), { attack: 'punch_heavy' });
  assert.deepEqual(brain(fighter(500), fighter(450, { state: 'jump' }), 16), { right: true });
});

test('antiaéreo: espera a que quien salta esté cerca', () => {
  const brain = withReflexes(walker, { difficulty: profile({ antiAirChance: 1 }), rng: always });
  assert.deepEqual(brain(fighter(500), fighter(100, { state: 'jump' }), 16), { right: true }); // lejos
  assert.deepEqual(brain(fighter(500), fighter(380, { state: 'jump' }), 16), { attack: 'punch_heavy' }); // ya cerca
});

test('castigo: pega a quien falló y se queda recuperando a tiro', () => {
  const brain = withReflexes(walker, { difficulty: profile({ punishChance: 1, heavyRatio: 1 }), rng: always });
  assert.deepEqual(brain(fighter(500), fighter(400, { state: 'recover' }), 16), { attack: 'kick_heavy' });
});

test('castigo: no castiga si está fuera de alcance', () => {
  const brain = withReflexes(walker, { difficulty: profile({ punishChance: 1 }), rng: always });
  assert.deepEqual(brain(fighter(500), fighter(100, { state: 'recover' }), 16), { right: true });
});

test('sin poder actuar, deja decidir al cerebro (que devuelve vacío)', () => {
  const brain = createBrain('aggressive', { level: 3, rng: always });
  assert.deepEqual(brain(fighter(500, { free: false, state: 'hit' }), fighter(400, { state: 'attack' }), 16), {});
});

test('agresivo: cerca y esperando su turno, a veces salta por encima del rival', () => {
  const d = { ...getDifficulty(0), attackCooldown: 5000 };
  const brain = createAggressiveBrain({ difficulty: d, rng: never });
  const self = fighter(300);
  const foe = fighter(400);
  assert.ok(brain(self, foe, 1000).attack); // ataca y queda esperando
  const always2 = createAggressiveBrain({ difficulty: d, rng: always });
  always2(self, foe, 1000); // ataca
  always2(self, foe, 16); // decide retirarse (rng 0 < 1 - aggression)
  const jumped = [];
  for (let t = 0; t < 2000; t += 100) {
    const intent = always2(self, foe, 100);
    if (intent.jump) jumped.push(intent);
  }
  assert.ok(jumped.length > 0, 'salta en algún momento');
  assert.equal(jumped[0].right, true, 'salta hacia el rival, para cruzarlo');
});

test('agresivo: heavyRatio 1 solo lanza golpes fuertes, 0 solo ligeros', () => {
  for (const [ratio, want] of [[1, /_heavy$/], [0, /_light$/]]) {
    const brain = createAggressiveBrain({ difficulty: { ...getDifficulty(0), heavyRatio: ratio }, rng: () => 0.5 });
    const move = brain(fighter(300), fighter(400), 1000).attack;
    assert.match(move, want);
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAggressiveBrain } from './aggressive.js';
import { createDefensiveBrain } from './defensive.js';
import { createBrain } from './index.js';
import { getDifficulty } from '../systems/difficulty.js';

// Luchadores simulados: solo tienen los campos que un cerebro puede leer.
const fighter = (x, extra = {}) => ({ x, y: 430, state: 'idle', free: true, isKO: false, ...extra });
// Azar fijo: 0 = "siempre cae en la acción", 0.99 = "nunca cae".
const always = () => 0;
const never = () => 0.99;
const LIGHT = ['punch_light', 'kick_light'];

// --- Contrato de un cerebro ------------------------------------------------

const BEHAVIORS = ['aggressive', 'defensive', 'mixed'];

for (const behavior of BEHAVIORS) {
  test(`${behavior}: returns an empty intent when the foe is KO`, () => {
    const brain = createBrain(behavior, { level: 0, rng: never });
    assert.deepEqual(brain(fighter(700), fighter(260, { state: 'ko', isKO: true }), 16), {});
  });

  test(`${behavior}: returns an empty intent when it cannot act`, () => {
    const brain = createBrain(behavior, { level: 0, rng: never });
    assert.deepEqual(brain(fighter(700, { free: false, state: 'hit' }), fighter(260), 16), {});
    assert.deepEqual(brain(fighter(700, { state: 'ko', isKO: true, free: false }), fighter(260), 16), {});
  });

  test(`${behavior}: never modifies self or foe`, () => {
    // Objetos congelados: en módulos ES, escribir en ellos lanza un error.
    const self = Object.freeze(fighter(700));
    const foe = Object.freeze(fighter(300, { state: 'attack' }));
    const brain = createBrain(behavior, { level: 1, rng: always });
    for (let i = 0; i < 100; i++) brain(self, foe, 100);
    assert.deepEqual(self, fighter(700));
    assert.deepEqual(foe, fighter(300, { state: 'attack' }));
  });
}

// --- Agresivo --------------------------------------------------------------

test('aggressive: walks toward a foe that is far away and does not attack', () => {
  const brain = createAggressiveBrain({ level: 0, rng: never });
  const right = brain(fighter(300), fighter(600), 16); // foe a la derecha
  assert.equal(right.right, true);
  assert.equal(right.attack, undefined);
  const left = brain(fighter(600), fighter(300), 16); // foe a la izquierda
  assert.equal(left.left, true);
  assert.equal(left.attack, undefined);
});

test('aggressive: attacks when in range and then waits for the cooldown', () => {
  const brain = createAggressiveBrain({ level: 0, rng: never });
  const self = fighter(300);
  const foe = fighter(400); // a tiro
  assert.ok(brain(self, foe, 1000).attack); // pasó la pausa inicial
  assert.equal(brain(self, foe, 16).attack, undefined); // en espera
  assert.equal(brain(self, foe, 1000).attack, undefined); // aún no pasa el cooldown
  assert.ok(brain(self, foe, 3000).attack); // ya pasó: ataca otra vez
});

test('aggressive: backs away for a while after attacking when the dice say so', () => {
  const brain = createAggressiveBrain({ level: 0, rng: always }); // 0 < 1 - aggression
  const self = fighter(300);
  const foe = fighter(400); // el foe está a la derecha, así que alejarse es ir a la izquierda
  assert.ok(brain(self, foe, 1000).attack);
  const retreat = brain(self, foe, 16);
  assert.equal(retreat.left, true);
  assert.notEqual(retreat.right, true);
  assert.notEqual(brain(self, foe, 500).left, true); // la retirada dura 400 ms y termina
});

test('aggressive: keeps pressing after attacking when the dice say so', () => {
  const brain = createAggressiveBrain({ level: 0, rng: never });
  const self = fighter(300);
  const foe = fighter(400);
  brain(self, foe, 1000); // ataca
  assert.notEqual(brain(self, foe, 16).left, true); // no se retira
});

test('aggressive: jumps toward a foe that is far away when the dice say so', () => {
  const brain = createAggressiveBrain({ level: 0, rng: always }); // 0 < aggression
  const intent = brain(fighter(200), fighter(700), 16);
  assert.equal(intent.jump, true);
  assert.equal(intent.right, true);
});

test('aggressive: does not jump when the dice say no', () => {
  const brain = createAggressiveBrain({ level: 0, rng: never });
  assert.notEqual(brain(fighter(200), fighter(700), 16).jump, true);
});

// --- Defensivo -------------------------------------------------------------

test('defensive: steps away when the foe is too close and comes closer when too far', () => {
  const brain = createDefensiveBrain({ level: 0, rng: never });
  assert.equal(brain(fighter(500), fighter(400), 16).right, true); // foe a 100 px a la izquierda: se aleja
  assert.equal(brain(fighter(500), fighter(100), 16).left, true); // foe a 400 px: se acerca
  const still = brain(fighter(500), fighter(250), 16); // 250 px: distancia buena
  assert.notEqual(still.left, true);
  assert.notEqual(still.right, true);
});

test('defensive: blocks for about 450 ms after reacting to an attack, then counterattacks', () => {
  const { reactionMs } = getDifficulty(0);
  const brain = createDefensiveBrain({ level: 0, rng: always });
  const self = fighter(500);
  const attacking = fighter(300, { state: 'attack' }); // a 200 px
  assert.notEqual(brain(self, attacking, 16).block, true); // aún reacciona
  assert.equal(brain(self, attacking, reactionMs).block, true); // ya bloquea
  assert.equal(brain(self, attacking, 300).block, true); // sigue bloqueando
  const after = brain(self, attacking, 300); // pasaron 600 ms de bloqueo > 450
  assert.notEqual(after.block, true);
  assert.ok(LIGHT.includes(after.attack)); // contraataca
});

test('defensive: never blocks when blockChance is 0', () => {
  const difficulty = { ...getDifficulty(0), blockChance: 0 };
  const brain = createDefensiveBrain({ level: 0, rng: always, difficulty });
  const self = fighter(500);
  for (let i = 0; i < 60; i++) {
    const foe = fighter(300, { state: i % 10 < 5 ? 'attack' : 'idle' }); // varios ataques seguidos
    assert.notEqual(brain(self, foe, 100).block, true);
  }
});

test('defensive: counterattacks with a light move while the foe recovers within reach', () => {
  const brain = createDefensiveBrain({ level: 0, rng: never });
  const intent = brain(fighter(500), fighter(380, { state: 'recover' }), 16); // a 120 px
  assert.ok(LIGHT.includes(intent.attack));
});

test('defensive: does not counterattack a recovering foe that is out of reach', () => {
  const brain = createDefensiveBrain({ level: 0, rng: never });
  assert.equal(brain(fighter(700), fighter(300, { state: 'recover' }), 16).attack, undefined);
});

test('defensive: from time to time steps in and throws a light move', () => {
  const brain = createDefensiveBrain({ level: 0, rng: never });
  const self = fighter(500);
  // attackCooldown(0) * 1.5 = 3000 ms: pasado ese tiempo se acerca al foe (a 250 px)...
  assert.equal(brain(self, fighter(250), 3100).left, true);
  // ...y al tenerlo a tiro lanza el golpe.
  assert.ok(LIGHT.includes(brain(self, fighter(400), 16).attack));
});

// --- Mixto -----------------------------------------------------------------

test('mixed: starts aggressive and switches to defensive within 7 seconds', () => {
  const brain = createBrain('mixed', { level: 0, rng: never });
  const self = fighter(500);
  const foe = fighter(400); // a 100 px: el agresivo no se aleja, el defensivo sí
  let backedAway = false;
  for (let t = 0; t < 4000; t += 100) backedAway ||= brain(self, foe, 100).right === true;
  assert.equal(backedAway, false); // los primeros 4 s es agresivo
  for (let t = 0; t < 3200; t += 100) backedAway ||= brain(self, foe, 100).right === true;
  assert.equal(backedAway, true); // pasados 7 s ya cambió
});

// --- Fábrica ---------------------------------------------------------------

test('createBrain: an unknown behavior falls back to aggressive without failing', () => {
  const brain = createBrain('inexistente', { level: 0, rng: never });
  assert.equal(brain(fighter(300), fighter(600), 16).right, true);
  assert.equal(brain(fighter(300), fighter(600), 16).block, undefined);
});

test('createBrain: a missing behavior falls back to aggressive', () => {
  const brain = createBrain(undefined, { level: 0, rng: never });
  assert.equal(brain(fighter(300), fighter(600), 16).right, true);
});

test('createBrain: builds the defensive brain when asked', () => {
  const brain = createBrain('defensive', { level: 0, rng: never });
  assert.equal(brain(fighter(500), fighter(400), 16).right, true); // se aleja
});

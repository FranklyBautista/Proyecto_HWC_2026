import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AiBrain, ATTACKS, DEFAULT_RANGES } from '../src/systems/aiBrain.js';
import { getDifficulty } from '../src/systems/difficulty.js';

const FRAME = 1000 / 60;

/** Aleatoriedad repetible (mulberry32). */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Aleatoriedad fija: siempre devuelve `v` (0 = todo sale "sí", 0.99 = todo sale "no"). */
const always = (v) => () => v;

const fighter = (x, state = 'idle', hp = 100) => ({ x, hp, maxHp: 100, state, onGround: state !== 'jump' });
const obs = (aiX, foeX, foeState = 'idle', extra = {}) => ({
  self: { ...fighter(aiX), ...extra.self },
  foe: { ...fighter(foeX, foeState), ...extra.foe },
});

/** Corre la IA cuadro a cuadro; `foeStateAt(t)` dice qué hace el jugador. */
function run(brain, { from = 0, to, aiX = 600, foeX = 500, foeStateAt = () => 'idle', self = {} }) {
  const out = [];
  for (let t = from; t <= to; t += FRAME) {
    out.push({ t, cmd: brain.update(obs(aiX, foeX, foeStateAt(t), { self }), t) });
  }
  return out;
}

test('no reacciona a un golpe antes de su tiempo de reacción', () => {
  const profile = getDifficulty(0); // reacción lenta
  const brain = new AiBrain(profile, { rng: always(0), adaptive: false });
  const attackAt = 1000;
  const frames = run(brain, { to: 2000, aiX: 600, foeX: 520, foeStateAt: (t) => (t >= attackAt && t < attackAt + 800 ? 'attack' : 'idle') });
  const firstBlock = frames.find((f) => f.cmd.block);
  assert.ok(firstBlock, 'termina bloqueando');
  assert.ok(firstBlock.t >= attackAt + profile.reactionMs, `bloqueó en ${firstBlock.t}`);
  assert.ok(firstBlock.t < attackAt + profile.reactionMs + 2 * FRAME);
});

test('el jefe reacciona antes que el rival del piso 1', () => {
  const firstBlockAt = (floor) => {
    const brain = new AiBrain(getDifficulty(floor), { rng: always(0), adaptive: false });
    const frames = run(brain, { to: 2000, foeX: 520, foeStateAt: (t) => (t >= 500 && t < 1500 ? 'attack' : 'idle') });
    return frames.find((f) => f.cmd.block).t;
  };
  assert.ok(firstBlockAt(3) < firstBlockAt(0));
});

test('mantiene el bloqueo mientras ve el golpe y luego lo suelta', () => {
  const profile = getDifficulty(1);
  const brain = new AiBrain(profile, { rng: always(0), adaptive: false });
  const frames = run(brain, { to: 2500, foeX: 520, foeStateAt: (t) => (t >= 500 && t < 1100 ? 'attack' : 'idle') });
  const blocking = frames.filter((f) => f.cmd.block).map((f) => f.t);
  const visibleUntil = 1100 + profile.reactionMs;
  assert.ok(Math.max(...blocking) < visibleUntil + FRAME, 'suelta al dejar de ver el golpe');
  assert.ok(Math.max(...blocking) - Math.min(...blocking) > 500, 'bloquea todo el golpe');
});

/** Proporción de golpes bloqueados sobre `n` golpes del jugador en rango. */
function blockRate(floor, n = 400, seed = 7) {
  const brain = new AiBrain(getDifficulty(floor), { rng: seeded(seed), adaptive: false });
  let blocked = 0;
  let t = 0;
  for (let i = 0; i < n; i++) {
    let sawBlock = false;
    for (const f of run(brain, { from: t, to: t + 1400, foeX: 520, foeStateAt: (x) => (x >= t + 200 && x < t + 700 ? 'attack' : 'idle') })) {
      sawBlock ||= f.cmd.block;
    }
    if (sawBlock) blocked++;
    t += 1400 + FRAME;
  }
  return blocked / n;
}

test('los pisos altos bloquean más que los bajos (simulación)', () => {
  const rates = [0, 1, 2, 3].map((f) => blockRate(f));
  assert.ok(rates[0] < rates[1] && rates[1] < rates[2] && rates[2] < rates[3], rates.join(' < '));
  for (const [f, r] of rates.entries()) {
    const expected = getDifficulty(f).blockChance;
    assert.ok(Math.abs(r - expected) < 0.08, `piso ${f}: ${r} vs ${expected}`);
  }
});

test('castiga un golpe fallado acercándose y pegando', () => {
  const brain = new AiBrain(getDifficulty(2), { rng: always(0), adaptive: false });
  const farX = 600 - (DEFAULT_RANGES.threat + 60);
  const frames = run(brain, { to: 1500, foeX: farX, foeStateAt: (t) => (t >= 300 && t < 700 ? 'attack' : 'idle') });
  const reaction = getDifficulty(2).reactionMs;
  const after = frames.filter((f) => f.t >= 300 + reaction);
  assert.equal(after[0].cmd.move, -1, 'avanza hacia el jugador (que está a la izquierda)');
  assert.ok(!frames.some((f) => f.cmd.block), 'no bloquea un golpe que no llega');
});

test('recibe un salto cercano con golpe fuerte (antiaéreo)', () => {
  const brain = new AiBrain(getDifficulty(3), { rng: always(0), adaptive: false });
  const frames = run(brain, { to: 1000, foeX: 520, foeStateAt: (t) => (t >= 200 ? 'jump' : 'idle') });
  assert.ok(frames.some((f) => f.cmd.attack === ATTACKS.punchHeavy));
});

test('no hace nada mientras recibe un golpe, ataca o está en KO, ni si el jugador cayó', () => {
  for (const state of ['hit', 'attack', 'ko']) {
    const brain = new AiBrain(getDifficulty(3), { rng: always(0) });
    const frames = run(brain, { to: 1000, foeX: 520, foeStateAt: () => 'attack', self: { state } });
    assert.ok(frames.every((f) => !f.cmd.block && !f.cmd.attack && f.cmd.move === 0), state);
  }
  const brain = new AiBrain(getDifficulty(3), { rng: always(0) });
  assert.ok(run(brain, { to: 500, foeX: 520, foeStateAt: () => 'ko' }).every((f) => !f.cmd.attack && f.cmd.move === 0));
});

test('el agresivo se acerca y el defensivo guarda distancia', () => {
  const distAfter = (style) => {
    const brain = new AiBrain(getDifficulty(1, { style }), { rng: seeded(3), adaptive: false });
    let x = 700;
    const foeX = 560; // 140 px: lejos para el agresivo, cerca para el defensivo
    for (let t = 0; t < 3000; t += FRAME) {
      const cmd = brain.update(obs(x, foeX), t);
      x += cmd.move * 2;
    }
    return Math.abs(x - foeX);
  };
  assert.ok(distAfter('agresivo') < 140, 'agresivo se acerca');
  assert.ok(distAfter('defensivo') > 140, 'defensivo se aleja');
});

test('ataca con más frecuencia en pisos altos', () => {
  const attacks = (floor) => {
    const brain = new AiBrain(getDifficulty(floor, { style: 'agresivo' }), { rng: seeded(11), adaptive: false });
    return run(brain, { to: 20000, foeX: 520 }).filter((f) => f.cmd.attack).length;
  };
  assert.ok(attacks(2) > attacks(0));
});

test('el jefe se enfurece con menos de la mitad de vida', () => {
  const boss = getDifficulty(3);
  const brain = new AiBrain(boss, { rng: always(0.99), adaptive: false });
  brain.update(obs(600, 500, 'idle', { self: { hp: 80 } }), 0);
  assert.equal(brain.phase, 1);
  brain.update(obs(600, 500, 'idle', { self: { hp: 40 } }), 16);
  assert.equal(brain.phase, 2);
  assert.equal(brain.profile.aggression, boss.phase2.aggression);
  brain.update(obs(600, 500, 'idle', { self: { hp: 60 } }), 32);
  assert.equal(brain.phase, 2, 'no vuelve a la fase 1');
});

test('un rival normal nunca entra en fase 2', () => {
  const brain = new AiBrain(getDifficulty(1));
  brain.update(obs(600, 500, 'idle', { self: { hp: 5 } }), 0);
  assert.equal(brain.phase, 1);
});

test('el ajuste en vivo aprieta a la IA cuando el jugador va ganando', () => {
  const profile = getDifficulty(1);
  const brain = new AiBrain(profile, { rng: always(0.99) });
  brain.update(obs(600, 500, 'idle', { self: { hp: 20 }, foe: { hp: 100 } }), 0);
  assert.ok(brain.profile.reactionMs < profile.reactionMs);
  assert.ok(brain.profile.blockChance > profile.blockChance);
});

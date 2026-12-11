import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getDifficulty,
  getTowerDifficulty,
  adaptiveFactor,
  adaptProfile,
  FACIL,
  JEFE,
  ADAPTIVE_MAX,
} from '../src/systems/difficulty.js';

// Misma curva sin el efecto del estilo, para comparar pisos entre sí.
const sameStyle = (style) => [0, 1, 2].map((f) => getDifficulty(f, { style }));

test('el piso 1 sin reintentos parte de FACIL', () => {
  const p = getDifficulty(0, { style: 'agresivo' });
  assert.equal(p.reactionMs, FACIL.reactionMs);
  assert.equal(p.mistakeChance, FACIL.mistakeChance);
  assert.equal(p.floor, 0);
  assert.equal(p.boss, false);
});

for (const style of ['agresivo', 'defensivo']) {
  test(`con estilo ${style}, cada piso es más difícil que el anterior`, () => {
    const [a, b, c] = sameStyle(style);
    for (const [easier, harder] of [[a, b], [b, c]]) {
      assert.ok(harder.reactionMs < easier.reactionMs, 'reacciona más rápido');
      assert.ok(harder.thinkEveryMs < easier.thinkEveryMs, 'decide más seguido');
      assert.ok(harder.blockChance > easier.blockChance, 'bloquea más');
      assert.ok(harder.punishChance > easier.punishChance, 'castiga más');
      assert.ok(harder.aggression > easier.aggression, 'ataca más');
      assert.ok(harder.mistakeChance < easier.mistakeChance, 'se equivoca menos');
      assert.ok(harder.attackCooldownMs < easier.attackCooldownMs, 'ataca más seguido');
      assert.ok(harder.hpMult > easier.hpMult, 'tiene más vida');
    }
  });
}

test('el jefe es el más difícil de la torre', () => {
  const tower = getTowerDifficulty(4);
  const boss = tower[3];
  assert.equal(boss.boss, true);
  assert.equal(boss.style, 'jefe');
  for (const p of tower.slice(0, 3)) {
    assert.ok(boss.reactionMs < p.reactionMs);
    assert.ok(boss.mistakeChance <= p.mistakeChance);
    assert.ok(boss.hpMult > p.hpMult);
    assert.ok(boss.damageMult > p.damageMult);
  }
});

test('la fase 2 del jefe ataca más y se cubre menos', () => {
  const boss = getDifficulty(3);
  assert.ok(boss.phase2);
  assert.ok(boss.phase2.aggression > boss.aggression);
  assert.ok(boss.phase2.blockChance < boss.blockChance);
  assert.ok(boss.phase2.damageMult > boss.damageMult);
  assert.ok(boss.phase2.attackCooldownMs < boss.attackCooldownMs);
  assert.equal(getDifficulty(2).phase2, undefined, 'solo el jefe tiene fase 2');
});

test('agresivo y defensivo son comportamientos distintos en el mismo piso', () => {
  const ag = getDifficulty(1, { style: 'agresivo' });
  const de = getDifficulty(1, { style: 'defensivo' });
  assert.ok(ag.aggression > de.aggression);
  assert.ok(ag.preferredDistance < de.preferredDistance);
  assert.ok(de.blockChance > ag.blockChance);
  assert.ok(de.punishChance > ag.punishChance);
});

test('los estilos por defecto alternan agresivo y defensivo', () => {
  assert.deepEqual(getTowerDifficulty(4).map((p) => p.style), ['agresivo', 'defensivo', 'agresivo', 'jefe']);
});

test('cada derrota en el piso lo hace más fácil, con un tope', () => {
  const tries = [0, 1, 2, 3, 10].map((retries) => getDifficulty(3, { retries }));
  for (let i = 1; i < 4; i++) {
    assert.ok(tries[i].reactionMs > tries[i - 1].reactionMs);
    assert.ok(tries[i].blockChance < tries[i - 1].blockChance);
  }
  assert.deepEqual(tries[4], { ...tries[3], retries: 10, phase2: { ...tries[3].phase2, retries: 10 } }, 'tope en 3 reintentos');
  assert.ok(tries[4].reactionMs < FACIL.reactionMs, 'el jefe nunca queda tan fácil como el piso 1');
});

test('todos los valores quedan en rango', () => {
  for (const retries of [0, 5]) {
    for (const p of getTowerDifficulty(4).map((_, f) => getDifficulty(f, { retries }))) {
      for (const prof of [p, p.phase2].filter(Boolean)) {
        for (const k of ['aggression', 'blockChance', 'punishChance', 'antiAirChance', 'heavyRatio', 'mistakeChance']) {
          assert.ok(prof[k] >= 0 && prof[k] <= 1, `${k}=${prof[k]}`);
        }
        assert.ok(prof.reactionMs >= 100);
        assert.ok(Number.isInteger(prof.attackCooldownMs));
      }
    }
  }
});

test('funciona con torres de otro tamaño', () => {
  const tower = getTowerDifficulty(6);
  assert.equal(tower.length, 6);
  assert.ok(tower[5].boss);
  assert.equal(getDifficulty(0, { floors: 2 }).reactionMs, FACIL.reactionMs);
  assert.equal(getDifficulty(1, { floors: 2 }).reactionMs, JEFE.reactionMs);
  assert.throws(() => getDifficulty(0, { floors: 1 }));
  assert.throws(() => getDifficulty(0, { style: 'zen' }));
});

test('el ajuste en vivo está acotado y solo toca la habilidad', () => {
  assert.equal(adaptiveFactor(1, 0), ADAPTIVE_MAX, 'jugador ganando: la IA se aprieta');
  assert.equal(adaptiveFactor(0, 1), -ADAPTIVE_MAX, 'jugador perdiendo: la IA se afloja');
  assert.equal(adaptiveFactor(0.5, 0.5), 0);

  const p = getDifficulty(1);
  const harder = adaptProfile(p, 0.5); // se recorta a ADAPTIVE_MAX
  assert.equal(harder.reactionMs, Math.round(p.reactionMs * (1 - ADAPTIVE_MAX)));
  assert.ok(harder.blockChance > p.blockChance);
  assert.equal(harder.hpMult, p.hpMult);
  assert.equal(harder.damageMult, p.damageMult);
  assert.equal(adaptProfile(p, 0), p);
});

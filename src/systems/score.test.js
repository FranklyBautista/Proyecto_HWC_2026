import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreFight, newRun, applyFight, isGameOver, finalBonus, START_LIVES, POINTS } from './score.js';

const points = (fight, id) => fight.items.find((i) => i.id === id)?.points ?? 0;

test('victoria: golpes, K.O. por piso, vida y rapidez', () => {
  const fight = scoreFight({ level: 2, won: true, damageDealt: 110, damageTaken: 50, playerHpRatio: 0.5, seconds: 40 });
  assert.equal(points(fight, 'golpes'), 1100);
  assert.equal(points(fight, 'ko'), 3000);
  assert.equal(points(fight, 'vida'), 500);
  assert.equal(points(fight, 'rapidez'), 400);
  assert.equal(points(fight, 'perfecto'), 0);
  assert.equal(fight.total, 5000);
});

test('derrota: solo cuentan los golpes', () => {
  const fight = scoreFight({ level: 3, won: false, damageDealt: 50, damageTaken: 100, playerHpRatio: 0, seconds: 20 });
  assert.deepEqual(fight.items.map((i) => i.id), ['golpes']);
  assert.equal(fight.total, 500);
});

test('perfecto: ganar sin recibir daño suma 2000', () => {
  const fight = scoreFight({ level: 0, won: true, damageDealt: 90, damageTaken: 0, playerHpRatio: 1, seconds: 90 });
  assert.equal(points(fight, 'perfecto'), POINTS.perfect);
  assert.equal(points(fight, 'rapidez'), 0, 'más de 60 s no da rapidez');
  assert.ok(!fight.items.some((i) => i.points === 0), 'no lista conceptos en 0');
});

test('revancha: un piso ya vencido no da puntos', () => {
  const fight = scoreFight({ level: 0, won: true, damageDealt: 90, damageTaken: 0, playerHpRatio: 1, seconds: 10, rematch: true });
  assert.equal(fight.total, 0);
  assert.equal(fight.rematch, true);
});

test('valores raros no rompen el puntaje', () => {
  const fight = scoreFight({ level: 1, won: true, damageDealt: -5, damageTaken: 10, playerHpRatio: 1.7, seconds: -3 });
  assert.equal(points(fight, 'golpes'), 0);
  assert.equal(points(fight, 'vida'), 1000);
  assert.equal(points(fight, 'rapidez'), 1200);
  assert.ok(Number.isInteger(fight.total));
});

test('la partida empieza con 3 vidas y 0 puntos', () => {
  assert.deepEqual(newRun(), { score: 0, lives: START_LIVES });
  assert.equal(START_LIVES, 3);
});

test('perder resta una vida y suma los puntos; ganar no resta', () => {
  const run = newRun();
  const lost = applyFight(run, { total: 500 }, false);
  assert.deepEqual(lost, { score: 500, lives: 2 });
  assert.deepEqual(run, newRun(), 'no modifica la partida original');
  assert.deepEqual(applyFight(lost, { total: 4000 }, true), { score: 4500, lives: 2 });
});

test('game over al quedarse sin vidas', () => {
  let run = newRun();
  for (let i = 0; i < START_LIVES; i++) {
    assert.equal(isGameOver(run), false);
    run = applyFight(run, { total: 0 }, false);
  }
  assert.equal(isGameOver(run), true);
  assert.equal(applyFight(run, { total: 0 }, false).lives, 0, 'las vidas no bajan de 0');
});

test('al completar la torre, 1000 puntos por vida que sobra', () => {
  assert.equal(finalBonus({ score: 9000, lives: 2 }), 2000);
  assert.equal(finalBonus({ score: 9000, lives: 0 }), 0);
});

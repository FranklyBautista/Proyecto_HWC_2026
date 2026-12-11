import test from 'node:test';
import assert from 'node:assert/strict';
import { createBossBrain, BOSS_PATTERNS } from './boss.js';

const fighter = (overrides = {}) => ({
  x: 700,
  y: 430,
  floorY: 430,
  isKO: false,
  free: true,
  state: 'idle',
  ...overrides,
});

test('boss: returns no actions when foe is KO or boss cannot act', () => {
  const brain = createBossBrain();
  const koIntent = brain(fighter(), fighter({ x: 300, isKO: true }), 1000);
  assert.equal(koIntent.attack, undefined);
  assert.equal(koIntent.left, undefined);

  const busyIntent = brain(fighter({ free: false }), fighter({ x: 300 }), 1000);
  assert.equal(busyIntent.attack, undefined);
});

test('boss phase 1: rush pattern chains 2 hits and rotates to gears', () => {
  const brain = createBossBrain({ enraged: false });
  const boss = fighter({ x: 500 });
  const foe = fighter({ x: 400 }); // a tiro (100 px)

  // Consume pausa inicial (500 ms) y dispara golpe 1
  const first = brain(boss, foe, 600);
  assert.equal(first.bossPattern, BOSS_PATTERNS[0]);
  assert.equal(first.attack, 'punch_light');

  // Espera el intervalo entre golpes y dispara golpe 2
  const second = brain(boss, foe, 500);
  assert.equal(second.attack, 'punch_heavy');

  // Tras el segundo golpe se retira y pasa al patrón de engranajes
  const after = brain(boss, foe, 400);
  assert.equal(after.right, true);

  const next = brain(boss, foe, 100);
  assert.equal(next.bossPattern, 'gears');
});

test('boss phase 1: gears pattern telegraphs and fires 1 special projectile', () => {
  const brain = createBossBrain({ enraged: false });
  const boss = fighter({ x: 700 });
  const foe = fighter({ x: 300 }); // lejos (400 px)

  // Avanza el patrón rush acercándose hasta rango
  const closeFoe = fighter({ x: 600 });
  brain(boss, closeFoe, 600); // golpe 1
  brain(boss, closeFoe, 500); // golpe 2
  brain(boss, closeFoe, 400); // retirada -> pasa a gears

  // Consume descanso entre patrones -> inicia telegrafiado en gears
  const tele = brain(boss, foe, 900);
  assert.equal(tele.bossPattern, 'gears');
  assert.equal(tele.telegraph, true);
  assert.equal(tele.attack, undefined);

  // Al terminar el telegrafiado, dispara 'special' y rota a ambush
  const shot = brain(boss, foe, 500);
  assert.equal(shot.attack, 'special');

  const next = brain(boss, foe, 100);
  assert.equal(next.bossPattern, 'ambush');
});

test('boss phase 2 (enraged): rush chains 3 hits and gears fires 2 projectiles', () => {
  const brain = createBossBrain({ enraged: true });
  const boss = fighter({ x: 600 });
  const closeFoe = fighter({ x: 500 });

  assert.equal(brain(boss, closeFoe, 600).attack, 'punch_light');
  assert.equal(brain(boss, closeFoe, 400).attack, 'kick_light');
  assert.equal(brain(boss, closeFoe, 400).attack, 'kick_heavy');
  brain(boss, closeFoe, 400); // retirada -> pasa a gears

  const farFoe = fighter({ x: 250 });
  const tele = brain(boss, farFoe, 600);
  assert.equal(tele.telegraph, true);
  assert.equal(brain(boss, farFoe, 300).attack, 'special'); // proyectil 1
  assert.equal(brain(boss, farFoe, 300).attack, 'special'); // proyectil 2
});

test('boss: ambush pattern jumps toward foe and finishes with kick_heavy', () => {
  const brain = createBossBrain({ enraged: false });
  const boss = fighter({ x: 700 });
  const closeFoe = fighter({ x: 600 });
  const farFoe = fighter({ x: 300 });

  // Pasa rush + gears
  brain(boss, closeFoe, 600);
  brain(boss, closeFoe, 500);
  brain(boss, closeFoe, 400);
  brain(boss, farFoe, 900); // telegraph
  brain(boss, farFoe, 500); // special -> pasa a ambush

  // Consume descanso y salta hacia el rival
  const jump = brain(boss, farFoe, 900);
  assert.equal(jump.bossPattern, 'ambush');
  assert.equal(jump.jump, true);
  assert.equal(jump.left, true);

  // Al caer cerca, remata con patada fuerte y vuelve al primer patrón
  const finish = brain(boss, closeFoe, 100);
  assert.equal(finish.attack, 'kick_heavy');
  assert.equal(brain(boss, closeFoe, 100).bossPattern, 'rush');
});

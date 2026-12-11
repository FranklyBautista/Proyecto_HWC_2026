import test from 'node:test';
import assert from 'node:assert/strict';
import { createRooms } from './rooms.js';

// Reloj falso para controlar el paso del tiempo sin esperar.
function make(opts = {}) {
  const clock = { t: 0 };
  const rooms = createRooms({ now: () => clock.t, ...opts });
  return { rooms, clock };
}

test('create returns a 4-digit code', () => {
  const { rooms } = make();
  assert.match(rooms.create('a').code, /^\d{4}$/);
});

test('create never repeats a code of a live room', () => {
  const codes = ['1111', '1111', '2222'];
  const { rooms } = make({ genCode: () => codes.shift() });
  assert.equal(rooms.create('a').code, '1111');
  assert.equal(rooms.create('b').code, '2222');
});

test('join succeeds and returns the host id', () => {
  const { rooms } = make();
  const { code } = rooms.create('a');
  assert.deepEqual(rooms.join(code, 'b'), { ok: true, hostId: 'a' });
});

test('join fails with no-existe for an unknown code', () => {
  const { rooms } = make();
  assert.deepEqual(rooms.join('9999', 'b'), { ok: false, error: 'no-existe' });
});

test('join fails with llena when the room has two members', () => {
  const { rooms } = make();
  const { code } = rooms.create('a');
  rooms.join(code, 'b');
  assert.deepEqual(rooms.join(code, 'c'), { ok: false, error: 'llena' });
});

test('peerOf returns the other member, or null', () => {
  const { rooms } = make();
  const { code } = rooms.create('a');
  assert.equal(rooms.peerOf('a'), null);
  rooms.join(code, 'b');
  assert.equal(rooms.peerOf('a'), 'b');
  assert.equal(rooms.peerOf('b'), 'a');
  assert.equal(rooms.peerOf('zzz'), null);
});

test('leave reports the peer and keeps the room for the one left', () => {
  const { rooms } = make();
  const { code } = rooms.create('a');
  rooms.join(code, 'b');
  assert.deepEqual(rooms.leave('b'), { peerId: 'a' });
  assert.equal(rooms.peerOf('a'), null);
  assert.equal(rooms.join(code, 'c').ok, true);
});

test('leave of the last member frees the room', () => {
  const { rooms } = make();
  const { code } = rooms.create('a');
  assert.deepEqual(rooms.leave('a'), { peerId: null });
  assert.equal(rooms.join(code, 'b').error, 'no-existe');
});

test('leave of an unknown client is harmless', () => {
  const { rooms } = make();
  assert.deepEqual(rooms.leave('x'), { peerId: null });
});

test('sweep drops only clients silent for more than timeoutMs', () => {
  const { rooms, clock } = make({ timeoutMs: 6000 });
  const { code } = rooms.create('a');
  rooms.join(code, 'b');
  clock.t = 5000;
  rooms.touch('b');
  clock.t = 7000; // a: 7000 sin latido; b: 2000
  assert.deepEqual(rooms.sweep(), [{ clientId: 'a', peerId: 'b' }]);
  assert.equal(rooms.peerOf('b'), null);
  assert.deepEqual(rooms.sweep(), []);
});

test('sweep does not drop clients within the timeout', () => {
  const { rooms, clock } = make({ timeoutMs: 6000 });
  rooms.create('a');
  clock.t = 6000;
  assert.deepEqual(rooms.sweep(), []);
});

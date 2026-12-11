import { test } from 'node:test';
import assert from 'node:assert/strict';
import { noteToMidi, midiToFreq, parsePattern, buildTrack, stepSeconds, STEPS_PER_BAR } from './music.js';
import { TRACKS } from '../data/music.js';

test('notas a MIDI, con sostenidos y bemoles', () => {
  assert.equal(noteToMidi('A4'), 69);
  assert.equal(noteToMidi('C4'), 60);
  assert.equal(noteToMidi('C#4'), 61);
  assert.equal(noteToMidi('Bb3'), 58);
  assert.equal(noteToMidi('A#3'), noteToMidi('Bb3'));
  assert.throws(() => noteToMidi('H2'));
  assert.throws(() => noteToMidi('C'));
});

test('MIDI a frecuencia: La4 = 440 Hz y una octava duplica', () => {
  assert.equal(midiToFreq(69), 440);
  assert.equal(midiToFreq(81), 880);
  assert.ok(Math.abs(midiToFreq(60) - 261.63) < 0.01);
});

test('un paso es una semicorchea; el tempo lo acorta', () => {
  assert.equal(stepSeconds(120), 0.125);
  assert.ok(stepSeconds(120, 1.15) < stepSeconds(120));
});

test('patrón: nota alargada, silencio y nota corta', () => {
  const { length, events } = parsePattern('C4 - - . E4');
  assert.equal(length, 5);
  assert.deepEqual(events, [
    { step: 0, len: 3, midi: 60 },
    { step: 4, len: 1, midi: 64 },
  ]);
});

test('patrón: "-" tras un silencio no alarga nada', () => {
  assert.deepEqual(parsePattern('. - C4').events, [{ step: 2, len: 1, midi: 60 }]);
});

test('batería: k, s y h; lo demás es error', () => {
  const { events } = parsePattern('k . s h', { drums: true });
  assert.deepEqual(events.map((e) => [e.step, e.drum]), [[0, 'kick'], [2, 'snare'], [3, 'hat']]);
  assert.throws(() => parsePattern('k x', { drums: true }));
});

test('armar un tema agrupa las notas por paso', () => {
  const track = buildTrack('prueba', {
    bpm: 100,
    channels: [
      { voice: 'lead', pattern: 'C5 - ' + '. '.repeat(14) },
      { voice: 'drums', pattern: 'k ' + '. '.repeat(15) },
    ],
  });
  assert.equal(track.length, 16);
  assert.deepEqual(track.steps[0].map((e) => e.voice), ['lead', 'drums']);
  assert.equal(track.steps[0][0].len, 2);
  assert.deepEqual(track.steps[1], []);
});

test('canales de distinta longitud o compases incompletos: error con el nombre del tema', () => {
  const bar = '. '.repeat(16);
  assert.throws(
    () => buildTrack('roto', { bpm: 100, channels: [{ voice: 'lead', pattern: bar }, { voice: 'bass', pattern: bar + bar }] }),
    /roto/,
  );
  assert.throws(() => buildTrack('corto', { bpm: 100, channels: [{ voice: 'lead', pattern: '. . .' }] }), /corto/);
});

test('los temas del juego se leen bien y miden compases completos', () => {
  for (const [id, def] of Object.entries(TRACKS)) {
    const track = buildTrack(id, def);
    assert.equal(track.length % STEPS_PER_BAR, 0, id);
    assert.ok(track.steps.some((s) => s.some((e) => e.drum)), `${id} tiene batería`);
  }
  assert.deepEqual(Object.keys(TRACKS).sort(), ['combate', 'jefe', 'menu']);
});

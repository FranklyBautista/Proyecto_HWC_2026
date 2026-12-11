import { AUDIO } from './config.js';
import { TRACKS } from './data/music.js';
import { buildTrack, midiToFreq, stepSeconds } from './systems/music.js';

/**
 * Música de fondo sintetizada con Web Audio (sin archivos).
 *
 * Un solo reproductor para todo el juego: la música sigue sonando al cambiar de
 * escena. Cada 25 ms se programan las notas de los próximos 120 ms con el reloj de
 * Web Audio, así el ritmo no depende de los fotogramas. Usa la salida del gestor de
 * sonido de Phaser, así que `M` (silencio) también la apaga.
 * Ver openspec/changes/musica/design.md.
 */

const LOOKAHEAD = 0.12; // segundos que se programan por adelantado
const TICK_MS = 25;
const SILENCE = 0.0001;

/** Timbre y volumen relativo de cada voz. */
const VOICES = {
  lead: { type: 'square', gain: 0.32 },
  saw: { type: 'sawtooth', gain: 0.24 },
  arp: { type: 'square', gain: 0.1 },
  bass: { type: 'triangle', gain: 0.6 },
};

const built = new Map();
const getTrack = (id) => {
  if (!built.has(id)) built.set(id, buildTrack(id, TRACKS[id]));
  return built.get(id);
};

let noise = null;
const state = {
  ctx: null,
  bus: null, // ganancia del tema actual (para el fundido)
  track: null,
  step: 0,
  nextTime: 0,
  tempo: 1,
  timer: null,
};

function noiseBuffer(ctx) {
  if (noise && noise.sampleRate === ctx.sampleRate) return noise;
  noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

/** Una nota de una voz tonal. */
function playNote(ctx, bus, voice, midi, t, dur) {
  const v = VOICES[voice];
  if (!v) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = v.type;
  osc.frequency.setValueAtTime(midiToFreq(midi), t);
  const end = t + Math.max(0.05, dur * 0.9);
  env.gain.setValueAtTime(SILENCE, t);
  env.gain.exponentialRampToValueAtTime(v.gain, t + 0.008);
  env.gain.setValueAtTime(v.gain * 0.7, Math.max(t + 0.01, end - 0.04));
  env.gain.exponentialRampToValueAtTime(SILENCE, end);
  osc.connect(env).connect(bus);
  osc.onended = () => {
    osc.disconnect();
    env.disconnect();
  };
  osc.start(t);
  osc.stop(end + 0.02);
}

/** Bombo, caja o charles. */
function playDrum(ctx, bus, drum, t) {
  const env = ctx.createGain();
  env.connect(bus);
  const nodes = [env];
  let src;
  if (drum === 'kick') {
    src = ctx.createOscillator();
    src.type = 'sine';
    src.frequency.setValueAtTime(150, t);
    src.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    env.gain.setValueAtTime(0.9, t);
    env.gain.exponentialRampToValueAtTime(SILENCE, t + 0.15);
    src.connect(env);
  } else {
    src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    const snare = drum === 'snare';
    filter.type = snare ? 'bandpass' : 'highpass';
    filter.frequency.value = snare ? 1800 : 7000;
    env.gain.setValueAtTime(snare ? 0.45 : 0.14, t);
    env.gain.exponentialRampToValueAtTime(SILENCE, t + (snare ? 0.12 : 0.035));
    src.connect(filter).connect(env);
    nodes.push(filter);
  }
  nodes.push(src);
  src.onended = () => nodes.forEach((n) => n.disconnect());
  src.start(t);
  src.stop(t + 0.2);
}

/** Programa las notas que caen dentro de la ventana de antelación. */
function schedule() {
  const { ctx, track, bus } = state;
  if (!ctx || !track || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  // Pestaña oculta o navegador bloqueado: saltar al presente, no tocar lo atrasado de golpe.
  if (state.nextTime < now - 0.05) state.nextTime = now + 0.05;

  const dt = stepSeconds(track.bpm, state.tempo);
  while (state.nextTime < now + LOOKAHEAD) {
    const t = state.nextTime;
    try {
      for (const e of track.steps[state.step]) {
        if (e.drum) playDrum(ctx, bus, e.drum, t);
        else playNote(ctx, bus, e.voice, e.midi, t, e.len * dt);
      }
    } catch {
      // Un fallo del audio nunca debe parar el juego.
    }
    state.nextTime += dt;
    state.step = (state.step + 1) % track.length;
  }
}

function fadeOutBus(bus, ctx) {
  if (!bus) return;
  const t = ctx.currentTime;
  const fade = AUDIO.musicFadeMs / 1000;
  bus.gain.cancelScheduledValues(t);
  bus.gain.setValueAtTime(bus.gain.value, t);
  bus.gain.linearRampToValueAtTime(0, t + fade);
  setTimeout(() => bus.disconnect(), AUDIO.musicFadeMs + 300);
}

/**
 * Toca el tema `id` en bucle ('menu', 'combate', 'jefe'). Si ya suena, no lo reinicia.
 * Si el navegador aún no deja sonar, empieza en cuanto se pueda.
 */
export function playMusic(scene, id) {
  const sound = scene?.sound;
  const ctx = sound?.context;
  if (!ctx || !sound.destination || !TRACKS[id]) return; // sin Web Audio
  if (state.track?.id === id && state.ctx === ctx) return;

  try {
    if (state.ctx) fadeOutBus(state.bus, state.ctx);
    const bus = ctx.createGain();
    bus.gain.value = AUDIO.musicVolume;
    bus.connect(sound.destination);
    Object.assign(state, { ctx, bus, track: getTrack(id), step: 0, nextTime: 0, tempo: 1 });
    if (!state.timer) state.timer = setInterval(schedule, TICK_MS);
    schedule();
  } catch {
    // Sin música, pero el juego sigue.
  }
}

/** Apaga la música con un fundido. */
export function stopMusic() {
  if (!state.track) return;
  try {
    fadeOutBus(state.bus, state.ctx);
  } catch {
    // Nada que hacer.
  }
  state.track = null;
  state.bus = null;
  clearInterval(state.timer);
  state.timer = null;
}

/** Cambia la velocidad del tema actual (1 = normal). */
export function setMusicTempo(mult) {
  state.tempo = mult;
}

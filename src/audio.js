import { SOUNDS } from './data/sounds.js';
import { AUDIO, GAME_WIDTH, COLORS, textStyle } from './config.js';
import { panFor, detune, createLimiter } from './systems/sfx.js';

/**
 * Efectos de sonido sintetizados con Web Audio: no hay archivos de audio.
 *
 * Usa el AudioContext del gestor de sonido de Phaser y conecta todo a su
 * `destination`, así que `game.sound.mute` y `game.sound.volume` también
 * valen aquí. Si el navegador no tiene Web Audio, no suena nada y no falla.
 */

const MUTE_STORAGE = 'chiguire-torre:silencio';
const SILENCE = 0.0001; // las rampas exponenciales no pueden llegar a 0
const canPlay = createLimiter(AUDIO.minGapMs);
let noise = null;

/** Un segundo de ruido blanco, creado una vez y reusado (en bucle) por todas las capas de ruido. */
function noiseBuffer(ctx) {
  if (noise && noise.sampleRate === ctx.sampleRate) return noise;
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

/** Programa una capa de la receta. Llama a `done` cuando termina y sus nodos están desconectados. */
function playLayer(ctx, out, layer, t0, rate, done) {
  const start = t0 + (layer.delay ?? 0);
  const peak = start + (layer.attack ?? 0.002);
  const stop = peak + layer.decay;
  const f0 = layer.freq * rate;
  const f1 = (layer.freqEnd ?? layer.freq) * rate;

  const env = ctx.createGain();
  env.gain.setValueAtTime(SILENCE, start);
  env.gain.exponentialRampToValueAtTime(layer.gain, peak);
  env.gain.exponentialRampToValueAtTime(SILENCE, stop);
  env.connect(out);

  let src;
  let filter = null;
  if (layer.type === 'noise') {
    src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx);
    src.loop = true;
    filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = layer.q ?? 1;
    filter.frequency.setValueAtTime(f0, start);
    if (f1 !== f0) filter.frequency.exponentialRampToValueAtTime(f1, stop);
    src.connect(filter).connect(env);
  } else {
    src = ctx.createOscillator();
    src.type = layer.type;
    src.frequency.setValueAtTime(f0, start);
    if (f1 !== f0) src.frequency.exponentialRampToValueAtTime(f1, stop);
    src.connect(env);
  }

  src.onended = () => {
    src.disconnect();
    filter?.disconnect();
    env.disconnect();
    done();
  };
  src.start(start);
  src.stop(stop + 0.02);
}

/**
 * Hace sonar el efecto `id` (ver src/data/sounds.js).
 * `x`: posición en pantalla de quien lo produce, para el paneo estéreo.
 */
export function playSfx(scene, id, { x } = {}) {
  const sound = scene?.sound;
  const ctx = sound?.context;
  const recipe = SOUNDS[id];
  if (!recipe || !ctx || !sound.destination) return; // sin Web Audio
  if (sound.mute || ctx.state !== 'running') return; // silenciado o aún bloqueado por el navegador
  if (!canPlay(id, performance.now())) return;

  try {
    const out = ctx.createGain();
    out.gain.value = AUDIO.volume;
    let last = out;
    if (x !== undefined && ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = panFor(x, GAME_WIDTH);
      out.connect(pan);
      last = pan;
    }
    last.connect(sound.destination);

    const rate = recipe.vary ? 2 ** (detune() / 1200) : 1;
    const t0 = ctx.currentTime + 0.005;
    let pending = recipe.layers.length;
    const done = () => {
      if (--pending > 0) return;
      out.disconnect();
      if (last !== out) last.disconnect();
    };
    for (const layer of recipe.layers) playLayer(ctx, out, layer, t0, rate, done);
  } catch {
    // Un fallo del audio nunca debe parar el juego.
  }
}

// --- Silencio con M ----------------------------------------------------------

function readMuted() {
  try {
    return localStorage.getItem(MUTE_STORAGE) === '1';
  } catch {
    return false;
  }
}

function saveMuted(muted) {
  try {
    localStorage.setItem(MUTE_STORAGE, muted ? '1' : '0');
  } catch {
    // Sin almacenamiento: solo dura esta sesión.
  }
}

let toast = null;

/** Aviso breve "SONIDO: SÍ/NO" en la escena que está delante. */
function showMuteToast(game, muted) {
  const scene = game.scene.getScenes(true).at(-1);
  if (!scene) return;
  toast?.scene && toast.destroy();
  toast = scene.add
    .text(GAME_WIDTH - 16, 12, muted ? 'SONIDO: NO' : 'SONIDO: SÍ', textStyle(10, muted ? COLORS.dim : COLORS.cyan, { stroke: '#000', strokeThickness: 4 }))
    .setOrigin(1, 0)
    .setDepth(1000)
    .setScrollFactor(0);
  scene.tweens.add({ targets: toast, alpha: 0, delay: 700, duration: 300, onComplete: (_t, [t]) => t.destroy() });
}

/** ¿Esta tecla (KeyboardEvent.key) es la de silenciar? */
export const isMuteKey = (key) => key?.toLowerCase() === AUDIO.muteKey;

let muteHolds = 0;

/**
 * Desactiva la tecla de silenciar mientras se escribe texto (p. ej. iniciales de un récord),
 * para que escribir una M no silencie el juego. Devuelve la función que la reactiva.
 */
export function holdMuteKey() {
  muteHolds++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    muteHolds--;
  };
}

/** Activa `M` para silenciar en cualquier escena y recupera la preferencia guardada. */
export function installMute(game) {
  game.sound.mute = readMuted();
  window.addEventListener('keydown', (e) => {
    if (e.repeat || muteHolds > 0 || !isMuteKey(e.key)) return;
    const muted = !game.sound.mute;
    game.sound.mute = muted;
    saveMuted(muted);
    showMuteToast(game, muted);
  });
}

/**
 * Toda la dificultad del juego vive aquí. Los cerebros (`src/ai/`) y la escena de
 * combate solo leen estos valores.
 *
 * `getDifficulty(level)` (level 0 = primer piso, 3 = jefe) devuelve lo que usan
 * los cerebros y el combate:
 *   - rivalHp:        vida del rival.
 *   - attackCooldown: ms entre ataques (mínimo 350).
 *   - reactionMs:     ms que tarda en reaccionar para bloquear (mínimo 100).
 *   - blockChance:    probabilidad de bloquear un ataque (0 a 1).
 *   - aggression:     tendencia a presionar y a saltar (0 a 1).
 * y además el resto del perfil (ver PARAMS), el piso, el estilo y, para el jefe,
 * `phase2` (su perfil enfurecido).
 *
 * Algoritmo:
 *   1. Curva base: cada parámetro va de FACIL (piso 1) a DIFICIL (último piso
 *      antes del jefe) con una curva suave.
 *   2. Estilo: el comportamiento del rival (`behavior` en fighters.js) suma o resta
 *      a la curva: el agresivo presiona más y bloquea menos; el defensivo al revés;
 *      el mixto usa la curva tal cual.
 *   3. Jefe: valores propios y una segunda fase "enfurecida" con menos de la mitad
 *      de vida (`BOSS_PHASE_2_AT`): ataca más y pega más fuerte, pero bloquea menos.
 *   4. Reintentos: cada derrota en el mismo piso lo acerca a FACIL (tope de 3).
 *   5. Ajuste en vivo (`adaptProfile`), acotado a ±10 % según quién va ganando.
 *      Aún no se aplica en el combate.
 *
 * Todos los parámetros se usan: los cerebros (`src/ai/`) y sus reflejos
 * (`src/ai/reflexes.js`) leen la parte de decisión, y `Fighter` aplica
 * `damageMult` y `speedMult`.
 *
 * `npm run dificultad` imprime la tabla de la torre para ajustar los números.
 */

/** Parámetros de un perfil y qué significan. */
export const PARAMS = {
  reactionMs: 'ms que tarda en reaccionar a un ataque del jugador',
  attackCooldown: 'ms entre dos ataques propios',
  aggression: 'tendencia a presionar y a saltar (0-1)',
  blockChance: 'probabilidad de bloquear un ataque (0-1)',
  punishChance: 'probabilidad de castigar un golpe fallado (0-1)',
  antiAirChance: 'probabilidad de recibir un salto con golpe fuerte (0-1)',
  heavyRatio: 'proporción de golpes fuertes sobre ligeros (0-1)',
  mistakeChance: 'probabilidad de una decisión al azar (0-1)',
  preferredDistance: 'px que intenta mantener con el jugador',
  hpMult: 'multiplicador de vida (rivalHp = RIVAL_BASE_HP × hpMult)',
  damageMult: 'multiplicador de daño',
  speedMult: 'multiplicador de velocidad al caminar',
};

/** Vida del rival con hpMult = 1 (igual que la del jugador). */
export const RIVAL_BASE_HP = 100;

/** Rival más fácil (piso 1). */
export const FACIL = {
  reactionMs: 300,
  attackCooldown: 1150,
  aggression: 0.5,
  blockChance: 0.3,
  punishChance: 0.25,
  antiAirChance: 0.25,
  heavyRatio: 0.3,
  mistakeChance: 0.15,
  preferredDistance: 130,
  hpMult: 1,
  damageMult: 1,
  speedMult: 0.95,
};

/** Rival más difícil antes del jefe (penúltimo piso). */
export const DIFICIL = {
  reactionMs: 170,
  attackCooldown: 650,
  aggression: 0.75,
  blockChance: 0.6,
  punishChance: 0.6,
  antiAirChance: 0.55,
  heavyRatio: 0.45,
  mistakeChance: 0.05,
  preferredDistance: 130,
  hpMult: 1.25,
  damageMult: 1.15,
  speedMult: 1.05,
};

/** Jefe final, fase 1: lee muy bien al jugador y castiga. */
export const JEFE = {
  reactionMs: 125,
  attackCooldown: 520,
  aggression: 0.75,
  blockChance: 0.65,
  punishChance: 0.75,
  antiAirChance: 0.7,
  heavyRatio: 0.5,
  mistakeChance: 0.03,
  preferredDistance: 120,
  hpMult: 1.7,
  damageMult: 1.3,
  speedMult: 1.1,
};

/** Jefe, fase 2: los números suman, multiplican (`attackCooldown`, `*Mult`) o reemplazan (`preferredDistance`). */
export const JEFE_FASE_2 = {
  aggression: +0.25,
  blockChance: -0.15,
  heavyRatio: +0.15,
  attackCooldown: 0.8,
  damageMult: 1.1,
  speedMult: 1.1,
  preferredDistance: 90,
};

/** Vida bajo la cual el jefe pasa a la fase 2. */
export const BOSS_PHASE_2_AT = 0.5;

/** Modificadores de cada estilo, con la misma regla que JEFE_FASE_2. */
export const STYLES = {
  agresivo: {
    aggression: +0.2,
    blockChance: -0.05,
    heavyRatio: +0.1,
    attackCooldown: 0.85,
    preferredDistance: 80,
  },
  defensivo: {
    aggression: -0.15,
    blockChance: +0.1,
    punishChance: +0.1,
    attackCooldown: 1.1,
    preferredDistance: 170,
  },
  mixto: {},
};

/** Nombres de `behavior` en fighters.js -> estilo. */
const BEHAVIOR_TO_STYLE = { aggressive: 'agresivo', defensive: 'defensivo', mixed: 'mixto' };

/** Estilo de cada piso si no se indica. El jefe no usa estilo. */
export const DEFAULT_STYLES = ['agresivo', 'defensivo', 'mixto'];

/** >1 hace que los primeros pisos suban más despacio. */
export const CURVE_EXPONENT = 1.2;

/** Cuánto se acerca a FACIL cada derrota en el mismo piso, y cuántas derrotas cuentan. */
export const RETRY_EASE_STEP = 0.15;
export const RETRY_EASE_MAX_RETRIES = 3;

/** Límite del ajuste en vivo. */
export const ADAPTIVE_MAX = 0.1;

export const MIN_ATTACK_COOLDOWN = 350;
export const MIN_REACTION_MS = 100;

const PROBABILITIES = ['aggression', 'blockChance', 'punishChance', 'antiAirChance', 'heavyRatio', 'mistakeChance'];
const MULTIPLIED = ['attackCooldown', 'damageMult', 'speedMult'];
const REPLACED = ['preferredDistance'];

const lerp = (a, b, t) => a + (b - a) * t;
const round3 = (v) => Math.round(v * 1000) / 1000;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function lerpProfile(from, to, t) {
  const out = {};
  for (const key of Object.keys(PARAMS)) out[key] = lerp(from[key], to[key], t);
  return out;
}

function applyModifier(profile, mod) {
  const out = { ...profile };
  for (const [key, value] of Object.entries(mod)) {
    if (MULTIPLIED.includes(key)) out[key] *= value;
    else if (REPLACED.includes(key)) out[key] = value;
    else out[key] += value;
  }
  return out;
}

/** Valores en rango, redondeados, y `rivalHp` calculado. */
function finalize(profile) {
  const out = { ...profile };
  for (const key of PROBABILITIES) out[key] = round3(clamp(out[key], 0, 1));
  for (const key of ['hpMult', 'damageMult', 'speedMult']) out[key] = round3(out[key]);
  out.reactionMs = Math.max(MIN_REACTION_MS, Math.round(out.reactionMs));
  out.attackCooldown = Math.max(MIN_ATTACK_COOLDOWN, Math.round(out.attackCooldown));
  out.preferredDistance = Math.round(out.preferredDistance);
  out.rivalHp = Math.round(RIVAL_BASE_HP * out.hpMult);
  return out;
}

function resolveStyle(style, floor) {
  const s = BEHAVIOR_TO_STYLE[style] ?? style ?? DEFAULT_STYLES[floor % DEFAULT_STYLES.length];
  if (!STYLES[s]) throw new Error(`Estilo de rival desconocido: ${style}`);
  return s;
}

/**
 * Dificultad de un piso.
 *
 * @param {number} level            piso, de 0 (abajo) a `floors - 1` (jefe)
 * @param {object} [opts]
 * @param {number} [opts.floors=4]  pisos de la torre, contando al jefe
 * @param {string} [opts.style]     `behavior` del rival ('aggressive' | 'defensive' | 'mixed')
 *                                  o estilo ('agresivo' | 'defensivo' | 'mixto')
 * @param {number} [opts.retries=0] derrotas previas del jugador en este piso
 */
export function getDifficulty(level, { floors = 4, style, retries = 0 } = {}) {
  if (floors < 2) throw new Error('La torre necesita al menos 2 pisos (un rival y el jefe)');
  const last = floors - 1;
  const floor = clamp(Math.round(level), 0, last);
  const boss = floor === last;
  const ease = clamp(Math.floor(retries), 0, RETRY_EASE_MAX_RETRIES) * RETRY_EASE_STEP;

  let profile;
  let usedStyle = 'jefe';
  if (boss) {
    profile = { ...JEFE };
  } else {
    const t = last === 1 ? 0 : (floor / (last - 1)) ** CURVE_EXPONENT;
    usedStyle = resolveStyle(style, floor);
    profile = applyModifier(lerpProfile(FACIL, DIFICIL, t), STYLES[usedStyle]);
  }

  // Ayuda al perder: se acerca a FACIL (con el mismo estilo).
  if (ease > 0) {
    const easy = boss ? FACIL : applyModifier(FACIL, STYLES[usedStyle]);
    profile = lerpProfile(profile, easy, ease);
  }

  const result = { ...finalize(profile), floor, style: usedStyle, boss, retries };
  if (boss) {
    result.phase2 = { ...finalize(applyModifier(profile, JEFE_FASE_2)), floor, style: 'jefe-enfurecido', boss, retries };
  }
  return result;
}

/** Perfiles de toda la torre (para la tabla y las pruebas). */
export function getTowerDifficulty(floors = 4, styles = []) {
  return Array.from({ length: floors }, (_, i) => getDifficulty(i, { floors, style: styles[i] }));
}

/**
 * Factor del ajuste en vivo, entre -ADAPTIVE_MAX y +ADAPTIVE_MAX.
 * Positivo si el jugador va ganando (la IA se aprieta), negativo si va perdiendo.
 */
export function adaptiveFactor(playerHpRatio, rivalHpRatio) {
  return clamp((playerHpRatio - rivalHpRatio) * 0.25, -ADAPTIVE_MAX, ADAPTIVE_MAX);
}

/** Perfil ajustado en vivo: solo toca la habilidad, nunca la vida ni el daño. */
export function adaptProfile(profile, factor) {
  const f = clamp(factor, -ADAPTIVE_MAX, ADAPTIVE_MAX);
  if (f === 0) return profile;
  return {
    ...profile,
    reactionMs: Math.max(MIN_REACTION_MS, Math.round(profile.reactionMs * (1 - f))),
    blockChance: clamp(profile.blockChance * (1 + f), 0, 1),
    aggression: clamp(profile.aggression * (1 + f), 0, 1),
    mistakeChance: clamp(profile.mistakeChance * (1 - f), 0, 1),
  };
}

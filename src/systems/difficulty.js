/**
 * Dificultad de cada piso de la torre.
 *
 * Lógica pura (sin Phaser). Genera, para cada piso, el "perfil" que usa la IA del
 * rival (`aiBrain.js`) y los multiplicadores de sus estadísticas.
 *
 * Cómo se calcula un perfil:
 *   1. Curva base: cada parámetro va de FACIL (piso 1) a DIFICIL (último piso
 *      antes del jefe) siguiendo una curva suave.
 *   2. Estilo: el rival es "agresivo" o "defensivo" (los 2 comportamientos del
 *      reto); el estilo suma o resta a la curva base.
 *   3. Jefe: el último piso usa valores propios y una segunda fase "enfurecida"
 *      que se activa con menos de la mitad de vida.
 *   4. Reintentos: cada derrota en el mismo piso acerca el perfil a FACIL, para
 *      que nadie se quede atascado en la demo.
 *   5. Ajuste en vivo (`adaptProfile`): durante el combate la IA se aprieta o se
 *      afloja un poco según quién va ganando. Está acotado a ±10 %.
 */

/** Parámetros de un perfil y qué significan (para leer la tabla de `npm run dificultad`). */
export const PARAMS = {
  reactionMs: 'ms que tarda en "ver" lo que hace el jugador',
  thinkEveryMs: 'ms entre decisiones de movimiento y ataque',
  aggression: 'probabilidad de avanzar y atacar (0-1)',
  blockChance: 'probabilidad de bloquear un golpe que ve venir (0-1)',
  punishChance: 'probabilidad de castigar un golpe fallado (0-1)',
  antiAirChance: 'probabilidad de recibir un salto con golpe fuerte (0-1)',
  heavyRatio: 'proporción de golpes fuertes sobre ligeros (0-1)',
  mistakeChance: 'probabilidad de una decisión al azar (0-1)',
  attackCooldownMs: 'ms mínimos entre dos ataques propios',
  preferredDistance: 'px que intenta mantener con el jugador',
  hpMult: 'multiplicador de vida',
  damageMult: 'multiplicador de daño',
  speedMult: 'multiplicador de velocidad al caminar',
};

/** Rival más fácil (piso 1). */
export const FACIL = {
  reactionMs: 420,
  thinkEveryMs: 450,
  aggression: 0.35,
  blockChance: 0.15,
  punishChance: 0.1,
  antiAirChance: 0.1,
  heavyRatio: 0.2,
  mistakeChance: 0.25,
  attackCooldownMs: 900,
  preferredDistance: 130,
  hpMult: 0.9,
  damageMult: 0.8,
  speedMult: 0.85,
};

/** Rival más difícil antes del jefe (penúltimo piso). */
export const DIFICIL = {
  reactionMs: 200,
  thinkEveryMs: 220,
  aggression: 0.65,
  blockChance: 0.55,
  punishChance: 0.5,
  antiAirChance: 0.45,
  heavyRatio: 0.4,
  mistakeChance: 0.08,
  attackCooldownMs: 450,
  preferredDistance: 130,
  hpMult: 1.1,
  damageMult: 1,
  speedMult: 1,
};

/** Jefe final, fase 1: lee muy bien al jugador y castiga. */
export const JEFE = {
  reactionMs: 160,
  thinkEveryMs: 180,
  aggression: 0.6,
  blockChance: 0.6,
  punishChance: 0.65,
  antiAirChance: 0.6,
  heavyRatio: 0.45,
  mistakeChance: 0.05,
  attackCooldownMs: 380,
  preferredDistance: 120,
  hpMult: 1.5,
  damageMult: 1.15,
  speedMult: 1.05,
};

/**
 * Jefe, fase 2 ("enfurecido", vida < 50 %): ataca más y pega más fuerte,
 * pero se cubre menos. Así el jugador tiene una ventana para remontar.
 */
export const JEFE_FASE_2 = {
  aggression: +0.25,
  blockChance: -0.15,
  heavyRatio: +0.15,
  attackCooldownMs: 0.8, // multiplica
  damageMult: 1.1, // multiplica
  speedMult: 1.1, // multiplica
  preferredDistance: 90, // reemplaza
};

/** Vida bajo la cual el jefe pasa a la fase 2. */
export const BOSS_PHASE_2_AT = 0.5;

/**
 * Los 2 comportamientos de enemigo. Los números suman (probabilidades),
 * multiplican (`attackCooldownMs`) o reemplazan (`preferredDistance`).
 */
export const STYLES = {
  agresivo: {
    aggression: +0.2,
    blockChance: -0.05,
    heavyRatio: +0.1,
    attackCooldownMs: 0.85,
    preferredDistance: 80,
  },
  defensivo: {
    aggression: -0.15,
    blockChance: +0.1,
    punishChance: +0.1,
    attackCooldownMs: 1.1,
    preferredDistance: 170,
  },
};

/** Estilo de cada piso si el rival no trae `style` en `fighters.js`. El jefe no usa estilo. */
export const DEFAULT_STYLES = ['agresivo', 'defensivo', 'agresivo'];

/** >1 hace que los primeros pisos suban más despacio. */
export const CURVE_EXPONENT = 1.2;

/** Cuánto se acerca a FACIL cada derrota en el mismo piso, y cuántas derrotas cuentan como máximo. */
export const RETRY_EASE_STEP = 0.15;
export const RETRY_EASE_MAX_RETRIES = 3;

/** Límite del ajuste en vivo durante el combate. */
export const ADAPTIVE_MAX = 0.1;

const PROBABILITIES = ['aggression', 'blockChance', 'punishChance', 'antiAirChance', 'heavyRatio', 'mistakeChance'];
const MULTIPLIED = ['attackCooldownMs', 'damageMult', 'speedMult'];
const REPLACED = ['preferredDistance'];
const MIN_REACTION_MS = 100;

const lerp = (a, b, t) => a + (b - a) * t;
const round3 = (v) => Math.round(v * 1000) / 1000;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function lerpProfile(from, to, t) {
  const out = {};
  for (const key of Object.keys(PARAMS)) out[key] = lerp(from[key], to[key], t);
  return out;
}

/** Aplica un modificador (estilo o fase 2) a un perfil. */
function applyModifier(profile, mod) {
  const out = { ...profile };
  for (const [key, value] of Object.entries(mod)) {
    if (MULTIPLIED.includes(key)) out[key] *= value;
    else if (REPLACED.includes(key)) out[key] = value;
    else out[key] += value;
  }
  return out;
}

/** Deja cada valor en un rango válido y redondea los milisegundos. */
function sanitize(profile) {
  const out = { ...profile };
  for (const key of PROBABILITIES) out[key] = round3(clamp(out[key], 0, 1));
  for (const key of ['hpMult', 'damageMult', 'speedMult']) out[key] = round3(out[key]);
  out.reactionMs = Math.max(MIN_REACTION_MS, Math.round(out.reactionMs));
  out.thinkEveryMs = Math.round(out.thinkEveryMs);
  out.attackCooldownMs = Math.round(out.attackCooldownMs);
  out.preferredDistance = Math.round(out.preferredDistance);
  return out;
}

/**
 * Perfil de dificultad de un piso.
 *
 * @param {number} floor        piso, desde 0 (abajo) hasta `floors - 1` (jefe)
 * @param {object} [opts]
 * @param {number} [opts.floors=4]   pisos de la torre, contando al jefe
 * @param {string} [opts.style]      'agresivo' | 'defensivo' (por defecto, DEFAULT_STYLES)
 * @param {number} [opts.retries=0]  derrotas previas del jugador en este piso
 * @returns {object} perfil con los parámetros de PARAMS, más `floor`, `style`,
 *   `boss`, `retries` y, para el jefe, `phase2` (el perfil enfurecido)
 */
export function getDifficulty(floor, { floors = 4, style, retries = 0 } = {}) {
  if (floors < 2) throw new Error('La torre necesita al menos 2 pisos (un rival y el jefe)');
  const last = floors - 1;
  const f = clamp(Math.round(floor), 0, last);
  const boss = f === last;
  const ease = clamp(Math.floor(retries), 0, RETRY_EASE_MAX_RETRIES) * RETRY_EASE_STEP;

  let profile;
  let usedStyle = null;
  if (boss) {
    profile = { ...JEFE };
  } else {
    const regular = last; // pisos antes del jefe
    const t = regular === 1 ? 0 : (f / (regular - 1)) ** CURVE_EXPONENT;
    profile = lerpProfile(FACIL, DIFICIL, t);
    usedStyle = style ?? DEFAULT_STYLES[f % DEFAULT_STYLES.length];
    if (!STYLES[usedStyle]) throw new Error(`Estilo de IA desconocido: ${usedStyle}`);
    profile = applyModifier(profile, STYLES[usedStyle]);
  }

  // Misericordia por reintentos: se acerca a FACIL (con el mismo estilo).
  if (ease > 0) {
    const easy = usedStyle ? applyModifier(FACIL, STYLES[usedStyle]) : FACIL;
    profile = lerpProfile(profile, easy, ease);
  }

  const result = sanitize(profile);
  if (boss) {
    const enraged = sanitize(applyModifier(profile, JEFE_FASE_2));
    result.phase2 = { ...enraged, floor: f, style: 'jefe-enfurecido', boss: true, retries };
  }
  return { ...result, floor: f, style: usedStyle ?? 'jefe', boss, retries };
}

/** Perfiles de toda la torre (útil para la tabla y las pruebas). */
export function getTowerDifficulty(floors = 4, styles = []) {
  return Array.from({ length: floors }, (_, i) => getDifficulty(i, { floors, style: styles[i] }));
}

/**
 * Factor del ajuste en vivo, entre -ADAPTIVE_MAX y +ADAPTIVE_MAX.
 * Positivo si el jugador va ganando (la IA se aprieta), negativo si va perdiendo.
 *
 * @param {number} playerHpRatio  vida del jugador / vida máxima (0-1)
 * @param {number} aiHpRatio      vida de la IA / vida máxima (0-1)
 */
export function adaptiveFactor(playerHpRatio, aiHpRatio) {
  return clamp((playerHpRatio - aiHpRatio) * 0.25, -ADAPTIVE_MAX, ADAPTIVE_MAX);
}

/**
 * Perfil ajustado en vivo. Solo toca la "habilidad" (reacción, bloqueo,
 * agresividad, errores), nunca la vida ni el daño: el jugador no lo nota como trampa.
 */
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

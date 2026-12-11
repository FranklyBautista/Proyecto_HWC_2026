import { PLAYER, TOWER } from './fighters.js';

/**
 * Personajes elegibles en el duelo: el chigüire y los 4 rivales de la torre
 * (el jefe incluido). Se derivan de `fighters.js`, que no se modifica aquí.
 * Todos pelean con las mismas reglas; cambian el sprite y el alcance de cada golpe.
 */
export const ROSTER = [PLAYER, ...TOWER].map(({ id, sprite, name, title, skin, accent, accentHex }) => ({
  id,
  sprite,
  name,
  title,
  skin,
  accent,
  accentHex,
}));

/** Busca un personaje por su id; si no existe, devuelve el primero (el chigüire). */
export function getCharacter(id) {
  return ROSTER.find((c) => c.id === id) ?? ROSTER[0];
}

/**
 * Variante de color de un personaje (rotación de tono), para que el jugador 2 se
 * distinga cuando elige el mismo personaje que el jugador 1.
 */
export function altSkin(skin = {}) {
  return { ...skin, hue: ((skin.hue ?? 0) + 150) % 360 };
}

/** Datos del personaje que usará el jugador 2: con otro color si repite el del jugador 1. */
export function fighterFor(characterId, { sameAsOpponent = false } = {}) {
  const c = getCharacter(characterId);
  return sameAsOpponent ? { ...c, skin: altSkin(c.skin) } : c;
}

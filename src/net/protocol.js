// Protocolo del duelo en red: lógica pura (sin Phaser ni Vite).

// Tipos de mensaje que viajan dentro de 'duelo:msg'.
export const MSG = {
  PICK: 'pick',
  READY: 'ready',
  START: 'start',
  INTENT: 'intent',
  STATE: 'state',
  FIN: 'fin',
  REMATCH: 'rematch',
};

export const STATE_HZ = 30; // estados por segundo (anfitrión -> invitado)
export const PING_MS = 2000; // cada cuánto se envía el latido
export const TIMEOUT_MS = 6000; // silencio tras el cual se da por caído al otro

// Se acerca a `target` una fracción `factor`; si ya está casi, lo iguala.
export function smoothValue(current, target, factor) {
  if (Math.abs(target - current) < 0.5) return target;
  return current + (target - current) * factor;
}

// Descarta estados viejos o repetidos.
export function isNewer(lastT, t) {
  return t > lastT;
}

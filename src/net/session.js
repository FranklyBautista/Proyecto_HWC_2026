import { createDueloClient } from './client.js';

const KEY = 'dueloNet';

/**
 * Un único cliente de red por sesión del juego, compartido por las pantallas del duelo.
 * Se guarda en el `registry` de Phaser. Hay que reutilizarlo (y no crear uno por pantalla)
 * porque los manejadores que el cliente registra en Vite no se pueden quitar.
 */
export function getDueloNet(registry) {
  let net = registry.get(KEY);
  if (!net) {
    net = createDueloClient();
    registry.set(KEY, net);
  }
  return net;
}

// Cliente del duelo: habla con el plugin de Vite por el canal de HMR.
import { PING_MS } from './protocol.js';

const ESPERA_MS = 3000;

export function createDueloClient() {
  const hot = import.meta.hot;
  const available = Boolean(hot);
  const escuchas = new Map(); // type -> Set<fn>
  let pendiente = null; // { resolve, reject, timer } de crear/unir en curso
  let alRivalUnido = () => {};
  let alRivalSalio = () => {};
  let latido = null;
  let enlazado = false;

  const cliente = { available, role: null };

  function detenerLatido() {
    clearInterval(latido);
    latido = null;
  }

  function cerrarPendiente() {
    if (pendiente) clearTimeout(pendiente.timer);
    pendiente = null;
  }

  function enlazar() {
    if (enlazado || !hot) return;
    enlazado = true;
    hot.on('duelo:sala', ({ code, role }) => {
      if (!pendiente) return;
      const { resolve } = pendiente;
      cerrarPendiente();
      cliente.role = role;
      detenerLatido();
      latido = setInterval(() => hot.send('duelo:ping', {}), PING_MS);
      resolve({ code });
    });
    hot.on('duelo:error', ({ error }) => {
      if (!pendiente) return; // errores fuera de crear/unir (p. ej. 'sin-sala') no tienen a quién rechazar
      const { reject } = pendiente;
      cerrarPendiente();
      reject(new Error(error));
    });
    hot.on('duelo:rival-unido', () => alRivalUnido());
    hot.on('duelo:rival-salio', () => alRivalSalio());
    hot.on('duelo:msg', ({ type, payload }) => {
      escuchas.get(type)?.forEach((fn) => fn(payload));
    });
  }

  // Manda un evento y devuelve la promesa de la respuesta (sala o error).
  function pedir(evento, datos) {
    if (!available) return Promise.reject(new Error('sin-servidor'));
    enlazar();
    cerrarPendiente();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pendiente = null;
        reject(new Error('timeout'));
      }, ESPERA_MS);
      pendiente = { resolve, reject, timer };
      hot.send(evento, datos);
    });
  }

  cliente.crear = () => pedir('duelo:crear', {});
  cliente.unir = (code) => pedir('duelo:unir', { code });

  cliente.send = (type, payload) => {
    if (hot) hot.send('duelo:msg', { type, payload });
  };

  cliente.on = (type, fn) => {
    enlazar();
    if (!escuchas.has(type)) escuchas.set(type, new Set());
    escuchas.get(type).add(fn);
    return () => escuchas.get(type)?.delete(fn);
  };

  cliente.onRivalUnido = (fn) => {
    enlazar();
    alRivalUnido = fn;
  };
  cliente.onRivalSalio = (fn) => {
    enlazar();
    alRivalSalio = fn;
  };

  cliente.leave = () => {
    if (hot) hot.send('duelo:salir', {});
    detenerLatido();
    cerrarPendiente();
    cliente.role = null;
  };

  return cliente;
}

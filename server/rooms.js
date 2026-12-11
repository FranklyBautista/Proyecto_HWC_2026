// Lógica pura de salas del duelo: sin Vite ni red, para poder probarla sola.
// Una sala tiene hasta 2 miembros (el primero es el anfitrión).

const aleatorio = () => String(Math.floor(Math.random() * 10000)).padStart(4, '0');

export function createRooms({ now = () => Date.now(), timeoutMs = 6000, genCode = aleatorio } = {}) {
  const salas = new Map(); // code -> [clientId, ...]
  const clientes = new Map(); // clientId -> { code, lastSeen }

  function leave(clientId) {
    const c = clientes.get(clientId);
    if (!c) return { peerId: null };
    clientes.delete(clientId);
    const miembros = (salas.get(c.code) || []).filter((id) => id !== clientId);
    if (miembros.length === 0) salas.delete(c.code); // sala vacía: se libera
    else salas.set(c.code, miembros);
    return { peerId: miembros[0] ?? null };
  }

  return {
    create(clientId) {
      leave(clientId); // un cliente solo está en una sala a la vez
      let code = genCode();
      while (salas.has(code)) code = genCode(); // único entre las salas vivas
      salas.set(code, [clientId]);
      clientes.set(clientId, { code, lastSeen: now() });
      return { code };
    },

    join(code, clientId) {
      const miembros = salas.get(code);
      if (!miembros) return { ok: false, error: 'no-existe' };
      if (miembros.length >= 2) return { ok: false, error: 'llena' };
      leave(clientId);
      miembros.push(clientId);
      clientes.set(clientId, { code, lastSeen: now() });
      return { ok: true, hostId: miembros[0] };
    },

    peerOf(clientId) {
      const c = clientes.get(clientId);
      if (!c) return null;
      return (salas.get(c.code) || []).find((id) => id !== clientId) ?? null;
    },

    // Latido: anota que el cliente sigue vivo.
    touch(clientId) {
      const c = clientes.get(clientId);
      if (c) c.lastSeen = now();
    },

    leave,

    // Saca de su sala a quien lleve más de timeoutMs sin latido.
    sweep() {
      const ahora = now();
      const caidos = [];
      for (const [clientId, c] of [...clientes]) {
        if (ahora - c.lastSeen > timeoutMs) caidos.push(clientId);
      }
      return caidos.map((clientId) => ({ clientId, ...leave(clientId) }));
    },
  };
}

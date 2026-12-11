// Plugin de Vite: usa el WebSocket que Vite ya tiene con cada navegador
// para mantener las salas del duelo y reenviar mensajes entre los dos jugadores.
import { createRooms } from './rooms.js';

export default function dueloPlugin() {
  return {
    name: 'duelo-lan',
    configureServer(server) {
      const rooms = createRooms();
      const ids = new WeakMap(); // client -> id
      const clientes = new Map(); // id -> client (para poder escribirle al otro)
      let siguiente = 1;

      const idDe = (client) => {
        let id = ids.get(client);
        if (!id) {
          id = siguiente++;
          ids.set(client, id);
          clientes.set(id, client);
          // Vía rápida de caída: si el socket se cierra, es como salir.
          if (client.socket && typeof client.socket.on === 'function') {
            client.socket.on('close', () => salir(client));
          }
        }
        return id;
      };

      const avisarSalida = (peerId) => {
        if (peerId != null) clientes.get(peerId)?.send('duelo:rival-salio', {});
      };

      function salir(client) {
        const id = ids.get(client);
        if (id == null) return;
        avisarSalida(rooms.leave(id).peerId);
      }

      server.ws.on('duelo:crear', (_data, client) => {
        const { code } = rooms.create(idDe(client));
        client.send('duelo:sala', { code, role: 'host' });
      });

      server.ws.on('duelo:unir', (data, client) => {
        const r = rooms.join(String(data?.code ?? ''), idDe(client));
        if (!r.ok) return client.send('duelo:error', { error: r.error });
        client.send('duelo:sala', { code: String(data.code), role: 'guest' });
        clientes.get(r.hostId)?.send('duelo:rival-unido', {});
      });

      server.ws.on('duelo:msg', (data, client) => {
        const id = idDe(client);
        const peerId = rooms.peerOf(id);
        if (peerId == null) return client.send('duelo:error', { error: 'sin-sala' });
        clientes.get(peerId)?.send('duelo:msg', { type: data?.type, payload: data?.payload });
      });

      server.ws.on('duelo:ping', (_data, client) => rooms.touch(idDe(client)));
      server.ws.on('duelo:salir', (_data, client) => salir(client));

      // Cada segundo se revisa quién lleva demasiado sin latido.
      const timer = setInterval(() => {
        for (const { peerId } of rooms.sweep()) avisarSalida(peerId);
      }, 1000);
      server.httpServer?.on('close', () => clearInterval(timer));
      const cerrar = server.close.bind(server);
      server.close = async () => {
        clearInterval(timer);
        return cerrar();
      };
    },
  };
}

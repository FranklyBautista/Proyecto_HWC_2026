import { defineConfig } from 'vite';
import dueloPlugin from './server/duelo-plugin.js';

// El plugin del duelo en red solo actúa con `npm run dev` (usa el canal de Vite).
export default defineConfig({
  plugins: [dueloPlugin()],
});

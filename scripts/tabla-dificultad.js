/**
 * Imprime la dificultad de cada piso de la torre: `npm run dificultad`.
 * Opcional: `npm run dificultad -- 2` muestra la torre tras 2 derrotas en cada piso.
 */
import { getDifficulty, PARAMS } from '../src/systems/difficulty.js';

const FLOORS = 4;
const retries = Number(process.argv[2]) || 0;
const profiles = Array.from({ length: FLOORS }, (_, f) => getDifficulty(f, { floors: FLOORS, retries }));
const boss = profiles[FLOORS - 1];
const columns = [...profiles.map((p) => (p.boss ? 'Jefe' : `Piso ${p.floor + 1} (${p.style})`)), 'Jefe enfurecido'];

const rows = { rivalHp: Object.fromEntries(columns.map((c, i) => [c, (profiles[i] ?? boss.phase2).rivalHp])) };
for (const key of Object.keys(PARAMS)) {
  rows[key] = Object.fromEntries(columns.map((c, i) => [c, (profiles[i] ?? boss.phase2)[key]]));
}

console.log(`\nDificultad de la torre${retries ? ` tras ${retries} derrota(s) por piso` : ''}\n`);
console.table(rows);
console.log('\nQué significa cada fila:');
for (const [key, desc] of Object.entries(PARAMS)) console.log(`  ${key.padEnd(18)} ${desc}`);

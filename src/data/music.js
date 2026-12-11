/**
 * Temas musicales (originales). No hay archivos: src/music.js los sintetiza.
 *
 * Cada palabra de un patrón es una semicorchea (16 por compás):
 * nota (`C4`, `F#5`, `Bb3`) = empieza, `-` = alarga, `.` = silencio.
 * Batería: `k` bombo, `s` caja, `h` charles.
 * Voces: lead (cuadrada), bass (triangular), arp (cuadrada suave), saw (diente de sierra), drums.
 * Todos los canales de un tema deben medir lo mismo (lo comprueba `npm test`).
 */

const join = (...bars) => bars.join('  ');
const repeat = (bar, n) => Array(n).fill(bar).join('  ');

/** Bajo de corcheas con salto de octava. */
const bassBounce = (lo, hi) => `${lo} - . ${hi} . ${lo} . . ${lo} - . ${hi} . ${lo} ${hi} .`;
/** Bajo de corcheas constante. */
const bassDrive = (lo, hi) => `${lo} . ${hi} . ${lo} . ${hi} . ${lo} . ${hi} . ${lo} . ${hi} ${hi}`;
/** Bajo de semicorcheas, para el jefe. */
const bassPulse = (lo, hi) => `${lo} ${lo} ${hi} ${lo} ${lo} ${lo} ${hi} ${lo} ${lo} ${lo} ${hi} ${lo} ${lo} ${hi} ${lo} ${hi}`;
/** Arpegio de 4 notas repetido en el compás. */
const arp = (a, b, c) => repeat(`${a} ${b} ${c} ${b}`, 4);

export const TRACKS = {
  // Inicio y torre: Do mayor, C - Am - F - G.
  menu: {
    bpm: 112,
    channels: [
      {
        voice: 'lead',
        pattern: join(
          'E5 - G5 - C6 - - - B5 - G5 - E5 - . .',
          'A5 - - - C6 - B5 - A5 - E5 - - - . .',
          'F5 - A5 - C6 - - - D6 - C6 - A5 - . .',
          'B5 - - - D6 - - - G5 - A5 - B5 - D6 -',
        ),
      },
      { voice: 'arp', pattern: join(arp('C4', 'E4', 'G4'), arp('A3', 'C4', 'E4'), arp('F3', 'A3', 'C4'), arp('G3', 'B3', 'D4')) },
      { voice: 'bass', pattern: join(bassBounce('C3', 'C4'), bassBounce('A2', 'A3'), bassBounce('F2', 'F3'), bassBounce('G2', 'G3')) },
      { voice: 'drums', pattern: repeat('k . h . s . h . k k h . s . h h', 4) },
    ],
  },

  // Pisos 1 a 3: La menor, Am - F - G - E.
  combate: {
    bpm: 140,
    channels: [
      {
        voice: 'lead',
        pattern: join(
          'A4 - C5 - E5 - A5 - G5 - E5 - C5 - D5 E5',
          'F5 - - - E5 - C5 - A4 - - - C5 - . .',
          'G5 - - - F5 - E5 - D5 - B4 - G4 - B4 D5',
          'E5 - - - G#5 - - - B5 - - - G#5 - E5 -',
        ),
      },
      { voice: 'arp', pattern: join(arp('A3', 'C4', 'E4'), arp('F3', 'A3', 'C4'), arp('G3', 'B3', 'D4'), arp('E3', 'G#3', 'B3')) },
      { voice: 'bass', pattern: join(bassDrive('A2', 'A3'), bassDrive('F2', 'F3'), bassDrive('G2', 'G3'), bassDrive('E2', 'E3')) },
      { voice: 'drums', pattern: repeat('k . h k s . h . k . h k s . h s', 4) },
    ],
  },

  // Jefe: Re menor, Dm - Bb - Gm - A. Se acelera al enfurecer (ver FightScene).
  jefe: {
    bpm: 150,
    channels: [
      {
        voice: 'saw',
        pattern: join(
          'D5 - - - A4 - D5 - F5 - E5 - D5 - C#5 -',
          'D5 - - - F5 - - - Bb5 - A5 - F5 - D5 -',
          'G5 - - - Bb5 - A5 - G5 - F5 - D5 - - -',
          'C#5 - E5 - A5 - - - G5 - F5 - E5 - C#5 -',
        ),
      },
      { voice: 'arp', pattern: join(arp('D4', 'F4', 'A4'), arp('Bb3', 'D4', 'F4'), arp('G3', 'Bb3', 'D4'), arp('A3', 'C#4', 'E4')) },
      { voice: 'bass', pattern: join(bassPulse('D2', 'D3'), bassPulse('Bb2', 'Bb3'), bassPulse('G2', 'G3'), bassPulse('A2', 'A3')) },
      { voice: 'drums', pattern: repeat('k h s h k k s h k h s h k s s s', 4) },
    ],
  },
};

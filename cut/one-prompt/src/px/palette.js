// Ported from mexicat/pdoom-video (MIT, see LICENSE-pdoom-video.txt) and adapted for this film.
import { hexToLinear } from './util.js';

// WanJu Cut's pulse red leads; the lyric's violet remains a secondary accent.
export const HEX = {
  ink: '#0A0A0B', // background black (slightly warm)
  ink2: '#151517', // raised black (panels, paper-in-the-dark)
  graphite: '#5E5B57', // dim lines, secondary text
  ash: '#9C978F', // mid grey
  bone: '#EEE9DF', // paper white, primary text
  signal: '#FF4A6E', // WanJu Cut pulse red
  ember: '#FF9274', // hot cores
  blood: '#A7354F', // deep red shadow
  acid: '#8B5CFF', // violet for "purple words"
};

/** Linear RGB triplets for GL uniforms. */
export const LIN = Object.fromEntries(
  Object.entries(HEX).map(([k, v]) => [k, hexToLinear(v)]),
);

/** CSS rgba() for Canvas2D. */
export function rgba(key, a = 1) {
  const hex = (HEX)[key] ?? key;
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// Kinetic 3D typography: letters (from textLetters) posed from song time and the sung words.
import { THREE, springIn, hash, clamp01 } from './three-stage.js';

/** For each non-space character of str: the index of the word it belongs to and its index inside it. */
export function letterMap(str) {
  const out = [];
  let w = 0, k = 0;
  for (const ch of str) {
    if (ch === ' ') { w++; k = 0; continue; }
    out.push({ w, k });
    k++;
  }
  return out;
}

/**
 * Pose every letter of a textLetters group from song time songT and a lyric line (shared/lyrics.js).
 * mode: 'drop'  — falls from above and lands with a spring
 *       'stand' — lies flat (face up) and stands up on its baseline
 *       'flip'  — split-flap turn around Y
 *       'rise'  — rises out of the surface (engraving pushed up)
 *       'scatter' — flies in from scattered positions and locks into place
 * exitAt / exitMode ('sink' | 'fall' | 'fly' | 'none'): how the line leaves.
 * lit: { base, active, done } materials — the word being sung wears `active`.
 */
export function animateLetters(group, line, songT, {
  mode = 'drop', stagger = 0.035, dur = 0.5, height = 260, exitAt = null, exitDur = 0.35, exitMode = 'sink',
  lit = null, seed = 1, startOffset = 0,
} = {}) {
  const letters = group.userData.letters;
  const map = letterMap(groupText(group) || (line ? line.text : ''));
  letters.forEach((L, i) => {
    const m = map[i] || { w: 0, k: i };
    const word = line && line.words[Math.min(m.w, line.words.length - 1)];
    const t0 = (word ? word.start : 0) + startOffset + m.k * stagger;
    const p = (songT - t0) / dur;
    const mesh = L.mesh;
    mesh.position.set(L.x, 0, 0);
    mesh.rotation.set(0, 0, 0);
    mesh.scale.set(1, 1, 1);
    if (L.base) mesh.material = L.base;
    if (p <= 0) { mesh.visible = false; return; }
    mesh.visible = true;
    const s = springIn(p);
    const inv = 1 - s;
    if (mode === 'drop') {
      mesh.position.y = height * Math.max(0, inv);
      mesh.rotation.x = -0.9 * inv;
    } else if (mode === 'stand') {
      mesh.rotation.x = -Math.PI / 2 * inv;
    } else if (mode === 'flip') {
      mesh.rotation.y = Math.PI * inv;
    } else if (mode === 'rise') {
      mesh.position.z = -40 * inv;
      mesh.scale.z = Math.max(0.05, s);
    } else if (mode === 'scatter') {
      const hx = (hash(i, seed) - 0.5) * 1400, hy = (hash(i, seed + 7) - 0.5) * 700, hz = hash(i, seed + 3) * 600;
      mesh.position.x = L.x + hx * inv;
      mesh.position.y = hy * inv;
      mesh.position.z = hz * inv;
      mesh.rotation.set(inv * 3 * (hash(i, 9) - 0.5), inv * 4 * (hash(i, 11) - 0.5), inv * 2 * (hash(i, 13) - 0.5));
    }
    if (lit) {
      const sung = word && songT >= word.start;
      const singing = word && songT >= word.start && songT < word.end + 0.08;
      mesh.material = singing ? lit.active : (sung && lit.done ? lit.done : lit.base);
    }
    if (exitAt !== null && songT > exitAt) {
      const e = clamp01((songT - exitAt - i * 0.012) / exitDur);
      if (exitMode === 'sink') { mesh.position.y -= e * e * 220; mesh.scale.y = Math.max(0.01, 1 - e); }
      else if (exitMode === 'fall') { mesh.rotation.x -= e * Math.PI / 2; }
      else if (exitMode === 'fly') { mesh.position.y += e * e * 500; mesh.position.z += e * 300; mesh.rotation.y += e * 2; }
      if (exitMode !== 'none' && e >= 1) mesh.visible = false;
    }
  });
}

function groupText(group) {
  return group.userData.text || '';
}

/** Build letters and remember the text (so animateLetters can map letters to words). */
export function tagText(group, text) {
  group.userData.text = text;
  return group;
}

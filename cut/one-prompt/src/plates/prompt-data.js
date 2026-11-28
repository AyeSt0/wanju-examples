// Edit choices for "Type a word and let it drop": a possible next cut above each sung token.
// Keyed by the lyric word as typed; a leading space is part of every token after the first.

export const TOKS = {
  Type: { id: 6030, dist: [['Type', 0.41], ['Cut', 0.22], ['Frame', 0.09], ['Trim', 0.04]] },
  a: { id: 257, dist: [['a', 0.58], ['one', 0.24], ['the', 0.06], ['your', 0.02]] },
  word: { id: 1573, dist: [['word', 0.52], ['frame', 0.21], ['clip', 0.09], ['story', 0.02]] },
  and: { id: 290, dist: [['and', 0.66], ['then', 0.15], ['cut', 0.06], ['sync', 0.03]] },
  let: { id: 1309, dist: [['let', 0.44], ['trim', 0.19], ['make', 0.12], ['play', 0.05]] },
  it: { id: 340, dist: [['it', 0.81], ['this', 0.07], ['the clip', 0.04], ['the beat', 0.02]] },
  drop: { id: 4268, dist: [['drop', 0.47], ['cut', 0.21], ['render', 0.12], ['export', 0.03]] },
};

/** Editing stages the letters pass through, one per timeline plane. */
export const LAYERS = [
  'source', 'select', 'mark in', 'mark out', 'trim', 'split', 'ripple', 'reorder',
  'video 1', 'video 2', 'overlay', 'transition', 'scale', 'crop', 'keyframe', 'motion',
  'color', 'mask', 'caption', 'type', 'music', 'fade', 'mix', 'export',
];

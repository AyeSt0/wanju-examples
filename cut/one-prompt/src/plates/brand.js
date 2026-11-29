// WanJu Cut mark geometry for the brandout plate and the outro-icons rewind montage.
// The mark is the official assets/wanju-cut-v21-color-on-dark.svg.
// SVG viewBox 0 0 347 319; transform="translate(0,319) scale(0.1,-0.1)" maps internal
// path coordinates (y-up, 10× scale, range ~0–3470 × 0–3190) to SVG pixels.
//
// For Canvas 2D rendering in brandout we load the SVG as an HTMLImageElement.
// For the outro rewind montage we supply a simplified polygon outline of the mark in
// unit coordinates (±1 about the visual centre, y down).

/** The mark's bounding box in SVG viewBox pixels (px, y down from top). */
export const MARK_BOX = { x0: 0, y0: 0, x1: 347, y1: 319 };
/** The mark's visual centre in SVG viewBox pixels. */
export const MARK_MID = { x: 173.5, y: 159.5 };

/**
 * Simplified polygon outline of the WanJu Cut mark in unit coordinates (y down, ±1).
 * Used by outro-icons for the hairline icon in the rewind montage.
 * Derived from the three SVG paths at reduced fidelity (the icon is ~300 px wide at most).
 *
 * SVG internal coordinates are y-up 10× scale, so path point (px, py) maps to SVG viewBox
 * as: svgX = px * 0.1, svgY = 319 - py * 0.1. We normalise so the full mark (0..347, 0..319)
 * maps to unit coordinates centred at (0, 0).
 *
 *   unitX = (svgX / 347) * 2 - 1
 *   unitY = (svgY / 319) * 2 - 1
 *
 * The three shapes are stored as separate polylines so the montage can draw them as
 * independent strokes (same interface expected by drawMontage in outro.js).
 */
function toUnit(px, py) {
  const svgX = px * 0.1;
  const svgY = 319 - py * 0.1;
  return { x: (svgX / 347) * 2 - 1, y: (svgY / 319) * 2 - 1 };
}

// Main body outline: the C/W shape (path 1).
// Key vertices extracted from the relative-command path, converted to absolute internal coords.
// The SVG path uses relative cubic beziers (c…); we approximate with straight segments at
// the anchor points only, which is sufficient for a hairline montage icon.
const BODY_PTS = [
  [1383, 2969], [634, 2810], [104, 2396],   // top arch
  [0, 1980], [0, 1709],                       // left side down
  [237, 949], [605, 574],                     // lower curve
  [1200, 343], [1795, 318],                   // base interior
  [2065, 321], [2104, 396],                   // right shoulder
  [2362, 886], [2362, 808],                   // fill arm
  [2049, 729], [1727, 638],                   // interior dip
  [997, 613], [1002, 1271],                   // interior base
  [1267, 1807], [1541, 1928],                 // interior curve
  [1782, 1952], [2070, 1952],                 // top of open region
  [2808, 1713], [2917, 1791],                 // upper right
  [3169, 1933], [3421, 2075],                 // right column base
  [3421, 2434], [3421, 2793],                 // right column top
  [2569, 2792], [1767, 2792],                 // top bar right
  [965, 2792], [438, 2792],                   // top bar left
  [1383, 2969],                               // close
].map(([px, py]) => toUnit(px, py));

// Red vertical bar (path 2, fill #FF4A6E)
const BAR_PTS = [
  [2533, 1769], [2505, 1738], [2502, 1465],
  [2505, 1216], [2531, 1201], [2584, 1203],
  [2610, 1220], [2610, 1478], [2610, 1763],
  [2570, 1775], [2533, 1769],
].map(([px, py]) => toUnit(px, py));

// Red wedge (path 3, fill #FF4A6E)
const WEDGE_PTS = [
  [2567, 943], [2150, 196], [2150, 196],
  [2150, 193], [2528, 190], [2906, 190],
  [3094, 541], [3282, 892], [3094, 896],
  [2966, 921], [2750, 960], [2638, 982],
  [2567, 943],
].map(([px, py]) => toUnit(px, py));

/** Polygon outlines for the outro rewind montage icon (unit coords, y down). */
export const MARK_POLYS = [BODY_PTS, BAR_PTS, WEDGE_PTS];

/** The typing/playhead motif: a thin stem and the raised, diagonal shard from the mark. */
export function drawCutCaret(c, x, y, w, h, colour) {
  if (w <= 0 || h <= 0) return;
  const top = y - h / 2;
  c.fillStyle = colour;
  c.fillRect(x - w * 0.35, top, w * 0.7, h * 0.6);
  c.beginPath();
  c.moveTo(x - w * 0.15, top + h * 0.7);
  c.lineTo(x + w, top + h * 0.76);
  c.lineTo(x + w * 0.42, top + h);
  c.lineTo(x - w * 0.68, top + h);
  c.closePath();
  c.fill();
}

/**
 * Load the WanJu Cut mark SVG as an HTMLImageElement.
 * Returns a Promise<HTMLImageElement>. The path is relative to the film root (film.html).
 */
export function loadMarkImage() {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load the WanJu Cut end-card mark'));
    // load.js ROOT is ../../ from src/px/; here we're in src/plates/, so same two levels up
    const root = new URL('../../', import.meta.url);
    img.src = new URL('assets/wanju-cut-v21-color-on-dark.svg', root).href;
  });
}

// ── end-card layout (shared by brandout and the outro's H19 caret) ──────────────
// The mark + wordmark group is centred on the 1920×1080 frame: [mark] [gap] [text column].
// The text column holds the English wordmark over the Chinese sub-title, so its width is the
// wider of the two. All widths are computed with a safety margin (never measured at render
// time, so the layout cannot depend on font load order).
export const END_CARD = (() => {
  const MARK_H = 260; // px, the mark's height
  const MARK_W = Math.round(MARK_H * (347 / 319)); // keep the SVG's aspect ratio
  const WORD_LABEL = 'WanJu Cut';
  const WS = 48; // wordmark px
  const WORD_ADV = WS * 0.6; // IBM Plex Mono's advance is 600/1000 em
  const WORD_W = Math.ceil((WORD_LABEL.length * WORD_ADV * 1.10) / 2) * 2; // +10 % margin, even px
  const SUB_LABEL = '玩剧剪辑台';
  const SS = 28; // sub-title px
  const SS_ADV = SS + 3; // square CJK cell + letter-spacing
  const SUB_W = Math.ceil((SUB_LABEL.length * SS_ADV * 1.05) / 2) * 2; // +5 % margin, even px
  // CJK stack: IBM Plex Mono has no CJK coverage, so the sub-title falls back to system
  // CJK sans-serifs (Noto/Source Han on Linux, YaHei on Windows, PingFang on macOS).
  const SUB_FONT = `${SS}px "Noto Sans CJK SC", "Source Han Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif`;
  const GAP = 32; // mark → text column
  const TEXT_COL_W = Math.max(WORD_W, SUB_W);
  const GROUP_W = MARK_W + GAP + TEXT_COL_W;
  const CX = 960; // frame centre (logical 1920×1080)
  const MARK_X0 = Math.round(CX - GROUP_W / 2); // mark's left edge
  const TEXT_X0 = MARK_X0 + MARK_W + GAP; // text column's left edge
  return {
    MARK_H, MARK_W, MARK_X0, TEXT_X0, GROUP_W,
    WORD_LABEL, WS, WORD_ADV, WORD_W,
    SUB_LABEL, SS, SS_ADV, SUB_W, SUB_FONT,
    // where the outro's caret forms (H19): the mark's visual centre, left of frame centre
    // because the group — not the mark alone — is centred
    markC: { x: MARK_X0 + MARK_W / 2, y: 540 },
    accentC: { x: MARK_X0 + MARK_W * (256 / 347), y: 540 + MARK_H * ((220 - 159.5) / 319) },
  };
})();

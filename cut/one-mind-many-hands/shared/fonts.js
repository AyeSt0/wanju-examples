// Museum-grade Swiss editorial typography loader & 2D/3D collision graphic primitives
// Fonts (OFL 1.1): Archivo Variable, IBM Plex Mono, Cormorant Garamond Italic
import { LINES } from './lyrics.js';

export const F_DISP_BLACK = 'ArchivoBlack';
export const F_DISP_COND  = 'ArchivoCond';
export const F_DISP_BOLD  = 'ArchivoBold';
export const F_MONO       = 'IBMPlexMono';
export const F_MONO_BOLD  = 'IBMPlexMonoSemi';
export const F_SERIF_IT   = 'CormorantItalic';

let _loaded = null;

export function loadEditorialFonts() {
  if (_loaded) return _loaded;
  const defs = [
    { family: F_DISP_BLACK, url: 'assets/fonts/Archivo-VF.ttf', desc: { weight: '900', stretch: '100%' } },
    { family: F_DISP_COND,  url: 'assets/fonts/Archivo-VF.ttf', desc: { weight: '900', stretch: '72%' } },
    { family: F_DISP_BOLD,  url: 'assets/fonts/Archivo-VF.ttf', desc: { weight: '700', stretch: '100%' } },
    { family: F_MONO,       url: 'assets/fonts/IBMPlexMono-Regular.ttf', desc: { weight: '400' } },
    { family: F_MONO_BOLD,  url: 'assets/fonts/IBMPlexMono-SemiBold.ttf', desc: { weight: '600' } },
    { family: F_SERIF_IT,   url: 'assets/fonts/CormorantGaramond-Italic.ttf', desc: { weight: '400', style: 'italic' } },
  ];
  _loaded = Promise.all(defs.map(async d => {
    const res = await fetch(d.url);
    const buf = await res.arrayBuffer();
    const ff = new FontFace(d.family, buf, d.desc);
    await ff.load();
    document.fonts.add(ff);
  })).then(() => document.fonts.ready);
  return _loaded;
}

/** Deterministic CSS font string snapped to 1/32 px (eliminates Chromium text cache jitter). */
export function fontPx(family, sizePx, weight = '') {
  const s = Math.round(sizePx * 32) / 32;
  return `${weight ? weight + ' ' : ''}${s}px "${family}"`;
}

/** Draw refined Swiss monograph caption (Cormorant Garamond Italic + IBM Plex Mono figure number). */
export function drawMonographCaption(ctx, fig, text, { x = 1856, y = 1022, paper = false, alpha = 1, reveal = 1 } = {}) {
  if (alpha <= 0.005 || !text) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = fontPx(F_SERIF_IT, 25);
  const fullW = ctx.measureText(text).width;
  const shown = text.slice(0, Math.max(1, Math.round(text.length * Math.min(1, reveal))));
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = paper ? 'rgba(16, 18, 22, 0.88)' : 'rgba(236, 238, 240, 0.84)';
  ctx.fillText(shown, x - fullW, y);

  ctx.font = fontPx(F_MONO_BOLD, 11);
  ctx.fillStyle = paper ? '#007C66' : '#1EFFD8';
  ctx.fillText(fig, x - fullW, y - 30);
  ctx.restore();
}

/**
 * Full-bleed Swiss International Style kinetic poster typography (Archivo Black, zero 3D plastic!).
 * Supports solid white, electric mint accent word, outlined hairline echo, and inverted mint-flash poster!
 */
export function drawSwissPoster(ctx, lines, {
  cx = 960, cy = 540, size = 210, lineGap = 0.88,
  invert = false, accentIdx = -1, outlineOnly = false,
  alpha = 1, scale = 1, tracking = -0.02, maskUnder = null,
} = {}) {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (invert) {
    ctx.fillStyle = '#1EFFD8';
    ctx.fillRect(0, 0, 1920, 1080);
  }
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.font = fontPx(F_DISP_BLACK, size);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lh = size * lineGap;
  const totalH = (lines.length - 1) * lh;
  lines.forEach((line, i) => {
    const y = -totalH / 2 + i * lh;
    if (outlineOnly) {
      ctx.strokeStyle = invert ? '#090A0D' : 'rgba(240, 244, 246, 0.88)';
      ctx.lineWidth = 2.5;
      ctx.strokeText(line, 0, y);
    } else {
      ctx.fillStyle = invert ? '#090A0D' : (i === accentIdx ? '#1EFFD8' : '#F4F6F8');
      ctx.fillText(line, 0, y);
    }
  });
  ctx.restore();
}

/**
 * High-density Swiss Witschi Watch Timing Machine Oscilloscope & Beat-Error Dot Matrix.
 * Gives genuine Swiss horology laboratory precision inside dark/light panels!
 */
export function drawWitschiScope(ctx, x, y, w, h, t, audio, opts = {}) {
  const { paper = false, label = 'WITSCHI CHRONOSCOPE · 28,800 VPH', rate = '+0.0 s/d', amp = '294°', beatErr = '0.0 ms', convergence = 1 } = opts;
  ctx.save();
  const bg = paper ? 'rgba(234,230,220,0.92)' : 'rgba(9,11,14,0.88)';
  const grid = paper ? 'rgba(16,18,22,0.10)' : 'rgba(160,168,176,0.12)';
  const fg = paper ? '#101216' : '#E8ECF0';
  const acc = paper ? '#007C66' : '#1EFFD8';

  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = paper ? 'rgba(16,18,22,0.38)' : 'rgba(160,168,176,0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

  // Fine millimeter oscilloscope graticule
  ctx.strokeStyle = grid;
  ctx.beginPath();
  for (let gx = x + 32; gx < x + w; gx += 32) { ctx.moveTo(gx + 0.5, y + 32); ctx.lineTo(gx + 0.5, y + h - 30); }
  for (let gy = y + 36; gy < y + h - 30; gy += 28) { ctx.moveTo(x + 12, gy + 0.5); ctx.lineTo(x + w - 12, gy + 0.5); }
  ctx.stroke();

  // Center zero-drift reference datum
  const midY = y + h * 0.52;
  ctx.strokeStyle = paper ? 'rgba(0,124,102,0.45)' : 'rgba(30,255,216,0.32)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(x + 16, midY); ctx.lineTo(x + w - 16, midY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Live scrolling horological timing dot-trace + impulse waveform!
  const nDots = 54;
  for (let i = 0; i < nDots; i++) {
    const u = i / (nDots - 1);
    const dx = x + 22 + u * (w - 44);
    const drift = Math.sin(u * 14 - t * 6.5) * (1 - convergence * 0.92) * (h * 0.24);
    const tickJitter = (i % 2 === 0 ? 1 : -1) * (1 - convergence * 0.85) * 8;
    const dy = midY + drift + tickJitter;
    ctx.fillStyle = i % 4 === 0 ? acc : fg;
    ctx.fillRect(dx - 1.5, dy - 1.5, 3, 3);
  }

  // Harmonic envelope curve
  ctx.beginPath();
  for (let sx = x + 18; sx <= x + w - 18; sx += 4) {
    const u = (sx - (x + 18)) / (w - 36);
    const env = Math.sin(u * Math.PI);
    const ampPx = ((h * 0.28) * (1 - convergence * 0.72) + audio.kick * 18) * env;
    const sy = midY + Math.sin(u * 26 - t * 15) * ampPx;
    if (sx === x + 18) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.strokeStyle = acc;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Header & Precision Telemetry Footer
  ctx.font = fontPx(F_MONO_BOLD, 11);
  ctx.fillStyle = acc;
  ctx.fillText(label, x + 16, y + 22);
  ctx.font = fontPx(F_MONO, 11);
  ctx.fillStyle = fg;
  ctx.fillText(`RATE ${rate}   ·   AMP ${amp}   ·   BEAT ERR ${beatErr}`, x + 16, y + h - 12);
  ctx.restore();
}

/**
 * Ultra-thin, low-presence sans-serif Chinese subtitle pinned strictly inside the bottom-most safe margin (y = 1063).
 * Never occludes 3D horology, Bots, drafting borders, or editorial graphics; adapts seamlessly to dark velvet & ivory paper.
 */
export function drawChineseSubtitle(ctx, gt, { paper = false, alpha = 1, y = 1063 } = {}) {
  if (alpha <= 0.005) return;
  // Find active line with crisp non-overlapping fade-in / fade-out envelope
  let active = null, env = 0;
  for (let i = 0; i < LINES.length; i++) {
    const l = LINES[i];
    if (!l.zh) continue;
    const nextStart = i + 1 < LINES.length ? LINES[i + 1].start - 0.04 : 9999;
    const fadeStart = l.start - 0.04;
    const holdEnd = Math.min(l.end + 0.22, nextStart);
    if (gt >= fadeStart && gt < holdEnd) {
      const fadeIn = Math.max(0, Math.min(1, (gt - fadeStart) / 0.11));
      const fadeOut = Math.max(0, Math.min(1, (holdEnd - gt) / 0.16));
      active = l;
      env = fadeIn * fadeOut;
      break;
    }
  }
  if (!active || env <= 0.005) return;

  const chars = Array.from(active.zh);
  const tracking = 4.2;
  ctx.save();
  ctx.font = '200 15.5px "Noto Sans SC", "DengXian Light", "Microsoft YaHei", sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  // Measure total wide-tracked width deterministically
  const widths = chars.map(ch => ctx.measureText(ch).width);
  const totalW = widths.reduce((s, w) => s + w, 0) + tracking * Math.max(0, chars.length - 1);
  let curX = Math.round(960 - totalW / 2);

  const baseA = active.crew ? 0.44 : 0.52;
  ctx.globalAlpha *= alpha * env * baseA;
  ctx.fillStyle = paper ? '#101216' : '#E8EEF2';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], curX, y);
    curX += widths[i] + tracking;
  }
  ctx.restore();
}

/** Ultra-clean fine hair-rule architectural frame & metadata (zero clunky borders). */
export function drawEditorialChrome(ctx, audio, { cal = 'CAL. 01', section = '', agents = '4 ACTIVE', paper = false, alpha = 1, subAlpha = null } = {}) {
  const sA = subAlpha !== null ? subAlpha : alpha;
  if (sA > 0.005) drawChineseSubtitle(ctx, audio.t, { paper, alpha: sA });
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const ink = paper ? 'rgba(16,18,22,0.72)' : 'rgba(232,236,240,0.58)';
  const dim = paper ? 'rgba(16,18,22,0.34)' : 'rgba(160,168,176,0.32)';
  const acc = paper ? '#007C66' : '#1EFFD8';

  // Razor-thin corner registration hairlines
  const m = 34, l = 16;
  ctx.strokeStyle = dim;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [1920 - m, m, -1, 1], [m, 1080 - m, 1, -1], [1920 - m, 1080 - m, -1, -1]]) {
    ctx.moveTo(x + sx * l, y + 0.5 * sy); ctx.lineTo(x, y + 0.5 * sy); ctx.lineTo(x, y + sy * l);
  }
  ctx.stroke();

  // Top-left caliber stamp
  ctx.font = fontPx(F_MONO_BOLD, 11);
  ctx.fillStyle = acc;
  ctx.fillText(cal, 60, 50);
  ctx.font = fontPx(F_MONO, 11);
  ctx.fillStyle = dim;
  ctx.fillText(`  /  ${section}`, 114, 50);

  // Top-right synchronized timecode + single beat indicator
  const gt = audio.t;
  const tc = `${String(Math.floor(gt / 60)).padStart(2, '0')}:${(gt % 60).toFixed(2).padStart(5, '0')}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = ink;
  ctx.fillText(`120.0 BPM  ·  ${agents}  ·  ${tc}`, 1858, 50);
  ctx.fillStyle = audio.beatInBar === 0 ? acc : dim;
  ctx.fillRect(1868, 43, 5, 5);

  ctx.textAlign = 'left';
  ctx.restore();
}

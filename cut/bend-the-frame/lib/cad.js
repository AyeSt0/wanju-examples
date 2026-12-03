// Architectural CAD & Editorial Palette Kit (inspired by One Prompt's tactile film-plate craft)
import { clamp, lerp, invLerp, easeOutExpo, formatTimecode } from './engine.js';

export const PAL = {
  ink: '#0A0A0B',        // Warm film-ink black
  ink2: '#141417',       // Raised studio dark slate
  graphite: '#5E5B57',   // Technical hairline / blueprint ink
  ash: '#9C978F',        // Mid drafting grey
  bone: '#EEE9DF',       // Warm archival paper white
  paper: '#ECE8DF',      // Daylight architectural drafting paper
  paperInk: '#171615',   // Drafting ink on daylight paper
  signal: '#FF4A6E',     // WanJu Cut signature coral red
  ember: '#FF8FA5',      // Hot core coral tint
  blood: '#A7354F',      // Deep crimson shadow
  cobalt: '#2B6BFF',     // Technical blueprint blue
  cyan: '#3CE4F5',       // Optical water/ice highlight
  gold: '#F0B64D',       // Tungsten studio lamp / Kodak gold
};

// Isometric 3D projection (clean architectural 2:1 dimetric/isometric projection)
export function iso(x, y, z, cx = 960, cy = 560, scale = 1.0) {
  return {
    x: cx + (x - z) * 0.8660254 * scale,
    y: cy + (x + z) * 0.44 * scale - y * scale,
  };
}

// Draw a solid + wireframe isometric box (with optional lit facade windows!)
export function drawIsoBox(ctx, x, y, z, w, h, d, cx, cy, scale, opts = {}) {
  const {
    topFill = '#1A1A1F',
    leftFill = '#121216',
    rightFill = '#0D0D11',
    stroke = 'rgba(238,233,223,0.22)',
    lineWidth = 1.0,
    windows = 0, // 0..1 lit density
    winSeed = 0,
    winColor = PAL.bone,
    accentWin = PAL.signal,
  } = opts;

  const p000 = iso(x, y, z, cx, cy, scale);
  const p100 = iso(x + w, y, z, cx, cy, scale);
  const p101 = iso(x + w, y, z + d, cx, cy, scale);
  const p001 = iso(x, y, z + d, cx, cy, scale);

  const p010 = iso(x, y + h, z, cx, cy, scale);
  const p110 = iso(x + w, y + h, z, cx, cy, scale);
  const p111 = iso(x + w, y + h, z + d, cx, cy, scale);
  const p011 = iso(x, y + h, z + d, cx, cy, scale);

  // Left visible face (z + d)
  ctx.fillStyle = leftFill;
  ctx.beginPath();
  ctx.moveTo(p001.x, p001.y); ctx.lineTo(p101.x, p101.y);
  ctx.lineTo(p111.x, p111.y); ctx.lineTo(p011.x, p011.y);
  ctx.closePath(); ctx.fill();

  // Right visible face (x + w)
  ctx.fillStyle = rightFill;
  ctx.beginPath();
  ctx.moveTo(p100.x, p100.y); ctx.lineTo(p101.x, p101.y);
  ctx.lineTo(p111.x, p111.y); ctx.lineTo(p110.x, p110.y);
  ctx.closePath(); ctx.fill();

  // Top face (y + h)
  ctx.fillStyle = topFill;
  ctx.beginPath();
  ctx.moveTo(p010.x, p010.y); ctx.lineTo(p110.x, p110.y);
  ctx.lineTo(p111.x, p111.y); ctx.lineTo(p011.x, p011.y);
  ctx.closePath(); ctx.fill();

  // Optional glowing architectural skyscraper windows on visible facades!
  if (windows > 0 && h > 28) {
    const floors = Math.min(18, Math.floor(h / 14));
    const colsL = Math.max(2, Math.floor(w / 14));
    const colsR = Math.max(2, Math.floor(d / 14));
    for (let fl = 1; fl < floors; fl++) {
      const wy = y + fl * (h / (floors + 0.5));
      for (let c = 0; c < colsL; c++) {
        const hsh = Math.sin((winSeed * 91.7 + fl * 17.3 + c * 31.1)) * 43758.5453;
        const r = hsh - Math.floor(hsh);
        if (r < windows) {
          const wx = x + (c + 0.35) * (w / colsL);
          const a = iso(wx, wy, z + d, cx, cy, scale);
          const b = iso(wx + (w / colsL) * 0.42, wy, z + d, cx, cy, scale);
          ctx.strokeStyle = r < windows * 0.24 ? accentWin : winColor;
          ctx.lineWidth = Math.max(1.5, 2.6 * scale);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      for (let c = 0; c < colsR; c++) {
        const hsh = Math.sin((winSeed * 53.3 + fl * 23.7 + c * 19.9)) * 43758.5453;
        const r = hsh - Math.floor(hsh);
        if (r < windows * 0.85) {
          const wz = z + (c + 0.35) * (d / colsR);
          const a = iso(x + w, wy, wz, cx, cy, scale);
          const b = iso(x + w, wy, wz + (d / colsR) * 0.42, cx, cy, scale);
          ctx.strokeStyle = r < windows * 0.2 ? accentWin : winColor;
          ctx.lineWidth = Math.max(1.4, 2.3 * scale);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
  }

  // Crisp architectural wireframe edges
  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    // Top perimeter
    ctx.moveTo(p010.x, p010.y); ctx.lineTo(p110.x, p110.y);
    ctx.lineTo(p111.x, p111.y); ctx.lineTo(p011.x, p011.y); ctx.closePath();
    // Front vertical edges
    ctx.moveTo(p011.x, p011.y); ctx.lineTo(p001.x, p001.y);
    ctx.moveTo(p111.x, p111.y); ctx.lineTo(p101.x, p101.y);
    ctx.moveTo(p110.x, p110.y); ctx.lineTo(p100.x, p100.y);
    // Base front edges
    ctx.moveTo(p001.x, p001.y); ctx.lineTo(p101.x, p101.y); ctx.lineTo(p100.x, p100.y);
    ctx.stroke();
  }
}

// Draw architectural CAD Title Block in bottom-right (just like DWG 03 · CITY / DWG 16 · PREMIERE!)
export function drawCadTitleBlock(ctx, dwgCode, title, meta1, meta2, lightMode = false) {
  const bx = 1388, by = 928, bw = 486, bh = 112;
  const fg = lightMode ? PAL.paperInk : PAL.bone;
  const line = lightMode ? 'rgba(23,22,21,0.34)' : 'rgba(238,233,223,0.28)';
  const dim = lightMode ? 'rgba(23,22,21,0.58)' : 'rgba(156,151,143,0.85)';

  ctx.save();
  ctx.fillStyle = lightMode ? 'rgba(236,232,223,0.84)' : 'rgba(10,10,11,0.78)';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = line;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(bx, by, bw, bh);

  // Inner CAD grid dividers
  ctx.beginPath();
  ctx.moveTo(bx, by + 48); ctx.lineTo(bx + bw, by + 48);
  ctx.moveTo(bx + 320, by); ctx.lineTo(bx + 320, by + bh);
  ctx.moveTo(bx, by + 80); ctx.lineTo(bx + bw, by + 80);
  ctx.stroke();

  // Main DWG title in crisp Archivo Narrow 900 (matches One Prompt DWG title blocks!)
  ctx.fillStyle = fg;
  ctx.font = '900 22px "Archivo Narrow", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${dwgCode} · ${title}`, bx + 16, by + 25);

  ctx.fillStyle = dim;
  ctx.font = '500 11px "IBM Plex Mono", monospace';
  ctx.fillText('WANJU CUT // 128 BPM', bx + 332, by + 25);
  ctx.fillText(meta1, bx + 16, by + 64);
  ctx.fillStyle = PAL.signal;
  ctx.fillText(meta2, bx + 16, by + 96);
  ctx.fillStyle = dim;
  ctx.fillText('SCALE 1 : 1', bx + 332, by + 64);
  ctx.fillText('FRAME LOCK', bx + 332, by + 96);
  ctx.restore();
}

// Draw technical CAD plate header (top-left + top-right timecode)
export function drawPlateHud(ctx, gT, dwgCode, subtitle, lightMode = false) {
  const fg = lightMode ? PAL.paperInk : PAL.bone;
  const dim = lightMode ? 'rgba(23,22,21,0.58)' : 'rgba(156,151,143,0.78)';
  ctx.save();
  ctx.fillStyle = PAL.signal;
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(dwgCode, 46, 36);
  ctx.fillStyle = dim;
  ctx.font = '400 11.5px "IBM Plex Mono", monospace';
  ctx.fillText(subtitle, 46, 56);

  ctx.textAlign = 'right';
  ctx.fillStyle = fg;
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText(formatTimecode(gT), 1874, 36);
  ctx.fillStyle = dim;
  ctx.font = '400 11.5px "IBM Plex Mono", monospace';
  ctx.fillText(`FRAME ${String(Math.floor(gT * 30)).padStart(4, '0')} · 1920×1080`, 1874, 56);
  ctx.restore();
}

// Draw architectural dimension line with crisp end arrows & label
export function drawDimLine(ctx, x1, y1, x2, y2, label, color = 'rgba(156,151,143,0.65)') {
  const dx = x2 - x1, dy = y2 - y1;
  const ang = Math.atan2(dy, dx);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

  const nx = -Math.sin(ang) * 7, ny = Math.cos(ang) * 7;
  ctx.beginPath();
  ctx.moveTo(x1 - nx, y1 - ny); ctx.lineTo(x1 + nx, y1 + ny);
  ctx.moveTo(x2 - nx, y2 - ny); ctx.lineTo(x2 + nx, y2 + ny);
  ctx.stroke();

  if (label) {
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(label, (x1 + x2) / 2, (y1 + y2) / 2 - 6);
  }
  ctx.restore();
}

// Draw 35mm filmstrip sprocket edge border (top/bottom or left/right)
export function drawSprocketRail(ctx, y, height, scrollX, color = 'rgba(156,151,143,0.34)') {
  ctx.save();
  ctx.fillStyle = 'rgba(10,10,11,0.88)';
  ctx.fillRect(0, y, 1920, height);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, y); ctx.lineTo(1920, y);
  ctx.moveTo(0, y + height); ctx.lineTo(1920, y + height);
  ctx.stroke();

  const pitch = 44;
  const offset = ((scrollX % pitch) + pitch) % pitch;
  ctx.fillStyle = color;
  for (let x = -pitch + offset; x < 1940; x += pitch) {
    ctx.fillRect(x, y + height * 0.25, 22, height * 0.5);
  }
  ctx.restore();
}

// Draw WanJu Cut signature slashed vertical caret
export function drawSlashedCaret(ctx, x, y, h, alpha = 1.0, glow = true) {
  ctx.save();
  if (glow) {
    ctx.shadowColor = PAL.signal;
    ctx.shadowBlur = 22;
  }
  ctx.fillStyle = `rgba(255, 74, 110, ${clamp(alpha, 0, 1).toFixed(3)})`;
  ctx.beginPath();
  ctx.moveTo(x - 2, y - h / 2);
  ctx.lineTo(x + 6, y - h / 2);
  ctx.lineTo(x + 2, y + h / 2);
  ctx.lineTo(x - 6, y + h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Cohesive Swiss-Cinema Caption System:
// Uses ONE unified authoritative family per line (Archivo Narrow 900/500 — or pure Cormorant Garamond Italic
// when poetic: true), eliminating jarring mid-line font-family clashes!
export function drawArchitecturalCaption(ctx, words, gT, x, y, opts = {}) {
  const {
    align = 'left',
    size = 64,
    lightMode = false,
    accentWords = new Set(),
    italicWords = new Set(), // used cleanly as lighter-weight Archivo 500 connectors in grotesk mode!
    poetic = false,          // pure Cormorant Garamond Italic for quiet standalone lines
    uppercase = false,
    family = 'Archivo Narrow',
  } = opts;
  const fg = lightMode ? PAL.paperInk : PAL.bone;
  const dimFg = lightMode ? 'rgba(23,22,21,0.68)' : 'rgba(238,233,223,0.72)';
  const gap = size * 0.24;

  const items = words.map(([rawText, wt]) => {
    const text = uppercase ? rawText.toUpperCase() : rawText;
    const key = rawText.toLowerCase();
    const isAccent = accentWords.has(key);
    const isLight = italicWords.has(key) && !isAccent;
    const font = poetic
      ? `italic ${isAccent ? 600 : 400} ${Math.round(size * 1.12)}px "Cormorant Garamond", Georgia, serif`
      : `${isLight ? 500 : 900} ${size}px "${family}", sans-serif`;
    ctx.font = font;
    return { text, wt, font, w: ctx.measureText(text).width, isAccent, isLight };
  });

  const totalW = items.reduce((s, it) => s + it.w, 0) + gap * Math.max(0, items.length - 1);
  let curX = align === 'center' ? x - totalW / 2 : (align === 'right' ? x - totalW : x);

  for (const it of items) {
    const p = invLerp(it.wt, it.wt + 0.13, gT);
    if (p > 0) {
      const e = easeOutExpo(p);
      ctx.save();
      ctx.font = it.font;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.globalAlpha = clamp(p * 3.5, 0, 1);
      ctx.fillStyle = it.isAccent ? PAL.signal : (it.isLight ? dimFg : fg);
      ctx.fillText(it.text, curX, y + lerp(16, 0, e));
      ctx.restore();
    }
    curX += it.w + gap;
  }
}

// Draw diegetic typography physically sheared onto one of the 3 exact isometric 3D planes!
// plane: 'left' (along +x axis on z-facing wall), 'right' (along +z axis on x-facing wall),
//        'topX' (lying flat on ground/roof along +x), 'topZ' (lying flat along +z)
export function drawIsoText(ctx, text, x, y, z, cx, cy, scale, plane, opts = {}) {
  const {
    font = '900 48px "Archivo Narrow", sans-serif',
    color = PAL.bone,
    alpha = 1.0,
    align = 'center',
    stroke = false,
    lineWidth = 2,
  } = opts;
  if (alpha <= 0.01) return;

  const p0 = iso(x, y, z, cx, cy, scale);
  // Exact 2x2 Jacobian basis vectors of our iso(x, y, z) projection:
  // dx = (0.8660254 * s,  0.44 * s)
  // dz = (-0.8660254 * s, 0.44 * s)
  // dy = (0, -s)   (downward in canvas text is -dy = (0, +s))
  const c = 0.8660254 * scale;
  const d = 0.44 * scale;
  const s = scale;

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  if (plane === 'left') {
    // Runs along +x (down-right), upright vertically along +y
    ctx.transform(c, d, 0, s, p0.x, p0.y);
  } else if (plane === 'right') {
    // Runs along -z (up-right), upright vertically along +y
    ctx.transform(c, -d, 0, s, p0.x, p0.y);
  } else if (plane === 'topX') {
    // Lies flat on ground/roof: x-axis along +x, y-axis along +z
    ctx.transform(c, d, -c, d, p0.x, p0.y);
  } else {
    // Lies flat on ground/roof: x-axis along -z (up-right), y-axis along +x (down-right)
    ctx.transform(c, -d, c, d, p0.x, p0.y);
  }

  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (stroke) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.strokeText(text, 0, 0);
  } else {
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
  }
  ctx.restore();
}

// Deterministically sample N (x, y) target points inside rendered text glyphs (for bird murmuration!)
export function sampleTextPoints(text, fontStr, count, targetW = 1920, targetH = 1080) {
  const c = document.createElement('canvas');
  c.width = 480; c.height = 270;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 480, 270);
  g.save();
  g.scale(0.25, 0.25);
  g.font = fontStr;
  g.fillStyle = '#FFFFFF';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, targetW / 2, targetH / 2);
  g.restore();

  const img = g.getImageData(0, 0, 480, 270).data;
  const pts = [];
  for (let y = 0; y < 270; y += 2) {
    for (let x = 0; x < 480; x += 2) {
      if (img[(y * 480 + x) * 4 + 3] > 128) {
        pts.push([x * 4, y * 4]);
      }
    }
  }
  if (pts.length === 0) return Array.from({ length: count }, () => [targetW / 2, targetH / 2]);
  const out = [];
  for (let i = 0; i < count; i++) {
    // Golden-ratio deterministic permutation so birds distribute evenly across every letter!
    const idx = Math.floor(((i * 0.61803398875) % 1) * pts.length);
    out.push(pts[idx]);
  }
  return out;
}

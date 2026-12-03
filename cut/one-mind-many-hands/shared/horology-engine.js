// WanJu Bot — Cinema-Grade Swiss Horology, Optical Loupe, Blueprint & Diegetic Typography Engine
// 100% pure deterministic functions of (ctx, t, audio)

export const PALETTE = {
  bg: '#09090B',
  velvet: '#0D0E12',
  paper: '#EAE6DC',
  paperGrid: 'rgba(20, 22, 26, 0.085)',
  ink: '#101216',
  inkMid: '#4A5058',
  mint: '#1EFFD8',
  mintDeep: '#00A88A',
  mintInk: '#008F76',
  silver: '#A0A8B0',
  silverHi: '#E4EAF0',
  steel: '#68717C',
  gunmetal: '#20242C',
  white: '#F7F8FA',
  brass: '#CFA962',
  brassHi: '#F4DFB0',
  brassDark: '#5C441C',
  ruby: '#E63956',
};

export const W = 1920;
export const H = 1080;
export const CX = W / 2;
export const CY = H / 2;

export const FONT_DISP = "'Bahnschrift', 'Inter', 'Segoe UI', sans-serif";
export const FONT_SANS = "'Inter', 'Segoe UI', sans-serif";
export const FONT_MONO = "'Consolas', 'Courier New', monospace";

export function drawDiegeticLabel(ctx, text, x, y, opts = {}) {
  const {
    size = 15,
    color = PALETTE.white,
    accent = false,
    alpha = 0.78,
    align = 'left',
    rotate = 0,
    rule = true,
  } = opts;
  if (!text || alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotate);
  ctx.globalAlpha *= alpha;
  ctx.font = `700 ${size}px ${FONT_MONO}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const width = ctx.measureText(text).width;
  const left = align === 'right' ? -width : align === 'center' ? -width / 2 : 0;
  if (rule) {
    ctx.strokeStyle = accent ? 'rgba(30,255,216,0.62)' : 'rgba(160,168,176,0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, size * 0.9);
    ctx.lineTo(left + width, size * 0.9);
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 1. BACKGROUNDS: OBSIDIAN VELVET WORKBENCH & SWISS ARCHIVAL DRAFTING PAPER
// ---------------------------------------------------------------------------
export function drawVelvetBench(ctx, audio, opts = {}) {
  const {
    lampX = CX,
    lampY = CY - 120,
    lampRadius = 980,
    lampColor = '30, 255, 216',
    lampStrength = 0.11,
    gridAlpha = 0.045,
    warmLamp = 0.0,
  } = opts;

  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, W, H);

  const pulse = audio ? (audio.kick * 0.35 + audio.bass * 0.2) : 0;

  // Overhead watchmaker studio raking spotlight
  const g = ctx.createRadialGradient(lampX, lampY, 20, lampX, lampY, lampRadius);
  g.addColorStop(0, `rgba(${lampColor}, ${lampStrength + pulse * 0.04})`);
  if (warmLamp > 0) {
    g.addColorStop(0.32, `rgba(212, 175, 106, ${warmLamp})`);
  }
  g.addColorStop(0.55, `rgba(140, 152, 168, ${0.032 + pulse * 0.01})`);
  g.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Ultra-fine hairline drafting grid (restrained, never loud)
  if (gridAlpha > 0.002) {
    ctx.save();
    ctx.strokeStyle = `rgba(160, 168, 176, ${gridAlpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 120; x < W; x += 120) {
      ctx.moveTo(x + 0.5, 48);
      ctx.lineTo(x + 0.5, H - 48);
    }
    for (let y = 120; y < H; y += 120) {
      ctx.moveTo(48, y + 0.5);
      ctx.lineTo(W - 48, y + 0.5);
    }
    ctx.stroke();
    ctx.restore();
  }
}

export function drawDraftingPaper(ctx, opts = {}) {
  const { gridStep = 60, margin = 52, titleBlock = null } = opts;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, W, H);

  // Subtle warm archival paper corner tone variation
  const pg = ctx.createRadialGradient(CX, CY, 260, CX, CY, 1280);
  pg.addColorStop(0, 'rgba(255, 253, 248, 0.45)');
  pg.addColorStop(1, 'rgba(176, 168, 152, 0.24)');
  ctx.fillStyle = pg;
  ctx.fillRect(0, 0, W, H);

  // Fine Rotring architectural grid
  ctx.save();
  ctx.strokeStyle = 'rgba(16, 18, 22, 0.055)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = margin; x <= W - margin; x += gridStep) {
    ctx.moveTo(x + 0.5, margin);
    ctx.lineTo(x + 0.5, H - margin);
  }
  for (let y = margin; y <= H - margin; y += gridStep) {
    ctx.moveTo(margin, y + 0.5);
    ctx.lineTo(W - margin, y + 0.5);
  }
  ctx.stroke();

  // Technical drawing double border
  ctx.strokeStyle = 'rgba(16, 18, 22, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(margin, margin, W - margin * 2, H - margin * 2);
  ctx.strokeStyle = 'rgba(16, 18, 22, 0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(margin + 6, margin + 6, W - (margin + 6) * 2, H - (margin + 6) * 2);

  // Engineering Patent Title Block (bottom-right)
  if (titleBlock) {
    const bw = 390, bh = 92;
    const bx = W - margin - bw - 14, by = H - margin - bh - 14;
    ctx.fillStyle = 'rgba(234, 230, 220, 0.94)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = 'rgba(16, 18, 22, 0.55)';
    ctx.lineWidth = 1.25;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.beginPath();
    ctx.moveTo(bx, by + 34); ctx.lineTo(bx + bw, by + 34);
    ctx.moveTo(bx + 215, by + 34); ctx.lineTo(bx + 215, by + bh);
    ctx.stroke();

    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 15px ${FONT_MONO}`;
    ctx.fillText(titleBlock.dwg || 'DWG 02 · CALIBER ONE', bx + 14, by + 22);
    ctx.font = `500 11px ${FONT_MONO}`;
    ctx.fillStyle = PALETTE.inkMid;
    ctx.fillText(titleBlock.sub || 'SCALE 10:1 · TOL ±0.001mm', bx + 14, by + 56);
    ctx.fillText(titleBlock.note || 'WANJU BOT // HOROLOGY', bx + 14, by + 76);
    ctx.fillStyle = PALETTE.mintInk;
    ctx.font = `700 12px ${FONT_MONO}`;
    ctx.fillText(titleBlock.status || 'SYNC 120.0 BPM', bx + 230, by + 56);
    ctx.fillStyle = PALETTE.inkMid;
    ctx.fillText(titleBlock.sheet || 'SHEET 02 OF 08', bx + 230, by + 76);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 2. RESTRAINED SWISS PLATE MARGINALIA (REPLACES HEAVY NEON HUD BOXES)
// ---------------------------------------------------------------------------
export function drawPlateChrome(ctx, audio, opts = {}) {
  const {
    cal = 'CAL. 01',
    fig = 'Fig. 1',
    note = '',
    agents = '4 ACTIVE',
    paper = false,
    alpha = 1,
  } = opts;
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha *= alpha;
  const fg = paper ? 'rgba(16, 18, 22, 0.72)' : 'rgba(228, 234, 240, 0.58)';
  const dim = paper ? 'rgba(16, 18, 22, 0.36)' : 'rgba(160, 168, 176, 0.34)';
  const acc = paper ? PALETTE.mintInk : PALETTE.mint;

  // Minimal corner crop marks (18px hairlines — museum print restraint)
  const m = 38, l = 18;
  ctx.strokeStyle = dim;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) {
    ctx.moveTo(x + sx * l, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * l);
  }
  ctx.stroke();

  // Top-left ultra-clean caliber signature
  ctx.font = `700 12px ${FONT_MONO}`;
  ctx.fillStyle = acc;
  ctx.fillText(cal, 64, 54);
  ctx.fillStyle = dim;
  ctx.fillText(`·  ${fig}`, 130, 54);

  // Top-right understated telemetry + single beat dot
  ctx.textAlign = 'right';
  const gt = audio.t;
  const tc = `${String(Math.floor(gt / 60)).padStart(2, '0')}:${(gt % 60).toFixed(2).padStart(5, '0')}`;
  ctx.fillStyle = fg;
  ctx.font = `500 11px ${FONT_MONO}`;
  ctx.fillText(`SYNC 120.0 BPM   ·   AGENTS ${agents}   ·   ${tc}`, W - 64, 54);

  // Tiny beat indicator pip beside top-right timecode
  ctx.beginPath();
  ctx.arc(W - 46, 50, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = audio.beatInBar === 0 ? acc : dim;
  ctx.fill();

  // Bottom-left quiet figure caption
  ctx.textAlign = 'left';
  if (note) {
    ctx.fillStyle = dim;
    ctx.font = `500 11px ${FONT_MONO}`;
    ctx.fillText(note, 64, H - 46);
  }

  // Bottom-right subtle millimeter vernier strip (12 ticks)
  ctx.strokeStyle = dim;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) {
    const x = W - 264 + i * 10;
    const h = i % 5 === 0 ? 8 : 4;
    ctx.moveTo(x + 0.5, H - 44);
    ctx.lineTo(x + 0.5, H - 44 - h);
  }
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 3. DIEGETIC TYPOGRAPHY PRIMITIVES
// ---------------------------------------------------------------------------

/** Physically curves text along a circular arc (watch bezel, balance rim, rotor, chapter ring). */
export function drawCurvedText(ctx, text, cx, cy, radius, centerAngle, opts = {}) {
  const {
    font = `700 18px ${FONT_MONO}`,
    color = PALETTE.white,
    spacing = 0.045,
    alpha = 1,
    align = 'center', // 'center' | 'start'
    inward = false,
  } = opts;
  if (alpha <= 0.005 || !text) return;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const chars = Array.from(text);
  const totalAngle = (chars.length - 1) * spacing;
  const startA = align === 'center' ? centerAngle - totalAngle / 2 : centerAngle;

  for (let i = 0; i < chars.length; i++) {
    const a = startA + i * spacing * (inward ? -1 : 1);
    ctx.save();
    ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    ctx.rotate(a + (inward ? -Math.PI / 2 : Math.PI / 2));
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

/** Technical Swiss Patent Dimension Leader Callout with crisp hairline elbow & integrated typography. */
export function drawDimensionCallout(ctx, x0, y0, x1, y1, label, sublabel = '', opts = {}) {
  const {
    paper = false,
    accent = false,
    alpha = 1,
    progress = 1,
    align = 'left', // 'left' | 'right'
  } = opts;
  if (alpha <= 0.005 || progress <= 0.01) return;

  const p = Math.max(0, Math.min(1, progress));
  ctx.save();
  ctx.globalAlpha *= alpha;
  const lineCol = accent ? (paper ? PALETTE.mintInk : PALETTE.mint) : (paper ? 'rgba(16,18,22,0.55)' : 'rgba(200,210,220,0.55)');
  const txtCol = accent ? (paper ? PALETTE.mintInk : PALETTE.mint) : (paper ? PALETTE.ink : PALETTE.white);
  const subCol = paper ? PALETTE.inkMid : PALETTE.silver;

  // Target anchor dot
  ctx.beginPath();
  ctx.arc(x0, y0, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = lineCol;
  ctx.fill();

  // Elbow line animated by progress
  const shelfW = (align === 'right' ? -1 : 1) * 190;
  const ex = x1 + shelfW;
  const d1 = Math.hypot(x1 - x0, y1 - y0);
  const d2 = Math.abs(shelfW);
  const curD = (d1 + d2) * p;

  ctx.beginPath();
  ctx.moveTo(x0, y0);
  if (curD <= d1) {
    const f = curD / Math.max(1, d1);
    ctx.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
  } else {
    ctx.lineTo(x1, y1);
    const f = (curD - d1) / Math.max(1, d2);
    ctx.lineTo(x1 + shelfW * f, y1);
  }
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  if (p > 0.35) {
    const tp = Math.min(1, (p - 0.35) / 0.45);
    ctx.globalAlpha *= tp;
    ctx.textAlign = align === 'right' ? 'right' : 'left';
    const tx = align === 'right' ? x1 - 6 : x1 + 6;
    ctx.font = `700 22px ${FONT_DISP}`;
    ctx.fillStyle = txtCol;
    ctx.fillText(label, tx, y1 - 10);
    if (sublabel) {
      ctx.font = `500 11px ${FONT_MONO}`;
      ctx.fillStyle = subCol;
      ctx.fillText(sublabel, tx, y1 + 16);
    }
  }
  ctx.restore();
}

/** Deeply CNC-engraved metallic inscription (looks milled into brushed titanium/brass). */
export function drawEngravedText(ctx, text, x, y, opts = {}) {
  const {
    font = `700 54px ${FONT_DISP}`,
    align = 'center',
    mintFill = false,
    alpha = 1,
  } = opts;
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';

  // Bottom bevel catch-light
  ctx.fillStyle = mintFill ? 'rgba(30, 255, 216, 0.35)' : 'rgba(255, 255, 255, 0.24)';
  ctx.fillText(text, x, y + 1.5);
  // Dark milled interior
  ctx.fillStyle = mintFill ? '#1EFFD8' : '#0A0C10';
  ctx.fillText(text, x, y);
  // Subtle crisp top rim
  ctx.strokeStyle = mintFill ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.65)';
  ctx.lineWidth = 0.8;
  ctx.strokeText(text, x, y);
  ctx.restore();
}

// Reusable offscreen buffer for Full-Bleed Letter-Masked Horological Portals
let _maskCanvas = null;
let _maskCtx = null;

/**
 * Draws monumental Swiss International Style typography where LIVE machinery / 3D gears / shaders
 * are rendered INSIDE the letterforms themselves! (Zero floating subtitle feel!)
 */
export function drawLetterPortal(ctx, lines, drawInsideFn, opts = {}) {
  const {
    yStart = CY,
    lineHeight = 220,
    fontSize = 236,
    letterSpacing = '-0.03em',
    strokeColor = 'rgba(30, 255, 216, 0.55)',
    strokeWidth = 2,
    alpha = 1,
    scale = 1,
  } = opts;

  if (alpha <= 0.005) return;
  if (!_maskCanvas) {
    _maskCanvas = document.createElement('canvas');
    _maskCanvas.width = W;
    _maskCanvas.height = H;
    _maskCtx = _maskCanvas.getContext('2d');
  }
  const mc = _maskCtx;
  mc.clearRect(0, 0, W, H);
  mc.save();
  mc.translate(CX, yStart);
  mc.scale(scale, scale);
  mc.font = `700 ${fontSize}px ${FONT_DISP}`;
  mc.textAlign = 'center';
  mc.textBaseline = 'middle';
  mc.fillStyle = '#FFFFFF';

  const totalH = (lines.length - 1) * lineHeight;
  lines.forEach((line, i) => {
    const ly = -totalH / 2 + i * lineHeight;
    mc.fillText(line, 0, ly);
  });
  mc.restore();

  // Fill INSIDE the letters with live machinery/texture!
  mc.save();
  mc.globalCompositeOperation = 'source-atop';
  drawInsideFn(mc);
  mc.restore();

  // Composite onto main canvas + crisp optical hairline rim around letterforms
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(_maskCanvas, 0, 0);

  if (strokeColor && strokeWidth > 0) {
    ctx.translate(CX, yStart);
    ctx.scale(scale, scale);
    ctx.font = `700 ${fontSize}px ${FONT_DISP}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    lines.forEach((line, i) => {
      const ly = -totalH / 2 + i * lineHeight;
      ctx.strokeText(line, 0, ly);
    });
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 4. MATERIAL FINISHES: GENEVA STRIPES & REAL OPTICAL JEWELER'S LOUPE
// ---------------------------------------------------------------------------
export function drawCotesDeGeneve(ctx, x, y, w, h, stripeW = 34, alpha = 0.08) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let sx = x - stripeW; sx < x + w + stripeW; sx += stripeW) {
    const g = ctx.createLinearGradient(sx, y, sx + stripeW, y);
    g.addColorStop(0, `rgba(255,255,255,0)`);
    g.addColorStop(0.45, `rgba(255,255,255,${alpha})`);
    g.addColorStop(0.55, `rgba(255,255,255,${alpha * 1.3})`);
    g.addColorStop(1, `rgba(0,0,0,${alpha * 0.7})`);
    ctx.fillStyle = g;
    ctx.fillRect(sx, y, stripeW, h);
  }
  ctx.restore();
}

/** Real optical magnifying watchmaker's loupe with cast shadow, convex magnification & sapphire reflection! */
export function drawOpticalLoupe(ctx, srcCanvas, lx, ly, radius, mag = 1.65, opts = {}) {
  const { label = 'WANJU 10× APO', bezelAngle = 0, alpha = 1 } = opts;
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha *= alpha;

  // 1. Cast physical drop shadow on bench/blueprint below
  ctx.save();
  ctx.beginPath();
  ctx.arc(lx + 18, ly + 26, radius + 24, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.filter = 'blur(18px)';
  ctx.fill();
  ctx.restore();

  // 2. Magnified optical interior copied from srcCanvas!
  ctx.save();
  ctx.beginPath();
  ctx.arc(lx, ly, radius, 0, Math.PI * 2);
  ctx.clip();
  const sw = (radius * 2) / mag;
  const sh = (radius * 2) / mag;
  ctx.drawImage(srcCanvas, lx - sw / 2, ly - sh / 2, sw, sh, lx - radius, ly - radius, radius * 2, radius * 2);

  // Subtle cyan-mint optical AR coating tint + curved glass specular reflection
  const lensGrad = ctx.createRadialGradient(lx - radius * 0.35, ly - radius * 0.35, 10, lx, ly, radius);
  lensGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  lensGrad.addColorStop(0.6, 'rgba(30, 255, 216, 0.04)');
  lensGrad.addColorStop(1, 'rgba(10, 14, 18, 0.28)');
  ctx.fillStyle = lensGrad;
  ctx.fillRect(lx - radius, ly - radius, radius * 2, radius * 2);

  // Crisp optical crosshair inside glass
  ctx.strokeStyle = 'rgba(30, 255, 216, 0.52)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(lx - radius, ly + 0.5); ctx.lineTo(lx - 22, ly + 0.5);
  ctx.moveTo(lx + 22, ly + 0.5); ctx.lineTo(lx + radius, ly + 0.5);
  ctx.moveTo(lx + 0.5, ly - radius); ctx.lineTo(lx + 0.5, ly - 22);
  ctx.moveTo(lx + 0.5, ly + 22); ctx.lineTo(lx + 0.5, ly + radius);
  ctx.stroke();

  // Curved glass crescent specular highlight
  ctx.beginPath();
  ctx.arc(lx, ly, radius - 14, -2.55, -1.65);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // 3. Machined anodized titanium + brass accent loupe housing bezel
  const outerR = radius + 24;
  ctx.beginPath();
  ctx.arc(lx, ly, outerR, 0, Math.PI * 2);
  ctx.arc(lx, ly, radius, 0, Math.PI * 2, true);
  const bg = ctx.createLinearGradient(lx - outerR, ly - outerR, lx + outerR, ly + outerR);
  bg.addColorStop(0, '#464E59');
  bg.addColorStop(0.35, '#1D2129');
  bg.addColorStop(0.75, '#0F1116');
  bg.addColorStop(1, '#363C47');
  ctx.fillStyle = bg;
  ctx.fill('evenodd');

  // Brass & mint inner retaining rings
  ctx.beginPath();
  ctx.arc(lx, ly, radius + 2, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(lx, ly, outerR, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Diegetic curved engraving on the loupe housing ring!
  if (label) {
    drawCurvedText(ctx, label, lx, ly, radius + 13, -Math.PI / 2 + bezelAngle, {
      font: `700 11px ${FONT_MONO}`,
      color: 'rgba(240, 245, 248, 0.78)',
      spacing: 0.068,
    });
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 5. STUDIO-LIT PROCEDURAL SWISS HOROLOGICAL MECHANICS (WITH SHADOWS & DEPTH)
// ---------------------------------------------------------------------------
export function drawGear(ctx, opts) {
  const {
    x = 0, y = 0, radius = 120, teeth = 24, angle = 0, spokes = 5,
    metal = 'steel', // 'steel' | 'dark' | 'brass' | 'mint' | 'ink'
    rimRatio = 0.78, hubRatio = 0.26, jewel = true, mintAccent = false,
    alpha = 1, pitchCircle = false, shadow = false,
  } = opts;
  if (alpha <= 0.005 || radius <= 2) return;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);

  // Soft cast drop shadow beneath floating gear for physical studio depth
  if (shadow && metal !== 'ink') {
    ctx.save();
    ctx.translate(6, 12);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.94, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fill();
    ctx.restore();
  }

  ctx.rotate(angle);

  const outerR = radius;
  const pitchR = radius * 0.935;
  const rootR = radius * 0.865;
  const innerRimR = rootR * rimRatio;
  const hubR = rootR * hubRatio;

  let fillGrad, strokeCol, innerStroke;
  if (metal === 'ink') {
    // Technical Rotring ink drafting gear for archival bone-paper sheets!
    fillGrad = 'rgba(16, 18, 22, 0.02)';
    strokeCol = 'rgba(16, 18, 22, 0.82)';
    innerStroke = 'rgba(16, 18, 22, 0.34)';
  } else if (metal === 'brass') {
    fillGrad = 'rgba(212, 175, 106, 0.09)';
    strokeCol = 'rgba(223, 193, 139, 0.78)';
    innerStroke = 'rgba(223, 193, 139, 0.34)';
  } else if (metal === 'mint') {
    fillGrad = 'rgba(30, 255, 216, 0.075)';
    strokeCol = 'rgba(165, 239, 225, 0.86)';
    innerStroke = 'rgba(165, 239, 225, 0.4)';
  } else if (metal === 'dark') {
    fillGrad = 'rgba(91, 103, 118, 0.08)';
    strokeCol = 'rgba(180, 190, 202, 0.44)';
    innerStroke = 'rgba(255, 255, 255, 0.14)';
  } else {
    fillGrad = 'rgba(180, 194, 208, 0.08)';
    strokeCol = 'rgba(220, 230, 238, 0.74)';
    innerStroke = 'rgba(220, 230, 238, 0.32)';
  }

  ctx.beginPath();
  const step = (Math.PI * 2) / teeth;
  const toothProfile = [
    [-0.50, rootR],
    [-0.34, rootR],
    [-0.25, rootR + (pitchR - rootR) * 0.56],
    [-0.19, pitchR],
    [-0.145, outerR * 0.985],
    [-0.105, outerR],
    [0.105, outerR],
    [0.145, outerR * 0.985],
    [0.19, pitchR],
    [0.25, rootR + (pitchR - rootR) * 0.56],
    [0.34, rootR],
    [0.50, rootR],
  ];
  for (let i = 0; i < teeth; i++) {
    const center = (i + 0.5) * step;
    for (let j = 0; j < toothProfile.length; j++) {
      const [offset, r] = toothProfile[j];
      const a = center + offset * step;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0 && j === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  }
  ctx.closePath();

  if (spokes > 0 && innerRimR > hubR + 8) {
    const spokeSpan = (Math.PI * 2) / spokes;
    const pad = Math.min(0.24, Math.max(0.11, 14 / innerRimR));
    for (let s = 0; s < spokes; s++) {
      const sa0 = s * spokeSpan + pad;
      const sa1 = (s + 1) * spokeSpan - pad;
      if (sa1 <= sa0) continue;
      ctx.moveTo(Math.cos(sa0) * innerRimR, Math.sin(sa0) * innerRimR);
      ctx.arc(0, 0, innerRimR, sa0, sa1, false);
      ctx.lineTo(Math.cos(sa1) * hubR, Math.sin(sa1) * hubR);
      ctx.arc(0, 0, hubR, sa1, sa0, true);
      ctx.closePath();
    }
  }

  const boreR = Math.max(3, hubR * 0.32);
  ctx.moveTo(boreR, 0);
  ctx.arc(0, 0, boreR, 0, Math.PI * 2, true);

  ctx.fillStyle = fillGrad;
  ctx.fill('evenodd');
  ctx.lineWidth = metal === 'ink' ? 1.35 : Math.max(1, radius * 0.011);
  ctx.strokeStyle = strokeCol;
  ctx.stroke();

  // Narrow light catches on tooth lands and leading flanks make the profile read as cut metal.
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i + 0.5) * step;
    const p0 = a - step * 0.105, p1 = a + step * 0.105;
    ctx.moveTo(Math.cos(p0) * outerR, Math.sin(p0) * outerR);
    ctx.lineTo(Math.cos(p1) * outerR, Math.sin(p1) * outerR);
    const flank = a - step * 0.19;
    ctx.moveTo(Math.cos(flank) * pitchR, Math.sin(flank) * pitchR);
    ctx.lineTo(Math.cos(flank) * outerR * 0.985, Math.sin(flank) * outerR * 0.985);
  }
  ctx.strokeStyle = metal === 'ink' ? 'rgba(16,18,22,0.38)' : 'rgba(232,242,246,0.46)';
  ctx.lineWidth = Math.max(0.75, radius * 0.006);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, rootR * 0.94, 0, Math.PI * 2);
  ctx.strokeStyle = innerStroke;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, innerRimR, 0, Math.PI * 2);
  ctx.strokeStyle = mintAccent ? (metal === 'ink' ? PALETTE.mintInk : 'rgba(30, 255, 216, 0.58)') : innerStroke;
  ctx.lineWidth = mintAccent ? 1.5 : 1;
  ctx.stroke();

  // Machined shoulder and countersunk bore around the hub.
  ctx.beginPath();
  ctx.arc(0, 0, hubR * 1.18, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(8,10,13,0.78)';
  ctx.lineWidth = Math.max(2, radius * 0.025);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, hubR * 0.82, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(235,241,245,0.44)';
  ctx.lineWidth = Math.max(1, radius * 0.009);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, hubR * 0.27, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(5,7,9,0.9)';
  ctx.lineWidth = Math.max(1, radius * 0.012);
  ctx.stroke();

  if (jewel && hubR >= 12) {
    const jr = hubR * 0.46;
    ctx.beginPath();
    ctx.arc(0, 0, jr, 0, Math.PI * 2);
    if (metal === 'ink') {
      ctx.fillStyle = 'rgba(230, 57, 86, 0.22)';
      ctx.fill();
      ctx.strokeStyle = PALETTE.ruby;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else {
      const jg = ctx.createRadialGradient(-jr * 0.25, -jr * 0.25, 1, 0, 0, jr);
      jg.addColorStop(0, '#FF8AA0');
      jg.addColorStop(0.55, PALETTE.ruby);
      jg.addColorStop(1, '#580D1B');
      ctx.fillStyle = jg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(212, 175, 106, 0.78)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, jr * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = '#E6ECF2';
      ctx.fill();
    }
  }

  if (pitchCircle) {
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, pitchR, 0, Math.PI * 2);
    ctx.strokeStyle = metal === 'ink' ? 'rgba(0, 143, 118, 0.55)' : 'rgba(30, 255, 216, 0.42)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

export function drawEscapement(ctx, x, y, radius, tickPhase, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);

  const teeth = 15;
  const step = (Math.PI * 2) / teeth;
  const stepIdx = Math.floor(tickPhase);
  const f = tickPhase - stepIdx;
  const smoothTick = stepIdx + (f < 0.16 ? (f / 0.16) * 1.07 : 1.07 - 0.07 * Math.min(1, (f - 0.16) / 0.14));
  const rot = smoothTick * step;

  ctx.save();
  ctx.rotate(rot);
  const outerR = radius, rootR = radius * 0.72, innerR = radius * 0.56, hubR = radius * 0.22;

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const tipA = a + step * 0.36;
    const backA = a + step * 0.48;
    if (i === 0) ctx.moveTo(Math.cos(a) * rootR, Math.sin(a) * rootR);
    else ctx.lineTo(Math.cos(a) * rootR, Math.sin(a) * rootR);
    ctx.lineTo(Math.cos(tipA) * outerR, Math.sin(tipA) * outerR);
    ctx.lineTo(Math.cos(backA) * outerR * 0.95, Math.sin(backA) * outerR * 0.95);
    ctx.lineTo(Math.cos(a + step * 0.32) * rootR, Math.sin(a + step * 0.32) * rootR);
  }
  ctx.closePath();

  for (let s = 0; s < 3; s++) {
    const s0 = s * (Math.PI * 2 / 3) + 0.18;
    const s1 = (s + 1) * (Math.PI * 2 / 3) - 0.18;
    ctx.moveTo(Math.cos(s0) * innerR, Math.sin(s0) * innerR);
    ctx.arc(0, 0, innerR, s0, s1, false);
    ctx.lineTo(Math.cos(s1) * hubR, Math.sin(s1) * hubR);
    ctx.arc(0, 0, hubR, s1, s0, true);
    ctx.closePath();
  }

  const g = ctx.createLinearGradient(-outerR, -outerR, outerR, outerR);
  g.addColorStop(0, '#F3DDA8');
  g.addColorStop(0.5, '#A48241');
  g.addColorStop(1, '#3D2E14');
  ctx.fillStyle = g;
  ctx.fill('evenodd');
  ctx.strokeStyle = 'rgba(250, 232, 186, 0.8)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, hubR * 0.45, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.ruby;
  ctx.fill();
  ctx.restore();

  const forkAngle = Math.sin(tickPhase * Math.PI) * 0.16;
  ctx.save();
  ctx.translate(0, -radius * 1.18);
  ctx.rotate(forkAngle);
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.55);
  ctx.lineTo(6, 0);
  ctx.lineTo(radius * 0.48, radius * 0.36);
  ctx.lineTo(radius * 0.38, radius * 0.44);
  ctx.lineTo(0, radius * 0.14);
  ctx.lineTo(-radius * 0.38, radius * 0.44);
  ctx.lineTo(-radius * 0.48, radius * 0.36);
  ctx.lineTo(-6, 0);
  ctx.closePath();
  ctx.fillStyle = '#C4CDD6';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = PALETTE.ruby;
  ctx.fillRect(radius * 0.36, radius * 0.32, 9, 14);
  ctx.fillRect(-radius * 0.45, radius * 0.32, 9, 14);
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.mint;
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export function drawBrassHairspring(ctx, x, y, maxR, oscPhase, opts = {}) {
  const {
    turns = 6.5, innerR = 20, lineWidth = 2.6, alpha = 1,
    showBalanceRim = true, mintGlow = 0.25, rimLabel = '',
  } = opts;
  if (alpha <= 0.005) return;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);

  const swing = Math.sin(oscPhase) * 0.62;
  const breathe = 1 + Math.sin(oscPhase) * 0.055;

  if (showBalanceRim) {
    ctx.save();
    ctx.rotate(swing);
    const rimR = maxR * 1.32;
    const rimIn = maxR * 1.16;

    // Cast shadow beneath balance rim
    ctx.save();
    ctx.translate(8, 14);
    ctx.beginPath();
    ctx.arc(0, 0, rimR, 0, Math.PI * 2);
    ctx.arc(0, 0, rimIn, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fill('evenodd');
    ctx.restore();

    ctx.strokeStyle = 'rgba(212, 175, 106, 0.58)';
    ctx.lineWidth = Math.max(4, maxR * 0.052);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (innerR * 0.8), Math.sin(a) * (innerR * 0.8));
      ctx.lineTo(Math.cos(a) * rimIn, Math.sin(a) * rimIn);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, rimR, 0, Math.PI * 2);
    ctx.arc(0, 0, rimIn, 0, Math.PI * 2, true);
    const rg = ctx.createLinearGradient(-rimR, -rimR, rimR, rimR);
    rg.addColorStop(0, '#FFF1C8');
    rg.addColorStop(0.42, '#C8A054');
    rg.addColorStop(1, '#523C18');
    ctx.fillStyle = rg;
    ctx.fill('evenodd');
    ctx.strokeStyle = 'rgba(255, 242, 206, 0.72)';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Diegetic inscription engraved around the balance wheel rim!
    if (rimLabel) {
      drawCurvedText(ctx, rimLabel, 0, 0, (rimR + rimIn) * 0.5, -Math.PI / 2, {
        font: `700 ${Math.max(10, Math.round(maxR * 0.085))}px ${FONT_MONO}`,
        color: '#17120A',
        spacing: 0.056,
      });
    }

    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      const sx = Math.cos(a) * (rimR + 4.5);
      const sy = Math.sin(a) * (rimR + 4.5);
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? PALETTE.mint : '#E5C787';
      ctx.fill();
    }
    ctx.restore();
  }

  // Archimedean spiral hairspring
  const totalAngle = turns * Math.PI * 2;
  const steps = 260;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const localRot = swing * (1 - p);
    const a = p * totalAngle + localRot;
    const r = (innerR + (maxR - innerR) * p) * (1 + (breathe - 1) * Math.sin(p * Math.PI));
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }

  const sg = ctx.createLinearGradient(-maxR, -maxR, maxR, maxR);
  sg.addColorStop(0, '#FFF4D4');
  sg.addColorStop(0.35, '#D4AF6A');
  sg.addColorStop(0.7, '#9C7A3D');
  sg.addColorStop(1, '#F5DAA0');
  ctx.strokeStyle = sg;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.stroke();

  const endA = totalAngle;
  ctx.beginPath();
  ctx.arc(Math.cos(endA) * maxR, Math.sin(endA) * maxR, 5, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.mint;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, innerR * 0.92, 0, Math.PI * 2);
  ctx.fillStyle = '#222730';
  ctx.fill();
  ctx.strokeStyle = 'rgba(224, 232, 240, 0.78)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, innerR * 0.45, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.ruby;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-innerR * 0.14, -innerR * 0.14, innerR * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fill();

  if (mintGlow > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, maxR * 1.46, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(30, 255, 216, ${mintGlow})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([7, 11]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

export function drawScrew(ctx, x, y, r = 10, angle = 0.6, accent = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = accent ? 'rgba(30,255,216,0.78)' : 'rgba(220,230,238,0.54)';
  ctx.lineWidth = Math.max(1, r * 0.11);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
  ctx.strokeStyle = accent ? 'rgba(30,255,216,0.4)' : 'rgba(220,230,238,0.28)';
  ctx.lineWidth = Math.max(0.7, r * 0.07);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.22, 0);
  ctx.lineTo(r * 0.22, 0);
  ctx.moveTo(0, -r * 0.22);
  ctx.lineTo(0, r * 0.22);
  ctx.strokeStyle = 'rgba(235,244,247,0.68)';
  ctx.lineWidth = Math.max(0.8, r * 0.06);
  ctx.lineCap = 'square';
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 6. 3D PROJECTED EXPLODED HOROLOGICAL MOVEMENT
// ---------------------------------------------------------------------------
export function project3D(x, y, z, yaw, pitch, cx = CX, cy = CY, fov = 1150) {
  const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = x * cyaw - z * syaw;
  const z1 = x * syaw + z * cyaw;
  const y2 = y * cp - z1 * sp;
  const z2 = y * sp + z1 * cp;
  const scale = fov / (fov + z2 + 520);
  return { x: cx + x1 * scale, y: cy + y2 * scale, s: scale, z: z2 };
}

function draw3DCircleRing(ctx, radius, zLevel, yaw, pitch, cx, cy, style) {
  const segs = style.segs || 72;
  ctx.beginPath();
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const p = project3D(Math.cos(a) * radius, zLevel, Math.sin(a) * radius, yaw, pitch, cx, cy);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  if (style.fill) { ctx.fillStyle = style.fill; ctx.fill(); }
  if (style.stroke) {
    ctx.strokeStyle = style.stroke;
    ctx.lineWidth = style.lineWidth || 1.5;
    if (style.dash) ctx.setLineDash(style.dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function draw3DGearLayer(ctx, radius, teeth, rotAngle, zLevel, yaw, pitch, cx, cy, opts = {}) {
  const {
    stroke = 'rgba(220, 228, 236, 0.8)',
    spokes = 5, innerRatio = 0.72, hubRatio = 0.25, lineWidth = 1.6, mintRim = false,
  } = opts;
  const rootR = radius * 0.87;
  const step = (Math.PI * 2) / teeth;
  const profile = [];
  for (let i = 0; i < teeth; i++) {
    const a = rotAngle + i * step;
    profile.push(
      [a, rootR], [a + step * 0.18, rootR],
      [a + step * 0.30, radius * 0.96], [a + step * 0.36, radius],
      [a + step * 0.56, radius], [a + step * 0.62, radius * 0.96],
      [a + step * 0.74, rootR], [a + step, rootR],
    );
  }

  const point = ([a, r], y = zLevel) => project3D(Math.cos(a) * r, y, Math.sin(a) * r, yaw, pitch, cx, cy);
  const trace = (y, color, width) => {
    ctx.beginPath();
    profile.forEach((v, i) => {
      const p = point(v, y);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };

  const depth = radius * 0.12;
  trace(zLevel + depth, 'rgba(142,157,169,0.28)', Math.max(0.7, lineWidth * 0.65));
  for (let i = 0; i < profile.length; i += 4) {
    const mid = (profile[i][0] + profile[(i + 1) % profile.length][0]) / 2;
    if (Math.sin(mid + yaw) < 0) continue;
    const a = point(profile[i]);
    const b = point(profile[i], zLevel + depth);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = 'rgba(160,176,186,0.28)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  trace(zLevel, stroke, lineWidth);

  draw3DCircleRing(ctx, rootR * innerRatio, zLevel, yaw, pitch, cx, cy, {
    stroke: mintRim ? 'rgba(30,255,216,0.7)' : 'rgba(220,230,238,0.35)',
    lineWidth: mintRim ? 1.6 : 0.9, segs: 64,
  });
  draw3DCircleRing(ctx, rootR * (innerRatio + hubRatio) * 0.5, zLevel, yaw, pitch, cx, cy, {
    stroke: 'rgba(188,203,212,0.2)', lineWidth: 0.75, segs: 48,
  });

  ctx.beginPath();
  for (let s = 0; s < spokes; s++) {
    const a = rotAngle + (s / spokes) * Math.PI * 2;
    const p0 = project3D(Math.cos(a) * rootR * hubRatio, zLevel, Math.sin(a) * rootR * hubRatio, yaw, pitch, cx, cy);
    const p1 = project3D(Math.cos(a) * rootR * innerRatio, zLevel, Math.sin(a) * rootR * innerRatio, yaw, pitch, cx, cy);
    ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y);
  }
  ctx.strokeStyle = 'rgba(188,203,212,0.44)';
  ctx.lineWidth = Math.max(0.75, lineWidth * 0.75);
  ctx.stroke();

  draw3DCircleRing(ctx, rootR * hubRatio, zLevel, yaw, pitch, cx, cy, {
    stroke: mintRim ? PALETTE.mint : 'rgba(225,235,240,0.64)',
    lineWidth: 1.2, segs: 40,
  });
  draw3DCircleRing(ctx, rootR * hubRatio * 0.44, zLevel, yaw, pitch, cx, cy, {
    stroke: mintRim ? 'rgba(30,255,216,0.8)' : 'rgba(220,230,238,0.48)', lineWidth: 1, segs: 32,
  });
}

export function drawExplodedCaliber3D(ctx, opts) {
  const {
    cx = CX, cy = CY, yaw = 0.4, pitch = 0.56, explode = 1.0,
    gearPhase = 0, punch = 0, scale = 1.0, mintEnergy = 0.7, showSatellites = true,
  } = opts;
  ctx.save();
  const S = scale;
  const sep = (66 + punch * 18) * explode * S;

  // Coaxial laser axis
  const pTop = project3D(0, -sep * 2.55, 0, yaw, pitch, cx, cy);
  const pBot = project3D(0, sep * 2.55, 0, yaw, pitch, cx, cy);
  ctx.beginPath();
  ctx.moveTo(pTop.x, pTop.y); ctx.lineTo(pBot.x, pBot.y);
  ctx.strokeStyle = `rgba(128, 183, 169, ${0.18 + mintEnergy * 0.16})`;
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const rr = 235 * S;
    const q0 = project3D(Math.cos(a) * rr, -sep * 1.8, Math.sin(a) * rr, yaw, pitch, cx, cy);
    const q1 = project3D(Math.cos(a) * rr, sep * 1.8, Math.sin(a) * rr, yaw, pitch, cx, cy);
    ctx.beginPath();
    ctx.moveTo(q0.x, q0.y); ctx.lineTo(q1.x, q1.y);
    ctx.strokeStyle = 'rgba(160, 168, 176, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  draw3DCircleRing(ctx, 290 * S, sep * 2.0, yaw, pitch, cx, cy, {
    fill: 'rgba(20, 24, 30, 0.75)', stroke: 'rgba(180, 190, 200, 0.48)', lineWidth: 2,
  });
  draw3DGearLayer(ctx, 248 * S, 36, gearPhase * 0.6, sep * 1.05, yaw, pitch, cx, cy, {
    fill: 'rgba(34, 40, 50, 0.68)', stroke: 'rgba(192, 202, 214, 0.76)', spokes: 6,
  });
  draw3DGearLayer(ctx, 186 * S, 28, -gearPhase * 1.15, 0, yaw, pitch, cx, cy, {
    fill: 'rgba(68, 103, 95, 0.62)', stroke: 'rgba(220, 231, 227, 0.9)', spokes: 5, mintRim: true, lineWidth: 1.6,
  });

  if (showSatellites) {
    const satOrbit = 264 * S;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + gearPhase * 0.14;
      const sc = project3D(Math.cos(a) * satOrbit, -sep * 0.15, Math.sin(a) * satOrbit, yaw, pitch, cx, cy);
      drawGear(ctx, {
        x: sc.x, y: sc.y, radius: 66 * S * sc.s, teeth: 16,
        angle: gearPhase * 2.1 * (i % 2 === 0 ? 1 : -1), spokes: 4,
        metal: i === 0 ? 'brass' : 'steel', jewel: true, mintAccent: i === 0, shadow: false,
      });
      const centerP = project3D(0, -sep * 0.15, 0, yaw, pitch, cx, cy);
      ctx.beginPath();
      ctx.moveTo(centerP.x, centerP.y); ctx.lineTo(sc.x, sc.y);
      ctx.strokeStyle = `rgba(155, 191, 181, ${0.24 + punch * 0.18})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  draw3DGearLayer(ctx, 140 * S, 20, gearPhase * 1.85, -sep * 1.0, yaw, pitch, cx, cy, {
    fill: 'rgba(212, 175, 106, 0.22)', stroke: 'rgba(245, 220, 164, 0.92)', spokes: 3, lineWidth: 1.7,
  });

  draw3DCircleRing(ctx, 285 * S, -sep * 1.95, yaw, pitch, cx, cy, {
    fill: 'rgba(30, 255, 216, 0.015)', stroke: `rgba(146, 197, 185, ${0.35 + punch * 0.16})`, lineWidth: 1.6,
  });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const major = i % 5 === 0;
    const p0 = project3D(Math.cos(a) * (major ? 255 : 268) * S, -sep * 1.95, Math.sin(a) * (major ? 255 : 268) * S, yaw, pitch, cx, cy);
    const p1 = project3D(Math.cos(a) * 282 * S, -sep * 1.95, Math.sin(a) * 282 * S, yaw, pitch, cx, cy);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y);
    ctx.strokeStyle = major ? 'rgba(196, 222, 214, 0.84)' : 'rgba(220,230,235,0.38)';
    ctx.lineWidth = major ? 1.5 : 0.8;
    ctx.stroke();
  }

  const pMid = project3D(0, 0, 0, yaw, pitch, cx, cy);
  const coreGlow = ctx.createRadialGradient(pMid.x, pMid.y, 1, pMid.x, pMid.y, (29 + punch * 10) * S);
  coreGlow.addColorStop(0, '#FFFFFF');
  coreGlow.addColorStop(0.28, PALETTE.mint);
  coreGlow.addColorStop(1, 'rgba(30, 255, 216, 0)');
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(pMid.x, pMid.y, (29 + punch * 10) * S, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawLaserReticle(ctx, x, y, r, rot = 0, alpha = 1, label = '', paper = false) {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  const acc = paper ? PALETTE.mintInk : PALETTE.mint;
  const sub = paper ? 'rgba(16,18,22,0.4)' : 'rgba(160,168,176,0.45)';

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = paper ? 'rgba(0, 143, 118, 0.5)' : 'rgba(30, 255, 216, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.save();
  ctx.rotate(rot);
  ctx.strokeStyle = acc;
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.arc(0, 0, r + 9, a - 0.22, a + 0.22);
    ctx.stroke();
  }
  ctx.strokeStyle = sub;
  ctx.lineWidth = 1;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const len = i % 3 === 0 ? 10 : 5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r - len), Math.sin(a) * (r - len));
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = paper ? 'rgba(0, 143, 118, 0.35)' : 'rgba(30, 255, 216, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-r * 1.4, 0); ctx.lineTo(-14, 0);
  ctx.moveTo(14, 0); ctx.lineTo(r * 1.4, 0);
  ctx.moveTo(0, -r * 1.4); ctx.lineTo(0, -14);
  ctx.moveTo(0, 14); ctx.lineTo(0, r * 1.4);
  ctx.stroke();

  if (label) {
    ctx.font = `700 11px ${FONT_MONO}`;
    ctx.fillStyle = acc;
    ctx.fillText(label, r * 0.74, -r * 0.74);
  }
  ctx.restore();
}

export function drawQCLaserBeam(ctx, scanX, alpha = 1) {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const grad = ctx.createLinearGradient(scanX - 190, 0, scanX + 24, 0);
  grad.addColorStop(0, 'rgba(30, 255, 216, 0)');
  grad.addColorStop(0.82, 'rgba(30, 255, 216, 0.25)');
  grad.addColorStop(0.95, 'rgba(30, 255, 216, 0.72)');
  grad.addColorStop(1, 'rgba(30, 255, 216, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(scanX - 190, 0, 214, H);

  ctx.beginPath();
  ctx.moveTo(scanX, 0);
  ctx.lineTo(scanX, H);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.strokeStyle = PALETTE.mint;
  ctx.lineWidth = 1.5;
  for (let y = 80; y <= H - 80; y += 36) {
    ctx.beginPath();
    ctx.moveTo(scanX - 9, y); ctx.lineTo(scanX + 9, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawDataTrace(ctx, points, progress, packetPhase, opts = {}) {
  const { color = PALETTE.mint, width = 2.0, alpha = 1, packets = 2 } = opts;
  if (progress <= 0.005 || points.length < 2) return;
  const segs = [];
  let totalLen = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0], dy = points[i][1] - points[i - 1][1];
    const len = Math.hypot(dx, dy);
    segs.push({ x0: points[i - 1][0], y0: points[i - 1][1], x1: points[i][0], y1: points[i][1], len, start: totalLen });
    totalLen += len;
  }
  if (totalLen <= 0) return;
  const drawLen = totalLen * Math.min(1, progress);

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const s of segs) {
    if (drawLen >= s.start + s.len) ctx.lineTo(s.x1, s.y1);
    else if (drawLen > s.start) {
      const f = (drawLen - s.start) / s.len;
      ctx.lineTo(s.x0 + (s.x1 - s.x0) * f, s.y0 + (s.y1 - s.y0) * f);
      break;
    }
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();

  const sampleAt = d => {
    for (const s of segs) {
      if (d <= s.start + s.len) {
        const f = Math.max(0, Math.min(1, (d - s.start) / s.len));
        return [s.x0 + (s.x1 - s.x0) * f, s.y0 + (s.y1 - s.y0) * f];
      }
    }
    return points[points.length - 1];
  };

  for (let p = 0; p < packets; p++) {
    const frac = ((packetPhase + p / packets) % 1 + 1) % 1;
    const [px, py] = sampleAt(frac * drawLen);
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  }
  ctx.restore();
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

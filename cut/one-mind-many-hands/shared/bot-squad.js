// WanJu Bot — 2D Vector Multi-Agent Character Squad & IK Articulated Watchmaker Arms
// Built directly from the authentic wanju-bot-v21-color-on-dark.svg silhouette (364x302)
// Designed for crisp 2D-on-3D mixed-media collision: zero cartoons, pure Swiss industrial charm!
import { fontPx, F_MONO, F_MONO_BOLD } from './fonts.js';

export const BOTS = [
  { id: 'MIND',  code: 'BOT-01', role: 'ORCHESTRATOR', color: '#1EFFD8', dim: 'rgba(30,255,216,0.22)',  ink: '#008A72' },
  { id: 'FORGE', code: 'BOT-02', role: 'FABRICATOR',   color: '#FFB830', dim: 'rgba(255,184,48,0.22)',  ink: '#B87400' },
  { id: 'OPTIC', code: 'BOT-03', role: 'AUDITOR',      color: '#FF4A6E', dim: 'rgba(255,74,110,0.22)',  ink: '#C42044' },
  { id: 'PULSE', code: 'BOT-04', role: 'DISPATCH',     color: '#7CD4FF', dim: 'rgba(124,212,255,0.22)', ink: '#1B6E9E' },
];

export const BOTS_8 = [
  ...BOTS,
  { id: 'SYNTH', code: 'BOT-05', role: 'SYNTHESIZER',  color: '#A682FF', dim: 'rgba(166,130,255,0.22)', ink: '#5A36B8' },
  { id: 'CRAFT', code: 'BOT-06', role: 'PRECISION',    color: '#4CE69A', dim: 'rgba(76,230,154,0.22)',  ink: '#0F7D49' },
  { id: 'TRACE', code: 'BOT-07', role: 'TELEMETRY',    color: '#FF824A', dim: 'rgba(255,130,74,0.22)',  ink: '#B84414' },
  { id: 'CLOCK', code: 'BOT-08', role: 'CHRONO SYNC',  color: '#9EC5FF', dim: 'rgba(158,197,255,0.22)', ink: '#2B5699' },
];

export const BOT_BY_ID = Object.fromEntries(BOTS_8.map(b => [b.id, b]));

export function swarmBot(idx) {
  return BOTS_8[((idx % BOTS_8.length) + BOTS_8.length) % BOTS_8.length];
}

// Exact official WanJu Bot V21 B-helmet chassis path (original SVG viewBox 0 0 364 302, transformed from translate(0,302) scale(0.1,-0.1))
const HELMET_PATH_D = 'M195 2688 c-3 -73 -5 -664 -3 -1313 l3 -1180 1293 -3 c860 -1 1300 1 1312 8 11 6 67 74 126 153 220 291 467 613 491 639 14 14 24 31 22 36 -2 6 -94 111 -204 234 -110 123 -215 241 -233 262 l-33 37 -30 -18 c-48 -29 -360 -224 -411 -257 -27 -17 -48 -33 -48 -37 0 -3 29 -45 65 -92 l65 -86 -78 -98 c-43 -54 -91 -115 -106 -135 l-28 -38 -754 0 -754 0 0 299 0 299 740 1 739 2 17 -26 c9 -14 20 -25 25 -25 5 0 62 33 126 73 65 40 175 108 245 151 83 50 139 92 161 119 19 23 94 119 167 212 74 94 156 196 183 228 l49 57 -93 108 c-367 421 -434 495 -465 508 -28 12 -247 14 -1308 14 l-1274 0 -7 -132z';

let _helmetPath = null;
function helmetPath() {
  if (!_helmetPath) _helmetPath = new Path2D(HELMET_PATH_D);
  return _helmetPath;
}

/**
 * Draw one expressive 2D WanJu Bot head using the exact official SVG silhouette.
 * Centered on (x, y). `scale` = 1 draws at ~182x151 px (0.5 of 364x302).
 *
 * expr: 'neutral' | 'focus' | 'blink' | 'happy' | 'check' | 'loupe' | 'scan' | 'sleep'
 */
export function drawBotHead(ctx, x, y, opts = {}) {
  const {
    bot = BOTS[0],
    scale = 0.55,
    tilt = 0,          // head nod / playful tilt (radians)
    flipX = false,     // face left instead of right
    expr = 'neutral',
    lookX = 0,         // -1..1 eye gaze shift
    lookY = 0,         // -1..1 eye gaze shift
    ledPulse = 0.6,    // 0..1 forehead status LED brightness
    paper = false,     // archival ivory paper mode (dark ink chassis)
    alpha = 1,
    tag = '',          // optional crisp micro-label under head
    shadow = true,
    outlineAccent = false,
  } = opts;

  if (alpha <= 0.005 || scale <= 0.01) return;
  const b = typeof bot === 'string' ? BOT_BY_ID[bot] : bot;
  const accent = paper ? b.ink : b.color;
  const bodyFill = paper ? '#14181E' : '#EFF2F4';
  const bodyEdge = paper ? 'rgba(20,24,30,0.9)' : 'rgba(255,255,255,0.45)';

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale((flipX ? -1 : 1) * scale, scale);

  // Soft 2D editorial drop shadow separating the 2D Bot cleanly over 3D metal!
  if (shadow) {
    ctx.save();
    ctx.translate(10, 18);
    ctx.translate(-182, 151);
    ctx.scale(0.1, -0.1);
    ctx.fillStyle = paper ? 'rgba(16, 18, 22, 0.22)' : 'rgba(0, 0, 0, 0.55)';
    ctx.fill(helmetPath());
    ctx.restore();
  }

  // Transform into the SVG's native coordinate space (3640 x 3020, Y-up, centered!)
  ctx.save();
  ctx.translate(-182, 151);
  ctx.scale(0.1, -0.1);

  // 1. Official B-Helmet Chassis
  ctx.fillStyle = bodyFill;
  ctx.fill(helmetPath());
  ctx.lineWidth = outlineAccent ? 45 : 22;
  ctx.strokeStyle = outlineAccent ? accent : bodyEdge;
  ctx.stroke(helmetPath());

  // 2. Forehead Status LED Square (original SVG: x=400..640, y=2370..2600)
  const ledA = 0.35 + 0.65 * Math.max(0, Math.min(1, ledPulse));
  ctx.save();
  ctx.globalAlpha *= ledA;
  ctx.fillStyle = accent;
  ctx.fillRect(400, 2370, 240, 230);
  if (!paper && ledPulse > 0.45) {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 18;
    ctx.fillRect(400, 2370, 240, 230);
  }
  ctx.restore();

  // 3. Expressive Visor Eyes (original SVG centers: left x=1225, right x=2175, y=2080, size 670x220)
  const gx = lookX * 90;
  const gy = -lookY * 65; // Y-up in SVG coords
  const drawEye = (cx, cy, isRight) => {
    ctx.save();
    ctx.translate(cx + gx, cy + gy);
    ctx.fillStyle = accent;
    ctx.strokeStyle = accent;
    if (!paper) {
      ctx.shadowColor = accent;
      ctx.shadowBlur = 14;
    }

    if (expr === 'sleep') {
      ctx.globalAlpha *= 0.22;
      ctx.fillRect(-310, -25, 620, 50);
    } else if (expr === 'blink') {
      ctx.fillRect(-335, -28, 670, 56);
    } else if (expr === 'focus') {
      // Narrow laser-focused squint bars!
      ctx.fillRect(-335, -52, 670, 104);
    } else if (expr === 'happy') {
      // Playful restrained Swiss chevron-arc smile eyes (^ ^)
      ctx.lineWidth = 105;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(-280, -45);
      ctx.lineTo(0, 125);
      ctx.lineTo(280, -45);
      ctx.stroke();
    } else if (expr === 'check') {
      // Crisp verification checkmark eye!
      ctx.lineWidth = 96;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(-250, 10);
      ctx.lineTo(-60, -145);
      ctx.lineTo(270, 175);
      ctx.stroke();
    } else if (expr === 'loupe' && isRight) {
      // OPTIC Bot's right eye becomes a glowing circular optical watchmaker loupe reticle!
      ctx.lineWidth = 72;
      ctx.beginPath();
      ctx.arc(0, 0, 220, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(-55, -55, 110, 110);
    } else if (expr === 'scan') {
      // Horizontal laser visor bar with moving scan cursor
      ctx.globalAlpha *= 0.35;
      ctx.fillRect(-335, -95, 670, 190);
      ctx.globalAlpha = 1;
      ctx.fillRect(-335, -36, 670, 72);
    } else {
      // Classic authentic WanJu Bot rectangular glowing eyes
      ctx.fillRect(-335, -110, 670, 220);
    }
    ctx.restore();
  };

  drawEye(1225, 2080, false);
  drawEye(2175, 2080, true);

  ctx.restore(); // exit SVG coords

  // Subtle geometric shoulder collar plate anchoring the head
  ctx.fillStyle = paper ? 'rgba(20,24,30,0.85)' : '#171B22';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-94, 154, 188, 28, 6);
  ctx.fill();
  ctx.stroke();

  ctx.restore(); // exit head transform

  // Crisp un-flipped micro-tag below Bot
  if (tag) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.font = fontPx(F_MONO_BOLD, 10.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.fillText(tag, x, y + 196 * scale + 14);
    ctx.restore();
  }
}

/**
 * 2-Segment Inverse-Kinematics Articulated Watchmaker Mechanical Arm (2D vector).
 * Reaches cleanly from Bot shoulder (x0, y0) to ANY target (tx, ty) in screen space!
 * tool: 'claw' | 'tweezers' | 'wrench' | 'laser' | 'oiler'
 */
export function drawBotArm(ctx, x0, y0, tx, ty, opts = {}) {
  const {
    bot = BOTS[0],
    bend = 1,          // +1 or -1 elbow bend direction
    len1 = 170,
    len2 = 160,
    tool = 'claw',
    paper = false,
    alpha = 1,
    active = true,
  } = opts;

  if (alpha <= 0.005) return;
  const b = typeof bot === 'string' ? BOT_BY_ID[bot] : bot;
  const accent = paper ? b.ink : b.color;
  const strutCol = paper ? '#20242C' : '#9AA4B0';
  const darkCol = paper ? '#14181E' : '#181C23';

  // Exact analytic 2-bone IK
  const dx = tx - x0, dy = ty - y0;
  const rawD = Math.hypot(dx, dy);
  const maxReach = len1 + len2 - 6;
  const d = Math.max(24, Math.min(maxReach, rawD));
  const baseA = Math.atan2(dy, dx);
  const cosA = Math.max(-1, Math.min(1, (len1 * len1 + d * d - len2 * len2) / (2 * len1 * d)));
  const elbowA = baseA + bend * Math.acos(cosA);
  const ex = x0 + Math.cos(elbowA) * len1;
  const ey = y0 + Math.sin(elbowA) * len1;
  const wx = x0 + (dx / Math.max(1, rawD)) * d;
  const wy = y0 + (dy / Math.max(1, rawD)) * d;
  const wristA = Math.atan2(wy - ey, wx - ex);

  ctx.save();
  ctx.globalAlpha *= alpha;

  // Draw sleek double-rail Swiss robotic arm segments
  const drawBone = (ax, ay, bx, by, w) => {
    ctx.strokeStyle = darkCol;
    ctx.lineWidth = w + 4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();

    ctx.strokeStyle = strutCol;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();

    // Hairline colored power conduit along the arm
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  };

  drawBone(x0, y0, ex, ey, 9);
  drawBone(ex, ey, wx, wy, 6.5);

  // Machined Shoulder & Elbow Joints with colored accent rings
  for (const [jx, jy, jr] of [[x0, y0, 10], [ex, ey, 8.5], [wx, wy, 6.5]]) {
    ctx.beginPath(); ctx.arc(jx, jy, jr, 0, Math.PI * 2);
    ctx.fillStyle = darkCol; ctx.fill();
    ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(jx, jy, jr * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
  }

  // Precision Watchmaker End-Effector Tool at wrist (wx, wy)
  ctx.save();
  ctx.translate(wx, wy);
  ctx.rotate(wristA);
  if (tool === 'tweezers') {
    ctx.strokeStyle = paper ? '#14181E' : '#E8EEF4';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(4, -5); ctx.lineTo(36, -1.5);
    ctx.moveTo(4, 5); ctx.lineTo(36, 1.5);
    ctx.stroke();
  } else if (tool === 'laser') {
    ctx.fillStyle = darkCol; ctx.fillRect(0, -6, 18, 12);
    ctx.strokeStyle = accent; ctx.lineWidth = 1.5; ctx.strokeRect(0, -6, 18, 12);
    if (active) {
      ctx.strokeStyle = accent; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(86, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(86, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF'; ctx.fill();
    }
  } else if (tool === 'oiler') {
    ctx.strokeStyle = '#DCE4EC'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(38, 0); ctx.stroke();
    if (active) {
      ctx.beginPath(); ctx.arc(41, 0, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = accent; ctx.fill();
    }
  } else if (tool === 'wrench') {
    ctx.strokeStyle = strutCol; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(20, 0, 11, 0.55, Math.PI * 2 - 0.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(10, 0); ctx.stroke();
  } else {
    // Precision 2-prong micro-caliper claw
    ctx.strokeStyle = accent; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(4, -5); ctx.lineTo(16, -11); ctx.lineTo(28, -4);
    ctx.moveTo(4, 5); ctx.lineTo(16, 11); ctx.lineTo(28, 4);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

/** Draw an inter-Bot telemetry signal pulse arcing cleanly between two Bots! */
export function drawBotSignal(ctx, x0, y0, x1, y1, color, phase, alpha = 1) {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - 42;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx, my, x1, y1);
  ctx.stroke();
  ctx.setLineDash([]);

  // Traveling luminous signal dot along quadratic bezier
  const u = ((phase % 1) + 1) % 1;
  const inv = 1 - u;
  const px = inv * inv * x0 + 2 * inv * u * mx + u * u * x1;
  const py = inv * inv * y0 + 2 * inv * u * my + u * u * y1;
  ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.beginPath(); ctx.arc(px, py, 8.5, 0, Math.PI * 2);
  ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
}

/** Deterministic playful 120 BPM head-bop & blink helper for any Bot! */
export function botDance(t, audio, botIdx = 0) {
  const bop = Math.sin(t * Math.PI * 2 + botIdx * 0.6) * 0.045 + audio.kick * 0.04 * (botIdx % 2 ? -1 : 1);
  const bobY = -audio.kick * 7 - Math.abs(Math.sin(t * Math.PI * 2 + botIdx * 0.8)) * 3;
  // Brief crisp natural blink every ~3.2s staggered per Bot
  const blinkCycle = (t + botIdx * 0.77) % 3.2;
  const blinking = blinkCycle > 3.07 && blinkCycle < 3.16;
  return { tilt: bop, bobY, blinking };
}

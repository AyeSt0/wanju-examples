// Deterministic Motion Design & WebGL utilities for Bend the Frame (WanJu Cut Official MV)
export * from './audio-data.js';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (b === a ? 0 : clamp((v - a) / (b - a), 0, 1));
export const remap = (inA, inB, outA, outB, v) => lerp(outA, outB, invLerp(inA, inB, v));

export const smoothstep = (e0, e1, x) => {
  const t = invLerp(e0, e1, x);
  return t * t * (3 - 2 * t);
};

export const easeOutExpo = (t) => (t >= 1 ? 1 : t <= 0 ? 0 : 1 - Math.pow(2, -10 * t));
export const easeInExpo = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, 10 * (t - 1)));
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t) => Math.pow(clamp(t), 3);
export const easeInOutQuart = (t) => {
  t = clamp(t);
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
};
export const easeOutBack = (t, s = 1.55) => {
  t = clamp(t);
  const c3 = s + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
};

export function hash1(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function hash2(x, y) {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}

export function formatTimecode(globalT) {
  const t = Math.max(0, globalT);
  const mins = Math.floor(t / 60);
  const secs = Math.floor(t % 60);
  const frames = Math.floor((t - Math.floor(t)) * 30);
  const pad = (n) => String(n).padStart(2, '0');
  return `00:${pad(mins)}:${pad(secs)}:${pad(frames)}`;
}

// Wait until all local custom @font-face fonts (Archivo VF, IBM Plex Mono, Cormorant Garamond) are loaded
export async function waitForFonts() {
  if (!document.fonts) return;
  await Promise.allSettled([
    document.fonts.load('900 80px "Archivo Narrow"'),
    document.fonts.load('700 80px "Archivo Narrow"'),
    document.fonts.load('900 80px "Archivo"'),
    document.fonts.load('500 80px "Archivo"'),
    document.fonts.load('900 80px "Archivo Condensed"'),
    document.fonts.load('italic 400 80px "Cormorant Garamond"'),
    document.fonts.load('italic 600 80px "Cormorant Garamond"'),
    document.fonts.load('400 24px "IBM Plex Mono"'),
    document.fonts.load('500 24px "IBM Plex Mono"'),
    document.fonts.load('600 24px "IBM Plex Mono"'),
    document.fonts.ready,
  ]);
}

// Deterministic WebGL fullscreen shader quad with optional dynamic 2D canvas textures (e.g. uTypeTex)!
export function createShaderQuad(canvas, fragSource, width = 1920, height = 1080) {
  canvas.width = width;
  canvas.height = height;
  const gl = canvas.getContext('webgl', {
    preserveDrawingBuffer: true,
    antialias: true,
    alpha: true,
    premultipliedAlpha: false,
  });
  if (!gl) throw new Error('WebGL unavailable');

  const vertSource = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error('Shader error: ' + gl.getShaderInfoLog(s));
    }
    return s;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertSource));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragSource));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error('Program link error: ' + gl.getProgramInfoLog(prog));
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uCache = {};
  const texCache = {};
  function getLoc(name) {
    if (!(name in uCache)) uCache[name] = gl.getUniformLocation(prog, name);
    return uCache[name];
  }

  function bindCanvasTexture(name, sourceCanvas, unit) {
    let tex = texCache[name];
    if (!tex) {
      tex = gl.createTexture();
      texCache[name] = tex;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    } else {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);
    const u = getLoc(name);
    if (u) gl.uniform1i(u, unit);
  }

  return {
    gl,
    render(uniforms = {}, textures = {}) {
      gl.viewport(0, 0, width, height);
      gl.useProgram(prog);
      const uRes = getLoc('uRes');
      if (uRes) gl.uniform2f(uRes, width, height);
      let unit = 0;
      for (const [tName, srcCanvas] of Object.entries(textures)) {
        bindCanvasTexture(tName, srcCanvas, unit++);
      }
      for (const [k, v] of Object.entries(uniforms)) {
        const u = getLoc(k);
        if (!u) continue;
        if (typeof v === 'number') gl.uniform1f(u, v);
        else if (Array.isArray(v)) {
          if (v.length === 2) gl.uniform2f(u, v[0], v[1]);
          else if (v.length === 3) gl.uniform3f(u, v[0], v[1], v[2]);
          else if (v.length === 4) gl.uniform4f(u, v[0], v[1], v[2], v[3]);
        }
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

export function setup2D(canvas, width = 1920, height = 1080) {
  const dpr = Math.max(1, Math.min(4, window.devicePixelRatio || 1));
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return ctx;
}

// Create an offscreen 2D canvas for high-res avant-garde typography textures fed into WebGL shaders
export function createTypeCanvas(width = 1920, height = 1080) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  return { canvas: c, ctx };
}

// Helper to draw mixed-font editorial kinetic lines centered on a 2D canvas
// Each item: { text, t, font, color?, stroke?, accent?, offsetY?, scale? }
export function drawMixedLine(ctx, items, gT, centerX, centerY, gap = 30, extraTracking = 0) {
  const measured = items.map((it) => {
    ctx.font = it.font;
    const w = ctx.measureText(it.text).width + extraTracking * Math.max(0, it.text.length - 1);
    return { ...it, w };
  });
  const totalW = measured.reduce((acc, m) => acc + m.w, 0) + gap * Math.max(0, measured.length - 1);
  let curX = centerX - totalW / 2;

  for (const m of measured) {
    const p = invLerp(m.t, m.t + 0.13, gT);
    const e = easeOutBack(p, 1.32);
    if (p > 0) {
      ctx.save();
      ctx.font = m.font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const mx = curX + m.w / 2;
      const my = centerY + (m.offsetY || 0) + lerp(54, 0, e);
      const sc = lerp(0.82, 1.0, e) * (m.scale || 1);
      ctx.translate(mx, my);
      ctx.scale(sc, sc);
      ctx.globalAlpha = clamp(p * 3.5, 0, 1);

      if (m.stroke) {
        ctx.strokeStyle = m.color || '#FFFFFF';
        ctx.lineWidth = m.strokeWidth || 3;
        ctx.strokeText(m.text, 0, 0);
      } else {
        ctx.fillStyle = m.color || (m.accent ? '#FF4A6E' : '#FFFFFF');
        ctx.fillText(m.text, 0, 0);
      }
      ctx.restore();
    }
    curX += m.w + gap;
  }
}

export function brandLogoSVG(size = 56, accent = '#FF4A6E', fg = '#FFFFFF') {
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 14L38 8L34 54L8 50Z" stroke="${fg}" stroke-width="3.2" stroke-linejoin="miter"/>
    <path d="M36 14L56 18L50 56L31 51Z" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="3.2" stroke-linejoin="miter"/>
    <line x1="38" y1="4" x2="29" y2="60" stroke="${accent}" stroke-width="3.5"/>
    <circle cx="38" cy="8" r="3" fill="${fg}"/>
    <circle cx="29" cy="56" r="3" fill="${accent}"/>
  </svg>`;
}

export function updateHud(root, globalT, sectionTag, audio) {
  const tc = root.querySelector('[data-hud="tc"]');
  const bpmEl = root.querySelector('[data-hud="beat"]');
  const dot = root.querySelector('[data-hud="dot"]');
  if (tc) tc.textContent = formatTimecode(globalT);
  if (bpmEl && audio) {
    const bar = String(audio.beat.bar + 1).padStart(2, '0');
    const b = audio.beat.beatInBar + 1;
    bpmEl.textContent = `${sectionTag} · B${bar}.${b} · 128 BPM`;
  }
  if (dot && audio) {
    const s = 0.85 + audio.beat.impulse * 0.65;
    dot.style.transform = `scale(${s.toFixed(3)})`;
    dot.style.opacity = (0.55 + audio.beat.impulse * 0.45).toFixed(3);
  }
}

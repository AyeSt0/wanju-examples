// Unified 35mm Film Post-Processing Pipeline (WebGL — Native HiDPI / 4K Ready!):
// Automatically matches window.devicePixelRatio (1x at 1080p, 2x = 3840x2160 native at --4k!)
// Tuned for razor-sharp architectural CAD hairlines + crisp 4K typography + restrained film halation & grain.

export function getDPR() {
  return Math.max(1, Math.min(4, window.devicePixelRatio || 1));
}

// Create an offscreen 2D drawing canvas scaled natively to physical DPR (3840x2160 at --4k)
// while keeping all logical drawing coordinates in 1920x1080!
export function createHiDPICanvas(width = 1920, height = 1080) {
  const dpr = getDPR();
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return { canvas, ctx, dpr };
}

export function createFilmPost(displayCanvas, logicalW = 1920, logicalH = 1080) {
  const dpr = getDPR();
  const width = Math.round(logicalW * dpr);
  const height = Math.round(logicalH * dpr);
  displayCanvas.width = width;
  displayCanvas.height = height;

  const gl = displayCanvas.getContext('webgl', {
    preserveDrawingBuffer: true,
    antialias: false,
    alpha: false,
  });
  if (!gl) throw new Error('WebGL unavailable');

  const vert = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const frag = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uSrc;
    uniform vec2 uRes;
    uniform float uDpr;
    uniform float uTime;
    uniform float uBloom;
    uniform float uHalation;
    uniform float uCA;
    uniform float uGrain;
    uniform float uVignette;
    uniform float uExposure;
    uniform float uFlash;
    uniform float uInvert;
    uniform float uZoom;
    uniform vec2 uShake;

    float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    vec3 sampleBright(vec2 uv, float thresh) {
      vec3 c = texture2D(uSrc, clamp(uv, 0.0, 1.0)).rgb;
      float l = max(c.r, max(c.g, c.b));
      float w = smoothstep(thresh, thresh + 0.28, l);
      return c * w;
    }

    void main() {
      vec2 uv = (vUv - 0.5) / max(0.01, uZoom) + 0.5 - uShake / (uRes / uDpr);
      vec2 dc = uv - 0.5;
      float asp = uRes.x / uRes.y;
      float r2 = dot(dc * vec2(asp, 1.0), dc * vec2(asp, 1.0));

      // Restrained optical chromatic aberration (keeps corner text razor-sharp!)
      vec2 off = dc * r2 * (uCA / 1920.0) * 2.2;
      vec3 col;
      col.r = texture2D(uSrc, clamp(uv + off, 0.0, 1.0)).r;
      col.g = texture2D(uSrc, clamp(uv, 0.0, 1.0)).g;
      col.b = texture2D(uSrc, clamp(uv - off, 0.0, 1.0)).b;

      // Subtle micro-contrast sharpening on native 4K pixels (zero haloing)
      vec2 px = 1.0 / uRes;
      vec3 nAvg = (
        texture2D(uSrc, clamp(uv + vec2(px.x, 0.0), 0.0, 1.0)).rgb +
        texture2D(uSrc, clamp(uv - vec2(px.x, 0.0), 0.0, 1.0)).rgb +
        texture2D(uSrc, clamp(uv + vec2(0.0, px.y), 0.0, 1.0)).rgb +
        texture2D(uSrc, clamp(uv - vec2(0.0, px.y), 0.0, 1.0)).rgb
      ) * 0.25;
      col = col + (col - nAvg) * 0.16;

      // Controlled luminance bloom + WanJu Cut #FF4A6E celluloid halation (logical pixel radii!)
      vec2 lpx = uDpr / uRes;
      vec3 bl = vec3(0.0);
      vec3 ha = vec3(0.0);
      for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.78539816;
        vec2 d = vec2(cos(a), sin(a));
        bl += sampleBright(uv + d * lpx * 4.0, 0.68) * 0.085;
        bl += sampleBright(uv + d * lpx * 11.0, 0.74) * 0.05;
        ha += sampleBright(uv + d * lpx * 22.0, 0.78) * 0.04;
      }

      col += bl * uBloom;
      col += vec3(1.0, 0.29, 0.431) * luma(ha) * uHalation;

      col *= uExposure;
      col += vec3(0.933, 0.914, 0.875) * uFlash;

      // Clean tone shoulder (high contrast, zero milky haze)
      col = col / (1.0 + col * 0.09) * 1.075;

      if (uInvert > 0.001) {
        vec3 inv = vec3(0.925, 0.910, 0.878) - col * 0.86;
        col = mix(col, inv, uInvert);
      }

      float v = smoothstep(1.10, 0.28, length(dc * vec2(1.0, 0.82)));
      col *= mix(1.0, v, uVignette);

      // Fine crisp 4K analog film grain (restrained so detail stays crystal-clear)
      vec2 fc = gl_FragCoord.xy;
      float tSeed = fract(uTime * 13.37) * 512.0;
      float g1 = hash12(fc + tSeed) - 0.5;
      float g2 = hash12(floor(fc / (2.0 * uDpr)) + fract(uTime * 7.13) * 512.0) - 0.5;
      float lm = luma(col);
      float gAmt = uGrain * (0.50 + 1.0 * lm * (1.0 - lm));
      col += (g1 * 0.65 + g2 * 0.35) * gAmt;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const U = {};
  const uLoc = (n) => (n in U ? U[n] : (U[n] = gl.getUniformLocation(prog, n)));

  return {
    dpr,
    render(srcCanvas, gT, opts = {}) {
      gl.viewport(0, 0, width, height);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
      gl.uniform1i(uLoc('uSrc'), 0);
      gl.uniform2f(uLoc('uRes'), width, height);
      gl.uniform1f(uLoc('uDpr'), dpr);
      gl.uniform1f(uLoc('uTime'), gT);
      // Scale down bloom / halation / CA / grain gently across all scenes for razor 4K sharpness!
      gl.uniform1f(uLoc('uBloom'), (opts.bloom ?? 0.45) * 0.52);
      gl.uniform1f(uLoc('uHalation'), (opts.halation ?? 0.28) * 0.55);
      gl.uniform1f(uLoc('uCA'), (opts.ca ?? 1.0) * 0.48);
      gl.uniform1f(uLoc('uGrain'), (opts.grain ?? 0.048) * 0.62);
      gl.uniform1f(uLoc('uVignette'), opts.vignette ?? 0.28);
      gl.uniform1f(uLoc('uExposure'), opts.exposure ?? 1.0);
      gl.uniform1f(uLoc('uFlash'), opts.flash ?? 0.0);
      gl.uniform1f(uLoc('uInvert'), opts.invert ?? 0.0);
      gl.uniform1f(uLoc('uZoom'), opts.zoom ?? 1.0);
      const sh = opts.shake ?? [0, 0];
      gl.uniform2f(uLoc('uShake'), sh[0], sh[1]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

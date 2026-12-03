// Pure WebGL2 Cinema Post-Processing Pipeline (100% Offline, Deterministic, preserveDrawingBuffer: true)
// Transforms offscreen 1920x1080 Canvas2D into 35mm anamorphic cinema output:
// Multi-pass HDR Bloom + Electric Mint Halation + Radial Chromatic Aberration + Filmic Tone Shoulder + 2-Scale Film Grain + Vignette + Micro Camera Shake/Zoom

export const W = 1920;
export const H = 1080;

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const PREFILTER_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uSrc;
uniform float uThreshold;
uniform float uKnee;
out vec4 fragColor;
void main() {
  vec3 c = texture(uSrc, vUv).rgb;
  // Convert sRGB-ish input to linear for optical bloom
  c = pow(max(c, vec3(0.0)), vec3(2.2));
  float l = max(c.r, max(c.g, c.b));
  float rq = clamp(l - uThreshold + uKnee, 0.0, 2.0 * uKnee);
  rq = (rq * rq) / (4.0 * uKnee + 1e-5);
  float w = max(rq, l - uThreshold) / max(l, 1e-5);
  fragColor = vec4(c * w, 1.0);
}`;

const BLUR_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uSrc;
uniform vec2 uDir;
out vec4 fragColor;
void main() {
  // 9-tap optical Gaussian kernel
  vec3 s = texture(uSrc, vUv).rgb * 0.227027;
  s += (texture(uSrc, vUv + uDir * 1.384615).rgb + texture(uSrc, vUv - uDir * 1.384615).rgb) * 0.316216;
  s += (texture(uSrc, vUv + uDir * 3.230769).rgb + texture(uSrc, vUv - uDir * 3.230769).rgb) * 0.070270;
  fragColor = vec4(s, 1.0);
}`;

const FINAL_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uSrc;
uniform sampler2D uBloom1;
uniform sampler2D uBloom2;
uniform float uTime;
uniform float uBloom;
uniform float uHalation;
uniform float uCA;
uniform float uGrain;
uniform float uVignette;
uniform float uExposure;
uniform float uZoom;
uniform float uFlash;
uniform float uPaper;
uniform vec2 uShake;
out vec4 fragColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 shoulder(vec3 x) {
  const float k = 0.74;
  vec3 y = mix(x, k + (1.0 - k) * (1.0 - exp(-(x - k) / (1.0 - k))), step(k, x));
  float over = max(max(x.r, x.g), x.b);
  return mix(y, vec3(1.0), smoothstep(1.8, 7.5, over) * 0.72);
}

void main() {
  vec2 res = vec2(1920.0, 1080.0);
  // Flip Y because Canvas2D textures upload top-down
  vec2 baseUv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 uv = (baseUv - 0.5) / uZoom + 0.5 - uShake / res;
  vec2 dc = uv - 0.5;
  vec2 aspectDc = dc * vec2(16.0 / 9.0, 1.0);
  float r2 = dot(aspectDc, aspectDc);

  // Subtle anamorphic lens chromatic aberration
  vec2 caOff = dc * r2 * (uCA / res.x) * 4.8;
  vec3 srgb;
  srgb.r = texture(uSrc, clamp(uv + caOff, 0.0, 1.0)).r;
  srgb.g = texture(uSrc, clamp(uv, 0.0, 1.0)).g;
  srgb.b = texture(uSrc, clamp(uv - caOff, 0.0, 1.0)).b;

  vec3 col = pow(max(srgb, vec3(0.0)), vec3(2.2));

  // Bloom & electric mint optical halation (suppressed automatically on bone-paper light scenes)
  vec2 bUv = uv;
  vec3 b1 = texture(uBloom1, clamp(bUv, 0.0, 1.0)).rgb;
  vec3 b2 = texture(uBloom2, clamp(bUv, 0.0, 1.0)).rgb;
  float darkMode = 1.0 - uPaper * 0.88;
  col += (b1 * 0.65 + b2 * 0.85) * uBloom * darkMode;
  float haloLuma = dot(b2, vec3(0.2126, 0.7152, 0.0722));
  col += vec3(0.02, 0.82, 0.64) * haloLuma * uHalation * darkMode;

  col *= uExposure;
  col = shoulder(col);

  // Flash accent (electric mint-white)
  col += vec3(0.75, 1.0, 0.94) * uFlash;

  // Optical lens vignette
  float v = smoothstep(1.02, 0.24, length(dc * vec2(1.05, 0.82)));
  col *= mix(1.0, v, uVignette * mix(1.0, 0.45, uPaper));

  // Back to sRGB
  vec3 outC = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

  // 2-Scale 35mm film grain (stronger in mid-tones, deterministic per uTime)
  float g1 = hash12(gl_FragCoord.xy + fract(uTime * 13.37) * 1000.0) - 0.5;
  float g2 = hash12(floor(gl_FragCoord.xy * 0.5) + fract(uTime * 7.13) * 1000.0) - 0.5;
  float lm = dot(outC, vec3(0.299, 0.587, 0.114));
  float gAmt = uGrain * (0.55 + 1.15 * lm * (1.0 - lm));
  outC += (g1 * 0.58 + g2 * 0.42) * gAmt;
  outC += (hash12(gl_FragCoord.xy * 1.37 + uTime) - 0.5) / 255.0;

  fragColor = vec4(clamp(outC, 0.0, 1.0), 1.0);
}`;

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s));
  }
  return s;
}

function makeProgram(gl, fragSrc) {
  const p = gl.createProgram();
  gl.attachShader(p, compileShader(gl, gl.VERTEX_SHADER, VERT_SRC));
  gl.attachShader(p, compileShader(gl, gl.FRAGMENT_SHADER, fragSrc));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p));
  }
  return p;
}

function makeTex(gl, w, h) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  return tex;
}

function makeFBO(gl, w, h) {
  const tex = makeTex(gl, w, h);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return { fbo, tex, w, h };
}

export class CinemaPost {
  constructor(glCanvas) {
    glCanvas.width = W;
    glCanvas.height = H;
    const gl = glCanvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;

    // Offscreen 2D drawing surface (1920x1080)
    this.srcCanvas = document.createElement('canvas');
    this.srcCanvas.width = W;
    this.srcCanvas.height = H;
    this.ctx = this.srcCanvas.getContext('2d');

    // Fullscreen quad
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.vao = vao;

    this.pPrefilter = makeProgram(gl, PREFILTER_FRAG);
    this.pBlur = makeProgram(gl, BLUR_FRAG);
    this.pFinal = makeProgram(gl, FINAL_FRAG);

    this.srcTex = makeTex(gl, W, H);
    // Two-scale bloom pyramid: 1/4 res (tight optical glow) & 1/12 res (wide cinema halation)
    this.b1A = makeFBO(gl, 480, 270);
    this.b1B = makeFBO(gl, 480, 270);
    this.b2A = makeFBO(gl, 160, 90);
    this.b2B = makeFBO(gl, 160, 90);
  }

  /** Upload the 2D canvas and run the full cinema post-processing chain to screen. */
  present(t, opts = {}) {
    const gl = this.gl;
    const {
      bloom = 0.52,
      halation = 0.24,
      threshold = 0.8,
      knee = 0.22,
      ca = 1.4,
      grain = 0.048,
      vignette = 0.36,
      exposure = 1.04,
      zoom = 1.0,
      flash = 0.0,
      paper = 0.0,
      shake = [0, 0],
    } = opts;

    gl.bindVertexArray(this.vao);

    // 1. Upload Canvas2D frame
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.srcTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.srcCanvas);

    // 2. Prefilter brights -> b1A (480x270)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.b1A.fbo);
    gl.viewport(0, 0, this.b1A.w, this.b1A.h);
    gl.useProgram(this.pPrefilter);
    gl.uniform1i(gl.getUniformLocation(this.pPrefilter, 'uSrc'), 0);
    gl.uniform1f(gl.getUniformLocation(this.pPrefilter, 'uThreshold'), threshold);
    gl.uniform1f(gl.getUniformLocation(this.pPrefilter, 'uKnee'), knee);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // 3. Separable Gaussian blur on tight bloom (b1A -> b1B -> b1A)
    const runBlur = (srcFBO, dstFBO, dx, dy) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, dstFBO.fbo);
      gl.viewport(0, 0, dstFBO.w, dstFBO.h);
      gl.useProgram(this.pBlur);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, srcFBO.tex);
      gl.uniform1i(gl.getUniformLocation(this.pBlur, 'uSrc'), 0);
      gl.uniform2f(gl.getUniformLocation(this.pBlur, 'uDir'), dx / srcFBO.w, dy / srcFBO.h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    runBlur(this.b1A, this.b1B, 1.4, 0.0);
    runBlur(this.b1B, this.b1A, 0.0, 1.4);

    // 4. Downsample & wide halation blur (b1A -> b2A -> b2B -> b2A)
    runBlur(this.b1A, this.b2A, 2.2, 0.0);
    runBlur(this.b2A, this.b2B, 0.0, 2.2);
    runBlur(this.b2B, this.b2A, 2.8, 0.0);
    runBlur(this.b2A, this.b2B, 0.0, 2.8);

    // 5. Final cinema composite to screen (1920x1080)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.useProgram(this.pFinal);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.srcTex);
    gl.uniform1i(gl.getUniformLocation(this.pFinal, 'uSrc'), 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.b1A.tex);
    gl.uniform1i(gl.getUniformLocation(this.pFinal, 'uBloom1'), 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.b2B.tex);
    gl.uniform1i(gl.getUniformLocation(this.pFinal, 'uBloom2'), 2);

    gl.uniform1f(gl.getUniformLocation(this.pFinal, 'uTime'), t);
    gl.uniform1f(gl.getUniformLocation(this.pFinal, 'uBloom'), bloom);
    gl.uniform1f(gl.getUniformLocation(this.pFinal, 'uHalation'), halation);
    gl.uniform1f(gl.getUniformLocation(this.pFinal, 'uCA'), ca);
    gl.uniform1f(gl.getUniformLocation(this.pFinal, 'uGrain'), grain);
    gl.uniform1f(gl.getUniformLocation(this.pFinal, 'uVignette'), vignette);
    gl.uniform1f(gl.getUniformLocation(this.pFinal, 'uExposure'), exposure);
    gl.uniform1f(gl.getUniformLocation(this.pFinal, 'uZoom'), zoom);
    gl.uniform1f(gl.getUniformLocation(this.pFinal, 'uFlash'), flash);
    gl.uniform1f(gl.getUniformLocation(this.pFinal, 'uPaper'), paper);
    gl.uniform2f(gl.getUniformLocation(this.pFinal, 'uShake'), shake[0], shake[1]);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

export function createCinemaStage() {
  const cv = document.getElementById('cv');
  const post = new CinemaPost(cv);
  return { post, ctx: post.ctx };
}

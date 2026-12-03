// WanJu Bot — three.js stage for the "One Mind, Many Hands" film.
// Every page: build its 3D world once, then in frame(t) pose everything from t alone, render,
// composite into the 2D canvas (typography / marginalia on top), then CinemaPost (bloom, grain).
// Pure functions of t: no clocks, no animation loops, no state carried between frames.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { FontLoader } from 'three/addons/FontLoader.js';
import { TextGeometry } from 'three/addons/TextGeometry.js';

export { THREE };
export const W = 1920, H = 1080;
export const MINT = 0x1effd8;

// ---------------------------------------------------------------------------
// Single-Context Cinema Post-Processing (runs inside the SAME WebGL2 context as Three.js!
// Cuts WebGL contexts per page from 2 -> 1 so 8 iframes = 8 contexts, zero eviction ever!)
// ---------------------------------------------------------------------------
const POST_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const POST_PREFILTER = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uSrc;
uniform float uThreshold;
uniform float uKnee;
void main() {
  vec3 c = texture2D(uSrc, vUv).rgb;
  c = pow(max(c, vec3(0.0)), vec3(2.2));
  float l = max(c.r, max(c.g, c.b));
  float rq = clamp(l - uThreshold + uKnee, 0.0, 2.0 * uKnee);
  rq = (rq * rq) / (4.0 * uKnee + 1e-5);
  float w = max(rq, l - uThreshold) / max(l, 1e-5);
  gl_FragColor = vec4(c * w, 1.0);
}`;

const POST_BLUR = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uSrc;
uniform vec2 uDir;
void main() {
  vec3 s = texture2D(uSrc, vUv).rgb * 0.227027;
  s += (texture2D(uSrc, vUv + uDir * 1.384615).rgb + texture2D(uSrc, vUv - uDir * 1.384615).rgb) * 0.316216;
  s += (texture2D(uSrc, vUv + uDir * 3.230769).rgb + texture2D(uSrc, vUv - uDir * 3.230769).rgb) * 0.070270;
  gl_FragColor = vec4(s, 1.0);
}`;

const POST_FINAL = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uSrc;
uniform sampler2D uBloom1;
uniform sampler2D uBloom2;
uniform float uTime, uBloom, uHalation, uCA, uGrain, uVignette, uExposure, uZoom, uFlash, uPaper;
uniform vec2 uShake;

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
  vec2 uv = (vUv - 0.5) / uZoom + 0.5 - uShake / res;
  vec2 dc = uv - 0.5;
  vec2 aspectDc = dc * vec2(16.0 / 9.0, 1.0);
  float r2 = dot(aspectDc, aspectDc);

  vec2 caOff = dc * r2 * (uCA / res.x) * 4.8;
  vec3 srgb;
  srgb.r = texture2D(uSrc, clamp(uv + caOff, 0.0, 1.0)).r;
  srgb.g = texture2D(uSrc, clamp(uv, 0.0, 1.0)).g;
  srgb.b = texture2D(uSrc, clamp(uv - caOff, 0.0, 1.0)).b;

  vec3 col = pow(max(srgb, vec3(0.0)), vec3(2.2));

  vec3 b1 = texture2D(uBloom1, clamp(uv, 0.0, 1.0)).rgb;
  vec3 b2 = texture2D(uBloom2, clamp(uv, 0.0, 1.0)).rgb;
  float darkMode = 1.0 - uPaper * 0.88;
  col += (b1 * 0.65 + b2 * 0.85) * uBloom * darkMode;
  float haloLuma = dot(b2, vec3(0.2126, 0.7152, 0.0722));
  col += vec3(0.02, 0.82, 0.64) * haloLuma * uHalation * darkMode;

  col *= uExposure;
  col = shoulder(col);
  col += vec3(0.75, 1.0, 0.94) * uFlash;

  float v = smoothstep(1.02, 0.24, length(dc * vec2(1.05, 0.82)));
  col *= mix(1.0, v, uVignette * mix(1.0, 0.45, uPaper));

  vec3 outC = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

  float g1 = hash12(gl_FragCoord.xy + fract(uTime * 13.37) * 1000.0) - 0.5;
  float g2 = hash12(floor(gl_FragCoord.xy * 0.5) + fract(uTime * 7.13) * 1000.0) - 0.5;
  float lm = dot(outC, vec3(0.299, 0.587, 0.114));
  float gAmt = uGrain * (0.55 + 1.15 * lm * (1.0 - lm));
  outC += (g1 * 0.58 + g2 * 0.42) * gAmt;
  outC += (hash12(gl_FragCoord.xy * 1.37 + uTime) - 0.5) / 255.0;

  gl_FragColor = vec4(clamp(outC, 0.0, 1.0), 1.0);
}`;

function makeSingleContextPost(renderer, srcCanvas) {
  const rtOpts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: false, stencilBuffer: false };
  const b1A = new THREE.WebGLRenderTarget(480, 270, rtOpts);
  const b1B = new THREE.WebGLRenderTarget(480, 270, rtOpts);
  const b2A = new THREE.WebGLRenderTarget(160, 90, rtOpts);
  const b2B = new THREE.WebGLRenderTarget(160, 90, rtOpts);

  const srcTex = new THREE.CanvasTexture(srcCanvas);
  srcTex.minFilter = THREE.LinearFilter;
  srcTex.magFilter = THREE.LinearFilter;
  srcTex.generateMipmaps = false;

  const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const fsGeo = new THREE.PlaneGeometry(2, 2);
  const fsScene = new THREE.Scene();
  const fsQuad = new THREE.Mesh(fsGeo, null);
  fsScene.add(fsQuad);

  const mPre = new THREE.ShaderMaterial({
    vertexShader: POST_VERT, fragmentShader: POST_PREFILTER, depthTest: false, depthWrite: false,
    uniforms: { uSrc: { value: srcTex }, uThreshold: { value: 0.78 }, uKnee: { value: 0.22 } },
  });
  const mBlur = new THREE.ShaderMaterial({
    vertexShader: POST_VERT, fragmentShader: POST_BLUR, depthTest: false, depthWrite: false,
    uniforms: { uSrc: { value: null }, uDir: { value: new THREE.Vector2() } },
  });
  const mFinal = new THREE.ShaderMaterial({
    vertexShader: POST_VERT, fragmentShader: POST_FINAL, depthTest: false, depthWrite: false,
    uniforms: {
      uSrc: { value: srcTex }, uBloom1: { value: b1A.texture }, uBloom2: { value: b2B.texture },
      uTime: { value: 0 }, uBloom: { value: 0.52 }, uHalation: { value: 0.24 }, uCA: { value: 1.4 },
      uGrain: { value: 0.048 }, uVignette: { value: 0.36 }, uExposure: { value: 1.04 },
      uZoom: { value: 1 }, uFlash: { value: 0 }, uPaper: { value: 0 }, uShake: { value: new THREE.Vector2() },
    },
  });

  const runPass = (mat, target) => {
    fsQuad.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(fsScene, fsCam);
  };

  return {
    srcCanvas,
    present(t, opts = {}) {
      const {
        bloom = 0.52, halation = 0.24, threshold = 0.78, knee = 0.22,
        ca = 1.4, grain = 0.048, vignette = 0.36, exposure = 1.04,
        zoom = 1.0, flash = 0.0, paper = 0.0, shake = [0, 0],
      } = opts;

      const prevTM = renderer.toneMapping;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.setScissorTest(false);
      srcTex.needsUpdate = true;

      mPre.uniforms.uThreshold.value = threshold;
      mPre.uniforms.uKnee.value = knee;
      runPass(mPre, b1A);

      const blur = (srcRT, dstRT, dx, dy) => {
        mBlur.uniforms.uSrc.value = srcRT.texture;
        mBlur.uniforms.uDir.value.set(dx / srcRT.width, dy / srcRT.height);
        runPass(mBlur, dstRT);
      };
      blur(b1A, b1B, 1.4, 0);
      blur(b1B, b1A, 0, 1.4);
      blur(b1A, b2A, 2.2, 0);
      blur(b2A, b2B, 0, 2.2);
      blur(b2B, b2A, 2.8, 0);
      blur(b2A, b2B, 0, 2.8);

      const u = mFinal.uniforms;
      u.uTime.value = t; u.uBloom.value = bloom; u.uHalation.value = halation;
      u.uCA.value = ca; u.uGrain.value = grain; u.uVignette.value = vignette;
      u.uExposure.value = exposure; u.uZoom.value = zoom; u.uFlash.value = flash;
      u.uPaper.value = paper; u.uShake.value.set(shake[0], shake[1]);
      runPass(mFinal, null);

      renderer.toneMapping = prevTM;
    },
  };
}

// ---------------------------------------------------------------------------
// Stage (1 single WebGL2 context on #cv, 3D renders to offscreen RT -> composited with 2D -> post!)
// ---------------------------------------------------------------------------
export function createStage({ fov = 30, exposure = 1.0, shadows = true, envIntensity = 0.6 } = {}) {
  const cv = document.getElementById('cv');
  cv.width = W; cv.height = H;

  const renderer = new THREE.WebGLRenderer({
    canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.setClearColor(0x000000, 0);
  if (shadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  // Offscreen 2D canvas where background + 3D render + 2D drafting marginalia composite cleanly
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = W; srcCanvas.height = H;
  const ctx = srcCanvas.getContext('2d');
  const post = makeSingleContextPost(renderer, srcCanvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environment = env;
  scene.environmentIntensity = envIntensity;

  const camera = new THREE.PerspectiveCamera(fov, W / H, 2, 20000);
  camera.position.set(0, 0, 1800);

  const stage = {
    THREE, renderer, scene, camera, post, ctx, glCanvas: cv,
    /** Render the 3D scene full frame onto cv (then composite copies cv -> offscreen 2D canvas). */
    render(cam = camera) {
      renderer.setRenderTarget(null);
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, W, H);
      cam.aspect = W / H; cam.updateProjectionMatrix();
      renderer.clear();
      renderer.render(scene, cam);
    },
    /** Render several cameras into rectangles of the frame — true multi-agent split screens. */
    renderViews(views, clear = true) {
      renderer.setRenderTarget(null);
      renderer.setScissorTest(true);
      if (clear) { renderer.setScissor(0, 0, W, H); renderer.setViewport(0, 0, W, H); renderer.clear(); }
      for (const v of views) {
        const gy = H - v.y - v.h;
        renderer.setViewport(v.x, gy, v.w, v.h);
        renderer.setScissor(v.x, gy, v.w, v.h);
        v.camera.aspect = v.w / v.h; v.camera.updateProjectionMatrix();
        if (v.before) v.before();
        renderer.render(scene, v.camera);
        if (v.after) v.after();
      }
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, W, H);
    },
    /** Draw the rendered 3D frame into the 2D canvas. */
    composite(alpha = 1, op = 'source-over') {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.globalCompositeOperation = op;
      ctx.drawImage(cv, 0, 0);
      ctx.restore();
    },
    /** Composite with a shallow depth of field: sharp inside an ellipse around (fx, fy), blurred outside. */
    compositeDOF(fx, fy, rx, ry, blur = 9, alpha = 1) {
      compositeDOF(ctx, cv, fx, fy, rx, ry, blur, alpha);
    },
    /** Screen position (px, from top-left) of a world point. */
    toScreen(v, cam = camera) {
      const p = v.clone().project(cam);
      return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H, behind: p.z > 1 };
    },
  };
  return stage;
}

let _dofA = null, _dofB = null;
export function compositeDOF(ctx, src, fx, fy, rx, ry, blur = 9, alpha = 1) {
  if (!_dofA) {
    _dofA = document.createElement('canvas'); _dofA.width = W; _dofA.height = H;
    _dofB = document.createElement('canvas'); _dofB.width = W; _dofB.height = H;
  }
  const a = _dofA.getContext('2d');
  a.clearRect(0, 0, W, H);
  a.filter = `blur(${blur}px)`;
  a.drawImage(src, 0, 0);
  a.filter = 'none';
  const b = _dofB.getContext('2d');
  b.clearRect(0, 0, W, H);
  b.drawImage(src, 0, 0);
  b.globalCompositeOperation = 'destination-in';
  b.save();
  b.translate(fx, fy);
  b.scale(1, ry / rx);
  const g = b.createRadialGradient(0, 0, rx * 0.45, 0, 0, rx);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  b.fillStyle = g;
  b.fillRect(-W * 2, -H * 4, W * 4, H * 8);
  b.restore();
  b.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(_dofA, 0, 0);
  ctx.drawImage(_dofB, 0, 0);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Fonts (three.js typeface JSON) — loaded once per page
// ---------------------------------------------------------------------------
let _font = null;
export async function loadFont() {
  if (_font) return _font;
  _font = await new FontLoader().loadAsync('shared/vendor/addons/helvetiker_bold.typeface.json');
  return _font;
}
export function getFont() { return _font; }

// ---------------------------------------------------------------------------
// Procedural Horological Metal Micro-Textures (kills CGI plastic look!)
// ---------------------------------------------------------------------------
function makeBrushedTexture(mode = 'sunray') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 512, 512);

  if (mode === 'sunray') {
    // Radial brushed watch-plate sunray micro-grooves
    g.translate(256, 256);
    for (let i = 0; i < 720; i++) {
      const a = (i / 720) * Math.PI * 2;
      const v = 105 + Math.floor((Math.sin(i * 19.3) * 0.5 + 0.5) * 48 + (Math.cos(i * 7.1) * 0.5 + 0.5) * 26);
      g.strokeStyle = `rgb(${v},${v},${v})`;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * 380, Math.sin(a) * 380);
      g.stroke();
    }
  } else if (mode === 'geneve') {
    // Authentic Swiss Côtes de Genève vertical brushed waves
    const sw = 42;
    for (let x = 0; x < 512; x += sw) {
      const gr = g.createLinearGradient(x, 0, x + sw, 0);
      gr.addColorStop(0, '#5a5a5a');
      gr.addColorStop(0.45, '#b6b6b6');
      gr.addColorStop(0.55, '#c8c8c8');
      gr.addColorStop(1, '#525252');
      g.fillStyle = gr;
      g.fillRect(x, 0, sw, 512);
    }
    // Fine horizontal micro-brushing inside each stripe
    for (let y = 0; y < 512; y += 2) {
      const a = (Math.sin(y * 13.7) * 0.5 + 0.5) * 0.14;
      g.fillStyle = `rgba(255,255,255,${a})`;
      g.fillRect(0, y, 512, 1);
    }
  } else if (mode === 'perlage') {
    // Traditional horological circular engine-turned perlage stippling
    g.fillStyle = '#6c6c6c';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y <= 512; y += 24) {
      for (let x = 0; x <= 512; x += 24) {
        const ox = (y % 48 === 0) ? 0 : 12;
        const rg = g.createRadialGradient(x + ox, y, 1, x + ox, y, 15);
        rg.addColorStop(0, '#c8c8c8');
        rg.addColorStop(0.5, '#7c7c7c');
        rg.addColorStop(0.85, '#b0b0b0');
        rg.addColorStop(1, '#545454');
        g.strokeStyle = rg;
        g.lineWidth = 2.2;
        g.beginPath();
        g.arc(x + ox, y, 13, 0, Math.PI * 2);
        g.stroke();
      }
    }
  } else {
    // Satin horizontal fine machined metal grain
    for (let y = 0; y < 512; y++) {
      const v = 108 + Math.floor((Math.sin(y * 27.3) * 0.5 + 0.5) * 38 + (Math.cos(y * 5.7) * 0.5 + 0.5) * 18);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(0, y, 512, 1);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/** Add razor-thin architectural CAD bevel edge lines to any mesh for technical precision. */
export function addCadEdges(mesh, color = 0x1effd8, opacity = 0.28, threshold = 24) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
  mesh.add(line);
  return line;
}

// ---------------------------------------------------------------------------
// Materials (Authentic Swiss Haute Horlogerie Brushed Metals — ZERO Plastic!)
// ---------------------------------------------------------------------------
export function makeMaterials() {
  const texSunray  = makeBrushedTexture('sunray');
  const texGeneve  = makeBrushedTexture('geneve');
  const texPerlage = makeBrushedTexture('perlage');
  const texSatin   = makeBrushedTexture('satin');

  const M = {};
  M.steel = new THREE.MeshPhysicalMaterial({
    color: 0xc2cbd4, metalness: 0.96, roughness: 0.34,
    bumpMap: texSunray, bumpScale: 1.6, roughnessMap: texSunray,
  });
  M.brushed = new THREE.MeshPhysicalMaterial({
    color: 0x9aa4b0, metalness: 0.96, roughness: 0.44,
    bumpMap: texGeneve, bumpScale: 2.2, roughnessMap: texGeneve,
  });
  M.gunmetal = new THREE.MeshPhysicalMaterial({
    color: 0x262b34, metalness: 0.92, roughness: 0.42,
    bumpMap: texPerlage, bumpScale: 1.9, roughnessMap: texPerlage,
  });
  M.blackSteel = new THREE.MeshPhysicalMaterial({
    color: 0x121419, metalness: 0.85, roughness: 0.36,
    bumpMap: texSatin, bumpScale: 1.2,
  });
  M.titanium = new THREE.MeshPhysicalMaterial({
    color: 0x767f8a, metalness: 0.94, roughness: 0.46,
    bumpMap: texGeneve, bumpScale: 2.4, roughnessMap: texGeneve,
  });
  M.brass = new THREE.MeshPhysicalMaterial({
    color: 0xc89f58, metalness: 0.95, roughness: 0.36,
    bumpMap: texSatin, bumpScale: 1.5, roughnessMap: texSatin,
  });
  M.gold = new THREE.MeshPhysicalMaterial({
    color: 0xdcb872, metalness: 0.96, roughness: 0.26,
    bumpMap: texSunray, bumpScale: 1.1,
  });
  M.ruby = new THREE.MeshPhysicalMaterial({
    color: 0xd91f42, metalness: 0.05, roughness: 0.08, clearcoat: 1,
    emissive: 0x450512, emissiveIntensity: 0.55,
  });
  M.mint = new THREE.MeshStandardMaterial({ color: 0x061614, emissive: MINT, emissiveIntensity: 2.1, roughness: 0.4 });
  M.mintSoft = new THREE.MeshStandardMaterial({ color: 0x061614, emissive: MINT, emissiveIntensity: 0.85, roughness: 0.4 });
  // Dark blackened rhodium with faint mint rim sheen — NO bright plastic turquoise metal!
  M.mintMetal = new THREE.MeshPhysicalMaterial({
    color: 0x1d292a, metalness: 0.92, roughness: 0.34,
    bumpMap: texSunray, bumpScale: 1.6, emissive: 0x052822, emissiveIntensity: 0.65,
  });
  M.white = new THREE.MeshPhysicalMaterial({ color: 0xc9ced4, roughness: 0.42, metalness: 0.55, clearcoat: 0.25 });
  M.bone = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, roughness: 0.6, metalness: 0 });
  M.whiteGlow = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.4 });
  M.obsidian = new THREE.MeshStandardMaterial({
    color: 0x090a0e, metalness: 0.16, roughness: 0.72,
    bumpMap: texSunray, bumpScale: 0.7,
  });
  M.velvet = new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.95, metalness: 0 });
  M.sapphire = new THREE.MeshPhysicalMaterial({
    color: 0xe6fffb, metalness: 0, roughness: 0.08, transparent: true, opacity: 0.18, clearcoat: 0.55,
  });
  M.wireMint = new THREE.MeshBasicMaterial({ color: MINT, wireframe: true, transparent: true, opacity: 0.36 });
  M.wireSteel = new THREE.MeshBasicMaterial({ color: 0xa0a8b0, wireframe: true, transparent: true, opacity: 0.22 });
  M.ink = new THREE.LineBasicMaterial({ color: 0x15181d, transparent: true, opacity: 0.85 });
  M.mintLine = new THREE.LineBasicMaterial({ color: MINT, transparent: true, opacity: 0.85 });
  M.silverLine = new THREE.LineBasicMaterial({ color: 0xa0a8b0, transparent: true, opacity: 0.4 });
  M.shadow = new THREE.ShadowMaterial({ opacity: 0.58 });
  return M;
}

// ---------------------------------------------------------------------------
// Lighting
// ---------------------------------------------------------------------------
export function studioLights(scene, { key = 2.6, rim = 1.6, fill = 0.35, shadow = true } = {}) {
  const hemi = new THREE.HemisphereLight(0xdfe8f0, 0x0a0a0c, fill);
  scene.add(hemi);
  const keyL = new THREE.SpotLight(0xfff4e6, key * 1e6, 0, Math.PI / 5, 0.6, 2);
  keyL.position.set(-900, 1300, 1700);
  keyL.target.position.set(0, 0, 0);
  scene.add(keyL, keyL.target);
  if (shadow) {
    keyL.castShadow = true;
    keyL.shadow.mapSize.set(2048, 2048);
    keyL.shadow.bias = -0.0002;
    keyL.shadow.normalBias = 0.6;
    keyL.shadow.camera.near = 500;
    keyL.shadow.camera.far = 6000;
  }
  const rimL = new THREE.DirectionalLight(0x9ffff0, rim);
  rimL.position.set(900, 400, -900);
  scene.add(rimL);
  const warm = new THREE.PointLight(0xffc98a, 0, 0, 2);
  warm.position.set(300, -200, 600);
  scene.add(warm);
  return { hemi, key: keyL, rim: rimL, warm };
}

/** Invisible plane that only shows the shadows cast on it (the 2D backdrop shows through). */
export function shadowCatcher(M, size = 8000, z = -40) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), M.shadow);
  m.position.z = z;
  m.receiveShadow = true;
  return m;
}

// ---------------------------------------------------------------------------
// Horological geometry (all built lying in the XY plane, facing +Z, centred on z = 0)
// ---------------------------------------------------------------------------
const _geoCache = new Map();
function cached(key, make) {
  if (!_geoCache.has(key)) _geoCache.set(key, make());
  return _geoCache.get(key);
}

export function gearShape(teeth, R, { rimRatio = 0.76, hubRatio = 0.26, spokes = 5, bore = 0.09, toothDepth = 0.12 } = {}) {
  const rootR = R * (1 - toothDepth);
  const s = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const pts = [
      [a0, rootR], [a0 + step * 0.16, rootR], [a0 + step * 0.27, R * 0.985], [a0 + step * 0.32, R],
      [a0 + step * 0.50, R], [a0 + step * 0.55, R * 0.985], [a0 + step * 0.66, rootR],
    ];
    pts.forEach(([a, r], k) => {
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y);
    });
  }
  s.closePath();
  const innerR = rootR * rimRatio, hubR = rootR * hubRatio;
  if (spokes > 0 && innerR > hubR + 6) {
    const span = (Math.PI * 2) / spokes;
    const pad = Math.min(0.3, Math.max(0.1, (R * 0.05) / innerR));
    for (let k = 0; k < spokes; k++) {
      const a0 = k * span + pad, a1 = (k + 1) * span - pad;
      const h = new THREE.Path();
      h.absarc(0, 0, innerR, a0, a1, false);
      h.absarc(0, 0, hubR, a1, a0, true);
      h.closePath();
      s.holes.push(h);
    }
  }
  if (bore > 0) {
    const h = new THREE.Path();
    h.absarc(0, 0, R * bore, 0, Math.PI * 2, true);
    s.holes.push(h);
  }
  return s;
}

export function gearGeometry({ teeth = 24, radius = 100, thickness = 10, spokes = 5, rimRatio = 0.76, hubRatio = 0.26, bevel = true, toothDepth = 0.12 } = {}) {
  const key = `gear:${teeth}:${radius}:${thickness}:${spokes}:${rimRatio}:${hubRatio}:${bevel}:${toothDepth}`;
  return cached(key, () => {
    const g = new THREE.ExtrudeGeometry(gearShape(teeth, radius, { rimRatio, hubRatio, spokes, toothDepth }), {
      depth: thickness, curveSegments: Math.max(8, Math.round(radius / 6)),
      bevelEnabled: bevel, bevelThickness: Math.min(1.6, thickness * 0.15), bevelSize: Math.min(1.4, radius * 0.012), bevelSegments: 2,
    });
    g.translate(0, 0, -thickness / 2);
    g.computeVertexNormals();
    return g;
  });
}

/** A gear with its jewel and arbor. Returns a Group; spin it with group.rotation.z. */
export function makeGear(M, { teeth = 24, radius = 100, thickness = 10, spokes = 5, mat = 'steel', jewel = true, rimRatio = 0.76, hubRatio = 0.26, mintRing = false } = {}) {
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(gearGeometry({ teeth, radius, thickness, spokes, rimRatio, hubRatio }), typeof mat === 'string' ? M[mat] : mat);
  mesh.castShadow = true; mesh.receiveShadow = true;
  g.add(mesh);
  g.userData.mesh = mesh;
  if (jewel) {
    const jr = Math.max(3, radius * 0.07);
    const chaton = new THREE.Mesh(cached(`chaton:${jr}`, () => new THREE.CylinderGeometry(jr * 1.7, jr * 1.7, thickness * 1.25, 32)), M.gold);
    chaton.rotation.x = Math.PI / 2;
    const jw = new THREE.Mesh(cached(`jewel:${jr}`, () => new THREE.SphereGeometry(jr, 24, 12)), M.ruby);
    jw.scale.z = 0.55;
    jw.position.z = thickness * 0.62;
    g.add(chaton, jw);
  }
  if (mintRing) {
    const tr = new THREE.Mesh(cached(`mring:${radius}`, () => new THREE.TorusGeometry(radius * 0.86 * 0.76, Math.max(0.8, radius * 0.008), 8, 96)), M.mint);
    tr.position.z = thickness * 0.55;
    g.add(tr);
  }
  return g;
}

/** Gear ratio helper: angle of a gear meshing with a driver (opposite direction, scaled by teeth). */
export function meshAngle(driverAngle, driverTeeth, teeth, phase = 0) {
  return -driverAngle * (driverTeeth / teeth) + phase + Math.PI / teeth;
}

/** Club-tooth Swiss escape wheel. */
export function escapeWheelGeometry(radius = 60, thickness = 4) {
  return cached(`esc:${radius}:${thickness}`, () => {
    const teeth = 15, step = (Math.PI * 2) / teeth;
    const rootR = radius * 0.74;
    const s = new THREE.Shape();
    for (let i = 0; i < teeth; i++) {
      const a = i * step;
      const pts = [[a, rootR], [a + step * 0.36, radius], [a + step * 0.48, radius * 0.95], [a + step * 0.34, rootR * 1.02]];
      pts.forEach(([aa, r], k) => { const x = Math.cos(aa) * r, y = Math.sin(aa) * r; if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y); });
    }
    s.closePath();
    for (let k = 0; k < 3; k++) {
      const a0 = k * (Math.PI * 2 / 3) + 0.2, a1 = (k + 1) * (Math.PI * 2 / 3) - 0.2;
      const h = new THREE.Path(); h.absarc(0, 0, radius * 0.58, a0, a1, false); h.absarc(0, 0, radius * 0.2, a1, a0, true); h.closePath();
      s.holes.push(h);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: true, bevelThickness: 0.6, bevelSize: 0.5, bevelSegments: 1, curveSegments: 10 });
    g.translate(0, 0, -thickness / 2);
    return g;
  });
}

/** Escape-wheel angle that steps once per beat with a crisp recoil — a real dead-beat tick. */
export function tickAngle(tickPhase, teeth = 15) {
  const n = Math.floor(tickPhase), f = tickPhase - n;
  const s = f < 0.12 ? (f / 0.12) * 1.08 : 1.08 - 0.08 * Math.min(1, (f - 0.12) / 0.12);
  return -(n + s) * ((Math.PI * 2) / teeth);
}

/** Archimedean hairspring as a tube (lies in XY). */
export function hairspringGeometry(turns = 7, r0 = 10, r1 = 70, wire = 0.9) {
  return cached(`spring:${turns}:${r0}:${r1}:${wire}`, () => {
    const pts = [];
    const N = Math.round(turns * 64);
    for (let i = 0; i <= N; i++) {
      const p = i / N, a = p * turns * Math.PI * 2, r = r0 + (r1 - r0) * p;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N, wire, 6, false);
  });
}

/** Balance wheel: rim, three arms, timing screws. Returns Group. */
export function makeBalance(M, R = 90, { screws = 12, mat = 'brass' } = {}) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(cached(`brim:${R}`, () => new THREE.TorusGeometry(R, R * 0.07, 16, 120)), M[mat]);
  rim.scale.z = 1.6;
  rim.castShadow = true;
  g.add(rim);
  for (let i = 0; i < 3; i++) {
    const arm = new THREE.Mesh(cached(`barm:${R}`, () => new THREE.BoxGeometry(R, R * 0.07, R * 0.06)), M[mat]);
    const a = (i * Math.PI * 2) / 3;
    arm.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0);
    arm.rotation.z = a;
    arm.castShadow = true;
    g.add(arm);
  }
  for (let i = 0; i < screws; i++) {
    const a = (i * Math.PI * 2) / screws;
    const sc = new THREE.Mesh(cached(`bscrew:${R}`, () => new THREE.CylinderGeometry(R * 0.045, R * 0.045, R * 0.1, 12)), i % 3 === 0 ? M.mintMetal : M.gold);
    sc.position.set(Math.cos(a) * R * 1.09, Math.sin(a) * R * 1.09, 0);
    sc.rotation.z = a - Math.PI / 2;
    g.add(sc);
  }
  const hub = new THREE.Mesh(cached(`bhub:${R}`, () => new THREE.CylinderGeometry(R * 0.09, R * 0.09, R * 0.14, 24)), M.gold);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  const jw = new THREE.Mesh(cached(`bjw:${R}`, () => new THREE.SphereGeometry(R * 0.05, 16, 8)), M.ruby);
  jw.position.z = R * 0.08;
  g.add(jw);
  return g;
}

/** Flat plate / bridge disc with optional circular cut-outs. */
export function plateGeometry(R = 300, thickness = 12, holes = []) {
  const key = `plate:${R}:${thickness}:${JSON.stringify(holes)}`;
  return cached(key, () => {
    const s = new THREE.Shape(); s.absarc(0, 0, R, 0, Math.PI * 2, false);
    for (const [x, y, r] of holes) { const h = new THREE.Path(); h.absarc(x, y, r, 0, Math.PI * 2, true); s.holes.push(h); }
    const g = new THREE.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: true, bevelThickness: 1.5, bevelSize: 1.5, bevelSegments: 2, curveSegments: 96 });
    g.translate(0, 0, -thickness / 2);
    return g;
  });
}

/** Rounded slab (bridge, module, tile). */
export function slabGeometry(w, h, d, r = 12) {
  return cached(`slab:${w}:${h}:${d}:${r}`, () => {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 1.5, bevelSize: 1.5, bevelSegments: 2, curveSegments: 8 });
    g.translate(0, 0, -d / 2);
    return g;
  });
}

/** Screw with a slot. Returns Group (axis along Z). */
export function makeScrew(M, r = 8, mat = 'steel') {
  const g = new THREE.Group();
  const head = new THREE.Mesh(cached(`screw:${r}`, () => new THREE.CylinderGeometry(r, r, r * 0.6, 24)), typeof mat === 'string' ? M[mat] : mat);
  head.rotation.x = Math.PI / 2;
  head.castShadow = true;
  const slot = new THREE.Mesh(cached(`slot:${r}`, () => new THREE.BoxGeometry(r * 1.7, r * 0.22, r * 0.4)), M.blackSteel);
  slot.position.z = r * 0.25;
  g.add(head, slot);
  return g;
}

// ---------------------------------------------------------------------------
// Light conduits (data traces as glowing tubes that grow with drawRange)
// ---------------------------------------------------------------------------
export function makeConduit(M, points, { radius = 2, mat = 'mint', segments = 160, tension = 0 } = {}) {
  const curve = tension > 0
    ? new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'catmullrom', tension)
    : new THREE.CurvePath();
  if (!(tension > 0)) {
    for (let i = 1; i < points.length; i++) curve.add(new THREE.LineCurve3(new THREE.Vector3(...points[i - 1]), new THREE.Vector3(...points[i])));
  }
  const geo = new THREE.TubeGeometry(curve, segments, radius, 8, false);
  const mesh = new THREE.Mesh(geo, typeof mat === 'string' ? M[mat] : mat);
  mesh.userData.curve = curve;
  mesh.userData.total = geo.index.count;
  return mesh;
}
/** Show 0..1 of a conduit (from its start). */
export function setConduit(mesh, p) {
  const n = mesh.userData.total;
  const c = Math.floor((Math.max(0, Math.min(1, p)) * n) / 48) * 48;
  mesh.geometry.setDrawRange(0, c);
  mesh.visible = c > 0;
}
/** Point at 0..1 along a conduit (for packets riding it). */
export function conduitPoint(mesh, u) {
  return mesh.userData.curve.getPointAt(Math.max(0, Math.min(1, u)));
}

// ---------------------------------------------------------------------------
// 3D typography — extruded letters you can light, drop, engrave and orbit
// ---------------------------------------------------------------------------
export function textGeometry(str, { size = 80, depth = 14, bevel = true, curveSegments = 6 } = {}) {
  const font = getFont();
  return cached(`txt:${str}:${size}:${depth}:${bevel}`, () => {
    const g = new TextGeometry(str, {
      font, size, depth, curveSegments,
      bevelEnabled: bevel, bevelThickness: Math.min(2.5, depth * 0.2), bevelSize: Math.min(1.8, size * 0.02), bevelSegments: 2,
    });
    g.computeBoundingBox();
    const b = g.boundingBox;
    g.translate(-(b.max.x + b.min.x) / 2, -(b.max.y + b.min.y) / 2, -depth / 2);
    return g;
  });
}
export function textMesh(M, str, opts = {}) {
  const m = new THREE.Mesh(textGeometry(str, opts), typeof opts.mat === 'string' ? M[opts.mat] : (opts.mat || M.white));
  m.castShadow = opts.castShadow !== false;
  return m;
}

/**
 * One mesh per letter, laid out on a baseline and centred. group.userData.letters = [{ mesh, x, ch }].
 * Animate letters individually (drop, flip, stagger) from t.
 */
export function textLetters(M, str, { size = 80, depth = 14, mat = 'white', tracking = 0, bevel = true } = {}) {
  const font = getFont();
  const g = new THREE.Group();
  const scale = size / font.data.resolution;
  let x = 0;
  const letters = [];
  for (const ch of str) {
    const glyph = font.data.glyphs[ch] || font.data.glyphs['?'];
    const adv = glyph.ha * scale + tracking;
    if (ch !== ' ') {
      const geo = cached(`ltr:${ch}:${size}:${depth}:${bevel}`, () => {
        const tg = new TextGeometry(ch, { font, size, depth, curveSegments: 6, bevelEnabled: bevel, bevelThickness: Math.min(2.5, depth * 0.2), bevelSize: Math.min(1.8, size * 0.02), bevelSegments: 2 });
        tg.computeBoundingBox();
        const b = tg.boundingBox;
        // pivot each letter at its own bottom-centre so it can tip over / stand up
        tg.translate(-(b.max.x + b.min.x) / 2, 0, -depth / 2);
        tg.userData.w = b.max.x - b.min.x;
        return tg;
      });
      const mesh = new THREE.Mesh(geo, typeof mat === 'string' ? M[mat] : mat);
      mesh.castShadow = true;
      letters.push({ mesh, x: x + adv / 2, ch, base: mesh.material });
      g.add(mesh);
    }
    x += adv;
  }
  for (const l of letters) { l.x -= x / 2; l.mesh.position.x = l.x; }
  g.userData.letters = letters;
  g.userData.width = x;
  g.userData.text = str;
  return g;
}

// ---------------------------------------------------------------------------
// Camera & math helpers
// ---------------------------------------------------------------------------
export function orbit(cam, target, radius, az, el) {
  cam.position.set(
    target.x + radius * Math.cos(el) * Math.sin(az),
    target.y + radius * Math.sin(el),
    target.z + radius * Math.cos(el) * Math.cos(az),
  );
  cam.lookAt(target);
}
export function lerp(a, b, k) { return a + (b - a) * k; }
export function clamp01(x) { return Math.max(0, Math.min(1, x)); }
export function smooth(x) { x = clamp01(x); return x * x * (3 - 2 * x); }
/** Deterministic hash in [0, 1). */
export function hash(i, j = 0) {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
/** Spring overshoot settle: 0 -> 1 with a damped wobble (for snaps that lock with a click). */
export function springIn(x, freq = 3.2, damp = 6) {
  if (x <= 0) return 0;
  if (x >= 1.6) return 1;
  return 1 - Math.exp(-damp * x) * Math.cos(freq * Math.PI * x);
}

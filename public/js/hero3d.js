/* Liberty — the engine. three.js r186, WebGLRenderer. */
import * as THREE from './vendor/three.module.min.js';
import { buildContent } from './content3d.js?v=3';
import { buildHall } from './hall.js?v=3';

const PLATE = { w: 2688, h: 1520 };
const EYE = { px: 1344, py: 1140, f: 2400 };
const FLOOR_V = 1265;
const AP = { l: 864, t: 600, r: 1824, b: 1140 };
const WINDOW_DEPTH = 450;
const HUNG = 1.004;

const F = EYE.f;
const X = (u) => u - EYE.px;
const Y = (v) => EYE.py - v;
const FLOOR_Y = Y(FLOOR_V);
const ap = { l: X(AP.l), r: X(AP.r), t: Y(AP.t), b: Y(AP.b) };
ap.w = ap.r - ap.l; ap.h = ap.t - ap.b; ap.cx = (ap.l + ap.r) / 2; ap.cy = (ap.t + ap.b) / 2;
const ROOM = { half: 780, skirt: -85, cornice: 610, ceiling: 730, sky: 470, glass: 810, frame: 46 };

const $ = (s) => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const sstep = (a, b, v) => smooth(clamp((v - a) / (b - a)));
const lerp = (a, b, t) => a + (b - a) * t;
const hermite = (a, m0, m1) => (a * a * a - 2 * a * a + a) * m0 + (-2 * a * a * a + 3 * a * a) + (a * a * a - a * a) * m1;

const FILM_AT_PORTAL = 36;
const FILM_ORIGIN = 0;
const CH1_END = 242, CH2_END = 259;
const LENS = 0.45;
const FLIGHT = { low: 40, lowBy: 0.2, climbFrom: 0.44, climbTo: 0.95, tilt: 0.85, rise: 18 * Math.PI / 180 };
const flightDrop = (e, line) => lerp(lerp(0, FLOOR_Y + FLIGHT.low, sstep(0, FLIGHT.lowBy, e)), line, sstep(FLIGHT.climbFrom, FLIGHT.climbTo, e)) - line;
const DIVE = {
  by: 1.2321,
  focus: [0.5166, 0.8504],
  push: 0.0109,
  wake: 0.6,
  reveal: [0.62, 0.76],
  spill: 1.9, spillBy: 0.9,
  wakePace: 0.6,
};
const GLIDE = { ease: 0.25, low: -30, lowAt: 0.22 };
const glideShare = (u) => (u < GLIDE.ease ? u * u / (2 * GLIDE.ease) : u - GLIDE.ease / 2) / (1 - GLIDE.ease / 2);
DIVE.handPace = (() => {
  const end = 873 * 1.004 / DIVE.by, rate = (EYE.f - end) / end / (1 - GLIDE.ease / 2);
  return rate / (DIVE.push * FILM_AT_PORTAL / (1 - DIVE.wake));
})();
const wakeFrame = (u) => FILM_AT_PORTAL * hermite(clamp((u - DIVE.wake) / (1 - DIVE.wake)), DIVE.wakePace, DIVE.handPace);
const SWAP_OUT = [0.42, 0.86];
const PULL_OUT = 0;
const FILM = { w: 854, h: 480 };
const REG_OUT = { s: 1, tx: 0, ty: 0 };
const RATE = {
  ch2: (f) => 1 / (1 + 1.4 * sstep(CH2_END - 30, CH2_END, f)),
  ch1: (f) => 1 + (FILM_AT_PORTAL * DIVE.handPace / ((1 - DIVE.wake) * SEGS[1].dur * 24) - 1) * (1 - sstep(FILM_AT_PORTAL, FILM_AT_PORTAL + 36, f)),
};
const FOCUS = {
  ch1: [[40, 0.5], [70, 0.53], [100, 0.55], [112, 0.5], [150, 0.42], [200, 0.5], [242, 0.5]],
  ch2: [[0, 0.5], [60, 0.5], [130, 0.46], [200, 0.45], [235, 0.5]],
};
const SEGS = [
  { id: 'hero', dur: 0.4 },
  { id: 'in', dur: 10 },
  { id: 'ch1', dur: (CH1_END - FILM_AT_PORTAL) / 24, film: 0, from: FILM_AT_PORTAL, to: CH1_END, origin: FILM_ORIGIN },
  { id: 'ch2', dur: CH2_END / 24, film: 1, from: 0, to: CH2_END },
  { id: 'out', dur: 5.5 },
  { id: 'finale', dur: 6.4 },
  { id: 'return', dur: 5.5 },
];
const FILM_IN_PAINTING = [[0, 1.0000, 0.0000, 0.0000, 1.0000, 1.0000], [4, 1.0082, 0.0036, 0.0015, 0.9918, 0.9918], [8, 1.0196, 0.0089, 0.0032, 0.9808, 0.9808], [12, 1.0345, 0.0160, 0.0053, 0.9666, 0.9666], [16, 1.0536, 0.0248, 0.0079, 0.9492, 0.9492], [20, 1.0772, 0.0356, 0.0110, 0.9284, 0.9284], [24, 1.1060, 0.0482, 0.0146, 0.9042, 0.9042], [28, 1.1408, 0.0628, 0.0187, 0.8765, 0.8765], [32, 1.1825, 0.0792, 0.0232, 0.8456, 0.8456], [36, 1.2321, 0.0973, 0.0282, 0.8116, 0.8116]];
function filmInPainting(p) {
  const T = FILM_IN_PAINTING; let i = 1;
  while (i < T.length - 1 && T[i][0] < p) i++;
  const a = T[i - 1], b = T[i], k = clamp((p - a[0]) / (b[0] - a[0]));
  return [lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k)];
}
function frameMovedIn(zoom) {
  const T = FILM_IN_PAINTING; let i = 1;
  while (i < T.length - 1 && T[i][1] < zoom) i++;
  const a = T[i - 1], b = T[i];
  return lerp(a[0], b[0], clamp((zoom - a[1]) / (b[1] - a[1])));
}
for (const g of SEGS) {
  if (g.film == null) continue;
  const rate = RATE[g.id] || (() => 1);
  g.clock = new Float32Array(g.to - g.from + 1);
  for (let i = 1; i < g.clock.length; i++) g.clock[i] = g.clock[i - 1] + 1 / rate(g.from + i - 0.5);
  g.dur = g.clock[g.clock.length - 1] / 24;
}
function frameAt(g, sec) {
  const c = g.clock, x = sec * 24;
  let lo = 0, hi = c.length - 1;
  if (x >= c[hi]) return g.to;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (c[mid] <= x) lo = mid; else hi = mid; }
  return g.from + lo + (x - c[lo]) / (c[hi] - c[lo]);
}
function secondsAt(g, frames) {
  const c = g.clock, n = c.length - 1, i = Math.min(n - 1, Math.max(0, Math.floor(frames)));
  return (c[i] + (c[i + 1] - c[i]) * (frames - i)) / 24;
}
let T_TOTAL = 0;
for (const g of SEGS) { g.start = T_TOTAL; T_TOTAL += g.dur; }
const moment = (id, sec = 0) => { const g = SEGS.find((x) => x.id === id); return g.start + (g.clock ? secondsAt(g, Math.max(0, sec * 24 - (g.from - (g.origin ?? g.from)))) : sec); };
const run = (a, m0, m1) => { const a3 = a * a * a, a4 = a3 * a, a5 = a4 * a;
  return (a - 6 * a3 + 8 * a4 - 3 * a5) * m0 + (10 * a3 - 15 * a4 + 6 * a5) + (-4 * a3 + 7 * a4 - 3 * a5) * m1; };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const phone = matchMedia('(max-width: 767px), (orientation: landscape) and (max-height: 560px)');
const smallScreen = !finePointer && Math.min(screen.width, screen.height) < 600;

const canvas = $('#gl');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  $('#noGl').classList.add('is-on');
  throw e;
}
renderer.setClearColor(0x0f0b08, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera();
camera.matrixAutoUpdate = true;
camera.rotation.order = 'YXZ';

const NOISE = /* glsl */`
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
`;
const WORLD_VERT = /* glsl */`
  varying vec3 vWorld; varying vec2 vUv;
  void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`;
const OUT = /* glsl */`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;
const f1 = (v) => Number(v).toFixed(4);

const END_WALL = /* glsl */`
  uniform sampler2D tPlaster; uniform float uPaint, uNight, uPicDim;
  const vec2 QUAD = vec2(${f1(ap.w * HUNG)}, ${f1(ap.h * HUNG)});
  const float FW = ${f1(ROOM.frame)};
  const vec3 RED = vec3(0.30, 0.035, 0.03);
  const vec3 GOLD = vec3(0.78, 0.53, 0.2);
  const float CORNER_AO = 0.15, CORNER_R = 60.0;
  vec2 wallWorld(vec2 q) { return vec2(${f1(ap.cx)} + (q.x - 0.5) * QUAD.x, ${f1(ap.cy)} + (q.y - 0.5) * QUAD.y); }
  vec3 skyTone() { return mix(vec3(1.0), vec3(0.58, 0.66, 0.8), uNight); }
  vec3 wallLight(vec2 w) {
    float k = 0.84 + 0.12 * smoothstep(100.0, 480.0, w.y) - 0.1 * (1.0 - smoothstep(${f1(ROOM.skirt)}, ${f1(ROOM.skirt + 160)}, w.y));
    float corner = ${f1(ROOM.half)} - abs(w.x);
    k *= (1.0 - CORNER_AO * exp(-corner / CORNER_R)) * (1.0 - 0.1 * exp(-(${f1(ROOM.cornice)} - w.y) / 30.0));
    return skyTone() * k * mix(1.0, 0.37, uNight);
  }
  vec3 picLight(vec2 w) {
    return mix(vec3(1.0), vec3(0.6, 0.66, 0.78) * (0.92 + 0.1 * smoothstep(0.0, 540.0, w.y)), uPicDim);
  }
  float nightFront(vec2 q) {
    float rr = length((q - 0.5) * vec2(1.0, 0.6)) * 2.0 + (fbm(q * 5.0) - 0.5) * 0.6;
    float front = mix(2.7, -0.6, uPaint);
    return smoothstep(front - 0.15, front + 0.15, rr);
  }
  float bump(float t, float c, float r) { float x = (t - c) / r; return x * x < 1.0 ? (1.0 - x * x) * (1.0 - x * x) : 0.0; }
  float frameHeight(float t, float s, vec2 corner) {
    float h = 0.55 * (1.0 - t) + 0.22 * bump(t, 0.035, 0.035) - 0.18 * bump(t, 0.17, 0.11) + 0.62 * bump(t, 0.45, 0.2) + 0.28 * bump(t, 0.76, 0.1) + 0.16 * bump(t, 0.93, 0.05);
    float leaf = sin((s / 15.0 + t * 2.2) * 6.2832) * 0.5 + 0.5;
    h += 0.11 * bump(t, 0.45, 0.17) * (leaf * leaf - 0.4);
    h += 0.04 * bump(t, 0.76, 0.08) * sin(s / 5.0 * 6.2832);
    float cart = exp(-dot(corner, corner) / 1500.0);
    h += cart * (0.55 + 0.25 * sin(length(corner) * 0.35) - 0.2 * t);
    return h;
  }
  float canvasShade(vec2 q) {
    vec2 inside = min(q, 1.0 - q) * QUAD;
    return 1.0 - 0.34 * exp(-inside.y / 9.0) * step(0.5, q.y) - 0.12 * exp(-min(inside.x, inside.y) / 5.0);
  }
  vec4 endWall(vec2 q, float night) {
    vec2 w = wallWorld(q);
    vec3 wall = RED * (0.78 + 0.44 * texture2D(tPlaster, w / 700.0).r);
    vec2 o = max(-q, q - 1.0) * QUAD; float out1 = max(o.x, o.y), ab = max(fwidth(out1), 1e-4);
    vec2 os = max(-(q - vec2(0.0, 14.0 / QUAD.y)), (q - vec2(0.0, 14.0 / QUAD.y)) - 1.0) * QUAD;
    float sh = max(os.x, os.y);
    wall *= 1.0 - 0.55 * exp(-max(sh - FW, 0.0) / 16.0) * step(FW - 2.0, out1);
    vec3 c = wall * wallLight(w);
    if (out1 > -1.0 && out1 < FW + 1.0) {
      float t = clamp(out1 / FW, 0.0, 1.0);
      bool sides = o.x > o.y;
      vec2 nOut = sides ? vec2(sign(q.x - 0.5), 0.0) : vec2(0.0, sign(q.y - 0.5));
      float s = sides ? w.y : w.x;
      vec2 cq = (q - 0.5) * QUAD;
      vec2 corner = vec2(abs(cq.x) - QUAD.x * 0.5 - FW * 0.45, abs(cq.y) - QUAD.y * 0.5 - FW * 0.45);
      vec2 mid = sides ? vec2(abs(cq.x) - QUAD.x * 0.5 - FW * 0.45, cq.y) : vec2(cq.x, abs(cq.y) - QUAD.y * 0.5 - FW * 0.45);
      vec2 cn = dot(corner, corner) < dot(mid, mid) ? corner : mid * vec2(1.0, 1.0);
      float e = 0.02, h = frameHeight(t, s, cn);
      float dt = (frameHeight(t + e, s, cn) - frameHeight(t - e, s, cn)) / (2.0 * e);
      float ds = (frameHeight(t, s + 1.0, cn) - frameHeight(t, s - 1.0, cn)) * 0.5 * FW;
      vec2 along = vec2(-nOut.y, nOut.x);
      vec3 n = normalize(vec3(-(nOut * dt + along * ds) * 0.75, 1.0));
      float noise = fbm(w / 9.0);
      vec3 L = normalize(vec3(0.0, 0.62, 0.78)), H = normalize(L + vec3(0.0, 0.0, 1.0));
      float dif = max(dot(n, L), 0.0), spec = pow(max(dot(n, H), 0.0), 38.0), env = 0.5 + 0.5 * n.y;
      float cavity = mix(0.45, 1.0, smoothstep(0.05, 0.6, h + 0.1 * noise));
      vec3 gold = GOLD * (0.35 + 0.65 * noise);
      vec3 frame = gold * (0.22 + 0.55 * dif + 0.45 * env) * cavity + mix(vec3(1.0, 0.86, 0.6), vec3(0.85, 0.92, 1.0), uNight) * spec * 1.1 * cavity;
      frame *= skyTone() * mix(1.0, 0.6, uNight);
      frame *= 1.0 - 0.4 * (1.0 - smoothstep(0.0, 0.05, t));
      c = mix(c, frame, (1.0 - smoothstep(FW - ab, FW + ab, out1)));
    }
    return vec4(c, smoothstep(-ab, ab, out1));
  }
`;
const paintUniforms = { tPainting: { value: null }, tPainting2: { value: null }, tPlaster: { value: null }, uPaint: { value: 0 }, uNight: { value: 0 }, uPicDim: { value: 0 }, uAlpha: { value: 1 }, tNoise: { value: null } };

const filmUniforms = { tA: { value: null }, tB: { value: null }, uMix: { value: 0 }, uTurn: { value: 0 }, uLive: { value: 0 }, uDevelop: { value: 0 },
  uRect: { value: new THREE.Vector4() }, uHole: { value: new THREE.Vector4(0.4994, 0.5175, 1.0536, 1.0536) } };
const FILM_SPILL = /* glsl */`
  uniform sampler2D tA, tB; uniform float uMix, uTurn, uLive, uDevelop; uniform vec4 uRect, uHole;
  vec3 frameAt(vec2 p) { p.y = mix(p.y, 1.0 - p.y, uTurn); return mix(texture2D(tA, p).rgb, texture2D(tB, p).rgb, uMix); }
  vec2 filmUv(vec2 q) { vec2 f = (vec2(q.x, 1.0 - q.y) - uRect.xy) / uRect.zw; f.y = 1.0 - f.y; return f; }
  vec3 filmBeyond(vec2 f) {
    float d = max(max(-f.x, f.x - 1.0), max(-f.y, f.y - 1.0));
    vec2 m = clamp(1.0 - abs(1.0 - abs(clamp(f, -0.99, 1.99))), 0.0, 1.0);
    float r = 0.003 + d * 0.4;
    vec3 c = frameAt(m) * 0.2 + (frameAt(m + vec2(r, r * 0.6)) + frameAt(m - vec2(r, r * 0.6)) + frameAt(m + vec2(-r * 0.6, r * 1.78)) + frameAt(m - vec2(-r * 0.6, r * 1.78))) * 0.2;
    return mix(c, vec3(dot(c, vec3(0.3, 0.45, 0.25))) * vec3(1.0, 0.94, 0.86), smoothstep(0.04, 0.5, d) * 0.55);
  }
  float spillAt(vec2 q, out vec3 rim) {
    vec2 m = (q - uHole.xy) * uHole.zw * vec2(1.7778, 1.0);
    float cloud = texture2D(tNoise, m * 0.5 + 0.37).r * 0.72 + texture2D(tNoise, m * 2.1 + 0.11).r * 0.28;
    float edge = length(m) / 2.0398 * 1.26 + cloud * 0.62 - mix(0.13, 1.13, uLive);
    float live = 1.0 - smoothstep(0.0, 0.006, edge);
    float on = smoothstep(0.0, 0.12, uLive) * (1.0 - smoothstep(${f1(DIVE.spill - 0.3)}, ${f1(DIVE.spill)}, uLive));
    rim = vec3(1.0, 0.66, 0.34) * on * 0.6 * ((0.6 * exp(-max(edge, 0.0) / 0.007) + 0.26 * exp(-max(edge, 0.0) / 0.05)) * (1.0 - live) + 0.16 * exp(min(edge, 0.0) / 0.03) * live);
    return live;
  }
`;

const pictureMaterial = new THREE.ShaderMaterial({
  uniforms: {
    ...paintUniforms, ...filmUniforms, uHung: { value: 1 },
    uCrop: { value: 1 }, uShift: { value: new THREE.Vector2() }, uReg: { value: 0 }, uRegS: { value: REG_OUT.s }, uRegT: { value: new THREE.Vector2(REG_OUT.tx, REG_OUT.ty) },
    uTexel: { value: new THREE.Vector2(1 / 1920, 1 / 1080) }, uSharp: { value: 0.55 },
    uInto: { value: 1 }, uFocus: { value: new THREE.Vector2(DIVE.focus[0], DIVE.focus[1]) },
  },
  vertexShader: WORLD_VERT,
  fragmentShader: /* glsl */`
    uniform sampler2D tPainting, tPainting2, tNoise; uniform float uCrop, uReg, uRegS, uSharp, uAlpha, uInto, uHung; uniform vec2 uRegT, uTexel, uShift, uFocus; varying vec2 vUv;
    ${NOISE}
    ${END_WALL}
    ${FILM_SPILL}
    void main() {
      vec2 uv = (vUv - 0.5) / uCrop + 0.5 + uShift;
      vec2 at = uFocus + (uv - uFocus) / uInto;
      float night = nightFront(at);
      vec3 still = mix(texture2D(tPainting, at).rgb, texture2D(tPainting2, at).rgb, night);
      vec2 top = vec2(uv.x, 1.0 - uv.y);
      vec2 size = vec2(${f1(FILM.w)}, ${f1(FILM.h)});
      vec2 fuv = mix(top, (top * size - uRegT) / uRegS / size, uReg); fuv.y = 1.0 - fuv.y;
      if (uRect.z > 0.0) fuv = filmUv(at);
      vec3 film;
      if (uRect.z > 0.0 && (min(fuv.x, fuv.y) < 0.0 || max(fuv.x, fuv.y) > 1.0)) film = filmBeyond(fuv);
      else {
        film = frameAt(fuv);
        vec3 n = frameAt(fuv + vec2(0.0, uTexel.y)), s = frameAt(fuv - vec2(0.0, uTexel.y)), e = frameAt(fuv + vec2(uTexel.x, 0.0)), w = frameAt(fuv - vec2(uTexel.x, 0.0));
        vec3 lo = min(film, min(min(n, s), min(e, w))), hi = max(film, max(max(n, s), max(e, w)));
        film = clamp(film + (film - (n + s + e + w) * 0.25) * uSharp, lo - (hi - lo) * 0.25, hi + (hi - lo) * 0.25);
      }
      float live = uLive; vec3 rim = vec3(0.0);
      if (uDevelop > 0.5 && uLive > 0.001) {
        live = spillAt(at, rim);
        still = mix(still, (still * 0.84 + 0.02) * vec3(1.0, 0.94, 0.8), 0.75 * smoothstep(0.0, 0.3, uLive));
      }
      vec3 light = picLight(wallWorld(at));
      vec3 c = still * light * (uHung > 0.5 ? canvasShade(at) : 1.0);
      if (uHung > 0.5) { vec4 wall = endWall(at, night); c = mix(c, wall.rgb, wall.a); }
      c = mix(c, film * light, live) + rim;
      gl_FragColor = vec4(c, uAlpha);
      ${OUT}
    }`,
});

const wallMaterial = new THREE.ShaderMaterial({
  uniforms: { ...paintUniforms, ...filmUniforms },
  vertexShader: WORLD_VERT,
  fragmentShader: /* glsl */`
    uniform sampler2D tNoise; uniform float uAlpha; varying vec3 vWorld;
    ${NOISE}
    ${END_WALL}
    ${FILM_SPILL}
    void main() {
      vec2 q = (vWorld.xy - vec2(${f1(ap.cx)}, ${f1(ap.cy)})) / QUAD + 0.5;
      vec4 wall = endWall(q, nightFront(q));
      vec3 c = wall.rgb;
      if (uDevelop > 0.5 && uRect.z > 0.0 && uLive > 0.001) { vec3 rim; float live = spillAt(q, rim); c = mix(c, filmBeyond(filmUv(q)) * picLight(wallWorld(q)), live) + rim; }
      gl_FragColor = vec4(c, uAlpha);
      ${OUT}
    }`,
});

const dustMaterial = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uScale: { value: 1 }, uAmount: { value: 1 }, uPrev: { value: new THREE.Matrix4() }, uRes: { value: new THREE.Vector2(1, 1) }, uShutter: { value: 1 }, uSnow: { value: 0 } },
  vertexShader: /* glsl */`
    attribute vec3 offset; attribute vec4 seed;
    uniform float uTime, uScale, uShutter, uSnow; uniform mat4 uPrev; uniform vec2 uRes;
    varying vec2 vL; varying float vA, vR, vH;
    void main() {
      vec3 p = offset;
      p.x += sin(uTime * 0.11 + seed.x * 6.28) * 26.0; p.y += sin(uTime * 0.07 + seed.y * 6.28) * 18.0 + uTime * 1.6 * (seed.z - 0.3); p.z += cos(uTime * 0.09 + seed.z * 6.28) * 30.0;
      p.y -= uSnow * uTime * (16.0 + 22.0 * seed.z); p.x += uSnow * sin(uTime * 0.5 + seed.w * 6.28) * 22.0;
      p.y = mod(p.y - ${f1(FLOOR_Y)}, ${f1(ROOM.glass - FLOOR_Y)}) + ${f1(FLOOR_Y)};
      vec4 cur = projectionMatrix * viewMatrix * vec4(p, 1.0);
      vec4 was = uPrev * vec4(p, 1.0);
      float depth = cur.w;
      float r = min(uScale * (1.2 + seed.w * 2.2) * (1.0 + 1.3 * uSnow) * 500.0 / max(60.0, depth), uScale * (4.0 + 5.0 * uSnow));
      vec2 c = cur.xy / max(cur.w, 0.001);
      vec2 d = (c - was.xy / max(was.w, 0.001)) * 0.5 * uRes * uShutter;
      if (was.w < 20.0 || cur.w < 20.0) d = vec2(0.0);
      float len = min(length(d), 0.2 * uRes.y);
      vec2 dir = len > 0.01 ? d / length(d) : vec2(1.0, 0.0);
      float h = len * 0.5;
      vec2 at = c - dir * h / (0.5 * uRes) + (dir * position.x * (h + r) + vec2(-dir.y, dir.x) * position.y * r) / (0.5 * uRes);
      gl_Position = cur.w > 20.0 ? vec4(at * cur.w, cur.z, cur.w) : vec4(2.0, 2.0, 2.0, 1.0);
      vL = vec2(position.x * (h + r), position.y * r); vH = h; vR = r;
      vA = (0.25 + 0.75 * seed.x) * smoothstep(40.0, 240.0, depth) * min(1.0, pow(5.0 / r, 1.5)) * (r / (r + 0.22 * h));
    }`,
  fragmentShader: /* glsl */`
    uniform float uAmount, uSnow; varying vec2 vL; varying float vA, vR, vH;
    void main() {
      float dist = length(vec2(max(abs(vL.x) - vH, 0.0), vL.y)) / vR;
      gl_FragColor = vec4(mix(vec3(1.0, 0.9, 0.72) * 0.3, vec3(0.8, 0.86, 0.95) * 0.75, uSnow) * smoothstep(1.0, mix(0.0, 0.45, uSnow), dist) * vA * uAmount, 1.0);
      ${OUT}
    }`,
  transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
});

const hazeMaterial = new THREE.ShaderMaterial({
  uniforms: { tNoise: { value: null }, uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uAmount: { value: 1 }, uTint: { value: new THREE.Color(1.0, 0.86, 0.66) } },
  vertexShader: /* glsl */`
    attribute float layer; varying vec3 vWorld; varying float vLayer;
    uniform vec3 uCam; uniform float uAmount;
    void main() {
      vLayer = layer; vWorld = position;
      float ahead = uCam.z - position.z;
      gl_Position = uAmount > 0.001 && ahead > 60.0 && ahead < 1000.0 ? projectionMatrix * viewMatrix * vec4(position, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
    }
  `,
  fragmentShader: /* glsl */`
    uniform sampler2D tNoise; uniform vec3 uCam, uTint; uniform float uTime, uAmount;
    varying vec3 vWorld; varying float vLayer;
    void main() {
      float ahead = uCam.z - vWorld.z;
      float near = smoothstep(60.0, 330.0, ahead) * (1.0 - smoothstep(420.0, 1000.0, ahead));
      float sheet = floor(vLayer + 0.5);
      float side = mod(sheet, 2.0) * 2.0 - 1.0;
      vec2 q = vWorld.xy / 1100.0 + sheet * vec2(0.37, 0.61) + vec2(uTime * 0.0035 * side, uTime * 0.0012);
      vec4 n1 = texture2D(tNoise, q), n2 = texture2D(tNoise, q * 2.6 + 0.31);
      float cloud = smoothstep(0.34, 0.78, n1.r * 0.68 + n2.r * 0.32);
      float a = cloud * (0.12 + 0.88 * n2.g * n2.g);
      float height = vWorld.y - ${f1(FLOOR_Y)};
      a *= 0.16 + 0.84 * exp(-height / 430.0);
      a *= smoothstep(0.0, 26.0, height);
      vec3 dir = vWorld - uCam;
      vec3 w = uCam + dir * ((${f1(-F)} - uCam.z) / min(dir.z, -0.001));
      vec2 b = abs(w.xy - vec2(${f1(ap.cx)}, ${f1(ap.cy)})) / vec2(${f1(ap.w * 0.5)}, ${f1(ap.h * 0.5)});
      a *= 1.0 - 0.9 * (1.0 - smoothstep(0.9, 1.25, max(b.x, b.y)));
      vec2 l = (w.xy - vec2(${f1(ap.cx)}, ${f1(ap.b - 60)})) / vec2(1500.0, 620.0);
      float lit = 0.22 + 0.78 * exp(-dot(l, l));
      gl_FragColor = vec4(uTint * lit * a * near * uAmount * 0.3, 1.0);
      ${OUT}
    }`,
  transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide,
});

const picture = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), pictureMaterial);
picture.frustumCulled = false;
const wallPaint = new THREE.Mesh(new THREE.PlaneGeometry(2 * ROOM.half, ROOM.cornice + 4 - ROOM.skirt), wallMaterial);
wallPaint.position.set(0, (ROOM.cornice + 4 + ROOM.skirt) / 2, -F - 7);
wallPaint.frustumCulled = false;

const DUST_HALL = 380, DUST_WAY = 460, DUST = DUST_HALL + DUST_WAY;
const dustGeo = new THREE.InstancedBufferGeometry();
{
  const p = new Float32Array(DUST * 3), s = new Float32Array(DUST * 4);
  let seedv = 7;
  const rnd = () => { seedv = (seedv * 16807) % 2147483647; return seedv / 2147483647; };
  for (let i = 0; i < DUST; i++) {
    if (i < DUST_HALL) {
      p[i * 3] = lerp(-ROOM.half + 40, ROOM.half - 40, rnd()); p[i * 3 + 1] = lerp(FLOOR_Y, ROOM.glass, rnd()); p[i * 3 + 2] = lerp(-F + 40, -500, rnd());
    } else {
      const along = lerp(-0.08, 1.25, rnd()), ang = rnd() * 6.2832, rad = 60 + 400 * Math.sqrt(rnd()), a = clamp(along);
      const rise = ap.cy * (1 - (1 - smooth(a)) * (1 - 0.52 * a));
      p[i * 3] = ap.cx * a + Math.cos(ang) * rad * 1.5; p[i * 3 + 1] = Math.max(FLOOR_Y + 6, rise + flightDrop(a, rise) + Math.sin(ang) * rad); p[i * 3 + 2] = -F * 0.68 * along;
    }
    s[i * 4] = rnd(); s[i * 4 + 1] = rnd(); s[i * 4 + 2] = rnd(); s[i * 4 + 3] = rnd();
  }
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  dustGeo.setIndex([0, 1, 2, 0, 2, 3]);
  dustGeo.setAttribute('offset', new THREE.InstancedBufferAttribute(p, 3));
  dustGeo.setAttribute('seed', new THREE.InstancedBufferAttribute(s, 4));
  dustGeo.instanceCount = DUST;
}
const dust = new THREE.Mesh(dustGeo, dustMaterial);
dust.frustumCulled = false; dust.renderOrder = 6;
const snowMaterial = dustMaterial.clone();
snowMaterial.uniforms.uSnow.value = 1; snowMaterial.uniforms.uAmount.value = 0;
const snow = new THREE.Mesh(dustGeo, snowMaterial);
snow.frustumCulled = false; snow.renderOrder = 6;

const HAZE_AT = [-1700, -1490, -1280, -1070, -860, -650, -450, -260];
const hazeGeo = new THREE.BufferGeometry();
{
  const pos = [], layer = [], idx = [];
  HAZE_AT.forEach((z, i) => {
    const x = ROOM.half, y0 = FLOOR_Y, y1 = FLOOR_Y + 1300, o = i * 4;
    pos.push(-x, y0, z, x, y0, z, x, y1, z, -x, y1, z); layer.push(i, i, i, i); idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  });
  hazeGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  hazeGeo.setAttribute('layer', new THREE.Float32BufferAttribute(layer, 1));
  hazeGeo.setIndex(idx);
}
const haze = new THREE.Mesh(hazeGeo, hazeMaterial);
haze.frustumCulled = false; haze.renderOrder = 5;

function noiseTexture(size) {
  let seedv = 20261;
  const rnd = () => { seedv = (seedv * 16807) % 2147483647; return seedv / 2147483647; };
  const layerOf = (period) => { const g = new Float32Array(period * period); for (let i = 0; i < g.length; i++) g[i] = rnd(); return { g, period }; };
  const sample = ({ g, period }, x, y) => {
    const fx = x * period, fy = y * period, ix = Math.floor(fx), iy = Math.floor(fy);
    let tx = fx - ix, ty = fy - iy; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
    const x0 = ix % period, x1 = (ix + 1) % period, y0 = (iy % period) * period, y1 = ((iy + 1) % period) * period;
    return lerp(lerp(g[y0 + x0], g[y0 + x1], tx), lerp(g[y1 + x0], g[y1 + x1], tx), ty);
  };
  const octaves = (first) => [first, first * 2, first * 4, first * 8, first * 16].map(layerOf);
  const soft = octaves(3), fine = octaves(4);
  const fbm = (set, x, y) => { let a = 0.5, v = 0; for (const o of set) { v += a * sample(o, x, y); a *= 0.5; } return v / 0.96875; };
  const data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = i / size, y = j / size, k = (j * size + i) * 4;
    data[k] = 255 * fbm(soft, x, y);
    data[k + 1] = 255 * Math.pow(1 - Math.abs(2 * fbm(fine, x, y) - 1), 2.4);
    data[k + 3] = 255;
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
hazeMaterial.uniforms.tNoise.value = paintUniforms.tNoise.value = noiseTexture(512);

const FLOAT_TYPE = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
const hall3d = buildHall(THREE, { F, FLOOR_Y, ap, floatType: FLOAT_TYPE, ...ROOM });
renderer.shadowMap.enabled = true;
scene.add(hall3d.group, wallPaint, picture, dust, snow);
const hallParts = [hall3d.group, wallPaint, dust, snow];

const QUALITY = [
  { canvas: 8.3, hall: 3.4, samples: 4, mirror: 0.5, every: 2, shade: false, bloom: true },
  { canvas: 8.3, hall: 2.7, samples: 4, mirror: 0.5, every: 2, shade: false, bloom: true },
  { canvas: 6.2, hall: 2.1, samples: 4, mirror: 0.55, every: 2, shade: false, bloom: true },
  { canvas: 4.2, hall: 1.5, samples: 4, mirror: 0.55, every: 2, shade: false, bloom: true },
  { canvas: 3.2, hall: 1.0, samples: 4, mirror: 0.55, every: 2, shade: false, bloom: true },
  { canvas: 2.4, hall: 0.62, samples: 2, mirror: 0.45, every: 3, shade: false, bloom: true },
  { canvas: 1.8, hall: 0.4, samples: 2, mirror: 0, every: 1, shade: false, bloom: false },
];
const askedLevel = new URLSearchParams(location.search).get('q');
const fixedLevel = askedLevel !== null && askedLevel !== '' && !!QUALITY[+askedLevel];
let level = fixedLevel ? +askedLevel : smallScreen ? 4 : finePointer ? 0 : 3;
const FRAME_MS = 13.5;

const post = (() => {
  const LEVELS = 5;
  const sceneRT = new THREE.WebGLRenderTarget(4, 4, { type: FLOAT_TYPE, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) });
  const plain = { type: FLOAT_TYPE, depthBuffer: false };
  const onScreen = { depthBuffer: false, colorSpace: THREE.SRGBColorSpace };
  const whole = new THREE.WebGLRenderTarget(4, 4, onScreen), alone = new THREE.WebGLRenderTarget(4, 4, onScreen);
  const down = [], up = [], shade = [new THREE.WebGLRenderTarget(4, 4, plain), new THREE.WebGLRenderTarget(4, 4, plain)];
  for (let i = 0; i < LEVELS; i++) { down.push(new THREE.WebGLRenderTarget(4, 4, plain)); if (i < LEVELS - 1) up.push(new THREE.WebGLRenderTarget(4, 4, plain)); }
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false;
  const stage = new THREE.Scene(); stage.add(quad);
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const pass = (uniforms, body) => new THREE.ShaderMaterial({ uniforms: { t: { value: null }, px: { value: new THREE.Vector2() }, ...uniforms }, vertexShader: VERT, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
      vec4 four(vec2 d) { return (texture2D(t, vUv + px * d * vec2(-1.0, -1.0)) + texture2D(t, vUv + px * d * vec2(1.0, -1.0)) + texture2D(t, vUv + px * d * vec2(-1.0, 1.0)) + texture2D(t, vUv + px * d)) * 0.25; }
      ${body}` });
  const corners = pass({ uInv: { value: camera.projectionMatrixInverse }, uProj: { value: camera.projectionMatrix } }, `
    uniform mat4 uInv, uProj;
    vec3 at(vec2 uv) { vec4 p = uInv * vec4(uv * 2.0 - 1.0, texture2D(t, uv).r * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
    void main() {
      vec3 P = at(vUv);
      vec3 a = at(vUv + vec2(px.x, 0.0)) - P, b = P - at(vUv - vec2(px.x, 0.0)), c = at(vUv + vec2(0.0, px.y)) - P, d = P - at(vUv - vec2(0.0, px.y));
      vec3 N = cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d);
      N = dot(N, N) > 1e-12 ? normalize(N) : vec3(0.0, 0.0, 1.0);
      float depth = -P.z;
      const float R = 64.0;
      vec2 rad = min(0.5 * R * vec2(uProj[0][0], uProj[1][1]) / depth, vec2(0.09));
      float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832, sum = 0.0;
      for (int i = 0; i < 14; i++) {
        float f = (float(i) + 0.5) / 14.0, th = float(i) * 2.39996 + turn;
        vec3 v = at(vUv + vec2(cos(th), sin(th)) * rad * sqrt(f)) - P;
        sum += max(0.0, dot(v, N) - 2.0 - 0.006 * depth) / (dot(v, v) + 50.0);
      }
      gl_FragColor = vec4(clamp(1.0 - sum * R * 0.2, 0.0, 1.0), depth, 0.0, 1.0);
    }`);
  const smooth2 = pass({ dir: { value: new THREE.Vector2() } }, `
    uniform vec2 dir;
    void main() {
      vec2 c = texture2D(t, vUv).rg; float sum = c.r * 0.22, w = 0.22;
      for (int i = 1; i <= 3; i++) {
        float k = i == 1 ? 0.18 : i == 2 ? 0.13 : 0.08;
        for (int s = -1; s <= 1; s += 2) { vec2 q = texture2D(t, vUv + dir * px * float(i * s) * 1.4).rg; float m = k * max(0.0, 1.0 - abs(q.g - c.g) / (0.02 * c.g + 3.0)); sum += q.r * m; w += m; }
      }
      gl_FragColor = vec4(sum / w, c.g, 0.0, 1.0);
    }`);
  const bright = pass({}, `void main() { vec4 c = four(vec2(0.5)); if (isnan(c.r + c.g + c.b + c.a)) c = vec4(0.0); c = max(c, 0.0); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(min(c.rgb * c.a * (smoothstep(0.82, 1.6, l) + 0.075), vec3(16.0)), 1.0); }`);
  const smaller = pass({}, `void main() { gl_FragColor = vec4(four(vec2(1.0)).rgb, 1.0); }`);
  const larger = pass({ tAdd: { value: null } }, `uniform sampler2D tAdd; void main() { gl_FragColor = vec4((four(vec2(1.0)) * 0.5 + four(vec2(2.0, 0.0)) * 0.25 + four(vec2(0.0, 2.0)) * 0.25).rgb + texture2D(tAdd, vUv).rgb, 1.0); }`);
  const lens = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, tBloom: { value: null }, tShade: { value: null }, uFx: { value: 1 }, uShow: { value: 0 }, uShade: { value: 1 }, uBloom: { value: 1 } }, vertexShader: VERT, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D t, tBloom, tShade; uniform float uFx, uShow, uShade, uBloom; varying vec2 vUv;
      void main() {
        vec4 s = texture2D(t, vUv); if (isnan(s.r + s.g + s.b + s.a)) s = vec4(0.0, 0.0, 0.0, 1.0); s = clamp(s, 0.0, 64.0); vec3 c = s.rgb;
        float hall = s.a * uFx;
        float shade = uShade > 0.5 ? texture2D(tShade, vUv).r : 1.0;
        c *= mix(1.0, 0.45 + 0.55 * shade, s.a);
        vec3 glow = uBloom > 0.5 ? texture2D(tBloom, vUv).rgb * 0.15 : vec3(0.0);
        c += glow * uFx;
        vec3 g = c * 1.22 / (1.0 + 0.22 * c);
        g = mix(g, g * g * (3.0 - 2.0 * g), 0.24 * step(g, vec3(1.0)));
        g = mix(vec3(dot(g, vec3(0.2126, 0.7152, 0.0722))), g, 0.95);
        c = mix(c, g, hall);
        if (uShow > 0.5 && uShow < 1.5) c = vec3(shade); else if (uShow > 1.5 && uShow < 2.5) c = glow; else if (uShow > 2.5) c = s.rgb;
        gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0 - s.a);
      }` });
  const PULL = '0.09';
  const smear = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, uRush: { value: 0 }, uAspect: { value: 1 }, uZoom: { value: 1 } }, vertexShader: VERT, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D t; uniform float uRush, uAspect, uZoom; varying vec2 vUv;
      void main() {
        vec2 d = vUv - 0.5, m = d * vec2(uAspect, 1.0) * uZoom;
        float pull = uRush * ${PULL} * smoothstep(0.42, 1.1, dot(m, m));
        vec3 sum = vec3(0.0), wsum = vec3(0.0);
        for (int i = 0; i < 8; i++) {
          float f = (float(i) + 0.5) / 8.0;
          vec3 w = vec3(0.4 + 0.9 * f, 0.85, 1.3 - 0.9 * f);
          sum += texture2D(t, vUv - d * pull * f).rgb * w; wsum += w;
        }
        gl_FragColor = vec4(sum / wsum, 1.0);
      }` });
  const streak = new THREE.WebGLRenderTarget(4, 4, onScreen);
  const streaks = (source) => {
    const u = smear.uniforms; u.uRush.value = rush; u.uAspect.value = screen.uniforms.uAspect.value; u.uZoom.value = lerp(dive.zoom, 1, dive.through);
    run2(smear, source, streak); screen.uniforms.tStreak.value = streak.texture;
  };
  const screen = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, tAlone: { value: null }, tNoise: { value: null }, uLow: { value: new THREE.Vector2() }, uDetail: { value: 0 }, uFx: { value: 1 }, uTime: { value: 0 },
      uRush: { value: 0 }, uFunnel: { value: 1 }, uOpen: { value: 1 }, uAspect: { value: 1 }, uInk: { value: new THREE.Color(0x0f0b08) }, uZoom: { value: 1 }, uWarp: { value: 0 }, uVeil: { value: 0 }, uThrough: { value: 0 }, uClock: { value: 0 }, tStreak: { value: null }, uCrisp: { value: 0 } }, vertexShader: VERT, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D t, tAlone, tNoise, tStreak; uniform vec2 uLow; uniform float uDetail, uFx, uTime, uRush, uFunnel, uOpen, uAspect, uZoom, uWarp, uVeil, uThrough, uClock, uCrisp; uniform vec3 uInk; varying vec2 vUv;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main() {
        vec2 flow = vec2(0.0);
        if (uWarp > 0.001) {
          vec2 w = (vUv - 0.5) * vec2(uAspect, 1.0);
          flow = vec2(texture2D(tNoise, w * 0.42 + vec2(uClock * 0.011, 0.13)).r, texture2D(tNoise, w * 0.42 + vec2(0.61, uClock * 0.009)).r) - 0.5;
          flow += (vec2(texture2D(tNoise, w * 1.3 + vec2(0.27, uClock * 0.017)).r, texture2D(tNoise, w * 1.3 + vec2(uClock * 0.015, 0.83)).r) - 0.5) * 0.4;
          flow *= vec2(1.0 / uAspect, 1.0) * 0.11 * uWarp;
        }
        if (uRush > 0.002 && uFunnel > 0.5) {
          vec2 m = (vUv - 0.5) * vec2(uAspect, 1.0);
          float k = 0.07 * uRush * uRush, corner = 0.25 * (uAspect * uAspect + 1.0);
          flow += (vUv - 0.5) * k * (dot(m, m) - corner) / (1.0 + k * corner);
        }
        vec2 uvIn = (vUv - 0.5 + flow) / uZoom + 0.5, uvOut = vUv + flow * 0.5;
        uvIn = 1.0 - abs(1.0 - abs(uvIn));
        vec2 uv = mix(uvIn, uvOut, uThrough);
        vec4 s = texture2D(t, uvIn);
        if (uThrough > 0.001) s = mix(s, texture2D(t, uvOut), uThrough);
        vec3 c = s.rgb;
        if (uCrisp > 0.0 && s.a < 0.996) {
          vec2 T = uLow * 2.0;
          vec3 n = texture2D(t, uv + vec2(0.0, T.y)).rgb, so = texture2D(t, uv - vec2(0.0, T.y)).rgb, ea = texture2D(t, uv + vec2(T.x, 0.0)).rgb, we = texture2D(t, uv - vec2(T.x, 0.0)).rgb;
          vec3 lo = min(c, min(min(n, so), min(ea, we))), hi = max(c, max(max(n, so), max(ea, we)));
          c = mix(c, clamp(c + (c - (n + so + ea + we) * 0.25) * uCrisp, lo, hi), 1.0 - s.a);
        }
        if (uDetail > 0.0 && s.a > 0.004) {
          vec4 p = texture2D(tAlone, uv);
          vec4 a = texture2D(tAlone, uv - uLow), b = texture2D(tAlone, uv + vec2(uLow.x, -uLow.y)), d = texture2D(tAlone, uv + vec2(-uLow.x, uLow.y)), e = texture2D(tAlone, uv + uLow);
          float inside = min(p.a, min(min(a.a, b.a), min(d.a, e.a)));
          c += (p.rgb - (a.rgb + b.rgb + d.rgb + e.rgb) * 0.25) * s.a * inside * uDetail;
        }
        if (uRush > 0.002) {
          vec2 d = uv - 0.5, m = (vUv - 0.5) * vec2(uAspect, 1.0);
          float pull = uRush * ${PULL} * smoothstep(0.42, 1.1, dot(m, m));
          vec3 sum = vec3(0.0);
          float part = uRush * 0.01 * smoothstep(0.3, 1.0, dot(m, m));
          for (int i = 0; i < 4; i++) {
            vec2 at = uv - d * pull * (float(i) + 0.5) / 32.0;
            sum += vec3(texture2D(tStreak, at - d * part).r, texture2D(tStreak, at).g, texture2D(tStreak, at + d * part).b);
          }
          c = mix(c, sum * 0.25, clamp(pull * 70.0, 0.0, 1.0));
        }
        if (uVeil > 0.001) {
          vec2 w = (vUv - 0.5) * vec2(uAspect, 1.0);
          float bank = texture2D(tNoise, w * 0.55 + vec2(uClock * 0.02, -uClock * 0.013)).r;
          float light = 0.55 + 0.45 * exp(-dot(w - vec2(0.0, 0.12), w - vec2(0.0, 0.12)) * 1.6);
          c = c * (1.0 + 0.3 * uVeil) + vec3(1.0, 0.92, 0.78) * uVeil * light * (0.13 + 0.3 * bank);
        }
        vec2 q = (vUv - 0.5) * vec2(1.0, 0.86);
        c *= 1.0 - 0.4 * uFx * smoothstep(0.3, 0.82, length(q));
        c += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * 0.018 * uFx * (0.35 + 0.65 * smoothstep(0.0, 0.25, max(c.r, c.g)));
        if (uOpen < 0.999) {
          vec2 m = (vUv - 0.5) * vec2(uAspect, 1.0);
          float cloud = texture2D(tNoise, m * 0.5 + 0.37).r * 0.72 + texture2D(tNoise, m * 2.1 + 0.11).r * 0.28;
          float e = length(m) / length(vec2(uAspect, 1.0)) * 1.26 + cloud * 0.62 - mix(0.13, 1.13, uOpen);
          c *= mix(0.5, 1.0, uOpen * uOpen);
          vec3 edge = vec3(1.0, 0.74, 0.46) * 0.42 * exp(-max(e, 0.0) / 0.011) * smoothstep(0.0, 0.25, uOpen) * (1.0 - smoothstep(0.75, 1.0, uOpen));
          c = mix(c, uInk + edge, smoothstep(0.0, 0.005, e));
        }
        gl_FragColor = vec4(max(c, 0.0), 1.0);
        ${OUT}
      }` });
  const size = new THREE.Vector2();
  const run2 = (mat, source, target) => { const w = source.isTexture ? sceneRT.width : source.width, h = source.isTexture ? sceneRT.height : source.height; mat.uniforms.t.value = source.isTexture ? source : source.texture; if (mat.uniforms.px) mat.uniforms.px.value.set(1 / w, 1 / h); quad.material = mat; renderer.setRenderTarget(target); renderer.render(stage, flat); };
  const endWall = [picture, wallPaint];
  let q = QUALITY[level], sharpen = false;
  return {
    width: 4, height: 4,
    show(v) { lens.uniforms.uShow.value = v; },
    resize(to) {
      q = to;
      renderer.getDrawingBufferSize(size);
      const k = Math.min(1, Math.sqrt(q.hall * 1e6 / (size.x * size.y)));
      const w = this.width = Math.max(2, Math.round(size.x * k)), h = this.height = Math.max(2, Math.round(size.y * k));
      sharpen = k < 0.97;
      screen.uniforms.uCrisp.value = sharpen ? Math.min(0.8, 1 / k - 1) : 0;
      if (sceneRT.samples !== q.samples) { sceneRT.samples = q.samples; sceneRT.dispose(); }
      sceneRT.setSize(w, h); whole.setSize(w, h);
      alone.setSize(size.x, size.y); streak.setSize(Math.max(2, size.x >> 1), Math.max(2, size.y >> 1));
      screen.uniforms.uAspect.value = size.x / size.y;
      screen.uniforms.uLow.value.set(0.5 / w, 0.5 / h);
      for (const rt of shade) rt.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
      for (let i = 0; i < LEVELS; i++) { const bw = Math.max(2, w >> (i + 1)), bh = Math.max(2, h >> (i + 1)); down[i].setSize(bw, bh); if (up[i]) up[i].setSize(bw, bh); }
    },
    render(fxNow, time) {
      paintUniforms.uAlpha.value = 0;
      renderer.setRenderTarget(sceneRT); renderer.render(scene, camera);
      paintUniforms.uAlpha.value = 1;
      if (q.shade) {
        run2(corners, sceneRT.depthTexture, shade[0]);
        smooth2.uniforms.dir.value.set(1, 0); run2(smooth2, shade[0], shade[1]);
        smooth2.uniforms.dir.value.set(0, 1); run2(smooth2, shade[1], shade[0]);
      }
      let acc = down[LEVELS - 1];
      if (q.bloom) {
        run2(bright, sceneRT, down[0]);
        for (let i = 1; i < LEVELS; i++) run2(smaller, down[i - 1], down[i]);
        for (let i = LEVELS - 2; i >= 0; i--) { larger.uniforms.tAdd.value = down[i].texture; run2(larger, acc, up[i]); acc = up[i]; }
      }
      const lu = lens.uniforms;
      lu.tBloom.value = acc.texture; lu.tShade.value = shade[0].texture; lu.uShade.value = q.shade ? 1 : 0; lu.uBloom.value = q.bloom ? 1 : 0; lu.uFx.value = fxNow;
      run2(lens, sceneRT, whole);
      if (sharpen) {
        const was = scene.children.map((o) => o.visible);
        for (const o of scene.children) o.visible = endWall.includes(o);
        renderer.setRenderTarget(alone); renderer.setClearAlpha(0); renderer.clear(); renderer.render(scene, camera); renderer.setClearAlpha(1);
        scene.children.forEach((o, i) => { o.visible = was[i]; });
      }
      const su = screen.uniforms;
      su.tAlone.value = alone.texture; su.tNoise.value = paintUniforms.tNoise.value; su.uDetail.value = sharpen ? 1 : 0; su.uFx.value = fxNow; su.uTime.value = time; su.uRush.value = rush; su.uFunnel.value = funnel; su.uOpen.value = opened;
      su.uZoom.value = dive.zoom; su.uWarp.value = dive.warp; su.uVeil.value = dive.veil; su.uThrough.value = dive.through; su.uClock.value = time;
      if (rush > 0) streaks(whole);
      run2(screen, whole, null);
    },
    film(time) {
      renderer.setRenderTarget(alone); renderer.setClearAlpha(0); renderer.clear(); renderer.render(scene, camera); renderer.setClearAlpha(1);
      const su = screen.uniforms;
      su.tNoise.value = paintUniforms.tNoise.value; su.uDetail.value = 0; su.uFx.value = 0; su.uTime.value = time; su.uRush.value = rush; su.uFunnel.value = funnel; su.uOpen.value = 1; const crisp = su.uCrisp.value; su.uCrisp.value = 0;
      su.uZoom.value = dive.zoom; su.uWarp.value = dive.warp; su.uVeil.value = dive.veil; su.uThrough.value = dive.through; su.uClock.value = time;
      if (rush > 0) streaks(alone);
      run2(screen, alone, null);
      su.uCrisp.value = crisp;
    },
  };
})();
let fx = 1;
let rush = 0;
let funnel = 1;
let opened = 1;
const dive = { zoom: 1, warp: 0, veil: 0, through: 0, on: false };

const decodedFrames = [];
let decodedBytes = 0;
let bitmapOptions = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
async function probeBitmaps() {
  let flipped = false;
  try {
    const c = document.createElement('canvas'); c.width = 2; c.height = 2;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 1); x.fillStyle = '#000'; x.fillRect(0, 1, 2, 1);
    const blob = await new Promise((done) => c.toBlob(done, 'image/png'));
    let bitmap;
    try { bitmap = await createImageBitmap(blob, bitmapOptions); }
    catch (e) { bitmapOptions = null; bitmap = await createImageBitmap(blob); }
    x.clearRect(0, 0, 2, 2); x.drawImage(bitmap, 0, 0);
    flipped = x.getImageData(0, 0, 1, 1).data[0] < 128;
    if (bitmap.close) bitmap.close();
  } catch (e) { bitmapOptions = null; }
  pictureMaterial.uniforms.uTurn.value = flipped ? 0 : 1;
}
const DECODED_MAX = smallScreen ? 90e6 : finePointer ? 340e6 : 200e6;
class Film {
  constructor(buffer) {
    const view = new DataView(buffer);
    this.count = view.getUint32(0, true);
    this.offsets = new Uint32Array(buffer, 4, this.count + 1);
    this.bytes = new Uint8Array(buffer);
    this.textures = new Map();
    this.pending = new Set();
  }
  get(i) { return this.textures.get(i) || null; }
  behind(i, dir = 1) { for (let d = 1; d < 40; d++) { const a = this.textures.get(i - d * dir); if (a) return a; } return null; }
  nearest(i, dir = 1) { for (let d = 1; d < 40; d++) { const a = this.textures.get(i - d * dir) || this.textures.get(i + d * dir); if (a) return a; } return null; }
  want(i, dir = 1, step = 1) {
    this.at = i; this.step = step;
    for (const k of [0, 1, 2, 3, 4, 5, 6, 7, 8, -1]) {
      const n = i + k * dir * step;
      if (n < 0 || n >= this.count || this.textures.has(n) || this.pending.has(n)) continue;
      if (this.pending.size >= 5) break;
      this.pending.add(n);
      const blob = new Blob([this.bytes.subarray(this.offsets[n], this.offsets[n + 1])], { type: 'image/webp' });
      (bitmapOptions ? createImageBitmap(blob, bitmapOptions) : createImageBitmap(blob)).then((bitmap) => {
        if (Math.abs(n - this.at) > 12 * this.step + 6) { bitmap.close(); return; }
        const t = new THREE.Texture(bitmap);
        t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.premultiplyAlpha = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
        t.userData.bytes = bitmap.width * bitmap.height * 4; t.userData.frame = n;
        this.textures.set(n, t); decodedFrames.push([this, n]); decodedBytes += t.userData.bytes;
        while (decodedBytes > DECODED_MAX && decodedFrames.length > 12) {
          const [f, old] = decodedFrames.shift(); const tx = f.textures.get(old);
          if (tx && (tx === pictureMaterial.uniforms.tA.value || tx === pictureMaterial.uniforms.tB.value)) { decodedFrames.push([f, old]); break; }
          if (tx) { decodedBytes -= tx.userData.bytes; tx.dispose(); if (tx.image && tx.image.close) tx.image.close(); f.textures.delete(old); }
        }
        dirty = true;
      }).catch(() => {}).finally(() => this.pending.delete(n));
    }
  }
}

const loader = new THREE.TextureLoader();
function loadTexture(src) {
  return loader.loadAsync(src).then((t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  });
}
const films = [];
let dirty = true;

const view = { W: 1, H: 1, F: 1, u0: 0, v0: 0, fill: 1 };
const OVERSCAN = 1.035;
let sizedFor = '';
function resize() {
  const W = canvas.clientWidth || window.innerWidth, H = canvas.clientHeight || window.innerHeight;
  const q = QUALITY[level];
  const ratio = Math.max(0.5, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(q.canvas * 1e6 / (W * H))));
  const key = `${W}x${H}@${ratio.toFixed(3)}/${level}`;
  if (key === sizedFor) return;
  sizedFor = key;
  renderer.setPixelRatio(ratio);
  renderer.setSize(W, H, false);
  const s = Math.max(W / PLATE.w, H / PLATE.h) * OVERSCAN;
  view.W = W; view.H = H; view.F = F * s;
  view.u0 = W / 2 + (EYE.px - PLATE.w / 2) * s;
  view.v0 = H / 2 + (EYE.py - PLATE.h / 2) * s;
  view.fill = Math.min(ap.w * view.F / W, ap.h * view.F / H) * 0.992;
  post.resize(q); hall3d.setMirror({ share: q.mirror, samples: q.samples }); hall3d.resize(post.width, post.height);
  const dw = post.width, dh = post.height;
  for (const m of [dustMaterial, snowMaterial]) { m.uniforms.uScale.value = dh / 900; m.uniforms.uRes.value.set(dw, dh); }
  mirrorDue = true; dirty = true;
}
function project(cx, cy, cz, u0, v0, Fs) {
  const { W, H } = view, n = 4, fa = 12000;
  camera.position.set(cx, cy, cz);
  camera.projectionMatrix.set(
    2 * Fs / W, 0, 1 - 2 * u0 / W, 0,
    0, 2 * Fs / H, 2 * v0 / H - 1, 0,
    0, 0, -(fa + n) / (fa - n), -2 * fa * n / (fa - n),
    0, 0, -1, 0);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
const fillFar = () => view.fill / 1.003;
function divePose(nearer, done) {
  const r = filmInPainting(frameMovedIn(nearer));
  return [ap.cx + (r[0] + r[2] / 2 - 0.5) * ap.w * HUNG, ap.cy + (0.5 - r[1] - r[3] / 2) * ap.h * HUNG, fillFar() / nearer * (1 + 0.004 * smooth(done))];
}

const pointer = { x: 0, y: 0, sx: 0, sy: 0, px: -100, py: -100, seen: false, onUI: false };
const cursor = $('#cursor');
if (finePointer) {
  document.documentElement.classList.add('has-cursor');
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    pointer.px = e.clientX; pointer.py = e.clientY;
    if (!pointer.seen) { pointer.seen = true; cursor.classList.add('is-on'); }
    cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    pointer.onUI = !!(e.target.closest && e.target.closest('button, a'));
    cursor.classList.toggle('is-hover', pointer.onUI);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer.seen = false; cursor.classList.remove('is-on'); });
}
const domLayers = [[$('#titles'), 9, 5], [$('#bodies'), 13, 7], [$('#centers'), 9, 5], [$('#card'), 13, 8], [$('.overlay__figure'), -18, -12], [$('.overlay__left'), 9, 5], [$('.overlay__right'), 9, 5]];

const el = (id) => document.getElementById(id);
const pos = (id, sec = 0) => moment(id, sec) / T_TOTAL;
const filmsFrom = pos('ch1'), filmsTo = pos('out'), lastFrom = pos('out', 3.2), lastTo = pos('return', 0.3);
const { CHAPTERS, CARD_RANGES, RAIL_RANGE, SCENES, AGAIN_RANGE, AGAIN_MS, HINT_AGAIN_RANGE, TOUCH_RANGES } = buildContent(pos, 1);
const inRange = (p, [a, b]) => p >= a && p < b;
const stage = el('stage'), card = el('card'), cardImg = el('cardImg'), cardCap = el('cardCap'), againBtn = el('againBtn'), hintWord = el('hintWord'), overlay = el('overlay');
const railItems = [...document.querySelectorAll('.rail__item')];
const unit = (n) => `calc(var(--u) * ${n})`;
for (const scene of SCENES) {
  if (scene.type === 'center') {
    scene.el = Object.assign(document.createElement('p'), { className: 'center', textContent: scene.text });
    if (scene.phoneWidth) scene.el.style.setProperty('--wm', `${scene.phoneWidth}px`);
    if (scene.scrim) scene.el.style.setProperty('--scrim', scene.scrim);
    el('centers').append(scene.el);
    continue;
  }
  scene.el = Object.assign(document.createElement('div'), { className: 'title' + (scene.id === 'hero' || scene.id === 'finale' ? ' title--dim' : '') });
  scene.el.innerHTML = `<p class="title__label">${scene.label}</p><p class="title__text display">${scene.title}</p>`;
  scene.bodyEl = Object.assign(document.createElement('p'), { className: 'body', innerHTML: scene.body });
  scene.bodyEl.style.width = unit(scene.width);
  if (scene.phoneWidth) scene.bodyEl.style.setProperty('--wm', `${scene.phoneWidth}px`);
  if (scene.scrim) for (const node of [scene.el, scene.bodyEl]) node.style.setProperty('--scrim', scene.scrim);
  el('titles').append(scene.el); el('bodies').append(scene.bodyEl);
}
let chapterIndex = -1, lastUI = -1;
function updateUI(p) {
  for (const scene of SCENES) {
    const on = (scene.ranges || [scene.range]).some((r) => inRange(p, r));
    scene.el.classList.toggle('is-on', on);
    if (scene.bodyEl) scene.bodyEl.classList.toggle('is-on', scene.bodyRange ? inRange(p, scene.bodyRange) : on);
  }
  stage.classList.toggle('has-rail', inRange(p, RAIL_RANGE));
  const cardOn = CARD_RANGES.some((r) => inRange(p, r));
  card.classList.toggle('is-on', cardOn); stage.classList.toggle('has-card', cardOn);
  let ci = 0;
  for (let i = CHAPTERS.length - 1; i >= 0; i--) if (p >= CHAPTERS[i].start) { ci = i; break; }
  if (ci !== chapterIndex) {
    chapterIndex = ci;
    cardImg.src = CHAPTERS[ci].thumb; cardCap.textContent = CHAPTERS[ci].cardCaption;
    railItems.forEach((item, i) => item.classList.toggle('is-current', i === ci));
  }
  railItems.forEach((item, i) => item.style.setProperty('--p', clamp((p - CHAPTERS[i].start) / (CHAPTERS[i].end - CHAPTERS[i].start)).toFixed(4)));
  againBtn.classList.toggle('is-on', inRange(p, AGAIN_RANGE));
  const word = inRange(p, HINT_AGAIN_RANGE) ? 'watch again' : 'step inside';
  if (word !== hintWord.textContent) hintWord.textContent = word;
}

let leap = false;
function scrollToProgress(p) {
  leap = true;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  window.scrollTo({ top: p * max, behavior: reducedMotion ? 'auto' : 'smooth' });
}
railItems.forEach((item, i) => item.addEventListener('click', () => {
  if (phone.matches && i === chapterIndex && stage.classList.contains('has-card')) openOverlay(CHAPTERS[i].overlay); else scrollToProgress(CHAPTERS[i].start + 0.021);
}));
el('logo').addEventListener('click', (e) => { e.preventDefault(); scrollToProgress(0); });
let glide = null;
function glideToEnd(ms) {
  if (reducedMotion) return window.scrollTo(0, 0);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const from = Math.max(window.scrollY, pos('return') * max);
  if (from > window.scrollY) { window.scrollTo(0, from); current = target = from / max; }
  glide = { from, to: max, start: performance.now(), ms };
}
function stepGlide(now) {
  if (!glide) return;
  const u = clamp((now - glide.start) / glide.ms);
  window.scrollTo(0, glide.from + (glide.to - glide.from) * (u + 0.6 * u * (1 - u)));
  if (u >= 1) glide = null;
}
['wheel', 'touchstart', 'keydown'].forEach((type) => window.addEventListener(type, () => { glide = null; leap = false; }, { passive: true }));
againBtn.addEventListener('click', () => glideToEnd(AGAIN_MS));

let entered = false;
let lastFocus = null;
function openOverlay(data) {
  el('ovYear').textContent = data.year; el('ovTitle').textContent = data.title; el('ovLabel').innerHTML = data.label.join('<br>');
  Object.assign(el('ovImg'), { src: data.image, alt: data.alt || '' });
  el('ovText').innerHTML = data.text.map((t) => `<p>${t}</p>`).join('');
  lastFocus = document.activeElement;
  overlay.hidden = false;
  document.body.classList.add('is-locked');
  stage.classList.add('is-veiled');
  requestAnimationFrame(() => overlay.classList.add('is-on'));
  el('ovClose').focus({ preventScroll: true });
}
function closeOverlay() {
  if (overlay.hidden) return;
  overlay.classList.remove('is-on');
  document.body.classList.remove('is-locked');
  stage.classList.remove('is-veiled');
  setTimeout(() => { overlay.hidden = true; }, 500);
  if (lastFocus) lastFocus.focus({ preventScroll: true });
}
card.addEventListener('click', () => openOverlay(CHAPTERS[Math.max(0, chapterIndex)].overlay));
el('ovClose').addEventListener('click', closeOverlay);
overlay.addEventListener('click', (e) => { if (e.target === overlay) closeOverlay(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeOverlay();
  if (e.key === 'Tab' && !overlay.hidden) {
    const items = [...overlay.querySelectorAll('button')], first = items[0], lastEl = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  }
});

let target = 0, current = 0, lastTime = 0, elapsed = 0, lastT = -1, lastDrawn = -1;
let hold = null;
let shownAt = { part: 'hero', frame: 0 };
const seen = new THREE.Matrix4();
let seenValid = false;
let lastFilm = null, lastP = 0, onFilm = false, heldOf = null;
const shift = new THREE.Matrix4();

function update(dt) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  target = max > 0 ? clamp(window.scrollY / max) : 0;
  if (reducedMotion) current = target;
  else {
    const was = current, ahead = (target - current) * T_TOTAL;
    const inFilms = current >= filmsFrom && current < filmsTo, inLast = current >= lastFrom && current < lastTo;
    current += (target - current) * (1 - Math.exp(-dt * (inFilms ? 2.3 : inLast ? 2.6 : 4)));
    if (leap && Math.abs(ahead) < 0.05) leap = false;
    const most = glide || leap || Math.abs(ahead) > 14 ? Infinity : inLast && ahead > 0 ? 1.6 : inFilms ? 3.4 : Infinity;
    if (Math.abs(current - was) * T_TOTAL > most * dt) current = was + Math.sign(current - was) * most * dt / T_TOTAL;
  }
  if (Math.abs(target - current) < 0.00002) current = target;
  if (current >= 0.9995 && target >= 0.9995) { glide = null; window.scrollTo(0, 0); current = target = 0; }
  if (hold) current = target = clamp(hold.t / T_TOTAL);

  const k2 = 1 - Math.exp(-dt * 3.2);
  pointer.sx += (pointer.x - pointer.sx) * k2; pointer.sy += (pointer.y - pointer.sy) * k2;

  const t = current * T_TOTAL;
  let g = SEGS[SEGS.length - 1];
  for (const x of SEGS) if (t < x.start + x.dur) { g = x; break; }
  const u = clamp((t - g.start) / g.dur);
  const jumped = Math.abs(t - lastT) > 1.2;
  const before = lastT;

  let e = 0;
  let live = 0;
  let paint = 0;
  let restore = 1;
  let picDim = 0;
  let dustAmount = 1, hazeAmount = 0.4, glow = 0, reg = 0;
  let film = null, p = 0, inFilm = false;
  let into = 1, nearer = 1, dove = 0, develop = 0, rect = null;
  let glideD = 0;

  switch (g.id) {
    case 'in': {
      const fillD = fillFar(), endD = fillD * 1.004 / DIVE.by;
      const D = glideD = lerp(F, endD, glideShare(u));
      e = clamp((F - D) / (F - fillD));
      dove = clamp((fillD - D) / (fillD - endD));
      nearer = Math.max(1, fillD / D * (1 + 0.004 * dove));
      film = films[0]; p = wakeFrame(u);
      develop = 1; rect = filmInPainting(p);
      live = sstep(DIVE.reveal[0], DIVE.reveal[1], u) + (DIVE.spill - 1) * sstep(DIVE.reveal[1] - 0.02, DIVE.spillBy, u);
      dustAmount = 1 - sstep(0.86, 1, e); hazeAmount = lerp(0.4, 1.6, sstep(0, 0.3, e)) * dustAmount;
      glow = sstep(0.6, 1, e) * 0.5;
      break;
    }
    case 'ch1': case 'ch2':
      e = 1; live = 1; inFilm = true; paint = g.id === 'ch1' ? 0 : 1;
      film = films[g.film]; p = frameAt(g, t - g.start);
      if (p > g.to - 36 && films[g.film + 1]) films[g.film + 1].want(SEGS.find((x) => x.film === g.film + 1).from, 1);
      if (p < g.from + 36 && g.film > 0) films[g.film - 1].want(SEGS.find((x) => x.film === g.film - 1).to - 1, -1);
      break;
    case 'out':
      e = 1 - run(u, PULL_OUT * g.dur * (view.fill + WINDOW_DEPTH) / (F - view.fill), 0);
      film = films[1]; p = CH2_END; reg = 1;
      live = 1 - sstep(SWAP_OUT[0], SWAP_OUT[1], u);
      paint = 1; restore = 0; picDim = sstep(0.3, 0.9, u); dustAmount = 0.6 * sstep(0.04, 0.3, u); hazeAmount = 0.5 * sstep(0.04, 0.3, u);
      break;
    case 'finale':
      paint = 1; restore = 0; picDim = 1; dustAmount = 0.6; hazeAmount = 0.5;
      break;
    case 'return':
      paint = 1 - sstep(0, 0.5, u); restore = sstep(0.14, 0.86, u); picDim = 1 - restore;
      dustAmount = lerp(0.6, 1, u); hazeAmount = lerp(0.5, 0.4, u); glow = Math.sin(Math.PI * clamp(u / 0.75)) * 0.3;
      break;
  }

  const lens = g.id === 'in' ? 1 : 1 + LENS * sstep(0.05, 0.95, e);
  const hung = !inFilm;
  const dist = g.id === 'in' && !reducedMotion ? glideD : hung ? lerp(F, view.fill * (g.id === 'out' ? HUNG : 1) / 1.003, e) / lens : (lerp(F, view.fill, e) + WINDOW_DEPTH) / lens - WINDOW_DEPTH;
  const Fv = view.F / lens;

  const uA0 = view.u0 + view.F * ap.cx / F, vA0 = view.v0 - view.F * ap.cy / F;
  const along = smooth(e);
  const uT = lerp(uA0, view.W / 2, along), vT = lerp(vA0, view.H / 2, along);

  const free = finePointer && !reducedMotion ? Math.pow(1 - e, 3) : 0;
  const ox = (pointer.sx * 120 + Math.sin(elapsed * 0.21) * 14) * free;
  const oy = (-pointer.sy * 52 + Math.sin(elapsed * 0.17 + 1.3) * 8) * free;
  const KEEP = 0.86;
  let cx, cy, cz, pv = view.v0;
  let shiftU = null, shiftV = null;
  if (g.id === 'in' && reducedMotion) into = nearer;
  if (g.id === 'in' && !reducedMotion) {
    if (nearer > 1) {
      [cx, cy] = divePose(nearer, dove); cz = -F + dist;
      camera.rotation.set(0, 0, 0); shiftU = view.W / 2; shiftV = view.H / 2;
    } else {
      const f = e, fillD = fillFar();
      const [ex, ey] = divePose(1, 0), [, ny, nf] = divePose(1.01, 0);
      const climbSlope = (ny - ey) / (fillD - nf) * (F - fillD) * (1 - GLIDE.lowAt) / (ey - GLIDE.low);
      const y = f < GLIDE.lowAt ? GLIDE.low * hermite(f / GLIDE.lowAt, 0, 0) : GLIDE.low + (ey - GLIDE.low) * hermite((f - GLIDE.lowAt) / (1 - GLIDE.lowAt), 0, climbSlope);
      cx = ex * smooth(f) + ox; cy = y + oy; cz = -F + dist;
      const look = sstep(0, 0.3, f), toWall = Math.max(1, dist);
      camera.rotation.set(look * Math.atan2(ap.cy - cy, toWall), look * Math.atan2(cx - ap.cx, toWall), 0);
      shiftU = lerp(view.u0 + KEEP * ox * Fv / toWall, view.W / 2, look); shiftV = lerp(view.v0 - KEEP * oy * Fv / toWall, view.H / 2, look);
    }
  } else {
    const line = ap.cy - (view.v0 - vT) * dist / Fv;
    const drop = !reducedMotion ? flightDrop(e, line) : 0;
    cx = ap.cx - (uT - view.u0) * dist / Fv + ox;
    cy = line + oy + drop;
    cz = -(F - dist);
    camera.rotation.set(-FLIGHT.tilt * Math.atan(drop / dist), 0, 0);
  }
  project(cx, cy, cz, shiftU ?? view.u0 + KEEP * ox * Fv / Math.max(1, F + cz), shiftV ?? pv - KEEP * oy * Fv / Math.max(1, F + cz), Fv);
  hazeMaterial.uniforms.uCam.value.set(cx, cy, cz);

  const full = (view.fill + WINDOW_DEPTH) / view.fill * 1.003;
  let slide = 0;
  if (inFilm && view.H > view.W && FOCUS[g.id]) {
    const keys = FOCUS[g.id];
    let focus = keys[keys.length - 1][1];
    if (p <= keys[0][0]) focus = keys[0][1];
    else for (let i = 1; i < keys.length; i++) if (p < keys[i][0]) { focus = lerp(keys[i - 1][1], keys[i][1], sstep(keys[i - 1][0], keys[i][0], p)); break; }
    const spare = Math.max(0, (ap.w * full - view.W * (dist + WINDOW_DEPTH) / Fv) / 2);
    slide = clamp((0.5 - focus) * ap.w * full, -spare, spare);
  }
  const pu = pictureMaterial.uniforms;
  if (hung) {
    picture.position.set(ap.cx, ap.cy, -F - 6);
    picture.scale.set(ap.w * HUNG, ap.h * HUNG, 1);
  } else {
    picture.position.set(ap.cx + (ap.cx - (cx - ox)) * WINDOW_DEPTH / dist + slide, ap.cy + (ap.cy - (cy - oy)) * WINDOW_DEPTH / dist, -F - WINDOW_DEPTH);
    picture.scale.set(ap.w * full, ap.h * full, 1);
  }
  pu.uCrop.value = 1; pu.uShift.value.set(0, 0); pu.uHung.value = hung ? 1 : 0;
  paintUniforms.uPaint.value = paint; paintUniforms.uNight.value = 1 - restore; paintUniforms.uPicDim.value = hung ? picDim : 0;
  if (film) {
    p = clamp(p, 0, film.count - 1.001);
    const i = Math.floor(p);
    const dir = t >= lastT ? 1 : -1;
    const pace = film === lastFilm ? Math.abs(p - lastP) : 0;
    lastFilm = film; lastP = p;
    film.want(i, dir, pace > 1.5 ? Math.min(4, Math.round(pace)) : 1);
    const exact = film.get(i);
    let A = exact || film.behind(i, dir);
    if (!A && onFilm && heldOf === film) A = pu.tA.value;
    if (!A) A = film.nearest(i, dir);
    const B = exact && pace <= 0.75 ? film.get(i + 1) || A : A;
    if (A) {
      pu.tA.value = A; pu.tB.value = B; pu.uMix.value = B === A ? 0 : p - i; pu.uTexel.value.set(1 / A.image.width, 1 / A.image.height); onFilm = true; heldOf = film;
      if (rect) rect = filmInPainting((A.userData.frame ?? i) + pu.uMix.value);
    }
    pu.uLive.value = A || onFilm ? live : 0;
    pu.uReg.value = reg; pu.uRegS.value = REG_OUT.s; pu.uRegT.value.set(REG_OUT.tx, REG_OUT.ty);
  } else {
    pu.uLive.value = 0; onFilm = false;
  }
  pu.uInto.value = into; pu.uDevelop.value = develop;
  if (rect) pu.uRect.value.set(rect[0], rect[1], rect[2], rect[3]); else pu.uRect.value.set(0, 0, 0, 0);
  lastT = t; shownAt = { part: g.id, frame: p };
  Sound.update(t);

  dustMaterial.uniforms.uTime.value = elapsed; dustMaterial.uniforms.uAmount.value = dustAmount * restore;
  snowMaterial.uniforms.uTime.value = elapsed; snowMaterial.uniforms.uAmount.value = (1 - restore) * (hung ? 1 : 0);
  if (!seenValid || jumped) { seen.multiplyMatrices(camera.projectionMatrix, shift.makeTranslation(-cx, -cy, -cz)); seenValid = true; }
  for (const m of [dustMaterial, snowMaterial]) { m.uniforms.uPrev.value.copy(seen); m.uniforms.uShutter.value = clamp((1 / 28) / Math.max(dt, 0.004), 0.5, 4); }
  hazeMaterial.uniforms.uTime.value = elapsed; hazeMaterial.uniforms.uAmount.value = hazeAmount;
  hazeMaterial.uniforms.uTint.value.setRGB(lerp(0.62, 1.0, restore), lerp(0.7, 0.86, restore), lerp(0.86, 0.66, restore));
  hall3d.setState(glow, restore, elapsed);
  fx = 1 - sstep(0.62, 0.96, e);
  let close = 0;
  if (g.id === 'in') close = sstep(0.8, 0.99, u);
  else if (g.id === 'out') close = sstep(0.6, 0.99, e);
  else if (g.id === 'ch1') close = 1 - sstep(0, 30, p - FILM_AT_PORTAL);
  else if (g.id === 'ch2') close = sstep(CH2_END - 18, CH2_END, p);
  const moving = hold ? 1 : jumped ? 0 : clamp(Math.abs(t - before) / Math.max(dt, 0.004) / 0.45);
  const rushGoal = !reducedMotion ? close * moving : 0;
  rush = hold ? rushGoal : rush + (rushGoal - rush) * (1 - Math.exp(-dt * 8));
  if (rush < 0.001) rush = 0;
  dive.zoom = 1; dive.through = 0; dive.warp = 0; dive.veil = 0;
  if (!reducedMotion && !plainHall && (g.id === 'in' || g.id === 'ch1')) {
    const since = g.id === 'ch1' ? p - FILM_AT_PORTAL : 0;
    dive.veil = 0.12 * (g.id === 'in' ? sstep(DIVE.wake, 1, u) : 1 - sstep(0, 24, since));
  }
  dive.on = dive.veil > 0.001;
  funnel = g.id === 'in' || g.id === 'ch1' ? 0 : 1;
  for (const part of hallParts) part.visible = !inFilm;
  if (inFilm !== stage.classList.contains('is-film')) stage.classList.toggle('is-film', inFilm);

  if (current !== lastUI) { updateUI(current); lastUI = current; }
  const dw = Math.max(1, F + cz), sx = view.u0 + KEEP * ox * Fv / dw, sy = pv - KEEP * oy * Fv / dw, k3 = Fv / dw;
  const overPainting = entered && pointer.seen && !pointer.onUI && overlay.hidden && TOUCH_RANGES.some((r) => inRange(current, r))
    && pointer.px > sx + (ap.l - cx) * k3 && pointer.px < sx + (ap.r - cx) * k3 && pointer.py > sy - (ap.t - cy) * k3 && pointer.py < sy - (ap.b - cy) * k3;
  if (overPainting !== cursor.classList.contains('is-touch')) cursor.classList.toggle('is-touch', overPainting);
  if (finePointer && !reducedMotion) for (const [layer, ax, ay] of domLayers) layer.style.translate = `${(pointer.sx * ax).toFixed(2)}px ${(pointer.sy * ay).toFixed(2)}px`;

  return inFilm;
}

let warmed = 0, drawn = 0, mirrorDue = true;
let plainHall = false;
const mirrorHide = [dust, snow];
function drawHall() {
  const q = QUALITY[level];
  if (q.mirror > 0 && (mirrorDue || hold || drawn % q.every === 0)) { hall3d.reflect(renderer, scene, camera, mirrorHide); mirrorDue = false; }
  if (plainHall) { renderer.setRenderTarget(null); renderer.render(scene, camera); } else post.render(fx, elapsed);
  drawn++;
}

const tune = { done: fixedLevel, settle: 2, checked: false, ms: 0 };
const onePoint = new Uint8Array(4);
function calibrate() {
  if (tune.settle > 0) { drawHall(); tune.settle--; return; }
  const gl = renderer.getContext(), from = performance.now(), N = 6, last = QUALITY.length - 1;
  for (let i = 0; i < N; i++) drawHall();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, onePoint);
  tune.ms = (performance.now() - from) / N;
  if (tune.ms > FRAME_MS && level < last) {
    level = tune.ms > FRAME_MS * 6 ? last : Math.min(last, level + (tune.ms > FRAME_MS * 2.2 ? 2 : 1));
    resize(); tune.settle = 2; return;
  }
  tune.done = true;
}
function looksRight() {
  const gl = renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, cell = new Uint8Array(64);
  const look = () => {
    const out = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
      gl.readPixels(Math.floor(W * (i + 0.5) / 5) - 2, Math.floor(H * (j + 0.5) / 3) - 2, 4, 4, gl.RGBA, gl.UNSIGNED_BYTE, cell);
      let sum = 0; for (let k = 0; k < 64; k += 4) sum += cell[k] + cell[k + 1] + cell[k + 2];
      out.push(sum / 48);
    }
    return out;
  };
  renderer.setRenderTarget(null); renderer.render(scene, camera); const direct = look();
  mirrorDue = true; drawHall(); const through = look();
  let lit = 0, lost = 0;
  for (let i = 0; i < 15; i++) if (direct[i] > 14) { lit++; if (through[i] < direct[i] * 0.12) lost++; }
  return lit < 3 || lost < 3;
}
const pace = { rest: [], limit: 25, n: 0, slow: 0, skip: 30 };
const OPEN_MS = 1900, OPEN_AFTER = 260;
let opening = 0;

function frame(now) {
  const took = now - lastTime;
  if (!entered && !hold && warmed >= 2) {
    lastTime = now;
    if (!tune.done) calibrate();
    else if (!tune.checked) { tune.checked = true; if (!looksRight()) { plainHall = true; console.warn('Liberty: the lens is off on this GPU, the room is drawn plainly.'); } dirty = true; }
    else if (took > 2 && took < 60) {
      pace.rest.push(took); if (pace.rest.length > 40) pace.rest.shift();
      if (pace.rest.length >= 10) pace.limit = Math.max(25, 1.6 * [...pace.rest].sort((a, b) => a - b)[pace.rest.length >> 1]);
    }
    return;
  }
  let dt = Math.min(0.1, took / 1000 || 0);
  lastTime = now; elapsed += dt;
  if (hold) { dt = hold.dt; elapsed = hold.time; }
  stepGlide(performance.now());
  const still = update(dt);
  if (opening) {
    const a = clamp((performance.now() - opening) / OPEN_MS);
    opened = a < 0.5 ? 2 * a * a : 1 - Math.pow(-2 * a + 2, 2) / 2;
    if (a >= 1) { opening = 0; opened = 1; }
  }
  if (!still && !hold && entered && !fixedLevel && !document.hidden && took < 250) {
    if (pace.skip > 0) pace.skip--; else { pace.n++; if (took > pace.limit) pace.slow++; }
    if (pace.n >= 90) {
      if (pace.slow > 30 && level < QUALITY.length - 1) { level++; resize(); pace.skip = 30; }
      pace.n = pace.slow = 0;
    }
  }
  if (!still || dirty || current !== lastDrawn || rush > 0 || dive.on) {
    if (!still) drawHall();
    else if ((rush > 0 || dive.on) && !plainHall) post.film(elapsed);
    else { renderer.setRenderTarget(null); renderer.render(scene, camera); }
    dirty = false; lastDrawn = current; warmed++;
    seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  }
}

canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
canvas.addEventListener('webglcontextrestored', () => {
  if (sizedFor) { hall3d.renew(renderer, scene); update(0); }
  mirrorDue = true; dirty = true;
});

const at = moment;
const SOUND_MASTER = 0.7;
const SOUND_TRACKS = [
  { src: 'assets/audio/noon.m4a', points: [[0, 0.6], [at('in', 3), 0.6], [at('in', 8.5), 0.15], [at('ch1', 3), 0], [at('return', 1.5), 0], [at('return', 5.2), 0.6], [T_TOTAL, 0.6]] },
  { src: 'assets/audio/storm.m4a', points: [[0, 0], [at('in', 6), 0], [at('ch1', 2), 0.9], [at('ch2', 8), 0.9], [at('out', 2.5), 0], [T_TOTAL, 0]] },
  { src: 'assets/audio/night.m4a', points: [[0, 0], [at('ch2', 8), 0], [at('out', 3), 0.85], [at('return', 1.5), 0.85], [at('return', 5.0), 0], [T_TOTAL, 0]] },
];
const Sound = (() => {
  let on = true, ctx = null, master = null;
  const tracks = SOUND_TRACKS.map((tr) => ({ ...tr, gain: null }));
  const buttons = [...document.querySelectorAll('[data-sound-toggle]')];
  const show = () => buttons.forEach((b) => { b.setAttribute('aria-pressed', String(on)); b.querySelector('[data-sound-label]').textContent = `Sound [${on ? 'on' : 'off'}]`; });
  buttons.forEach((b) => b.addEventListener('click', () => { on = !on; show(); if (master) master.gain.setTargetAtTime(on ? SOUND_MASTER : 0, ctx.currentTime, 0.25); }));
  show();
  function levelAt(points, tt) {
    if (tt <= points[0][0]) return points[0][1];
    for (let i = 1; i < points.length; i++) {
      const [x1, y1] = points[i];
      if (tt <= x1) { const [x0, y0] = points[i - 1]; return y0 + (y1 - y0) * ((tt - x0) / (x1 - x0 || 1)); }
    }
    return points[points.length - 1][1];
  }
  async function load(track) {
    try {
      const res = await fetch(track.src);
      if (!res.ok) return;
      const source = ctx.createBufferSource();
      source.buffer = await ctx.decodeAudioData(await res.arrayBuffer());
      source.loop = true;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      source.connect(gain).connect(master);
      source.start();
      track.gain = gain;
    } catch (e) { /* a missing or undecodable track is simply silent */ }
  }
  return {
    start() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (ctx || !AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = on ? SOUND_MASTER : 0;
      master.connect(ctx.destination);
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      tracks.forEach(load);
    },
    update(tt) { if (ctx) for (const tr of tracks) if (tr.gain) tr.gain.gain.setTargetAtTime(clamp(levelAt(tr.points, tt)), ctx.currentTime, 0.2); },
  };
})();

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
const pre = el('preloader'), preCount = el('preCount'), preStatus = el('preStatus');
const arrived = [];
function track(promise) { const k = arrived.push(0) - 1; return promise.then((v) => { arrived[k] = 1; return v; }); }
function bin(src) {
  const k = arrived.push(0) - 1;
  return fetch(src, { cache: 'no-cache' }).then(async (res) => {
    const size = Number(res.headers.get('content-length')) || 0;
    if (!res.body || !size) { const b = await res.arrayBuffer(); arrived[k] = 1; return b; }
    const reader = res.body.getReader(), chunks = []; let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; arrived[k] = Math.min(0.99, got / size); }
    const data = new Uint8Array(got); let o = 0;
    for (const c of chunks) { data.set(c, o); o += c.length; }
    arrived[k] = 1;
    return data.buffer;
  });
}
let sceneReady = false, shown = 0;
const PRELOAD_MIN_MS = 4200, preStart = performance.now();
function tickPreloader(now) {
  const actual = arrived.reduce((a, b) => a + b, 0) / arrived.length * 100;
  const u = clamp((now - preStart) / PRELOAD_MIN_MS);
  const goal = Math.min(actual, (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2) * 100);
  shown += (goal - shown) * 0.07;
  if (goal >= 100 && shown > 99.6) shown = 100;
  const n = Math.floor(shown);
  preCount.textContent = String(n).padStart(3, '0');
  preStatus.textContent = n < 34 ? 'Rising' : n < 90 ? 'Marching' : 'Crossing';
  pre.style.setProperty('--load', shown.toFixed(2));
  if (shown >= 100 && sceneReady) return preloaderReady();
  requestAnimationFrame(tickPreloader);
}
function preloaderReady() {
  pre.classList.add('is-full');
  setTimeout(() => {
    el('preEnter').hidden = false; el('preHint').hidden = false;
    const fr = el('preFrame'), r = el('enterBtn').getBoundingClientRect();
    fr.style.left = `${r.left + r.width / 2}px`; fr.style.top = `${r.top + r.height / 2}px`;
    fr.style.width = `${r.width}px`; fr.style.height = `${r.height}px`;
    pre.classList.add('is-morph');
    setTimeout(() => pre.classList.add('is-ready'), reducedMotion ? 0 : 1300);
  }, 1700);
}
el('enterBtn').addEventListener('click', () => {
  window.scrollTo(0, 0);
  if (!plainHall && !reducedMotion) {
    opened = 0; opening = performance.now() + OPEN_AFTER;
    update(0); drawHall();
    pre.classList.add('is-dissolve');
  }
  pre.classList.add('is-done');
  document.body.classList.remove('is-loading');
  entered = true;
  Sound.start();
});
requestAnimationFrame(tickPreloader);

Promise.all([
  track(loadTexture('assets/hall/painting.webp')),
  track(loadTexture('assets/hall/painting-night.webp')),
  ...['ch1', 'ch2'].map((name) => bin(`assets/film/${name}-${smallScreen ? '720' : 'hd'}.bin`)),
  probeBitmaps(),
  ...['floor', 'marble', 'plaster', 'side-left', 'side-right'].map((name) => track(loadTexture(`assets/hall/${name}.webp`))),
]).then(async ([painting, painting2, ch1, ch2, , floor, marble, plaster, sideLeft, sideRight]) => {
  paintUniforms.tPainting.value = painting; paintUniforms.tPainting2.value = painting2; paintUniforms.tPlaster.value = plaster;
  const pu = pictureMaterial.uniforms;
  pu.tA.value = painting; pu.tB.value = painting;
  for (const buffer of [ch1, ch2]) films.push(new Film(buffer));
  films[0].want(0, 1);
  resize();
  window.addEventListener('resize', resize);
  hall3d.setAssets({ floor, marble, plaster, sideLeft, sideRight });
  plaster.wrapS = plaster.wrapT = THREE.RepeatWrapping;
  update(0);
  hall3d.bakeEnv(renderer, scene);
  await renderer.compileAsync(scene, camera);
  renderer.setAnimationLoop(frame);
  sceneReady = true;
  window.__hero3d = { renderer, scene, camera, post, view, T_TOTAL, SEGS, pose(tt, time, dt = 1 / 30) { hold = tt == null ? null : { t: tt, time, dt }; dirty = true; },
    get quality() { return { level, fixed: fixedLevel, timed: +tune.ms.toFixed(2), settled: tune.done, plain: plainHall, missedAbove: +pace.limit.toFixed(1), screen: [renderer.domElement.width, renderer.domElement.height], hall: [post.width, post.height] }; },
    get shown() { return shownAt; },
    setLevel(n) { level = Math.max(0, Math.min(QUALITY.length - 1, n)); resize(); }, drawHall,
    open(v) { opening = 0; opened = v; } };
}).catch((err) => {
  console.error(err);
  preStatus.textContent = 'Could not load';
});
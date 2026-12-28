// The toy school: everything you see in 3D, modelled on the academy's Edison building. app.js tells it which chapter and what time it is.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const C = { ink: '#0d2f5e', red: '#d8232f', green: '#2f9e44', grass: '#7cc957', yellow: '#ffcf33', blue: '#1fa7e8', royal: '#1f55c8', sky: '#a9dcf7', orange: '#ff9440', white: '#fffdf7', wood: '#dfae74', tan: '#efd2a3', stucco: '#e6cfac', stucco2: '#c79f77', bronze: '#735248', dark: '#3a2c2a', grey: '#5d666c', top: '#d3cfd4', lime: '#83c95a', pink: '#ff7fa6', purple: '#7a5cc4', maroon: '#7d2136', cream: '#f3e9d2', pine: '#1d5b45', gold: '#f1c742' };
const SKIN = ['#e6b48a', '#d29a6a', '#b87848', '#8f5c36', '#5f3a22', '#f3cba6'], HAIR = '#1b130f';
const rnd = (s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 1) >>> 0) / 4294967296)(77);
const pick = a => a[Math.floor(rnd() * a.length)];
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = t => t * t * (3 - 2 * t);

/* ---------- geometry with the colour baked in, so the whole school is one draw ---------- */
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler();
function tint(geo, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.morphAttributes = {}; g.clearGroups();
  g.applyMatrix4(M4.compose(new THREE.Vector3(...p), Q.setFromEuler(E3.set(...r)), new THREE.Vector3(...s)));
  const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const box = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n);
const ball = (r, n = 18) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0 });
const mesh = parts => { const m = new THREE.Mesh(mergeGeometries(parts), paint); m.castShadow = m.receiveShadow = true; return m; };

export async function createWorld(canvas, { mobile, calm, onTap, onSun }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.5, 240);
  const hemi = new THREE.HemisphereLight('#ffffff', '#e6e6cf', 1.9); scene.add(hemi);
  const sunL = new THREE.DirectionalLight('#fff3dc', 2.4); sunL.castShadow = true;
  sunL.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sunL.shadow.camera, { left: -16, right: 16, top: 16, bottom: -14, near: 1, far: 70 }); sunL.shadow.bias = -0.0006; sunL.shadow.normalBias = 0.05; sunL.shadow.radius = 5;
  scene.add(sunL, sunL.target);
  const fill = new THREE.DirectionalLight('#ffffff', 0.75); fill.position.set(2, 5, 20); scene.add(fill);
  const lamps = [[-2.5, 1.95, 2.2], [2.5, 1.95, 2.2], [-2.5, 4.5, -1.2], [2.5, 4.5, -1.2]].map(p => { const l = new THREE.PointLight('#ffd08a', 0, 9, 1.4); l.position.set(...p); scene.add(l); return l; });

  /* ---------- helpers ---------- */
  const S = [], GL = [];
  let gm = null; const put = (g, c, p, r, s) => { const t = tint(g, c, p, r, s); if (gm) t.applyMatrix4(gm); S.push(t); };
  const at = (x, y, z, ry, fn) => { gm = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z); fn(); gm = null; };
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const picture = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const badge = await picture('img/badge.png');
  // a painted surface: draw() works in metres, from the top left corner
  const panel = (w, h, p, r, draw, k = 170) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: 0.75, map: tex(Math.round(w * k), Math.round(h * k), x => { x.scale(k, k); draw(x, w, h); }) })); m.position.set(...p); m.rotation.set(...r); m.receiveShadow = true; scene.add(m); return m; };
  const rect = (x, c, a, b, w, h, r = 0) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }, dot = (x, c, a, b, r, ry = r) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, r, ry, 0, 0, 7); x.fill(); };
  const text = (x, t, c, a, b, size, font = '700') => { x.fillStyle = c; x.font = `${font} ${size * 100}px Grandstander`; x.save(); x.translate(a, b); x.scale(0.01, 0.01); x.fillText(t, 0, 0); x.restore(); };

  /* ---------- the school: flat roof, tan stucco, two rooms in front and two up a level behind ---------- */
  const Y0 = 0.15, Y1 = 2.25;
  put(cyl(15.5, 15.1, 0.9, 72), C.grass, [0, -0.45, 0]); put(cyl(15.15, 13.6, 0.8, 72), '#c98f52', [0, -1.25, 0]); put(cyl(13.6, 9, 1.2, 72), '#a87240', [0, -2.2, 0]);
  // Oak Tree Road, the sidewalk and the parking lot
  put(box(26.4, 0.06, 2.7, 0.03), C.grey, [0, 0.02, 8.7]); for (let x = -12; x <= 12; x += 1.7) put(box(0.85, 0.03, 0.1, 0.01), C.gold, [x, 0.06, 8.7]);
  put(box(16.2, 0.06, 3.3, 0.02), '#6f787d', [-1.6, 0.015, 5.55]); for (let x = -9; x <= 6; x += 1.5) put(box(0.07, 0.02, 1.5, 0.01), C.cream, [x, 0.055, 4.85]);
  put(box(16.2, 0.1, 0.4, 0.03), '#d9d3c7', [-1.6, 0.03, 3.86]);
  // ground floor and the raised back rooms
  put(box(10.5, 0.15, 4.05, 0.03), C.stucco2, [0, 0.075, 1.65]); put(box(10.5, Y1, 4, 0.03), C.stucco2, [0, Y1 / 2, -2.36]);
  for (const s of [-1, 1]) { put(box(0.18, 2.1, 4.05, 0.04), C.stucco, [s * 5.17, 1.05, 1.65]); put(box(0.18, 5.05, 4.05, 0.04), C.stucco, [s * 5.17, 2.52, -2.36]); put(box(0.2, 0.75, 8.1, 0.03), C.stucco2, [s * 5.18, 0.37, -0.36]); }
  put(box(0.12, 1.55, 3.95, 0.04), C.white, [0, 0.8, 1.62]); put(box(0.12, 2.3, 3.9, 0.04), C.white, [0, Y1 + 1.15, -2.36]); put(box(10.5, 2.8, 0.14, 0.03), C.stucco, [0, Y1 + 1.4, -4.36]);
  for (const s of [-1, 1]) for (const [y, z, h, c] of [[Y0, 1.65, 1.9, s < 0 ? '#f0c676' : C.gold], [Y1, -2.36, 2.7, s < 0 ? '#f7d356' : C.tan]]) put(box(0.03, h, 3.9, 0.01), c, [s * 5.06, y + h / 2, z]);
  // bronze framed canopy, parapet and flat roof
  put(box(10.8, 0.14, 1.9, 0.03), C.stucco2, [0, 5.1, -3.5]); const slope = Math.atan2(1, 1.45);
  put(box(10.7, 0.08, 1.8, 0.02), C.bronze, [0, 5.62, -3.2], [slope, 0, 0]); for (let i = 0; i <= 12; i++) put(box(0.07, 0.13, 1.84, 0.02), C.dark, [-5.3 + i * 0.883, 5.64, -3.18], [slope, 0, 0]);
  for (const [y, z] of [[5.16, -2.48], [5.66, -3.17], [6.14, -3.9]]) put(box(10.75, 0.1, 0.1, 0.02), C.dark, [0, y, z]);
  put(box(10.8, 2.5, 0.55, 0.04), C.stucco, [0, 6.2, -4.2]); put(box(11, 0.14, 0.7, 0.03), C.stucco2, [0, 7.46, -4.2]);
  // entrance wing: dotted glass doors, red awning, white-railed ramp
  put(box(3.5, 3.9, 3.6, 0.05), C.stucco, [-7.1, 1.95, 0.05]); put(box(3.6, 0.7, 3.7, 0.04), C.stucco2, [-7.1, 0.35, 0.05]); put(box(3.66, 0.14, 3.76, 0.03), C.stucco2, [-7.1, 3.94, 0.05]); put(box(2.7, 3.4, 0.08, 0.02), C.stucco2, [-7.1, 1.75, 1.86]);
  put(box(2.3, 0.09, 0.85, 0.02), C.red, [-7.1, 2.34, 2.2], [0.5, 0, 0]); put(box(2.3, 0.2, 0.05, 0.02), '#b81a25', [-7.1, 2.06, 2.57]);
  put(box(1.72, 1.86, 0.07, 0.02), C.dark, [-7.1, 1.18, 1.9]);
  put(box(3.2, 0.24, 1.15, 0.03), '#cfc9bd', [-7.1, 0.12, 2.5]); put(box(2.3, 0.1, 1.05, 0.02), '#cfc9bd', [-9.75, 0.13, 2.5], [0, 0, 0.09]);
  for (let i = 0; i <= 14; i++) { const x = -10.7 + i * 0.27; put(cyl(0.022, 0.022, 0.62, 6), C.white, [x, 0.55 - Math.max(0, -8.7 - x) * 0.09, 3.02]); } for (const y of [0.36, 0.86]) { put(box(2, 0.05, 0.05, 0.02), C.white, [-7.9, y, 3.02]); put(box(2, 0.05, 0.05, 0.02), C.white, [-9.75, y - 0.09, 3.02], [0, 0, 0.09]); }

  // chairs and tables like the real ones: green, red or blue shells, grey tops with a coloured edge
  const chair = (c, x, y, z, ry = 0, s = 1) => at(x, y, z, ry, () => { put(box(0.36 * s, 0.05, 0.34 * s, 0.02), c, [0, 0.3 * s, 0]); put(box(0.36 * s, 0.32 * s, 0.05, 0.03), c, [0, 0.52 * s, -0.17 * s], [-0.12, 0, 0]); for (const a of [-1, 1]) for (const b of [-1, 1]) put(cyl(0.016, 0.016, 0.3 * s, 6), '#8a8f94', [a * 0.14 * s, 0.15 * s, b * 0.13 * s]); });
  const table = (edge, top, x, y, z, w, d, h, round) => { if (round) { put(cyl(1, 1, 0.07, 36), edge, [x, y + h, z], [0, 0, 0], [w / 2, 1, d / 2]); put(cyl(1, 1, 0.075, 36), top, [x, y + h + 0.01, z], [0, 0, 0], [w / 2 - 0.04, 1, d / 2 - 0.04]); } else { put(box(w, 0.07, d, 0.03), edge, [x, y + h, z]); put(box(w - 0.08, 0.075, d - 0.08, 0.02), top, [x, y + h + 0.01, z]); } for (const a of [-1, 1]) for (const b of [-1, 1]) put(cyl(0.028, 0.028, h, 8), round ? '#6f767b' : edge, [x + a * w * 0.33, y + h / 2, z + b * d * 0.3]); };
  const cube = (c, x, y, z, s = 0.24, ry = 0) => put(box(s, s, s, 0.03), c, [x, y + s / 2, z], [0, ry, 0]);

  // infants: painted hills and balloons, wood floor, play rug, cribs, low gate
  panel(4.92, 1.98, [-2.55, Y0 + 1, -0.33], [0, 0, 0], (x, w, h) => {
    rect(x, '#f3b94b', 0, 0, w, h); const cl = (a, b, s) => { for (const [dx, dy, r] of [[0, 0, 0.2], [0.24, 0.04, 0.15], [-0.25, 0.05, 0.14], [0.08, -0.08, 0.14]]) dot(x, '#8fb2c9', a + dx * s, b + dy * s, r * s * 1.3, r * s * 0.8); };
    cl(1.15, 0.3, 1); cl(3.9, 0.35, 1.2); cl(2.2, 0.85, 1); cl(3.35, 0.95, 0.9);
    for (const [a, b, r, c] of [[2.5, 0.42, 0.34, ['#3f9b8d', '#e58ab0', '#a78bd0', '#f3d9e6', '#a78bd0', '#e58ab0', '#3f9b8d']], [3.5, 0.62, 0.2, ['#a78bd0', '#f1b65a', '#a78bd0', '#f1b65a', '#a78bd0']], [1.72, 0.7, 0.15, ['#3f9b8d', '#e9efe2', '#3f9b8d', '#e9efe2', '#3f9b8d']]]) { x.save(); x.beginPath(); x.ellipse(a, b, r, r * 1.1, 0, 0, 7); x.clip(); c.forEach((k, i) => rect(x, k, a - r + i * 2 * r / c.length, b - r * 1.2, 2 * r / c.length + 0.01, r * 2.4)); x.restore(); x.strokeStyle = '#7a4c2c'; x.lineWidth = 0.02; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(a + s * r * 0.45, b + r); x.lineTo(a + s * r * 0.2, b + r * 1.5); x.stroke(); } rect(x, '#9a6134', a - r * 0.24, b + r * 1.5, r * 0.48, r * 0.34, 0.02); }
    for (const [a, b, r, c] of [[1.4, 2.2, 0.75, '#5da03a'], [3.9, 2.2, 0.85, '#4b8f30'], [2.7, 2.15, 1.02, '#6fb545'], [2.1, 2.3, 0.75, '#80c355']]) dot(x, c, a, b, r * 1.3, r * 0.85);
    rect(x, '#3a2c2a', 0.2, 0.55, 0.86, 0.74, 0.02); rect(x, '#d8f1fb', 0.25, 0.6, 0.76, 0.64, 0.01); dot(x, '#9ccf8d', 0.45, 1.2, 0.3, 0.2); dot(x, '#86bf78', 0.8, 1.2, 0.3, 0.26); rect(x, '#f3b94b', 0.2, 1.29, 0.86, 0.3); rect(x, '#5da03a', 0, 1.75, 1.2, 0.3);
  });
  panel(4.92, 3.85, [-2.55, Y0 + 0.012, 1.66], [-Math.PI / 2, 0, 0], (x, w, h) => { rect(x, '#e2be8b', 0, 0, w, h); for (let i = 0; i < 26; i++) for (let j = 0; j < 4; j++) rect(x, ['#dcb47d', '#e8c795', '#d9ae75', '#e4c08e'][(i * 3 + j * 5) % 4], j * 1.4 - (i % 3) * 0.4, i * 0.15, 1.38, 0.142); }, 110);
  panel(3.1, 1.9, [-2.8, Y0 + 0.03, 2.35], [-Math.PI / 2, 0, 0], (x, w, h) => { rect(x, C.gold, 0, 0, w, h, 0.05); const cs = [C.red, C.royal, C.green, C.purple, C.blue, '#e8662c']; for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { rect(x, cs[(i + j * 2) % 6], 0.08 + i * 0.372, 0.07 + j * 0.356, 0.34, 0.325, 0.04); text(x, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789STEM'[i + j * 8], '#fff', 0.17 + i * 0.372, 0.33 + j * 0.356, 0.26); } }, 150);
  for (const x of [-4.2, -2.7, -1.2]) { put(box(1.2, 0.08, 0.66, 0.03), C.wood, [x, 0.5, 0.2]); put(box(1.12, 0.1, 0.58, 0.04), '#eaf6ff', [x, 0.58, 0.2]); for (const a of [-0.57, 0.57]) { put(box(0.06, 0.82, 0.66, 0.02), C.wood, [x + a, 0.6, 0.2]); } for (const b of [-0.31, 0.31]) { put(box(1.18, 0.05, 0.05, 0.02), C.wood, [x, 0.96, 0.2 + b]); for (let k = -4; k <= 4; k++) put(cyl(0.014, 0.014, 0.42, 6), C.wood, [x + k * 0.12, 0.75, 0.2 + b]); } }
  for (const [x, c] of [[-4.55, C.lime], [-4, C.lime]]) put(new THREE.CapsuleGeometry(0.06, 0.6, 4, 10), c, [x, 0.5, 1.55], [0, 0, x < -4.3 ? -0.25 : 0.25]); put(cyl(0.3, 0.3, 0.06, 24), C.white, [-4.27, 0.55, 1.55]); put(new THREE.TorusGeometry(0.3, 0.05, 8, 24), C.lime, [-4.27, 0.22, 1.55], [Math.PI / 2, 0, 0]); [[0.15, C.red], [-0.14, C.blue], [0.02, C.orange]].forEach(([d, c], i) => put(ball(0.07, 10), c, [-4.27 + d, 0.64, 1.55 + (i - 1) * 0.12]));
  cube(C.red, -1.6, Y0, 3.05, 0.2, 0.4); cube(C.blue, -1.35, Y0, 3.2, 0.2, 0.1); put(ball(0.13, 12), C.yellow, [-3.7, Y0 + 0.15, 3.15]);

  // toddlers: the tree in the corner, striped floor, sand table, low table
  const stripes = (x, w, h) => { [[0, C.cream], [0.32, C.maroon], [0.62, C.cream], [0.78, C.gold], [1.06, C.pine], [1.36, C.cream], [1.56, C.maroon]].forEach(([d, c]) => rect(x, c, d, d, w - 2 * d, h - 2 * d)); };
  panel(4.92, 1.98, [2.55, Y0 + 1, -0.33], [0, 0, 0], (x, w, h) => {
    rect(x, '#f7cd52', 0, 0, w, h); rect(x, '#f0d3a4', 0, 0, 1.75, h); for (const [a, b] of [[0.4, 0.35], [1.5, 0.3], [0.5, 0.85]]) { dot(x, '#8ec4e0', a, b, 0.26, 0.1); dot(x, '#8ec4e0', a + 0.1, b - 0.07, 0.14, 0.1); }
    x.strokeStyle = '#5b3a22'; x.lineCap = 'round'; const br = (a, b, an, l, t) => { const c = a + Math.cos(an) * l, d = b + Math.sin(an) * l; x.lineWidth = t; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); if (t > 0.03) for (const s of [-0.55, -0.1, 0.45]) br(c, d, an + s, l * 0.66, t * 0.52); }; br(1.05, 2, -Math.PI / 2, 0.72, 0.24);
    rect(x, '#3f6b2d', 0.4, 1.86, 1.3, 0.14); for (const a of [2.35, 3.7]) { rect(x, '#3a2c2a', a, 0.42, 1.06, 0.76, 0.02); rect(x, '#cdeef8', a + 0.05, 0.47, 0.96, 0.66); dot(x, '#7fbf6a', a + 0.3, 1.1, 0.3, 0.17); dot(x, '#5aa653', a + 0.72, 1.12, 0.32, 0.24); dot(x, '#ff9b52', a + 0.55, 0.74, 0.1); dot(x, '#f4e24d', a + 0.82, 0.62, 0.08); rect(x, '#3a2c2a', a + 0.51, 0.42, 0.05, 0.76); }
    'WELCOME'.split('').forEach((c, i) => text(x, c, [C.red, C.blue, C.green, C.purple][i % 4], 2.85 + i * 0.22, 0.32, 0.27, '800'));
  });
  panel(4.92, 3.85, [2.55, Y0 + 0.012, 1.66], [-Math.PI / 2, 0, 0], stripes, 110);
  put(box(1.5, 0.34, 0.95, 0.06), '#7a5334', [1.55, 0.52, 0.75]); put(box(1.32, 0.05, 0.77, 0.02), '#ecd9ad', [1.55, 0.69, 0.75]); for (const a of [-0.6, 0.6]) for (const b of [-0.34, 0.34]) put(cyl(0.05, 0.05, 0.4, 8), '#7a5334', [1.55 + a, 0.32, 0.75 + b]); for (const [x, z, c] of [[1.2, 0.8, C.lime], [1.6, 0.62, C.yellow], [1.95, 0.88, C.red]]) put(cyl(0.09, 0.065, 0.12, 14), c, [x, 0.77, z]); put(new THREE.ConeGeometry(0.15, 0.14, 14), '#e2ca95', [1.75, 0.77, 0.98]);
  table(C.royal, C.wood, 3.85, Y0, 1.15, 1.25, 0.85, 0.46); cube(C.red, 3.5, 0.66, 1.05, 0.18, 0.3); cube(C.yellow, 3.72, 0.66, 1.1, 0.18); cube(C.blue, 3.6, 0.84, 1.07, 0.18, 0.5); cube(C.green, 4.15, 0.66, 1.25, 0.18, 0.2);
  put(box(0.95, 0.95, 0.35, 0.03), C.wood, [4.4, 0.62, -0.1]); [C.red, C.green, C.blue, C.yellow, C.purple, C.orange].forEach((c, i) => put(box(0.26, 0.2, 0.3, 0.02), c, [4.1 + (i % 3) * 0.3, 0.42 + Math.floor(i / 3) * 0.36, -0.06]));

  // preschool: WELCOME wall with the big green tree, green chairs, block rug
  panel(4.92, 2.72, [-2.55, Y1 + 1.37, -4.28], [0, 0, 0], (x, w, h) => {
    rect(x, '#fbd63f', 0, 0, w, h); rect(x, '#4f9d3d', 0, 2.05, 3.5, 0.7); for (let i = 0; i < 46; i++) { x.strokeStyle = ['#3f8a30', '#6cb44f'][i % 2]; x.lineWidth = 0.03; x.beginPath(); x.moveTo(i * 0.076, 2.15); x.lineTo(i * 0.076 + (i % 3 - 1) * 0.05, 1.86); x.stroke(); }
    rect(x, '#b98a55', 0.55, 0.72, 2.3, 1.18, 0.03); rect(x, '#f7f7f2', 0.62, 0.79, 2.16, 1.04); [[0.7, 0.88, C.blue], [1.22, 0.88, C.green], [1.74, 0.88, C.red], [2.26, 0.88, C.purple], [0.7, 1.36, C.orange], [1.22, 1.36, C.royal], [1.74, 1.36, C.yellow], [2.26, 1.36, C.green]].forEach(([a, b, c], i) => { rect(x, c, a, b, 0.42, 0.38, 0.03); rect(x, '#fff', a + 0.05, b + 0.06, 0.32, 0.26, 0.02); text(x, 'ABC12345'[i], C.ink, a + 0.13, b + 0.28, 0.24); });
    'WELCOME'.split('').forEach((c, i) => text(x, c, i % 2 ? '#2a7fd0' : '#1b5fae', 0.72 + i * 0.29, 0.6 - Math.sin(i / 6 * Math.PI) * 0.12, 0.42, '800'));
    dot(x, '#5bab45', 4.1, 2.75, 1.1, 0.55); for (let i = 0; i < 8; i++) { rect(x, '#fff', 3.25 + i * 0.22, 1.72, 0.12, 0.55, 0.05); } rect(x, '#fff', 3.2, 1.9, 1.7, 0.06); rect(x, '#7a4a28', 3.98, 1.1, 0.34, 1.3, 0.06); x.strokeStyle = '#7a4a28'; x.lineWidth = 0.12; x.lineCap = 'round'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(4.15, 1.4); x.lineTo(4.15 + s * 0.42, 0.95); x.stroke(); }
    for (let i = 0; i < 60; i++) { const a = i * 2.4, r = Math.sqrt(i / 60); dot(x, ['#2f8a3a', '#45a349', '#1f7436', '#5fb955'][(i * i + (i >> 2)) % 4], 4.15 + Math.cos(a) * r * 0.68, 0.72 + Math.sin(a) * r * 0.5, 0.15); }
  });
  panel(4.92, 3.85, [-2.55, Y1 + 0.012, -2.37], [-Math.PI / 2, 0, 0], stripes, 110);
  table(C.green, C.white, -3.55, Y1, -2.65, 1.5, 0.8, 0.5); chair(C.green, -4.55, Y1, -2.6, Math.PI / 2); chair(C.green, -2.55, Y1, -2.75, -Math.PI / 2);
  panel(1.9, 1.3, [-1.25, Y1 + 0.03, -2.35], [-Math.PI / 2, 0, 0], (x, w, h) => { rect(x, '#1c57ad', 0, 0, w, h, 0.05); [[0.35, 0.4, 0.26, '#5fb955'], [0.5, 0.85, 0.2, '#f1c742'], [1, 0.35, 0.28, '#e8662c'], [1.05, 0.8, 0.22, '#5fb955'], [1.5, 0.5, 0.26, '#d8232f'], [1.6, 0.98, 0.16, '#f1c742']].forEach(([a, b, r, c]) => dot(x, c, a, b, r, r * 0.8)); }, 150);
  [[-1.55, 0, C.red], [-1.28, 0, C.blue], [-1.42, 0.24, C.yellow], [-1.42, 0.48, C.green], [-1.42, 0.72, C.red], [-0.72, 0, C.green], [-0.72, 0.24, C.yellow]].forEach(([x, y, c], i) => cube(c, x, Y1 + 0.03 + y, -2.55, 0.24, i * 0.13)); put(box(1.05, 0.8, 0.36, 0.03), C.wood, [-0.72, Y1 + 0.42, -4.02]); [C.red, C.blue, C.green, C.yellow].forEach((c, i) => put(box(0.18, 0.24, 0.26, 0.02), c, [-1.08 + i * 0.24, Y1 + 0.58, -3.94]));
  for (const [x, c] of [[-3.8, C.red], [-3.5, C.blue], [-3.25, C.yellow]]) put(cyl(0.05, 0.05, 0.14, 10), c, [x, Y1 + 0.62, -2.65]);

  // kindergarten: blue board, word wall, red chairs, whiteboard, a robot on the table
  panel(4.92, 2.72, [2.55, Y1 + 1.37, -4.28], [0, 0, 0], (x, w, h) => {
    rect(x, '#f2d6aa', 0, 0, w, h); for (let i = 0; i < 22; i++) rect(x, i % 2 ? '#f1c742' : '#7ec45a', 0.35 + i * 0.105, 0.62, 0.105, 0.09); rect(x, '#7ec45a', 0.35, 1.72, 2.31, 0.08); rect(x, '#2a86d6', 0.35, 0.7, 2.31, 1.03); [[0.48, 0.82, '#fff'], [0.98, 0.8, '#ffe27a'], [1.5, 0.84, '#ffb7c8'], [2.02, 0.8, '#fff'], [0.5, 1.28, '#c9f0b4'], [1.02, 1.3, '#fff'], [1.52, 1.27, '#ffe27a'], [2.04, 1.29, '#bfe3ff']].forEach(([a, b, c], i) => { rect(x, c, a, b, 0.42, 0.36, 0.02); x.strokeStyle = C.ink; x.lineWidth = 0.02; x.beginPath(); if (i % 2) { x.arc(a + 0.21, b + 0.18, 0.1, 0, 7); } else { x.moveTo(a + 0.08, b + 0.28); x.lineTo(a + 0.21, b + 0.08); x.lineTo(a + 0.34, b + 0.28); x.closePath(); } x.stroke(); });
    [...'ABCDEFGHIJKLMNOP'].forEach((c, i) => { rect(x, [C.red, C.blue, C.green, C.purple, C.orange][i % 5], 0.3 + i * 0.27, 0.2, 0.23, 0.27, 0.02); text(x, c, '#fff', 0.35 + i * 0.27, 0.42, 0.22); });
    rect(x, '#7ec45a', 3.0, 0.68, 1.62, 1.12, 0.02); rect(x, '#fff', 3.07, 0.92, 1.48, 0.81); text(x, 'WORD WALL', '#d8232f', 3.15, 0.87, 0.2, '800'); x.strokeStyle = '#9fb6cf'; x.lineWidth = 0.012; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(3.15, 1.1 + i * 0.16); x.lineTo(4.45, 1.1 + i * 0.16); x.stroke(); } ['how', 'why', 'test', 'fix', 'idea', 'again'].forEach((t, i) => text(x, t, C.ink, 3.17 + (i % 2) * 0.68, 1.08 + Math.floor(i / 2) * 0.24, 0.17));
  });
  panel(4.92, 3.85, [2.55, Y1 + 0.012, -2.37], [-Math.PI / 2, 0, 0], stripes, 110);
  table(C.red, C.white, 2.3, Y1, -2.6, 2, 1.05, 0.52, true); chair(C.red, 1.0, Y1, -2.6, Math.PI / 2, 1.05); chair(C.red, 3.65, Y1, -2.65, -Math.PI / 2, 1.05); put(box(1, 0.75, 0.42, 0.04), C.red, [4.35, Y1 + 0.4, -3.95]); [C.white, '#ffe27a', C.white, '#bfe3ff'].forEach((c, i) => put(box(0.4, 0.26, 0.03, 0.01), c, [4.12 + (i % 2) * 0.46, Y1 + 0.24 + Math.floor(i / 2) * 0.32, -3.73])); put(ball(0.18, 18), '#4aa6e0', [4.45, Y1 + 0.98, -3.95]); put(cyl(0.05, 0.11, 0.07, 12), C.dark, [4.45, Y1 + 0.8, -3.95]);

  // the play area: black and green rubber tiles, ivy fence, yellow padded post, foam blocks, a goal
  put(box(6, 0.1, 7.7, 0.03), '#2d3331', [8.75, 0.03, -0.3]);
  panel(5.9, 7.6, [8.75, 0.09, -0.3], [-Math.PI / 2, 0, 0], (x, w, h) => { rect(x, '#3b4240', 0, 0, w, h); const n = 9, m = 12, a = w / n, b = h / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const g = i > 2 && i < 7 && j > 3 && j < 9; rect(x, g ? ['#6d9148', '#749a4d'][(i + j) % 2] : ['#3d4442', '#454d4a', '#414946'][(i * 2 + j) % 3], i * a + 0.012, j * b + 0.012, a - 0.024, b - 0.024, 0.02); } }, 90);
  const ivy = (x, w, h) => { rect(x, '#2c6a33', 0, 0, w, h); for (let i = 0; i < w * 190; i++) dot(x, ['#2f7d3a', '#3f9346', '#245a2b', '#57a84f', '#1f4f27'][i % 5], (i * 0.618034 % 1) * w, (i * 0.754877 % 1) * h, 0.045, 0.03); };
  panel(5.9, 1.55, [8.75, 0.85, -4.05], [0, 0, 0], ivy, 110); panel(7.6, 1.55, [11.66, 0.85, -0.3], [0, -Math.PI / 2, 0], ivy, 110); put(box(6, 1.6, 0.08, 0.02), '#2c6a33', [8.75, 0.83, -4.11]); put(box(0.08, 1.6, 7.7, 0.02), '#2c6a33', [11.72, 0.83, -0.3]);
  for (let i = 0; i <= 4; i++) put(cyl(0.045, 0.045, 1.75, 8), '#20262a', [5.85 + i * 1.46, 0.9, -4.02]); for (let i = 1; i <= 5; i++) put(cyl(0.045, 0.045, 1.75, 8), '#20262a', [11.63, 0.9, -4.02 + i * 1.5]);
  put(box(0.42, 2.6, 0.42, 0.1), C.yellow, [6.35, 1.35, -3.6]);
  put(box(1.7, 0.42, 0.7, 0.08), C.royal, [9.6, 0.3, -3.3]); put(box(0.7, 0.42, 0.7, 0.08), C.red, [8.2, 0.3, -3.25], [0, 0.3, 0]); put(box(0.7, 0.42, 0.7, 0.08), C.yellow, [10.1, 0.72, -3.3], [0, 0.15, 0]); put(new THREE.TorusGeometry(0.55, 0.17, 10, 20, Math.PI), C.blue, [7.5, 0.1, -2.6], [0, 0.5, 0]);
  for (const z of [-0.6, 1.3]) put(cyl(0.05, 0.05, 1.05, 8), C.white, [11.2, 0.6, z]); put(cyl(0.05, 0.05, 1.95, 8), C.white, [11.2, 1.12, 0.35], [Math.PI / 2, 0, 0]); for (let i = 1; i < 8; i++) put(cyl(0.008, 0.008, 1.02, 4), C.white, [11.4, 0.6, -0.6 + i * 0.24]); for (let i = 1; i < 5; i++) put(cyl(0.008, 0.008, 1.9, 4), C.white, [11.4, i * 0.24, 0.35], [Math.PI / 2, 0, 0]);

  // the big oak, other trees, flowers, the railway bank
  const tree = (x, z, s, big) => { put(cyl(big ? 0.22 : 0.15, big ? 0.38 : 0.22, 1.7, 12), '#8a5a34', [x, 0.8 * s, z], [0, 0, 0], [s, s, s]); const L = big ? [[0, 2.6, 0, 1.1], [0.95, 2.2, 0.2, 0.8], [-0.95, 2.25, 0.1, 0.85], [0.35, 3.2, -0.1, 0.8], [-0.45, 3.1, 0.25, 0.72], [0.1, 2.2, 0.8, 0.7], [-0.2, 2.3, -0.7, 0.8]] : [[0, 2, 0, 0.95], [0.55, 1.6, 0.25, 0.65], [-0.55, 1.65, 0.1, 0.7]]; for (const [dx, dy, dz, r] of L) put(ball(r, 16), pick(['#3f9f3a', '#4fb046', '#2f8a3c']), [x + dx * s, dy * s, z + dz * s], [0, 0, 0], [s, s, s]); };
  tree(-7.6, -4.7, 1.35, true); tree(-3.4, -8, 1.3); tree(2.8, -8.2, 1.4); tree(7.6, -7.2, 1.15); tree(12.4, 4.6, 0.75);
  put(box(20.5, 0.5, 1.5, 0.1), '#9c8f7f', [0, 0.2, -10.4]); for (const d of [-0.3, 0.3]) put(box(20.4, 0.06, 0.06, 0.01), '#4d5358', [0, 0.48, -10.4 + d]);
  for (let i = 0; i < 90; i++) { const a = rnd() * 6.28, r = 6.5 + rnd() * 8.2, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 3.4 || z < -9.4 || (x > 5.4 && z > -4.4) || (x < -5 && x > -11 && z > -2)) continue; put(ball(0.07, 6), pick([C.white, C.yellow, C.pink, C.white]), [x, 0.08, z]); }
  put(cyl(0.05, 0.05, 2.1, 8), C.grey, [9.9, 1.05, 6.95]);
  scene.add(mesh(S)); const school = scene.children[scene.children.length - 1];

  /* ---------- painted signs ---------- */
  const board = (w, h, d, p, edge, draw, k = 200) => { const m = new THREE.Mesh(box(w, h, d, 0.05), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? new THREE.MeshStandardMaterial({ roughness: 0.5, map: tex(Math.round(w * k), Math.round(h * k), x => { x.scale(k, k); draw(x, w, h); }) }) : new THREE.MeshStandardMaterial({ color: edge }))); m.position.set(...p); m.castShadow = true; scene.add(m); return m; };
  const letters = (x, a, b, s) => { ['#d8232f', '#1d8a3c', '#1f6fd0', '#7a3fb0'].forEach((c, i) => text(x, 'STEM'[i], c, a + [0, 0.62, 1.24, 1.84][i] * s, b, s, '800')); };
  const face = (x, w, h) => { rect(x, '#fffdf7', 0, 0, w, h); if (badge) { const s = h * 0.92; x.drawImage(badge, h * 0.12, h * 0.04, s * badge.width / badge.height, s); } };
  board(5.9, 1.35, 0.14, [0, 6.75, -3.84], C.red, (x, w, h) => { face(x, w, h); letters(x, 1.5, 0.82, 0.78); text(x, 'Academy', C.ink, 3.72, 0.8, 0.48, '800'); rect(x, C.ink, 1.52, 0.92, 4.2, 0.03); text(x, 'for young kids', '#1d5b45', 3.35, 1.22, 0.32, '600'); });
  board(2.7, 0.78, 0.12, [-7.1, 3.12, 1.95], C.red, (x, w, h) => { face(x, w, h); letters(x, 0.82, 0.42, 0.36); text(x, 'Academy', C.ink, 1.83, 0.41, 0.2, '800'); rect(x, C.ink, 0.83, 0.48, 1.78, 0.015); text(x, 'for young kids', '#1d5b45', 1.35, 0.67, 0.17, '600'); }, 300);
  panel(1.6, 1.74, [-7.1, 1.18, 1.945], [0, 0, 0], (x, w, h) => { rect(x, '#f2c53d', 0, 0, w, h); rect(x, '#e8dfca', 0, 1.35, w, 0.4); [[0.2, 0.3, C.red], [0.55, 0.5, C.green], [0.3, 0.85, C.blue], [0.62, 1.1, C.orange], [1.05, 0.32, C.blue], [1.4, 0.55, C.red], [1.1, 0.82, C.yellow], [1.42, 1.12, C.green], [0.58, 0.18, C.white], [1.3, 0.2, C.white]].forEach(([a, b, c]) => dot(x, c, a, b, 0.11)); for (const a of [0, 0.76, 1.54]) rect(x, C.dark, a, 0, 0.07, h); rect(x, C.dark, 0, 0, w, 0.06); rect(x, C.dark, 0, 1.68, w, 0.06); rect(x, '#c9ccd0', 0.68, 0.85, 0.05, 0.3, 0.02); rect(x, '#c9ccd0', 0.86, 0.85, 0.05, 0.3, 0.02); }, 200);
  const street = new THREE.Mesh(box(2.3, 0.5, 0.05, 0.04), [0, 1, 2, 3, 4, 5].map(i => new THREE.MeshStandardMaterial(i > 3 ? { map: tex(690, 150, (x, w, h) => { x.scale(300, 300); rect(x, '#0f6b3a', 0, 0, 2.3, 0.5); x.strokeStyle = '#fff'; x.lineWidth = 0.025; x.strokeRect(0.05, 0.05, 2.2, 0.4); text(x, 'Oak Tree Rd', '#fff', 0.24, 0.36, 0.34, '700'); }) } : { color: '#0f6b3a' }))); street.position.set(9.9, 2.05, 6.98); street.rotation.y = -0.1; scene.add(street);

  /* ---------- people ---------- */
  const peg = new THREE.LatheGeometry([[0, 0], [0.25, 0], [0.275, 0.04], [0.27, 0.2], [0.225, 0.42], [0.155, 0.6], [0, 0.64]].map(p => new THREE.Vector2(...p)), 22);
  function person(o) {
    const root = new THREE.Group(), inner = new THREE.Group(), skin = o.skin, B = [tint(peg, o.shirt)];
    { const p = B[0].attributes.position, c = B[0].attributes.color, k = new THREE.Color(o.pants || C.ink); for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.17) c.setXYZ(i, k.r, k.g, k.b); }
    for (const s of [-1, 1]) { B.push(tint(new THREE.CapsuleGeometry(0.052, 0.2, 4, 8), o.shirt, [s * 0.235, 0.4, 0.05], [-0.35, 0, s * 0.55])); B.push(tint(ball(0.06, 8), skin, [s * 0.315, 0.29, 0.1])); }
    if (o.polo) { for (const s of [-1, 1]) B.push(tint(box(0.12, 0.05, 0.03, 0.01), C.white, [s * 0.062, 0.565, 0.17], [-0.3, 0, s * 0.5])); B.push(tint(box(0.07, 0.05, 0.02, 0.008), C.yellow, [0.09, 0.44, 0.222], [-0.32, 0.2, 0])); }
    const Hd = [tint(ball(0.245, 26), skin)], hc = o.hair;
    if (o.style === 'curls') for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 0.09 + (i / 22) * 0.18, r = Math.sqrt(Math.max(0, 0.27 * 0.27 - y * y)); Hd.push(tint(ball(0.085, 8), hc, [Math.cos(a) * r, y, Math.sin(a) * r - 0.02])); }
    else Hd.push(tint(new THREE.SphereGeometry(0.262, 24, 12, 0, 6.29, 0, 1.45), hc, [0, 0.012, -0.018], [-0.42, 0, 0]));
    if (o.style === 'puffs') for (const s of [-1, 1]) Hd.push(tint(ball(0.12, 12), hc, [s * 0.23, 0.16, -0.04]));
    if (o.style === 'tails') for (const s of [-1, 1]) { Hd.push(tint(new THREE.CapsuleGeometry(0.075, 0.2, 4, 10), hc, [s * 0.32, -0.02, -0.05], [0, 0, s * 0.4])); Hd.push(tint(ball(0.05, 8), C.pink, [s * 0.255, 0.1, -0.04])); }
    if (o.style === 'bun') Hd.push(tint(ball(0.115, 12), hc, [0, 0.27, -0.1]));
    if (o.style === 'long') Hd.push(tint(new THREE.CapsuleGeometry(0.17, 0.2, 6, 14), hc, [0, -0.1, -0.13], [0, 0, 0], [1.25, 1, 0.7]));
    for (const s of [-1, 1]) { Hd.push(tint(ball(0.03, 10), '#1c1210', [s * 0.09, 0.015, 0.226])); Hd.push(tint(ball(0.042, 8), C.pink, [s * 0.15, -0.055, 0.186], [0, 0, 0], [1, 0.7, 0.4])); }
    if (o.glasses) for (const s of [-1, 1]) Hd.push(tint(new THREE.TorusGeometry(0.06, 0.01, 6, 18), C.ink, [s * 0.09, 0.015, 0.243]));
    Hd.push(tint(new THREE.TorusGeometry(0.068, 0.014, 8, 16, Math.PI), '#7a1f1f', [0, -0.05, 0.229], [0.15, 0, Math.PI]));
    const body = mesh(B), head = mesh(Hd); head.position.y = 0.81; inner.add(body, head); root.add(inner); scene.add(root);
    const size = o.size || 1; root.scale.setScalar(size);
    const P = { root, inner, head, body, size, seed: rnd() * 9, vy: 0, hop: 0, spin: 0, lie: 0, say: o.say, room: o.room, kind: 'person', name: o.name, spots: o.spots, from: null, to: null, t: 1, delay: rnd() * 0.5, face: 0, state: '' };
    body.userData.p = head.userData.p = P; return P;
  }
  const people = [], TOP = 0.84, BIG = 1.28, HALF = 2.3, YARD = 0.09;
  // where each child stands: in the room, outside, resting, helping with the bridge
  const kid = (room, inRoom, out, rest, o) => { const i = people.length, uni = room === 'preschool' || room === 'kinder'; const p = person({ room, size: room === 'infant' ? 0.64 : room === 'toddler' ? 0.78 : 0.94, pants: uni ? C.ink : pick([C.ink, '#2459c4', '#7a4b2a', C.purple]), ...(uni ? { shirt: '#9fd0f2', polo: 1 } : {}), ...o, spots: { room: inRoom, out: [out[0], YARD, out[1], out[2]], rest, gate: [-8.75 + (i % 6) * 0.74, 0.08, 3.5 + Math.floor(i / 6) * 0.62, 0.1], build: o.build || inRoom, wave: null } }); people.push(p); return p; };
  const y1 = Y1 + 0.02, seatY = Y1 + 0.32;
  kid('infant', [-3.3, 0.19, 2.1, 0.3], [-3.3, 2.1, 0.3], [-4.2, 0.65, 0.42, 0], { skin: SKIN[1], hair: HAIR, style: 'puffs', shirt: C.pink, say: 'Ba ba ba!' });
  kid('infant', [-2.45, 0.19, 2.65, -0.1], [-2.45, 2.65, -0.1], [-2.7, 0.65, 0.42, 0], { skin: SKIN[5], hair: '#8a5a34', shirt: C.sky, say: 'Goo!' });
  kid('infant', [-1.6, 0.19, 2.15, -0.4], [-1.6, 2.15, -0.4], [-1.2, 0.65, 0.42, 0], { skin: SKIN[3], hair: HAIR, shirt: C.lime, say: 'Again!' });
  kid('toddler', [0.52, 0.17, 0.95, 1.25], [7, 2.2, 0.5], [0.85, 0.17, 2.75, 0], { skin: SKIN[2], hair: HAIR, style: 'bun', shirt: C.red, say: 'It’s full!' });
  kid('toddler', [1.5, 0.17, 0, 0], [8.4, 2.8, -0.1], [1.9, 0.17, 2.75, 0], { skin: SKIN[5], hair: '#c98f4a', shirt: C.green, say: 'More sand!' });
  kid('toddler', [2.62, 0.17, 1.05, -1.2], [9.9, 2.7, -0.5], [2.95, 0.17, 2.75, 0], { skin: SKIN[4], hair: HAIR, style: 'puffs', shirt: C.purple, say: 'Uh-oh!' });
  kid('toddler', [3.6, 0.17, 2.15, -0.25], [6.7, 0.7, 0.9], [4, 0.17, 2.75, 0], { skin: SKIN[0], hair: HAIR, shirt: C.orange, say: 'Mine is taller!' });
  kid('preschool', [-4.52, seatY, -2.55, 1.1], [7.7, -0.6, 0.4], [-4.2, y1, -1.2, 0], { skin: SKIN[1], hair: HAIR, style: 'long', build: [-4.6, 0.5, 4.4, 0.2], say: 'Why did it fall?' });
  kid('preschool', [-1.95, y1, -1.85, 0.55], [9, -1.4, 0.2], [-2.9, y1, -1.2, 0], { skin: SKIN[3], hair: HAIR, style: 'curls', build: [3.7, 0.5, 4.4, -0.2], say: 'Try triangles!' });
  kid('preschool', [-0.5, y1, -1.95, -0.6], [10.4, -1.5, -0.4], [-1.5, y1, -1.2, 0], { skin: SKIN[5], hair: '#7b4524', style: 'bun', build: [6.75, 0.06, 5.9, -0.9], say: 'I’ll get more tape.' });
  kid('kinder', [0.98, seatY, -2.6, 1.15], [9.35, 1, 1.2], [1, y1, -1.2, 0], { skin: SKIN[2], hair: HAIR, glasses: 1, say: 'It needs a new battery.' });
  kid('kinder', [2.3, y1, -3.5, 0], [10.35, 0.9, -1], [2.4, y1, -1.2, 0], { skin: SKIN[0], hair: HAIR, style: 'tails', say: 'Now make it turn left.' });
  kid('kinder', [3.68, seatY, -2.6, -1.15], [7.7, 1, 0.3], [3.8, y1, -1.2, 0], { skin: SKIN[4], hair: HAIR, say: 'I wrote the code!' });
  people.forEach((p, i) => { const n = people.length, x = lerp(-4.55, 4.55, ((i * 5) % n) / (n - 1)), on = Math.abs(x) < HALF; p.spots.wave = [x * BIG, (TOP + (on ? 0.1 : 0.01)) * BIG, 5.9 + (on ? 0 : (i % 2) * 0.6 - 0.25), -x * 0.03]; });
  const adult = (x, y, z, f, o) => { const p = person({ size: 1.42, shirt: C.royal, polo: 1, pants: '#23303f', ...o }); p.root.position.set(x, y, z); p.face = f; p.root.rotation.y = f; p.fixed = true; people.push(p); return p; };
  adult(-0.72, 0.17, 1.15, -0.6, { skin: SKIN[1], hair: HAIR, style: 'long', say: 'Look who’s crawling!' });
  adult(4.5, 0.17, 1.95, -0.6, { skin: SKIN[2], hair: HAIR, style: 'bun', shirt: '#1b2f5a', say: 'Which cup holds more?' });
  adult(-2.55, y1, -3.55, 0.25, { skin: SKIN[0], hair: '#2c1c14', style: 'bun', glasses: 1, say: 'What would make it stronger?' });
  adult(4.5, y1, -2.05, -0.75, { skin: SKIN[4], hair: HAIR, style: 'curls', shirt: '#1b2f5a', say: 'What happens if you change that?' });
  adult(6.6, YARD, -1.9, 0.6, { skin: SKIN[1], hair: HAIR, say: 'Nice pass!' });
  adult(-6, 0.25, 2.55, -0.35, { skin: SKIN[2], hair: HAIR, style: 'long', shirt: '#1b2f5a', say: 'Good morning!' });
  // the two children from the logo, up on the roof with their flag
  const roofY = 7.53, girl = adult(-1.75, roofY, -4.15, 0.12, { size: 1.15, skin: '#ffe1cf', hair: '#f2c84b', style: 'tails', shirt: '#f58ab3', polo: 0, pants: '#f58ab3', say: 'Which one will you build?' }), boy = adult(1.75, roofY, -4.15, -0.12, { size: 1.15, skin: '#ffe1cf', hair: '#6b3a22', shirt: C.yellow, polo: 0, pants: C.red, say: 'Try triangles!' });
  girl.mascot = boy.mascot = true;
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.95, 24, 1), new THREE.MeshStandardMaterial({ side: 2, roughness: 0.7, map: tex(810, 285, (x, w, h) => { x.scale(300, 300); rect(x, '#8fd3f6', 0, 0, 2.7, 0.95); text(x, 'iGo STEM', '#d8232f', 0.42, 0.44, 0.42, '800'); text(x, 'ACADEMY', C.ink, 0.5, 0.82, 0.37, '800'); }) })); flag.position.set(0, roofY + 0.92, -4.1); flag.castShadow = true; scene.add(flag); const flagX = [...flag.geometry.attributes.position.array];
  for (const p of people) if (!p.fixed) {
    p.mat = mesh([...(p.room === 'infant' ? [] : [tint(box(0.72, 0.07, 1.6, 0.04), pick([C.blue, C.red, C.pine]), [0, 0.035, -0.06])]), tint(new THREE.CapsuleGeometry(0.34, 0.36, 8, 18), pick(['#ffe9a8', '#bfe3ff', '#ffd0dc', '#d3efc8']), [0, 0.2, 0.1], [Math.PI / 2, 0, 0], [1, 0.86, 1]), ...(p.room === 'infant' ? [] : [tint(box(0.5, 0.1, 0.34, 0.05), C.white, [0, 0.1, -0.56])])]); p.root.add(p.mat); p.mat.scale.setScalar(0.001);
    p.apple = mesh([tint(cyl(0.2, 0.16, 0.03, 18), C.white, [0, 0, 0]), tint(ball(0.1, 12), C.red, [0, 0.1, 0]), tint(cyl(0.01, 0.01, 0.09, 5), '#6a4022', [0, 0.22, 0])]); p.apple.position.set(0, 0.38, 0.42); p.apple.scale.setScalar(0.001); p.root.add(p.apple);
    const s = p.spots.room; p.root.position.set(s[0], s[1], s[2]); p.face = s[3]; p.state = 'room';
  }

  /* ---------- road, railway and small moving things ---------- */
  const wheels = (L, r = 0.2, w = 0.42) => [-1, 1].flatMap(a => [-1, 1].map(b => tint(cyl(r, r, 0.14, 16), '#1b1b1b', [a * L, r, b * w], [Math.PI / 2, 0, 0])));
  const car = c => mesh([tint(box(1.7, 0.42, 0.86, 0.14), c, [0, 0.42, 0]), tint(box(0.95, 0.4, 0.74, 0.14), c, [-0.05, 0.78, 0]), tint(box(0.8, 0.25, 0.77, 0.06), '#d9f5ff', [-0.05, 0.8, 0]), tint(ball(0.07, 8), C.yellow, [0.84, 0.45, 0.26]), tint(ball(0.07, 8), C.yellow, [0.84, 0.45, -0.26]), ...wheels(0.52)]);
  const traffic = [[car(C.blue), 2.1, 2, 1], [car(C.red), 2.1, 15, 1], [car(C.white), 2.8, 4, -1], [car('#6d7f8c'), 2.8, 17, -1]].map(([m, v, o, d]) => { scene.add(m); m.position.z = 8.7 + d * 0.68; m.rotation.y = d > 0 ? 0 : Math.PI; m.userData.v = { honk: true, m, h: 0 }; return { m, v, o, d }; });
  for (const [x, c] of [[-9.35, '#c43a3a']]) { const m = car(c); m.position.set(x, 0.05, 5.7); m.rotation.y = Math.PI / 2; m.scale.setScalar(0.9); m.userData.v = { honk: true, m, h: 0 }; scene.add(m); m.userData.parked = true; }
  const train = [0, 1, 2].map(i => { const m = mesh([tint(box(4.2, 1.25, 1, 0.12), '#d5dade', [0, 0.85, 0]), tint(box(4.22, 0.14, 1.02, 0.02), '#1f55c8', [0, 0.56, 0]), tint(box(4.22, 0.07, 1.02, 0.02), C.orange, [0, 0.44, 0]), ...[-1.5, -0.75, 0, 0.75, 1.5].map(x => tint(box(0.52, 0.38, 1.03, 0.04), '#33475c', [x, 1.05, 0])), ...wheels(1.5, 0.18, 0.4)]); m.position.set(0, 0.5, -10.4); m.userData.o = i * 4.35; scene.add(m); return m; });
  const robot = mesh([tint(box(0.24, 0.2, 0.2, 0.04), '#4aa6e0', [0, 0.17, 0]), tint(box(0.2, 0.15, 0.17, 0.04), '#e9edf0', [0, 0.36, 0]), tint(ball(0.03, 8), C.ink, [-0.05, 0.37, 0.085]), tint(ball(0.03, 8), C.ink, [0.05, 0.37, 0.085]), tint(cyl(0.008, 0.008, 0.12, 5), C.dark, [0, 0.48, 0]), tint(ball(0.028, 8), C.red, [0, 0.55, 0]), ...wheels(0.08, 0.06, 0.12)]); robot.position.set(2.3, Y1 + 0.57, -2.5); scene.add(robot);
  const soccer = mesh([tint(ball(0.17, 16), C.purple)]); soccer.position.set(9.9, YARD + 0.17, 1.15); scene.add(soccer);

  /* ---------- sky ---------- */
  const clouds = [[-9, 12, -13, 1.3], [8, 13.5, -14, 1.6], [16, 10, -13, 1], [-17, 9.5, -13, 1.05]].map(([x, y, z, s]) => { const m = new THREE.Mesh(mergeGeometries([[0, 0, 0, 1], [1, -0.1, 0.1, 0.75], [-1, -0.15, 0, 0.7], [0.35, 0.45, -0.1, 0.7]].map(([a, b, c, r]) => tint(ball(r, 18), '#ffffff', [a, b, c]))), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25 })); m.position.set(x, y, z); m.scale.setScalar(s); scene.add(m); return m; });
  const sunMat = new THREE.MeshBasicMaterial({ color: '#ffd23e' }), sun = new THREE.Group(), sunBall = new THREE.Mesh(ball(1.25, 32), sunMat); sun.add(sunBall); scene.add(sun);
  // the balloon from the infant room wall, out for a float
  const balloon = (() => { const cs = ['#3f9b8d', '#e58ab0', '#a78bd0', '#f7e3ee', '#a78bd0', '#e58ab0'], P = []; for (let i = 0; i < 12; i++) P.push(tint(new THREE.SphereGeometry(1.05, 5, 16, i * Math.PI / 6, Math.PI / 6), cs[i % 6], [0, 1.7, 0], [0, 0, 0], [1, 1.12, 1])); P.push(tint(cyl(0.34, 0.2, 0.32, 16), '#3f9b8d', [0, 0.55, 0]), tint(box(0.42, 0.34, 0.42, 0.05), '#9a6134', [0, 0, 0])); for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) P.push(tint(cyl(0.012, 0.012, 0.5, 4), '#7a4c2c', [a, 0.35, b])); const m = mesh(P); m.castShadow = false; m.position.set(6.6, 8, -5); scene.add(m); return m; })();
  const bubbles = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(ball(0.15, 14), new THREE.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: 0.5, roughness: 0.05 })); m.userData.v = { bubble: true, m, x: 6.8 + rnd() * 4, z: 1 + rnd() * 2, o: rnd() * 6, s: 0.6 + rnd() * 0.9, pop: 0 }; scene.add(m); return m; });
  const confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 0.03), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 220); confetti.visible = false; confetti.frustumCulled = false; const CF = Array.from({ length: 220 }, () => ({})); CF.forEach((_, i) => confetti.setColorAt(i, new THREE.Color(pick([C.red, C.yellow, C.green, C.blue, C.purple, C.pink])))); scene.add(confetti); let cfT = 99;

  /* ---------- the popsicle-stick bridge: two classroom tables, 46 sticks, a truck and a school bus ---------- */
  const kit = new THREE.Group(); scene.add(kit); let tableOut = true, kitOn = 1;
  { const T = []; for (const s of [-1, 1]) { const x = s * (HALF + 1.35); T.push(tint(box(2.7, 0.1, 1.7, 0.05), C.green, [x, TOP - 0.06, 6]), tint(box(2.6, 0.1, 1.6, 0.04), C.top, [x, TOP - 0.05, 6])); for (const a of [-1.1, 1.1]) for (const b of [-0.62, 0.62]) T.push(tint(cyl(0.05, 0.05, TOP - 0.12, 10), '#7f868b', [x + a, (TOP - 0.1) / 2 + 0.03, 6 + b])); }
    T.push(tint(new THREE.TorusGeometry(0.13, 0.05, 10, 22), '#e9dcae', [4.55, TOP + 0.05, 6.5], [Math.PI / 2, 0, 0]), tint(cyl(0.085, 0.1, 0.3, 14), C.white, [4.7, TOP + 0.15, 5.5]), tint(new THREE.ConeGeometry(0.05, 0.12, 10), C.orange, [4.7, TOP + 0.36, 5.5])); // tape and glue
    for (const s of [-1, 1]) T.push(tint(new THREE.TorusGeometry(0.06, 0.02, 6, 14), C.red, [-4.72 + s * 0.07, TOP + 0.02, 6.62], [Math.PI / 2, 0, 0]), tint(box(0.03, 0.015, 0.3, 0.005), '#c9ccd0', [-4.72 - s * 0.02, TOP + 0.02, 6.42], [0, s * 0.18, 0]));
    for (const x of [-4.6, 3.7]) T.push(tint(box(0.75, 0.38, 0.6, 0.04), C.wood, [x / BIG, 0.19, 6 - 1.5 / BIG]));
    kit.add(mesh(T)); }
  const toy = parts => { const m = mesh(parts); m.userData.v = { go: true }; kit.add(m); return m; };
  const truck = toy([tint(box(0.95, 0.12, 0.42, 0.04), '#2b3a4a', [0, 0.16, 0]), tint(box(0.32, 0.32, 0.42, 0.07), C.red, [0.3, 0.35, 0]), tint(box(0.2, 0.14, 0.44, 0.03), '#d9f5ff', [0.35, 0.42, 0]), tint(box(0.58, 0.2, 0.42, 0.03), C.blue, [-0.18, 0.31, 0]), tint(box(0.18, 0.18, 0.18, 0.02), C.yellow, [-0.32, 0.48, 0.03]), tint(box(0.18, 0.18, 0.18, 0.02), C.green, [-0.09, 0.48, -0.04]), ...wheels(0.3, 0.11, 0.2)]);
  const bus = toy([tint(box(1.15, 0.44, 0.46, 0.07), '#ffb81c', [-0.06, 0.38, 0]), tint(box(0.26, 0.26, 0.42, 0.06), '#ffb81c', [0.6, 0.28, 0]), tint(box(1.12, 0.035, 0.475, 0.01), '#151515', [-0.06, 0.32, 0]), ...[0, 1, 2, 3].map(i => tint(box(0.19, 0.15, 0.475, 0.02), '#d9f5ff', [-0.47 + i * 0.26, 0.47, 0])), tint(ball(0.035, 8), C.red, [0.42, 0.61, 0.13]), tint(ball(0.035, 8), C.red, [0.42, 0.61, -0.13]), ...wheels(0.38, 0.12, 0.21)]);
  const stadium = new THREE.Shape(); stadium.absarc(0.44, 0, 0.06, -Math.PI / 2, Math.PI / 2); stadium.absarc(-0.44, 0, 0.06, Math.PI / 2, Math.PI * 1.5);
  const NST = 46, sticks = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(stadium, { depth: 0.028, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -0.014).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.7 }), NST); sticks.castShadow = sticks.receiveShadow = true; sticks.frustumCulled = false; sticks.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 6), 7); sticks.userData.v = { go: true }; kit.add(sticks);
  const DYE = ['#e5484d', '#3aa655', '#3b8edb', '#f2c230', '#8d68cf']; for (let i = 0; i < NST; i++) sticks.setColorAt(i, new THREE.Color(i < 24 ? ['#ecca94', '#e6bf84', '#f0d2a2'][i % 3] : DYE[(i * 3) % 5]));
  const bx = new THREE.Vector3(), by = new THREE.Vector3(), bz = new THREE.Vector3(), bm = new THREE.Matrix4();
  const seg = (a, b, n) => { bx.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = bx.length(); bx.normalize(); bz.crossVectors(bx, by.set(...n)).normalize(); by.crossVectors(bz, bx); return { p: new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q: new THREE.Quaternion().setFromRotationMatrix(bm.makeBasis(bx, by, bz)), s: L }; };
  const hump = x => 0.62 * Math.max(0, 1 - (x / HALF) ** 2), pile = i => seg([3.05 + (i % 3) * 0.12, TOP + 0.02 + Math.floor(i / 4) * 0.03, 5.38 + (i % 4) * 0.11], [4.05 + (i % 3) * 0.12, TOP + 0.02 + Math.floor(i / 4) * 0.03, 5.36 + (i % 4) * 0.13], [0, 1, 0]);
  const knots = [-2.45, -1.47, -0.49, 0.49, 1.47, 2.45], cross = (n, lift) => Array.from({ length: n }, (_, i) => { const x = lerp(-2.2, 2.2, i / (n - 1)), y = TOP + 0.07 + lift(x); return seg([x, y, -0.5 + 6], [x, y, 0.5 + 6], [0, 1, 0]); });
  const run = (z, lift, n = [0, 1, 0]) => knots.slice(0, 5).map((x, i) => seg([x - 0.05, TOP + 0.03 + lift(x), 6 + z], [knots[i + 1] + 0.05, TOP + 0.03 + lift(knots[i + 1]), 6 + z], n));
  const none = () => 0, UP = TOP + 0.04;
  const SHAPES = { flat: [...run(-0.3, none), ...run(0.3, none), ...cross(14, none)], arch: [...run(-0.3, hump), ...run(0.3, hump), ...cross(14, hump), ...run(-0.52, x => hump(x) + 0.06, [0, 0, 1]), ...run(0.52, x => hump(x) + 0.06, [0, 0, 1])], tri: [...run(-0.42, none), ...run(0.42, none), ...cross(14, none)] };
  for (const s of [-1, 1]) { const z = 6 + s * 0.53, lo = [-2.36, -1.18, 0, 1.18, 2.36], hi = [-1.77, -0.59, 0.59, 1.77], h = UP + 0.78; hi.forEach((x, i) => SHAPES.tri.push(seg([lo[i], UP - 0.03, z], [x, h, z], [0, 0, 1]), seg([x, h, z], [lo[i + 1], UP - 0.03, z], [0, 0, 1]))); for (let i = 0; i < 3; i++) SHAPES.tri.push(seg([hi[i] - 0.06, h, z + s * 0.03], [hi[i + 1] + 0.06, h, z + s * 0.03], [0, 0, 1])); }
  for (const k in SHAPES) for (let i = SHAPES[k].length, j = 0; i < NST; i++, j++) SHAPES[k].push(pile(j));
  const ST = SHAPES.flat.map(o => ({ p: o.p.clone(), q: o.q.clone(), s: o.s, t: 1, from: null, v: new THREE.Vector3(), w: new THREE.Vector3(), fall: false }));
  let shape = 'flat', wanted = 'flat', broken = false, sag = 0, ride = null; const AX = new THREE.Vector3(), dq = new THREE.Quaternion();
  function build(k) { shape = k; broken = false; sag = 0; ST.forEach((s, i) => { const o = SHAPES[k][i]; s.fall = false; s.from = { p: s.p.clone(), q: s.q.clone(), s: s.s }; s.to = o; s.t = calm ? 1 : -(i % 23) * 0.022; }); park(); }
  function park() { for (const [m, x] of [[truck, -2.95], [bus, -4.2]]) Object.assign(m.userData, { x, y: 0, fall: false, tilt: 0, slot: x }); }
  function snapDown(at) { broken = true; ST.forEach((s, i) => { if (Math.abs(s.p.x) > HALF + 0.3 || s.p.z < 5.42) return; s.fall = true; s.t = 1; s.from = null; const n = Math.max(0, 1 - Math.abs(s.p.x - at) / 2.6); s.v.set((rnd() - 0.5) * 1.6, -1.5 * n + rnd() * 1.6, (rnd() - 0.5) * 2.6); s.w.set((rnd() - 0.5) * 9, (rnd() - 0.5) * 6, (rnd() - 0.5) * 9); s.floor = 0.09 + (i % 5) * 0.025; }); }
  const deck = x => Math.abs(x) < HALF ? 0.095 * clamp((HALF - Math.abs(x)) * 6) + (shape === 'arch' ? hump(x) : 0) - sag * (1 - (x / HALF) ** 2) : 0;
  park();
  // sends the truck across, then the bus. Resolves with how far they got: none, truck or both.
  const FAILS = { flat: truck, arch: bus, tri: null };
  function go(k = shape) {
    if (calm) { build(k); const f = FAILS[k]; if (f) { snapDown(0); for (let i = 0; i < 200; i++) moveSticks(0.02); Object.assign(f.userData, { x: 0, y: 0.06 - TOP, tilt: -0.35 }); if (f === bus) truck.userData.x = 3.4; } else { truck.userData.x = 4.2; bus.userData.x = 2.95; } return Promise.resolve(f === truck ? 'none' : f === bus ? 'truck' : 'both'); }
    if (broken || shape !== k || truck.userData.x !== truck.userData.slot) build(k);
    return new Promise(done => { ride = { done, t: -1.05, end: 0 }; });
  }
  function finish(r) { const d = ride?.done; ride = null; d?.(r); }
  const RES = { flat: 'none', arch: 'truck', tri: 'both' };
  function moveSticks(dt) {
    ST.forEach((s, i) => {
      if (s.fall) { s.v.y -= 15 * dt; s.p.addScaledVector(s.v, dt); const L = s.w.length(); if (L > 0.01) s.q.premultiply(dq.setFromAxisAngle(AX.copy(s.w).divideScalar(L), L * dt)); if (s.p.y < s.floor) { s.p.y = s.floor; s.v.y *= -0.25; s.v.x *= 0.5; s.v.z *= 0.5; s.w.multiplyScalar(0.35); AX.set(0, 1, 0).applyQuaternion(s.q); dq.setFromUnitVectors(AX, v3.set(0, AX.y < 0 ? -1 : 1, 0)); s.q.premultiply(dq); if (Math.abs(s.v.y) < 0.5) { s.v.set(0, 0, 0); s.w.set(0, 0, 0); s.fall = 'still'; } } if (s.fall === 'still') s.v.set(0, 0, 0); }
      else if (s.from) { s.t = Math.min(1, s.t + dt / 0.62); const f = smooth(clamp(s.t)); s.p.lerpVectors(s.from.p, s.to.p, f); s.p.y += Math.sin(f * Math.PI) * 0.85; s.q.slerpQuaternions(s.from.q, s.to.q, f); s.s = lerp(s.from.s, s.to.s, f); if (s.t >= 1) s.from = null; }
      const low = s.fall || s.from || Math.abs(s.p.x) > HALF || s.p.z < 5.42 ? 0 : sag * (1 - (s.p.x / HALF) ** 2); AX.set(s.p.x, s.p.y - low, s.p.z); M4.compose(AX, s.q, v3.set(s.s, 1, 1)); sticks.setMatrixAt(i, M4);
    }); sticks.instanceMatrix.needsUpdate = true;
  }
  const v3 = new THREE.Vector3();
  function moveBridge(dt) {
    kitOn = lerp(kitOn, tableOut ? 1 : 0, calm || snap ? 1 : 1 - Math.exp(-dt * 7)); kit.visible = kitOn > 0.03; const e = Math.max(0.001, kitOn); kit.scale.setScalar(e * BIG); kit.position.set(0, 0, 5.9 - 6 * e * BIG); if (!kit.visible && !ride) return;
    if (ride) {
      ride.t += dt; const f = FAILS[shape];
      if (ride.end) { if (ride.t > ride.end) finish(RES[shape]); }
      else if (ride.t > 0) {
        let load = 0; for (const [m, wait, home] of [[truck, 0, 4.25], [bus, shape === 'flat' ? 99 : 1.7, 2.98]]) { const u = m.userData; if (ride.t < wait) continue; const near = clamp((home - u.x) * 1.4, 0.12, 1); u.x = Math.min(home, u.x + dt * 2.15 * near * (shape === 'arch' && u.x < 0 && u.x > -2.2 ? 0.8 : 1)); const on = clamp((HALF - Math.abs(u.x)) / 1.6); load = Math.max(load, on * (f === m ? 1 : 0.18)); if (f === m && u.x > -0.12) { sag = 0; snapDown(u.x); u.fall = true; u.vy = 0.4; u.vr = -1.2; ride.end = ride.t + 1.5; } }
        if (!ride.end) { sag = lerp(sag, load * (shape === 'tri' ? 0.12 : 0.3), 1 - Math.exp(-dt * 9)); if (!f && bus.userData.x >= 2.97) ride.end = ride.t + 0.25; }
      }
    } else if (!broken) sag = lerp(sag, 0, 1 - Math.exp(-dt * 6));
    moveSticks(dt);
    for (const m of [truck, bus]) { const u = m.userData; if (u.fall) { u.vy -= 14 * dt; u.y += u.vy * dt; u.tilt += u.vr * dt; if (u.y < 0.07 - TOP) { u.y = 0.07 - TOP; u.vy *= -0.3; u.vr *= -0.3; if (Math.abs(u.vy) < 0.5) { u.fall = false; u.tilt = -0.22; } } } const g = mode === 'tour'; if (g) { m.position.set(m === truck ? 0.75 : -0.75, 0.05, 6.05); m.rotation.set(0, 0, 0); continue; } const d = broken && u.y < -0.1 || u.fall ? u.y : deck(u.x); m.position.set(u.x, TOP + d, 6); m.rotation.set(0, 0, u.y < -0.02 || u.fall ? u.tilt : Math.atan2(deck(u.x + 0.25) - deck(u.x - 0.25), 0.5)); }
  }

  /* ---------- where the camera goes ---------- */
  const STOPS = {
    hero: { at: [1, 3, 1.4], dir: [-0.17, 0.35, 1], w: 20.8, h: 14.5 }, gate: { at: [-7.4, 1.75, 2.4], dir: [0.12, 0.22, 1], w: 7, h: 5 },
    infant: { at: [-2.65, 1.02, 1.6], dir: [0.12, 0.3, 1], w: 5.1, h: 3 }, toddler: { at: [2.5, 1.02, 1.6], dir: [-0.12, 0.3, 1], w: 5.1, h: 3 }, preschool: { at: [-2.5, 3.4, -2.4], dir: [0.12, 0.2, 1], w: 5.1, h: 3.4 }, kinder: { at: [2.5, 3.4, -2.4], dir: [-0.12, 0.2, 1], w: 5.1, h: 3.4 },
    school: { at: [8.35, 0.9, -0.2], dir: [-0.06, 0.4, 1], w: 7.8, h: 6 }, day: { at: [0.8, 3.6, 0], dir: [0.1, 0.3, 1], w: 25, h: 17 }, tour: { at: [0, 3, 3.4], dir: [0.2, 0.24, 1], w: 13.5, h: 11 }, camp: { at: [0, 1.35, 6], dir: [0.16, 0.26, 1], w: 10.4, h: 5.4 }
  };
  if (mobile) STOPS.hero = { at: [0.1, 3.1, 1.6], dir: [-0.12, 0.33, 1], w: 15.5, h: 11.6 };
  let W = 1, Hh = 1, view = { a: 'hero', b: 'hero', f: 0 }, time = 500, shownTime = 500, mode = 'mix', running = true;
  const rectFor = k => mobile ? (k === 'hero' ? [0, 0.4, 1, 0.705] : k === 'tour' || k === 'camp' ? [0, 0.08, 1, 0.42] : k === 'day' ? [0, 0.09, 1, 0.5] : [0, 0.12, 1, 0.45]) : k === 'day' ? [0.36, 0.06, 1, 0.98] : [0.42, 0.05, 1, 0.98];
  const cur = { p: new THREE.Vector3(), t: new THREE.Vector3(), ox: 0, oy: 0, init: false };
  const orbit = { x: 0, y: 0, tx: 0, ty: 0 }, ptr = { x: 0, y: 0 };
  function solve(k) {
    const s = STOPS[k], [x0, y0, x1, y1] = rectFor(k), tan = Math.tan(cam.fov * Math.PI / 360), asp = W / Hh;
    const d = Math.max(s.h / (2 * tan * (y1 - y0)), s.w / (2 * tan * asp * (x1 - x0)));
    return { t: new THREE.Vector3(...s.at), dir: new THREE.Vector3(...s.dir).normalize(), d, ox: (0.5 - (x0 + x1) / 2) * W, oy: (0.5 - (y0 + y1) / 2) * Hh };
  }
  let ratio = Math.min(devicePixelRatio, mobile ? 1.75 : 1.8);
  function resize() { W = canvas.clientWidth || innerWidth; Hh = canvas.clientHeight || innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(W, Hh, false); cam.aspect = W / Hh; }
  resize(); addEventListener('resize', resize);

  /* ---------- light through the day ---------- */
  const KEYS = [[420, '#86c3f3', '#ffd7b0', '#ffc58f', 2.1, 1.5], [500, '#6fcdf5', '#d9f5ff', '#fff0d2', 2.3, 1.6], [720, '#3fbcf2', '#c9f0ff', '#fffaf0', 2.5, 1.75], [930, '#5cc5f0', '#e6f7ea', '#fff0cc', 2.35, 1.65], [1050, '#86b6f0', '#ffd9a0', '#ffc27d', 2.05, 1.45], [1100, '#7c7fdc', '#ffae8c', '#ffab70', 1.5, 1.2], [1140, '#33407f', '#f08a78', '#ff9a6e', 0.9, 0.95]].map(k => [k[0], ...k.slice(1, 4).map(c => new THREE.Color(c)), k[4], k[5]]);
  const cA = new THREE.Color(), cB = new THREE.Color();
  function light(t) {
    let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] < t) i++; const a = KEYS[i], b = KEYS[i + 1], f = clamp((t - a[0]) / (b[0] - a[0]));
    cA.lerpColors(a[1], b[1], f); cB.lerpColors(a[2], b[2], f); canvas.style.background = `linear-gradient(#${cA.getHexString()}, #${cB.getHexString()} 78%)`;
    sunL.color.lerpColors(a[3], b[3], f); sunL.intensity = lerp(a[4], b[4], f); hemi.intensity = lerp(a[5], b[5], f);
    const u = (t - 420) / 720, ang = lerp(Math.PI * 0.93, Math.PI * 0.07, u);
    sun.position.set(1.5 + Math.cos(ang) * 13.5, 2.2 + Math.sin(ang) * 11.2, -12);
    sunL.position.set(Math.cos(ang) * 13, 7 + Math.sin(ang) * 11, 14); const eve = clamp((t - 1005) / 110); const hush = clamp((t - 755) / 25) * clamp((900 - t) / 25); lamps.forEach(l => { l.intensity = lerp(4.2, 11, eve) * (1 - hush * 0.92); l.color.setRGB(1, lerp(0.95, 0.72, eve), lerp(0.86, 0.38, eve)); });
    fill.intensity = lerp(0.75, 0.35, eve) * (1 - hush * 0.6); sunMat.color.set(eve > 0.5 ? '#ff8f4a' : '#ffd23e');
  }
  let stateOf = () => 'room', snap = false; // snap: a scene that was out of sight appears already settled
  function send(p, st) {
    if (p.state === st) return; const a = p.root.position, key = st === 'meal' ? 'room' : st, s = p.spots[key];
    const same = Math.hypot(a.x - s[0], a.y - s[1], a.z - s[2]) < 0.05; p.state = st;
    if (same) { p.t = 1; p.from = null; p.face = s[3]; return; } p.from = a.clone(); p.to = new THREE.Vector3(s[0], s[1], s[2]); p.t = st === 'rest' ? 0.45 : -p.delay; p.face2 = s[3]; p.hopN = 5;
  }
  const v = new THREE.Vector3(), v2 = new THREE.Vector3();
  function movePeople(dt, now) {
    for (const p of people) {
      if (!p.fixed) {
        send(p, mode === 'day' ? stateOf(p.room, shownTime) : mode === 'tour' ? 'wave' : mode === 'mix' ? (p.room === 'preschool' ? 'build' : p.room === 'toddler' ? 'out' : 'room') : mode === 'school' ? (p.room === 'infant' ? 'room' : 'out') : 'room');
        if (p.from) { p.t = calm || snap ? 1 : p.t + dt / 1.7; const t = smooth(clamp(p.t)), far = Math.abs(p.from.y - p.to.y) > 1 || Math.abs(p.from.x - p.to.x) > 3; v.lerpVectors(p.from, p.to, t); if (far) { v.z += Math.sin(t * Math.PI) * 3.2; v.y += Math.sin(t * Math.PI) * 1.1; } v.y += Math.abs(Math.sin(t * Math.PI * p.hopN)) * 0.32 * (t < 1 ? 1 : 0); const dx = v.x - p.root.position.x, dz = v.z - p.root.position.z; if (Math.hypot(dx, dz) > 0.004) p.face = Math.atan2(dx, dz); p.root.position.copy(v); if (p.t >= 1) { p.from = null; p.face = p.face2; } }
        const lie = p.state === 'rest' && !p.from ? 1 : 0, k = 1 - Math.exp(-dt * 7); p.lie = lerp(p.lie, lie, k);
        const ms = Math.max(0.001, p.lie); p.mat.scale.setScalar(ms); p.mat.position.z = -0.6 * p.lie; const am = p.state === 'meal' && !p.from ? 1 : 0.001; p.apple.scale.setScalar(lerp(p.apple.scale.x, am, k));
      }
      p.vy -= 17 * dt; p.hop = Math.max(0, p.hop + p.vy * dt); if (p.hop === 0) p.vy = 0; p.spin = lerp(p.spin, 0, 1 - Math.exp(-dt * 4));
      const idle = calm ? 0 : Math.sin(now * 2.4 + p.seed) * 0.5 + 0.5, wave = mode === 'tour' && !p.fixed && !p.from && !calm ? Math.abs(Math.sin(now * 4 + p.seed * 2)) * 0.16 : 0;
      p.inner.position.y = p.hop + wave + p.lie * 0.3; p.inner.position.z = -0.75 * p.lie * 0.9 + (p.lie ? 0.35 * p.lie : 0); p.inner.scale.set(1 + idle * 0.012, 1 - idle * 0.022, 1 + idle * 0.012);
      p.inner.rotation.x = -Math.PI / 2 * p.lie * 0.98; p.inner.rotation.z = calm ? 0 : Math.sin(now * 1.7 + p.seed) * 0.035 * (1 - p.lie);
      let d = p.face - p.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.root.rotation.y += d * (1 - Math.exp(-dt * 8)); p.inner.rotation.y = p.spin;
      const yaw = clamp(ptr.x * 0.7 - Math.sin(p.root.rotation.y) * 0.6 + (calm ? 0 : Math.sin(now * 0.6 + p.seed * 3) * 0.25), -0.8, 0.8) * (1 - p.lie); p.head.rotation.y = lerp(p.head.rotation.y, yaw, 0.08); p.head.rotation.x = lerp(p.head.rotation.x, clamp(-ptr.y * 0.3, -0.25, 0.25) * (1 - p.lie), 0.08);
    }
    for (let i = 0; i < flagX.length; i += 3) flag.geometry.attributes.position.array[i + 2] = calm ? 0 : Math.sin(now * 3 - flagX[i] * 2.2) * 0.07 * Math.sin((flagX[i] / 2.7 + 0.5) * Math.PI); flag.geometry.attributes.position.needsUpdate = true;
  }
  const o3 = new THREE.Object3D();
  function moveThings(dt, now) {
    moveBridge(dt);
    const run = calm ? 6 : (now * 6.5) % 95 - 24; train.forEach(m => { const x = run - m.userData.o, e = clamp((9.6 - Math.abs(x)) / 1.3, 0.001, 1); m.position.x = x; m.scale.setScalar(e); m.visible = e > 0.01; });
    robot.rotation.y = calm ? 0.2 : Math.sin(now * 0.9) * 1.3; robot.position.x = 2.3 + (calm ? 0 : Math.sin(now * 0.45) * 0.35);
    balloon.position.set(6.8 + (calm ? 0 : Math.sin(now * 0.13) * 0.9), 7.4 + (calm ? 0 : Math.sin(now * 0.5) * 0.25), -5); balloon.visible = !(mobile && mode === 'mix'); balloon.rotation.y = calm ? 0 : now * 0.12;
    { const s = calm ? 0 : Math.max(0, Math.sin(now * 1.3)); soccer.position.x = 9.72 + s * 1.2; soccer.rotation.z = -s * 7; soccer.visible = mode !== 'tour'; }
    for (const c of traffic) { const L = 13, x = ((now * c.v + c.o) % (L * 2 + 3)) - L; const px2 = c.d * x; c.m.position.x = px2; const e = clamp((L - Math.abs(x)) / 1.1, 0.001, 1); const h = c.m.userData.v; h.h = Math.max(0, h.h - dt * 2.2); c.m.scale.setScalar(e); c.m.position.y = 0.05 + Math.sin(h.h * Math.PI) * 0.5 + (calm ? 0 : Math.abs(Math.sin(now * 9 + c.o)) * 0.015); c.m.visible = !calm || c.o < 3; }
    clouds.forEach((c, i) => { c.position.x += calm ? 0 : dt * (0.18 + i * 0.05); if (c.position.x > 24) c.position.x = -24; });
    for (const m of bubbles) { const u = m.userData.v; if (u.pop > 0) { u.pop -= dt; m.scale.setScalar(Math.max(0.001, u.pop > 1.4 ? 1.6 : 0.001)); if (u.pop <= 0) u.o = -now * u.s; continue; } const h = (now * u.s + u.o) % 6; m.position.set(u.x + Math.sin(now + u.o) * 0.3, h + 0.3, u.z); m.scale.setScalar(clamp(h * 2, 0.001, 1) * clamp((6 - h) * 2, 0.001, 1)); }
    if (cfT < 4.5) { cfT += dt; confetti.visible = true; CF.forEach((c, i) => { c.vy -= 7 * dt; c.vy *= 0.985; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; o3.position.set(c.x, Math.max(0.05, c.y), c.z); o3.rotation.set(c.a + cfT * c.w, cfT * c.w, 0); o3.scale.setScalar(cfT > 3.8 ? Math.max(0.001, (4.5 - cfT) / 0.7) : 1); o3.updateMatrix(); confetti.setMatrixAt(i, o3.matrix); }); confetti.instanceMatrix.needsUpdate = true; } else confetti.visible = false;
  }
  function moveCamera(dt) {
    const a = solve(view.a), b = solve(view.b), f = smooth(clamp(view.f)), k = !cur.init || calm || snap ? 1 : 1 - Math.exp(-dt * 5);
    orbit.x = lerp(orbit.x, orbit.tx, 1 - Math.exp(-dt * 8)); orbit.y = lerp(orbit.y, orbit.ty, 1 - Math.exp(-dt * 8));
    const t = v.lerpVectors(a.t, b.t, f), dir = v2.lerpVectors(a.dir, b.dir, f).normalize(), sway = calm || mobile ? 0 : 1;
    const d = lerp(a.d, b.d, f) + (view.a !== view.b && a.d < 14 && b.d < 14 ? Math.sin(f * Math.PI) * 3.5 : 0), yaw = Math.atan2(dir.x, dir.z) + orbit.x + ptr.x * 0.05 * sway, pit = clamp(Math.asin(dir.y) + orbit.y - ptr.y * 0.02 * sway, 0.04, 0.8);
    const px3 = t.x + Math.sin(yaw) * Math.cos(pit) * d, py = t.y + Math.sin(pit) * d, pz = t.z + Math.cos(yaw) * Math.cos(pit) * d;
    cur.p.lerp(o3.position.set(px3, py, pz), k); cur.t.lerp(t, k); cur.ox = lerp(cur.ox, lerp(a.ox, b.ox, f), k); cur.oy = lerp(cur.oy, lerp(a.oy, b.oy, f), k); cur.init = true;
    cam.position.copy(cur.p); cam.setViewOffset(W, Hh, cur.ox, cur.oy, W, Hh); cam.lookAt(cur.t);
  }

  /* ---------- touch ---------- */
  const ray = new THREE.Raycaster(), nd = new THREE.Vector2(); let down = null, dragSun = false;
  const hit = e => { const r = canvas.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(nd, cam); return ray.intersectObjects([...people.flatMap(p => [p.head, p.body]), ...(kit.visible ? [truck, bus, sticks] : []), ...bubbles, ...traffic.map(t => t.m), sunBall, school], false)[0]; };
  const poke = p => { p.vy = 5.6; p.hop = 0.01; p.spin = Math.PI * 2; };
  canvas.addEventListener('pointerdown', e => { const h = hit(e); down = { x: e.clientX, y: e.clientY, ox: orbit.tx, oy: orbit.ty, h, moved: false }; if (h && onSun && h.object === sunBall && mode === 'day') { dragSun = true; canvas.setPointerCapture(e.pointerId); } });
  addEventListener('pointermove', e => {
    ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1;
    if (dragSun) { const r = canvas.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, 0); ray.setFromCamera(nd, cam); const t = (-12 - ray.ray.origin.z) / ray.ray.direction.z, x = ray.ray.origin.x + ray.ray.direction.x * t, ang = Math.acos(clamp((x - 1.5) / 13.5, -0.976, 0.976)); onSun(clamp(420 + 720 * (Math.PI * 0.93 - ang) / (Math.PI * 0.86), 420, 1140)); return; }
    if (down) { const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 6) down.moved = true; if (down.moved) { orbit.tx = clamp(down.ox - dx * 0.0045, -0.75, 0.75); if (e.pointerType === 'mouse') orbit.ty = clamp(down.oy + dy * 0.003, -0.12, 0.45); } }
    else if (e.pointerType === 'mouse' && e.target === canvas) { const h = hit(e); canvas.style.cursor = h && h.object !== school ? 'pointer' : 'grab'; }
  });
  addEventListener('pointerup', e => {
    if (down && !down.moved && !dragSun && down.h) { const o = down.h.object, u = o.userData; if (u.p) { poke(u.p); talk = { p: u.p, until: performance.now() + 2600 }; onTap({ say: u.p.say, note: people.indexOf(u.p) }); } else if (u.v?.go) onTap({ go: true }); else if (u.v?.bubble) { u.v.pop = 1.5; onTap({ pop: true }); } else if (u.v?.honk) { u.v.h = 1; onTap({ honk: true }); } }
    down = null; dragSun = false;
  });
  addEventListener('pointercancel', () => { down = null; dragSun = false; });

  let talk = null; const api = {
    set(o) { if (o.view) { if (o.view.a !== view.a) { orbit.tx = orbit.ty = 0; } view = o.view; } if (o.mode && o.mode !== mode) { const was = mode; mode = o.mode; if (mode === 'tour') { finish(RES[shape]); build('tri'); } else if (was === 'tour') build(wanted); } if (o.time !== undefined) time = o.time; if (o.table !== undefined) tableOut = o.table; if (o.stateOf) stateOf = o.stateOf; if (o.running !== undefined) { if (o.running && !running) snap = true; running = o.running; } },
    bridge(k) { wanted = k; if (mode !== 'tour' && !ride) build(k); }, go(k) { wanted = k; return go(k); }, party() { cfT = 0; CF.forEach(c => Object.assign(c, { x: (Math.random() - 0.5) * 7, y: 1, z: 5, vx: (Math.random() - 0.5) * 7, vy: 7 + Math.random() * 8, vz: (Math.random() - 0.3) * 4, a: Math.random() * 6, w: 2 + Math.random() * 7 })); people.forEach((p, i) => setTimeout(() => poke(p), i * 60)); },
    cheer(room) { people.filter(p => p.room === room).forEach((p, i) => setTimeout(() => poke(p), 200 + i * 130)); },
    bubble() { if (!talk || performance.now() > talk.until) return null; talk.p.head.getWorldPosition(v); v.y += 0.42 * talk.p.size; v.project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * Hh }; },
    sayFrom(i, ms = 2600) { const p = people[i]; if (p) { talk = { p, until: performance.now() + ms }; poke(p); return p.say; } },
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, fps: Math.round(fps), ratio, shape, broken, states: people.filter(p => !p.fixed).map(p => p.state).join() }), sunAt() { sunBall.getWorldPosition(v).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * Hh }; }
  };
  let last = performance.now(), fps = 60, slow = 0;
  function frame(ts) {
    requestAnimationFrame(frame); if (!running || document.hidden) { last = ts; return; }
    const raw = (ts - last) / 1000; last = ts; const dt = Math.min(0.05, Math.max(0.001, raw)), now = ts / 1000; if (raw > 0) fps = lerp(fps, 1 / raw, 0.05); if (raw < 0.2 && (slow = fps < 42 ? slow + raw : Math.max(0, slow - raw)) > 2.5 && ratio > 1) { ratio = Math.max(1, ratio - 0.3); slow = 0; renderer.setPixelRatio(ratio); renderer.setSize(W, Hh, false); }
    shownTime = calm || snap || Math.abs(shownTime - time) < 1 ? time : lerp(shownTime, time, 1 - Math.exp(-dt * 7));
    light(shownTime); moveThings(dt, now); movePeople(dt, now); moveCamera(dt); snap = false; renderer.render(scene, cam); api.onframe?.();
  }
  requestAnimationFrame(frame); return api;
}

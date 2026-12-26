// Wave City: a city at night. A trunk-tower store (stacked monogram trunks) and a fountain-plaza atelier, stocked with black Coach bags that link to Amazon.
// city.html. Options: ?iphone (phone frame), ?tour (start the guided tour).
import { FRAME } from './frame.js';
import * as THREE from 'three';
import { logger } from './logger.js';

const q = new URLSearchParams(location.search);
const W = () => innerWidth, H = () => innerHeight;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W(), H(), false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05060d); scene.fog = new THREE.Fog(0x1a1330, 70, 230);
const camera = new THREE.PerspectiveCamera(62, W() / H(), 0.1, 300); camera.rotation.order = 'YXZ';
addEventListener('resize', () => { renderer.setSize(W(), H(), false); camera.aspect = W() / H(); camera.updateProjectionMatrix(); });

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = (k) => k * k * (3 - 2 * k);
let seed = 7; const R = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
// BoxGeometry faces: px, nx, py, ny, pz, nz (4 uvs each); scale uvs so a texture tiles every tx by ty metres
const tileUV = (g, w, h, d, tx, ty = tx) => { const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const [a, b] = dims[i >> 2]; uv.setXY(i, uv.getX(i) * a / tx, uv.getY(i) * b / ty); } return g; };
const BOX = new THREE.BoxGeometry(1, 1, 1);
const box = (w, h, d, mat, x, y, z, parent = scene) => { const m = new THREE.Mesh(BOX, mat); m.scale.set(w, h, d); m.position.set(x, y, z); parent.add(m); return m; };
const place = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const std = (o) => new THREE.MeshStandardMaterial(o), basic = (o) => new THREE.MeshBasicMaterial(o);

// ---------- materials ----------
const GOLD = std({ color: 0xd8ad55, emissive: 0x4a3208, roughness: 0.3, metalness: 0.35 });
const LEATHER = std({ color: 0x1f140d, emissive: 0x0a0604, roughness: 0.55 });
const LED = basic({ color: 0xffd79a }), LEDW = basic({ color: 0xfff3dc });
const glowTex = ctex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const glow = (x, y, z, s, color = 0xffd9a0, parent = scene, o = 1) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o })); sp.position.set(x, y, z); sp.scale.setScalar(s); parent.add(sp); return sp; };
const puddle = (x, y, z, s, color = 0xffc98a, o = 0.35) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), basic({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); return m; };
const bulbs = [];
const bulb = (x, y, z, s = 0.07, c = 0xffe2a8) => bulbs.push([x, y, z, s, c]);

// monogram canvas (original pattern: flower-in-circle, 4-point star, concave diamond, "WS" initials)
const monoTex = (base, gold) => ctex(512, 512, (g, w) => {
  g.fillStyle = base; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${R() * 0.1})`; g.fillRect(R() * w, R() * w, 2, 2); }
  const s = w / 4, m = s * 0.3;
  const star = (x, y, r, ri) => { g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? ri : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
  const motif = (k, x, y) => {
    g.fillStyle = gold;
    if (k === 0) { g.beginPath(); g.arc(x, y, m, 0, 7); g.fill(); g.fillStyle = base; for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(x + Math.cos(j * Math.PI / 2) * m * 0.42, y + Math.sin(j * Math.PI / 2) * m * 0.42, m * 0.3, 0, 7); g.fill(); } g.fillStyle = gold; g.beginPath(); g.arc(x, y, m * 0.14, 0, 7); g.fill(); }
    else if (k === 1) star(x, y, m, m * 0.28);
    else if (k === 2) { g.beginPath(); g.moveTo(x, y - m); g.quadraticCurveTo(x, y, x + m, y); g.quadraticCurveTo(x, y, x, y + m); g.quadraticCurveTo(x, y, x - m, y); g.quadraticCurveTo(x, y, x, y - m); g.fill(); g.beginPath(); g.moveTo(x, y - m); g.lineTo(x + m * 0.92, y); g.lineTo(x, y + m); g.lineTo(x - m * 0.92, y); g.closePath(); g.fill(); g.fillStyle = base; star(x, y, m * 0.55, m * 0.16); }
    else { g.font = `italic 700 ${m * 1.25}px Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WS', x, y + 2); }
  };
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const x = (c + (r % 2 ? 0.5 : 0)) * s, y = (r + 0.5) * s, k = (r * 3 + c) % 4; motif(k, x, y); if (x > w - s) motif(k, x - w, y); }
}, true);
const monoMat = (t) => std({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.32, roughness: 0.55 });
const MONO_B = monoTex('#5a3a22', '#c9a45c'), MONO_D = monoTex('#1d1b1c', '#b38f52');
const MB = monoMat(MONO_B), MD = monoMat(MONO_D);

// ---------- sky, stars, ground ----------
const sky = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); vec3 c = mix(vec3(.34,.15,.2), vec3(.09,.05,.17), smoothstep(0., .12, h)); c = mix(c, vec3(.012,.018,.055), smoothstep(.1, .6, h)); gl_FragColor = vec4(c, 1.); }' }));
scene.add(sky);
{ const p = []; for (let i = 0; i < 900; i++) { const a = R() * 6.283, y = 0.15 + R() * 0.85, r = Math.sqrt(1 - y * y); p.push(Math.cos(a) * r * 270, y * 270, Math.sin(a) * r * 270); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  sky.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe6ff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 })));
  const moon = glow(-120, 150, -200, 26, 0xfff1d6, sky); moon.material.fog = false; glow(-120, 150, -200, 9, 0xffffff, sky).material.fog = false; }
scene.add(new THREE.HemisphereLight(0x5a6aa8, 0x1a1410, 0.6));
const road = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), std({ color: 0x15161c, roughness: 0.35, metalness: 0.25 }));
road.rotation.x = -Math.PI / 2; scene.add(road);
const PAVE = std({ map: ctex(256, 256, (g, w) => { g.fillStyle = '#3a3a40'; g.fillRect(0, 0, w, w); g.strokeStyle = '#2a2a30'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, w); g.moveTo(0, i * w / 4); g.lineTo(w, i * w / 4); g.stroke(); } }, true), roughness: 0.7 });
{ const n = new THREE.Mesh(tileUV(new THREE.BoxGeometry(150, 0.15, 64), 150, 0.15, 64, 3), PAVE); n.position.set(0, 0.075, -26); scene.add(n);
  const s = new THREE.Mesh(tileUV(new THREE.BoxGeometry(150, 0.15, 26), 150, 0.15, 26, 3), PAVE); s.position.set(0, 0.075, 29); scene.add(s); }
{ const lm = basic({ color: 0xd8d2b8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), lane = new THREE.PlaneGeometry(3, 0.16);
  for (let x = -74; x < 75; x += 6) { const m = new THREE.Mesh(lane, lm); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, 11.25); scene.add(m); }
  const zebra = new THREE.PlaneGeometry(0.6, 8.4); for (let i = 0; i < 9; i++) for (const cx of [-3, 40]) { const m = new THREE.Mesh(zebra, lm); m.rotation.x = -Math.PI / 2; m.position.set(cx - 2.4 + i * 1.2, 0.02, 11.25); scene.add(m); } }

// ---------- collision ----------
const rects = [], segs = [], circles = [];
const solid = (x0, x1, z0, z1) => rects.push([x0, x1, z0, z1]);
const wall = (x0, z0, x1, z1) => segs.push([x0, z0, x1, z1]);
const segD = (px, pz, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(px - ax - t * dx, pz - az - t * dz); };
const ok = (x, z) => x > -58 && x < 58 && z > -29 && z < 22 && !rects.some(([a, b, c, d]) => x > a - 0.35 && x < b + 0.35 && z > c - 0.35 && z < d + 0.35) && !segs.some((s) => segD(x, z, s) < 0.35) && !circles.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);

// ---------- background towers ----------
const winTex = (warm) => ctex(256, 512, (g, w, h) => {
  g.fillStyle = '#0b0d16'; g.fillRect(0, 0, w, h);
  const cols = 6, rows = 16, cw = w / cols, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const lit = R() < 0.48, k = R(); g.fillStyle = !lit ? '#1a2030' : warm ? (k < 0.7 ? `hsl(38,90%,${60 + k * 20}%)` : '#cfe6ff') : (k < 0.6 ? `hsl(205,70%,${62 + k * 20}%)` : '#ffe0a8'); g.fillRect(c * cw + 5, r * rh + 6, cw - 10, rh - 12); }
}, true);
const WIN = [winTex(true), winTex(false), winTex(true)].map((t) => basic({ map: t }));
const ROOF = basic({ color: 0x0b0c12 });
const crowns = [0x31e6ff, 0xff3fae, 0xffc65a, 0x8a7bff];
const blinkers = [];
const tower = (x, z, w, d, h, front = true, fz = 1) => {
  const g = tileUV(new THREE.BoxGeometry(w, h, d), w, h, d, 8, 16), mi = WIN[Math.floor(R() * 3)];
  const m = new THREE.Mesh(g, [mi, mi, ROOF, ROOF, mi, mi]); m.position.set(x, h / 2, z); scene.add(m);
  solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
  if (R() < 0.45) box(w + 0.3, 0.5, d + 0.3, basic({ color: crowns[Math.floor(R() * 4)] }), x, h - 1.2, z);
  if (h > 45) blinkers.push(glow(x, h + 1.2, z, 3.2, 0xff2a2a));
  if (front && R() < 0.6) { const sh = box(w - 0.6, 3, 0.1, basic({ color: R() < 0.5 ? 0xffd9a0 : 0xbfe4ff }), x, 1.7, z + fz * (d / 2 + 0.06)); sh.material.color.multiplyScalar(0.75); }
};
for (let x = -66; x <= 66; x += 12) tower(x + (R() - 0.5) * 3, -40 - R() * 18, 9 + R() * 4, 10 + R() * 6, 36 + R() * 60, false);
for (let x = -70; x <= 70; x += 11) tower(x + (R() - 0.5) * 2, 30 + R() * 6, 9 + R() * 2, 12, 22 + R() * 55, true, -1);
for (const x of [-52, -40, 41, 53]) tower(x, -14, 11, 22, 26 + R() * 40);
// glass tower between the two stores: vertical LED fins
{ const t = ctex(256, 512, (g, w, h) => { g.fillStyle = '#0a1622'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#53f3ff'); gr.addColorStop(1, '#2a5cff'); g.fillStyle = gr; g.fillRect(i * 32 + 13, 0, 5, h); } for (let r = 0; r < 24; r++) { g.fillStyle = 'rgba(160,220,255,.12)'; g.fillRect(0, r * h / 24, w, 2); } }, true);
  const m = new THREE.Mesh(tileUV(new THREE.BoxGeometry(10, 62, 12), 10, 62, 12, 10, 20), basic({ map: t })); m.position.set(-1.5, 31, -16); scene.add(m); solid(-6.5, 3.5, -22, -10);
  box(6, 3.4, 0.12, basic({ color: 0x9fe8ff }), -1.5, 1.85, -9.93); blinkers.push(glow(-1.5, 63.5, -16, 4, 0xff2a2a)); }
// billboards
const board = (txt, sub, x, y, z, ry, w = 9, h = 4.5, bg = '#12081f', fg = '#ff5fc8') => { const t = ctex(512, 256, (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, cw - 16, ch - 16); g.fillStyle = fg; g.font = '700 74px Georgia,serif'; g.textAlign = 'center'; g.fillText(txt, cw / 2, 120); g.fillStyle = '#fff'; g.font = '34px system-ui,sans-serif'; g.fillText(sub, cw / 2, 190); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic({ map: t })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); glow(x, y, z + Math.cos(ry) * 0.5, w * 1.2, new THREE.Color(fg).getHex(), scene, 0.25); };
board('waveshops', 'walk in · tap to shop', -40, 20, -2.8, 0);
board('BLACK BAG EDIT', 'Coach · tap a bag to buy', 41, 22, -2.8, 0, 9, 4.5, '#050505', '#e8c27a');
board('WAVE CITY', 'open late tonight', 12, 18, 23.9, Math.PI, 10, 5, '#04121c', '#35e8ff');

// ---------- street lamps, string lights, trees, cars ----------
const POLE = std({ color: 0x15151a, roughness: 0.4, metalness: 0.6 });
for (let x = -55; x <= 55; x += 11) for (const [z, s] of [[6.6, 1], [15.9, -1]]) {
  box(0.16, 5.2, 0.16, POLE, x, 2.75, z); box(0.1, 0.1, 1.1, POLE, x, 5.3, z + s * 0.5); box(0.5, 0.18, 0.4, LEDW, x, 5.2, z + s * 1);
  glow(x, 5.05, z + s * 1, 2.6, 0xffe1b0); puddle(x, 0.03, z + s * 1, 7, 0xffcf8f, 0.32);
  if (s > 0) for (let i = 1; i < 14; i++) { const k = i / 14; bulb(x, 6.2 - Math.sin(k * Math.PI) * 1.4, 6.6 + k * 9.3, 0.09, i % 3 ? 0xffe2a8 : 0xff9ad5); }
}
const LEAF = std({ color: 0x0f2a18, roughness: 0.9, emissive: 0x03100a });
const tree = (x, z, s = 1) => { box(0.22 * s, 2.2 * s, 0.22 * s, LEATHER, x, 1.25 * s, z); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5 * s, 1), LEAF); f.position.set(x, 3.2 * s, z); f.scale.y = 1.3; scene.add(f);
  for (let i = 0; i < 55; i++) { const a = R() * 6.283, y = R() * 2 - 1, r = Math.sqrt(1 - y * y) * 1.55 * s; bulb(x + Math.cos(a) * r, 3.2 * s + y * 1.95 * s, z + Math.sin(a) * r, 0.05, 0xfff0c8); } solid(x - 0.2, x + 0.2, z - 0.2, z + 0.2); };
for (const x of [-49.5, -27.5, -5.5, 5.5, 33.5, 49.5]) tree(x, 5.6);
for (let x = -49.5; x <= 50; x += 11) tree(x, 18.2);
const cars = [];
{ const body = new THREE.BoxGeometry(4.3, 0.75, 1.85), cab = new THREE.BoxGeometry(2.3, 0.62, 1.65), cabM = std({ color: 0x0a0d14, roughness: 0.1, metalness: 0.8 });
  const cols = [0xf2c200, 0x111111, 0xf2c200, 0xb8bcc4, 0x7a0f1a, 0xf2c200, 0x0d1d3a, 0xe9e9ea, 0xf2c200, 0x222222];
  cols.forEach((c, i) => { const g = new THREE.Group(), dir = i % 2 ? 1 : -1; g.add(place(new THREE.Mesh(body, std({ color: c, roughness: 0.3, metalness: 0.5 })), 0, 0.65, 0)); g.add(place(new THREE.Mesh(cab, cabM), -0.3, 1.3, 0));
    for (const s of [-0.65, 0.65]) { glow(2.18, 0.7, s, 1.4, 0xffffff, g); glow(-2.18, 0.75, s, 0.9, 0xff1d1d, g); }
    g.rotation.y = dir > 0 ? 0 : Math.PI; g.position.set(-75 + i * 15 + R() * 6, 0, dir > 0 ? 13.6 : 8.9); scene.add(g); cars.push({ g, dir, v: 7 + R() * 6 }); }); }

// ---------- store 1: MAISON WAVE trunk tower (stacked monogram trunks over a glass ground floor) ----------
const trunk = (w, h, d, x, y, z, ry, mat, t = 0.45, led = true, parent = scene) => {
  const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = ry; parent.add(G);
  G.add(place(new THREE.Mesh(tileUV(new THREE.BoxGeometry(w, h, d), w, h, d, 2), mat), 0, h / 2, 0));
  const T = (sw, sh, sd, px, py, pz, m = LEATHER) => box(sw, sh, sd, m, px, py, pz, G);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) T(t, h, t, sx * w / 2, h / 2, sz * d / 2);
  for (const sy of [0, h]) { for (const sz of [-1, 1]) T(w, t, t, 0, sy, sz * d / 2); for (const sx of [-1, 1]) T(t, t, d, sx * w / 2, sy, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) T(t * 1.35, t * 1.35, t * 1.35, sx * w / 2, sy, sz * d / 2, GOLD); }
  for (const sz of [-1, 1]) { T(w, t * 0.6, t * 0.27, 0, h / 2, sz * (d / 2 + t * 0.135)); for (const sx of [-1, 1]) { T(t * 0.6, h, t * 0.36, sx * w / 4, h / 2, sz * (d / 2 + t * 0.18)); T(t * 0.5, t * 0.5, t * 0.2, sx * w / 4, h / 2, sz * (d / 2 + t * 0.4), GOLD); } }
  for (const sx of [-1, 1]) { T(t * 0.27, t * 0.6, d, sx * (w / 2 + t * 0.135), h / 2, 0); for (const sz of [-1, 1]) { T(t * 0.36, h, t * 0.6, sx * (w / 2 + t * 0.18), h / 2, sz * d / 4); T(t * 0.2, t * 0.5, t * 0.5, sx * (w / 2 + t * 0.4), h / 2, sz * d / 4, GOLD); } T(t * 0.3, t * 0.5, d * 0.25, sx * (w / 2 + t * 0.5), h * 0.74, 0); }
  T(t * 1.6, t * 2, t * 0.5, 0, h * 0.5, d / 2 + t * 0.25, GOLD);
  if (led) { const o = t / 2 + 0.03;
    for (const sz of [-1, 1]) { for (const sx of [-1, 1]) T(t * 0.18, h, 0.04, sx * w / 2, h / 2, sz * (d / 2 + o), LED); for (const sy of [0, h]) T(w, t * 0.18, 0.04, 0, sy, sz * (d / 2 + o), LED); }
    for (const sx of [-1, 1]) { for (const sz of [-1, 1]) T(0.04, h, t * 0.18, sx * (w / 2 + o), h / 2, sz * d / 2, LED); for (const sy of [0, h]) T(0.04, t * 0.18, d, sx * (w / 2 + o), sy, 0, LED); } }
  return G;
};
const TX = -16, TZ = -8;
{ let y = 4.9; const spec = [[14, 5, 12, 0, 0, MB], [13, 4.4, 11.4, 0.3, 0.05, MD], [14.3, 5, 12.2, -0.25, -0.03, MB], [12.6, 4.2, 11, 0.2, 0.06, MD], [13.6, 4.8, 11.8, -0.1, -0.02, MB]];
  for (const [w, h, d, ox, ry, m] of spec) { trunk(w, h, d, TX + ox, y, TZ, ry, m); y += h + 0.51; }
  box(12.6, y - 4.9, 10.6, basic({ color: 0x050403 }), TX, 4.9 + (y - 4.9) / 2, TZ);
  blinkers.push(glow(TX, y + 1.2, TZ, 4, 0xff2a2a));
  for (const sx of [-1, 1]) { glow(TX + sx * 7.3, 0.6, -1.4, 3, 0xffc070); puddle(TX + sx * 7.3, 0.17, -0.6, 6, 0xffb860, 0.4); } }
const signTex = (txt, px = 120) => ctex(1024, 200, (g, w, h) => { g.font = `400 ${px}px Didot,"Bodoni 72",Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,200,110,.9)'; g.shadowBlur = 22; g.fillStyle = '#f6d58c'; g.fillText(txt.split('').join(String.fromCharCode(8202)), w / 2, h / 2 + 6); });
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.25), basic({ map: signTex('MAISON WAVE'), transparent: true, depthWrite: false })); s.position.set(TX, 6.2, -1.62); scene.add(s); }
const CREAM = std({ color: 0xe9dcc4, emissive: 0x3a2e20, roughness: 0.6 });
const GLASS = std({ color: 0x9fb4c8, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false });
const MARBLE = std({ map: ctex(512, 512, (g, w) => { g.fillStyle = '#efe8dc'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(120,105,90,.35)'; for (let i = 0; i < 26; i++) { g.lineWidth = 0.6 + R() * 1.6; g.beginPath(); let x = R() * w, y = R() * w; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - 0.3) * 90; y += (R() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = 'rgba(160,140,110,.5)'; g.lineWidth = 2; g.strokeRect(0, 0, w, w); }, true), roughness: 0.25, emissive: 0x241d14 });
{ // ground floor: x -23..-9, z -14..-2, glass front recessed to z -2.6
  const fl = new THREE.Mesh(tileUV(new THREE.BoxGeometry(14, 0.1, 12), 14, 0.1, 12, 2), MARBLE); fl.position.set(TX, 0.15, TZ); scene.add(fl);
  const WOOD = std({ color: 0x3b2416, emissive: 0x140a04, roughness: 0.5 });
  box(0.3, 4.4, 12, CREAM, -22.85, 2.4, TZ); box(0.3, 4.4, 12, CREAM, -9.15, 2.4, TZ); box(14, 4.4, 0.3, WOOD, TX, 2.4, -13.85);
  box(14, 0.1, 12, basic({ color: 0xf4e4c4 }), TX, 4.55, TZ);
  const dl = new THREE.CircleGeometry(0.16, 20), dm = basic({ color: 0xffffff });
  for (let x = -21; x <= -11; x += 2.5) for (let z = -12.5; z <= -2.5; z += 2.5) { const c = new THREE.Mesh(dl, dm); c.rotation.x = Math.PI / 2; c.position.set(x, 4.485, z); scene.add(c); }
  for (const [a, b] of [[-23, -17.6], [-14.4, -9]]) { box(b - a, 4.3, 0.03, GLASS, (a + b) / 2, 2.35, -2.6); for (let x = a; x <= b + 0.01; x += (b - a) / 3) box(0.08, 4.3, 0.1, LEATHER, x, 2.35, -2.6); wall(a, -2.6, b, -2.6); }
  box(3.2, 0.9, 0.03, GLASS, TX, 4.05, -2.6); for (const x of [-17.6, -14.4]) box(0.14, 4.3, 0.16, GOLD, x, 2.35, -2.6); box(3.34, 0.14, 0.16, GOLD, TX, 3.6, -2.6);
  wall(-23, -14, -23, -2.6); wall(-9, -14, -9, -2.6); wall(-23, -14, -9, -14);
  // back wall display: 3 x 2 backlit niches
  box(9.4, 3.3, 0.4, WOOD, TX, 2.05, -13.5);
  const back = basic({ color: 0xffe9c2, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  for (const x of [-19, -16, -13]) for (const y of [1.0, 2.25]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.12), back); p.position.set(x, y + 0.6, -13.29); scene.add(p); box(2.8, 0.06, 0.5, WOOD, x, y, -13.05); }
  wall(-20.8, -12.6, -11.2, -12.6);
  // centre table of small monogram trunks
  trunk(2.2, 0.7, 1.3, TX, 0.42, TZ, 0.1, MB, 0.06, false); trunk(1.8, 0.6, 1.1, TX + 0.1, 1.2, TZ, -0.15, MD, 0.06, false); trunk(1.3, 0.5, 0.9, TX - 0.05, 1.88, TZ, 0.25, MB, 0.06, false);
  circles.push([TX, TZ, 1.6]);
  for (const z of [-11, -6]) for (const sx of [-1, 1]) trunk(1.6, 0.55, 1, TX + sx * 5.6, 0.42, z, Math.PI / 2, sx > 0 ? MD : MB, 0.05, false);
  const pl = new THREE.PointLight(0xffd7a0, 45, 16, 2); pl.position.set(TX, 4, -9); scene.add(pl);
}

// ---------- store 2: WAVE ATELIER (stone palazzo, giant bag on the roof, fountain plaza in front) ----------
const FX = 18, FZ = -15;
const stone = (w, h, cols, rows, emit, band) => ctex(1024, Math.round(1024 * h / w), (g, cw, ch) => {
  const sx = cw / w, sy = ch / h;
  g.fillStyle = emit ? '#2c2519' : '#d8ccb4'; g.fillRect(0, 0, cw, ch);
  if (!emit) { g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = 1.5; for (let y = 0; y < h; y += 0.6) { g.beginPath(); g.moveTo(0, y * sy); g.lineTo(cw, y * sy); g.stroke(); } }
  g.fillStyle = emit ? '#8a6a2a' : '#b8a37a'; g.fillRect(0, 0, cw, 0.35 * sy); if (band) g.fillRect(0, ch - band * sy, cw, 0.18 * sy);
  const top = band ? h - band - 0.6 : h - 0.8, ww = w / cols;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const rh = (top - 0.8) / rows, x = (c + 0.25) * ww * sx, wd = ww * 0.5 * sx, y = (0.8 + r * rh + 0.5) * sy, hh = (rh - 1) * sy;
    const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#ffe6b0'); gr.addColorStop(1, '#ffb75a'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x, y + wd / 2); g.arc(x + wd / 2, y + wd / 2, wd / 2, Math.PI, 0); g.lineTo(x + wd, y + hh); g.closePath(); g.fill();
    g.strokeStyle = emit ? '#3a2a10' : '#5a4630'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + wd / 2, y); g.lineTo(x + wd / 2, y + hh); g.moveTo(x, y + hh * 0.55); g.lineTo(x + wd, y + hh * 0.55); g.stroke();
  }
});
const stoneMat = (w, h, c, r, band) => std({ map: stone(w, h, c, r, false, band), emissiveMap: stone(w, h, c, r, true, band), emissive: 0xffffff, roughness: 0.8 });
{ const front = stoneMat(24, 10, 8, 2, 2), side = stoneMat(16, 10, 5, 2, 0), roof = std({ color: 0x1b1a1e });
  const ceil = basic({ map: ctex(512, 512, (g, w) => { g.fillStyle = '#f7e9cc'; g.fillRect(0, 0, w, w); g.strokeStyle = '#c9b48a'; g.lineWidth = 14; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, w); g.moveTo(0, i * w / 4); g.lineTo(w, i * w / 4); g.stroke(); } }) });
  const mass = new THREE.Mesh(new THREE.BoxGeometry(24, 10, 16), [side, side, roof, ceil, front, side]); mass.position.set(FX, 11.2, FZ); scene.add(mass);
  const lower = std({ map: stone(9, 6, 2, 1, false, 0), emissiveMap: stone(9, 6, 2, 1, true, 0), emissive: 0xffffff, roughness: 0.8 });
  for (const sx of [-1, 1]) { box(9, 6, 0.5, lower, FX + sx * 7.5, 3.2, -7.25); wall(FX + sx * 3, -7.25, FX + sx * 12, -7.25); }
  const inner = std({ color: 0xf1e7d6, emissive: 0x3b3226, roughness: 0.6 });
  box(0.5, 6, 16, inner, 6.25, 3.2, FZ); box(0.5, 6, 16, inner, 29.75, 3.2, FZ); box(24, 6, 0.5, inner, FX, 3.2, -22.75);
  wall(6.25, -23, 6.25, -7); wall(29.75, -23, 29.75, -7); wall(6, -22.75, 30, -22.75);
  const fl = new THREE.Mesh(tileUV(new THREE.BoxGeometry(24, 0.1, 16), 24, 0.1, 16, 2), MARBLE); fl.position.set(FX, 0.15, FZ); scene.add(fl);
  // gold arch entrance
  const arch = new THREE.Mesh(new THREE.TorusGeometry(3, 0.14, 8, 48, Math.PI), GOLD); arch.position.set(FX, 3.15, -6.94); scene.add(arch);
  for (const sx of [-1, 1]) box(0.28, 2.95, 0.28, GOLD, FX + sx * 3, 1.67, -6.94);
  const spand = std({ map: stone(6, 3, 1, 0, false, 0), roughness: 0.8, emissive: 0x2c2519 });
  { const sh = new THREE.Shape(); sh.moveTo(-3, 0); sh.absarc(0, 0, 3, Math.PI, 0, true); sh.lineTo(3, 3.05); sh.lineTo(-3, 3.05); sh.closePath();
    const sp = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: false }), spand); sp.position.set(FX, 3.15, -7.45); scene.add(sp); }
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.6), basic({ map: signTex('WAVE ATELIER'), transparent: true, depthWrite: false })); sg.position.set(FX, 7.15, -6.85); scene.add(sg);
  for (let x = 6; x <= 30.01; x += 0.5) { bulb(x, 16.25, -6.9, 0.06); bulb(x, 8.25, -6.9, 0.05); }
  for (let y = 0.4; y < 16.2; y += 0.5) for (const x of [6, 30]) bulb(x, y, -6.9, 0.05);
  // roof: giant monogram handbag
  const bag = new THREE.Group(); bag.position.set(FX, 16.56, FZ); scene.add(bag);
  const bt = MONO_B.clone(); bt.repeat.set(0.5, 0.5); bt.needsUpdate = true;
  const bs = new THREE.Shape(); bs.moveTo(-5.4, 0); bs.lineTo(5.4, 0); bs.lineTo(4.4, 5.5); bs.lineTo(-4.4, 5.5); bs.closePath();
  const bg = new THREE.ExtrudeGeometry(bs, { depth: 3.4, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelSegments: 3 }); bg.translate(0, 0, -1.7);
  bag.add(new THREE.Mesh(bg, monoMat(bt)));
  const fs = new THREE.Shape(); fs.moveTo(-4.5, 5.6); fs.lineTo(4.5, 5.6); fs.lineTo(4.1, 2.7); fs.quadraticCurveTo(0, 1.5, -4.1, 2.7); fs.closePath();
  bag.add(place(new THREE.Mesh(new THREE.ExtrudeGeometry(fs, { depth: 0.16, bevelEnabled: false }), LEATHER), 0, 0, 2.09));
  box(1, 1.15, 0.3, GOLD, 0, 2.35, 2.35, bag); box(0.45, 0.45, 0.1, LEATHER, 0, 2.3, 2.52, bag);
  for (const z of [-1, 1]) bag.add(place(new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.28, 10, 40, Math.PI), GOLD), 0, 5.7, z));
  for (const sx of [-1, 1]) glow(FX + sx * 5, 16.6, -6.6, 5, 0xffc070, scene, 0.6);
  // interior: columns, back arch niches with plinths, round pedestals, ring chandelier
  const COL = std({ color: 0xf6f0e4, emissive: 0x2a241c, roughness: 0.4 }), colG = new THREE.CylinderGeometry(0.35, 0.35, 6, 20);
  for (const x of [10, 26]) for (const z of [-11, -15, -19]) { const c = new THREE.Mesh(colG, COL); c.position.set(x, 3.2, z); scene.add(c); circles.push([x, z, 0.7]); }
  const nicheT = ctex(256, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff3d6'); gr.addColorStop(1, '#f0c98a'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, h); g.lineTo(0, w / 2); g.arc(w / 2, w / 2, w / 2, Math.PI, 0); g.lineTo(w, h); g.closePath(); g.fill(); });
  for (const x of [12, 18, 24]) { const n = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.6), basic({ map: nicheT, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); n.position.set(x, 2.3, -22.49); scene.add(n); box(1.4, 1.0, 0.7, COL, x, 0.7, -22.1); }
  wall(10.5, -21.5, 25.5, -21.5);
  const pedG = new THREE.CylinderGeometry(0.5, 0.55, 1.0, 28), ringG = new THREE.TorusGeometry(0.52, 0.03, 6, 32);
  for (const x of [13, 18, 23]) { const p = new THREE.Mesh(pedG, COL); p.position.set(x, 0.7, -14); scene.add(p); const r = new THREE.Mesh(ringG, GOLD); r.rotation.x = Math.PI / 2; r.position.set(x, 1.19, -14); scene.add(r); circles.push([x, -14, 0.9]); }
  const ch = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.06, 8, 64), LED); ch.rotation.x = Math.PI / 2; ch.position.set(FX, 5.4, FZ); scene.add(ch);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; bulb(FX + Math.cos(a) * 2.4, 5.2, FZ + Math.sin(a) * 2.4, 0.08, 0xfff3dc); }
  const pl = new THREE.PointLight(0xffdcaa, 70, 22, 2); pl.position.set(FX, 5, FZ); scene.add(pl);
  for (const sx of [-1, 1]) { tree(FX + sx * 10, -4.5, 0.8); box(2.2, 0.9, 1.2, LEATHER, FX + sx * 10, 0.6, -4.5); }
}

// ---------- the fountain ----------
const FT = V(FX, 0, -0.6), drops = [];
{ const ST = std({ color: 0xe6dcc8, emissive: 0x2b261e, roughness: 0.5 });
  const lathe = (pts, y = 0) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 64), ST); m.position.set(FT.x, y, FT.z); scene.add(m); return m; };
  lathe([[3.3, 0.15], [3.85, 0.15], [3.95, 0.3], [3.95, 0.7], [3.75, 0.82], [3.45, 0.78], [3.4, 0.4]]);
  const water = new THREE.Mesh(new THREE.CircleGeometry(3.42, 64), std({ color: 0x1d5f8c, emissive: 0x0c3a5a, roughness: 0.05, metalness: 0.4 })); water.rotation.x = -Math.PI / 2; water.position.set(FT.x, 0.55, FT.z); scene.add(water);
  lathe([[0, 0.5], [0.45, 0.5], [0.3, 1.0], [0.28, 1.5], [0.5, 1.6], [1.5, 1.7], [1.55, 1.85], [1.4, 1.9], [0.3, 1.95], [0.22, 2.5], [0.8, 2.6], [0.82, 2.72], [0.2, 2.78], [0.14, 3.1]]);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.96, 0.05, 6, 96), LED); ring.rotation.x = Math.PI / 2; ring.position.set(FT.x, 0.72, FT.z); scene.add(ring);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; glow(FT.x + Math.cos(a) * 3.1, 0.75, FT.z + Math.sin(a) * 3.1, 1.2, 0x8fdcff, scene, 0.7); }
  const ss = new THREE.Shape(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 2, r = k % 2 ? 0.16 : 0.62; ss.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(ss, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }), GOLD); star.geometry.center(); star.position.set(FT.x, 3.75, FT.z); scene.add(star); drops.star = star;
  glow(FT.x, 3.75, FT.z, 3, 0xffd890, scene, 0.6);
  const pl = new THREE.PointLight(0x9fdcff, 30, 14, 2); pl.position.set(FT.x, 1.5, FT.z + 1); scene.add(pl);
  circles.push([FT.x, FT.z, 4.3]);
  for (const [dx, dz] of [[-6, -2.5], [6, -2.5], [-6, 2.8], [6, 2.8]]) { box(0.14, 3.6, 0.14, POLE, FT.x + dx, 1.95, FT.z + dz); box(0.36, 0.5, 0.36, LEDW, FT.x + dx, 3.9, FT.z + dz); glow(FT.x + dx, 3.9, FT.z + dz, 2.2, 0xffe1b0); puddle(FT.x + dx, 0.17, FT.z + dz, 5, 0xffcf8f, 0.3); solid(FT.x + dx - 0.1, FT.x + dx + 0.1, FT.z + dz - 0.1, FT.z + dz + 0.1); }
  // water: centre plume, two overflow curtains, 12 inward rim jets
  const P = []; const add = (n, f) => { for (let i = 0; i < n; i++) P.push(f(i, n)); };
  add(160, () => { const a = R() * 6.283, s = R() * 0.5; return { p: V(0, 3.1, 0), v: V(Math.cos(a) * s, 4.2 + R() * 0.8, Math.sin(a) * s), L: 0.95 + R() * 0.2, ph: R() }; });
  for (const [r, y] of [[1.55, 1.85], [0.82, 2.72]]) add(180, () => { const a = R() * 6.283; return { p: V(Math.cos(a) * r, y, Math.sin(a) * r), v: V(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5), L: Math.sqrt(2 * (y - 0.55) / 9.8), ph: R() }; });
  add(360, (i) => { const a = (i % 12) / 12 * 6.283; return { p: V(Math.cos(a) * 3.4, 0.8, Math.sin(a) * 3.4), v: V(-Math.cos(a) * 1.55, 3.6, -Math.sin(a) * 1.55), L: 0.76, ph: R() }; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(P.length * 3), 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex, color: 0xd8f1ff, size: 0.16, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); pts.position.copy(FT); pts.frustumCulled = false; scene.add(pts);
  drops.P = P; drops.g = g; }
const tickFountain = (t) => { const a = drops.g.attributes.position; drops.P.forEach((d, i) => { const k = ((t / d.L + d.ph) % 1) * d.L; a.setXYZ(i, d.p.x + d.v.x * k, d.p.y + d.v.y * k - 4.9 * k * k, d.p.z + d.v.z * k); }); a.needsUpdate = true; drops.star.rotation.y = t * 0.6; };

// ---------- fairy bulbs (one instanced mesh) ----------
{ const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), basic({ color: 0xffffff }), bulbs.length), m = new THREE.Matrix4(), c = new THREE.Color();
  bulbs.forEach(([x, y, z, s, col], i) => { im.setMatrixAt(i, m.makeScale(s, s, s).setPosition(x, y, z)); im.setColorAt(i, c.setHex(col)); }); scene.add(im); }

// ---------- black Coach bags (photo cut-outs) ----------
const SRCH = (t) => 'https://www.amazon.com/s?k=' + encodeURIComponent(t) + '&tag=littlewavestu-20';
const BAGS = [
  { k: 'tabby20', t: 'Coach Tabby Shoulder Bag 20', p: 375, at: [-19, 2.28, -13.0], h: 0.62 },
  { k: 'quiltedtabby', t: "Coach Women's Quilted Leather Tabby 20 Shoulder Bag", p: 395, at: [-16, 2.28, -13.0], w: 0.62 },
  { k: 'tabbychain', t: "Coach Women's Tabby Chain Crossbody Bag 19", p: 325, at: [-13, 2.28, -13.0], w: 0.55 },
  { k: 'brookflap', t: 'Coach Brook Flap Bag with Chain', p: 275, at: [-19, 1.03, -13.0], h: 0.62 },
  { k: 'rogue', t: "Coach Women's Rogue Bag 31", p: 755.25, at: [-16, 1.03, -13.0], w: 0.7 },
  { k: 'ergo', t: "Coach Women's Belted Ergo Shoulder Bag 26", p: 295, at: [-13, 1.03, -13.0], h: 0.62 },
  { k: 'jules', t: 'Coach Unisex Jules Hobo', p: 300, at: [12, 1.2, -22.05], h: 0.75 },
  { k: 'lana', t: "Coach Women's Leather Lana Shoulder Bag", p: 276.5, at: [18, 1.2, -22.05], h: 0.7 },
  { k: 'chelsea', t: "Coach Women's Chelsea Shoulder Bag 30", p: 325, at: [24, 1.2, -22.05], h: 0.75 },
  { k: 'brooklyn', t: "Coach Women's Brooklyn Shoulder Bag 26", p: 195, at: [13, 1.2, -14], h: 0.66 },
  { k: 'plaza18', t: "Coach Women's Plaza Bag 18", p: 95, at: [18, 1.2, -14], h: 0.66 },
  { k: 'upcrafted', t: "Coach Women's Signature Upcrafted Leather Plaza Bag", p: 135, at: [23, 1.2, -14], h: 0.66 },
];
const texL = new THREE.TextureLoader(), bagMeshes = [], halos = [];
const haloM = basic({ map: glowTex, color: 0xffd27a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const tagTex = (b) => ctex(256, 64, (g, w, h) => { g.fillStyle = '#0d0c10'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a45c'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); g.fillStyle = '#f3e3bd'; g.font = '600 22px Georgia,serif'; g.textAlign = 'center'; g.fillText(b.t.replace(/^Coach (Women's |Unisex )?/, '').replace(/ Shoulder Bag| Bag/, '').slice(0, 20), w / 2, 28); g.fillStyle = '#e8c27a'; g.font = '20px system-ui'; g.fillText('$' + b.p.toFixed(b.p % 1 ? 2 : 0) + ' · tap to buy', w / 2, 52); });
for (const b of BAGS) {
  const t = texL.load(`coach/${b.k}.webp`, (tx) => { const a = tx.image.width / tx.image.height; m.scale.set(b.w || b.h * a, b.w ? b.w / a : b.h, 1); m.position.y = b.at[1] + m.scale.y / 2 + 0.01; }); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }));
  m.position.set(b.at[0], b.at[1] + 0.3, b.at[2]); m.scale.set(0.5, 0.5, 1); m.userData.bag = b; scene.add(m); bagMeshes.push(m);
  const ped = b.at[2] === -14, tz = ped ? -13.47 : b.at[2] + (b.at[0] < 0 ? 0.22 : 0.37);
  const tg = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.11), basic({ map: tagTex(b), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); tg.position.set(b.at[0], b.at[1] - (ped ? 0.25 : b.at[0] < 0 ? 0.03 : 0.25), tz + 0.03); scene.add(tg);
  const hs = b.at[0] < 0 ? 0.75 : 1.1, hl = new THREE.Mesh(new THREE.PlaneGeometry(hs, hs), haloM.clone()); hl.rotation.x = -Math.PI / 2; hl.position.set(b.at[0], b.at[1] + 0.02, b.at[2]); scene.add(hl); halos.push(hl);
}

// ---------- tap a bag: card with Amazon link ----------
const ray = new THREE.Raycaster(), bk = document.getElementById('bk'); let bkOpen = null;
const bkClose = () => { bk.style.display = 'none'; bkOpen = null; };
document.getElementById('bkX').onclick = bkClose;
document.getElementById('bkBuy').onclick = () => { const b = bkOpen; logger.event('buy_click', { action: 'buy', item_id: 'coach_' + b.k, item_name: b.t, house: 'city', store: 'amazon', price: b.p }); window.open(SRCH(b.t + ' black'), '_blank', 'noopener'); };
const tapBag = (v) => {
  ray.setFromCamera(v, camera); const hit = ray.intersectObjects(bagMeshes)[0]; if (!hit || hit.distance > 12) return false;
  const b = bkOpen = hit.object.userData.bag; stopTour();
  document.getElementById('bkImg').src = `coach/${b.k}.webp`; document.getElementById('bkT').textContent = b.t; document.getElementById('bkP').textContent = `Black · about $${b.p.toFixed(2)} on Amazon`;
  bk.style.display = 'flex'; logger.event('view_item', { item_id: 'coach_' + b.k, item_name: b.t, house: 'city', store: 'amazon', price: b.p }); return true;
};

// ---------- walking ----------
const me = { x: 3, z: 21, yaw: 0.12, pitch: 0.12 };
const keys = {}, joy = { x: 0, y: 0 };
addEventListener('keydown', (e) => { if (e.key === 'Escape') bkClose(); keys[e.key.toLowerCase()] = 1; if (e.key.startsWith('Arrow')) e.preventDefault(); stopTour(); });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = 0; });
let drag = null, down = null;
canvas.addEventListener('pointerdown', (e) => { stopTour(); down = { x: e.clientX, y: e.clientY, t: performance.now() }; drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!drag || drag.id !== e.pointerId) return; me.yaw += (e.clientX - drag.x) * 0.005; me.pitch = clamp(me.pitch + (e.clientY - drag.y) * 0.004, -1.1, 1.1); drag.x = e.clientX; drag.y = e.clientY; });
canvas.addEventListener('pointerup', (e) => { drag = null; if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && performance.now() - down.t < 450) tapBag(new THREE.Vector2(e.clientX / W() * 2 - 1, -(e.clientY / H()) * 2 + 1)); down = null; });
canvas.addEventListener('pointercancel', () => { drag = null; });
const jEl = document.getElementById('joy'), kEl = document.getElementById('knob');
let jId = null;
const jMove = (e) => { const r = jEl.getBoundingClientRect(), s = FRAME ? FRAME.s : 1, Rr = r.width / 2 / s; let dx = e.clientX - (r.left / s + Rr), dy = e.clientY - (r.top / s + Rr); if (FRAME) { dx = e.clientX - ((r.left - document.body.getBoundingClientRect().left) / s + Rr); dy = e.clientY - ((r.top - document.body.getBoundingClientRect().top) / s + Rr); } const l = Math.hypot(dx, dy), m = Math.min(l, Rr * 0.7) / (l || 1); joy.x = dx * m / (Rr * 0.7); joy.y = dy * m / (Rr * 0.7); kEl.style.transform = `translate(${dx * m}px,${dy * m}px)`; };
jEl.addEventListener('pointerdown', (e) => { stopTour(); jId = e.pointerId; jEl.setPointerCapture(jId); jMove(e); e.preventDefault(); });
jEl.addEventListener('pointermove', (e) => { if (e.pointerId === jId) jMove(e); });
const jEnd = () => { jId = null; joy.x = joy.y = 0; kEl.style.transform = ''; };
jEl.addEventListener('pointerup', jEnd); jEl.addEventListener('pointercancel', jEnd);
const step = (dt) => {
  const k = (a, b) => (keys[a] || keys[b] ? 1 : 0);
  const fwd = k('arrowup', 'w') - k('arrowdown', 's') - joy.y, side = k('d', '') - k('a', '');
  me.yaw += (k('arrowleft', 'q') - k('arrowright', 'e')) * 1.8 * dt - joy.x * 1.7 * dt;
  if (!fwd && !side) return;
  const sp = 3.2 * dt, fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
  const nx = me.x + (fx * fwd + -fz * side) * sp, nz = me.z + (fz * fwd + fx * side) * sp;
  if (ok(nx, nz)) { me.x = nx; me.z = nz; } else if (ok(nx, me.z)) me.x = nx; else if (ok(me.x, nz)) me.z = nz;
};

// ---------- guided tour: across the avenue, into the trunk tower, out to the fountain, into the atelier ----------
const EYE = 1.75;
const stops = [
  [-6, 13, -16, 14, -6], [-16, 3, -16, 3, -8], [-16, -5.5, -16, 1.7, -13.3], [-14.2, -10.6, -13, 1.6, -13.2], [-18, -10.6, -19, 2.4, -13.2],
  [-15, 2, 10, 3, -1], [8, 6.5, 18, 2.2, -0.6], [18, 8.5, 18, 13, -12], [18, -5.5, 18, 1.5, -14], [18, -11, 18, 1.5, -22.3], [15.5, -11.5, 13, 1.4, -14],
];
let tour = null;
const tourBtn = document.getElementById('tour');
function stopTour() { if (!tour) return; tour = null; tourBtn.innerHTML = '&#9654; Tour'; }
const startTour = () => {
  const f = V(-Math.sin(me.yaw) * Math.cos(me.pitch), Math.sin(me.pitch), -Math.cos(me.yaw) * Math.cos(me.pitch));
  tour = { k: 0, t: 0, P: [V(me.x, EYE, me.z), ...stops.map((s) => V(s[0], EYE, s[1]))], L: [V(me.x, EYE, me.z).add(f.multiplyScalar(6)), ...stops.map((s) => V(s[2], s[3], s[4]))] };
  tourBtn.innerHTML = '&#9632; Stop'; logger.event('tour_start', { page: 'city' });
};
tourBtn.addEventListener('click', (e) => { e.stopPropagation(); if (tour) stopTour(); else startTour(); });
const look = new THREE.Vector3(), pos = new THREE.Vector3();
const tourStep = (dt) => {
  tour.t += dt; const seg = 4, hold = 1.4;
  if (tour.t > seg + hold) { tour.t = 0; tour.k++; }
  if (tour.k >= tour.P.length - 1) { stopTour(); return; }
  const s = ease(clamp(tour.t / seg, 0, 1)), k = tour.k;
  pos.lerpVectors(tour.P[k], tour.P[k + 1], s); look.lerpVectors(tour.L[k], tour.L[k + 1], s);
  camera.position.copy(pos); camera.lookAt(look);
  me.x = pos.x; me.z = pos.z; const d = look.clone().sub(pos); me.yaw = Math.atan2(-d.x, -d.z); me.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
};

// ---------- loop ----------
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  if (tour) tourStep(dt); else if (!bkOpen) { step(dt); camera.position.set(me.x, EYE, me.z); camera.rotation.set(me.pitch, me.yaw, 0); }
  sky.position.copy(camera.position);
  tickFountain(t);
  for (const c of cars) { c.g.position.x += c.dir * c.v * dt; if (c.g.position.x > 78) c.g.position.x = -78; if (c.g.position.x < -78) c.g.position.x = 78; }
  blinkers.forEach((b, i) => { b.material.opacity = Math.sin(t * 2.4 + i) > 0.3 ? 1 : 0.08; });
  halos.forEach((h, i) => { h.material.opacity = 0.35 + 0.3 * Math.sin(t * 2.2 + i); });
  renderer.render(scene, camera);
});
logger.event('shop_loaded', { page: 'city', load_ms: Math.round(performance.now()) });
const hint = document.getElementById('hint'); setTimeout(() => { hint.style.opacity = '0'; }, 8000);
if (q.has('tour')) setTimeout(startTour, 600);

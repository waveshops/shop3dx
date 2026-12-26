// Sand City: a city at night. Trunk-tower store, fountain atelier, a lake fountain show, canals with gondolas, a galleria with three rooms,
// sky dining and a villa, stocked with black Coach bags that link to Amazon.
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
const bulbs = [], waters = [], TIME = { value: 0 }, sprays = [];
const spray = (o, P, color = 0xd8f1ff, size = 0.16) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(P.length * 3), 3)); const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex, color, size, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); pts.position.copy(o); pts.frustumCulled = false; scene.add(pts); sprays.push({ P, g }); };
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
{ const lm = basic({ color: 0xd8d2b8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), lane = new THREE.PlaneGeometry(3, 0.16);
  for (let x = -74; x < 75; x += 6) { const m = new THREE.Mesh(lane, lm); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, 11.25); scene.add(m); }
  const zebra = new THREE.PlaneGeometry(0.6, 8.4); for (let i = 0; i < 9; i++) for (const cx of [-3, 40]) { const m = new THREE.Mesh(zebra, lm); m.rotation.x = -Math.PI / 2; m.position.set(cx - 2.4 + i * 1.2, 0.02, 11.25); scene.add(m); } }

// ---------- collision ----------
const rects = [], segs = [], circles = [];
const solid = (x0, x1, z0, z1) => rects.push([x0, x1, z0, z1]);
const wall = (x0, z0, x1, z1) => segs.push([x0, z0, x1, z1]);
const segD = (px, pz, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(px - ax - t * dx, pz - az - t * dz); };
const inR = ([a, b, c, d], x, z, m = 0) => x > a - m && x < b + m && z > c - m && z < d + m;
const ok = (x, z) => me.lv ? x > SKY.x0 + 1.5 && x < SKY.x1 - 1.5 && z > SKY.z0 + 1.5 && z < SKY.z1 - 1.5 && !skyRects.some((r) => inR(r, x, z, 0.3)) && !skyCircles.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r) : okG(x, z);
const floorY = (x, z) => { if (me.lv) return SKY.y; for (const b of bridges) if (inR(b.r, x, z)) return b.y(x, z); if (x > -122 && x < -88 && z > -56 && z < -47) return 1.6; if (z >= -47 && z < -43 && ((x > -122 && x < -116) || (x > -94 && x < -88))) return 1.6 * (-43 - z) / 4; return 0; };
const okG = (x, z) => bridges.some((b) => inR(b.r, x, z)) || x > -140 && x < 141 && z > -69 && z < 17.5 && !waters.some((r) => inR(r, x, z, 0.3)) && !rects.some(([a, b, c, d]) => x > a - 0.35 && x < b + 0.35 && z > c - 0.35 && z < d + 0.35) && !segs.some((s) => segD(x, z, s) < 0.35) && !circles.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);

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
for (let x = -66; x <= 56; x += 12) tower(x + (R() - 0.5) * 3, -40 - R() * 18, 9 + R() * 4, 10 + R() * 6, 36 + R() * 60, false);
for (let x = -140; x <= 140; x += 14) tower(x + (R() - 0.5) * 4, -88 - R() * 10, 10 + R() * 4, 10, 40 + R() * 70, false);
for (let x = -140; x <= 140; x += 14) if (Math.abs(x) > 30) tower(x, 84 + R() * 8, 10 + R() * 3, 10, 30 + R() * 60, false);
for (let x = -140; x <= 140; x += 11) if (Math.abs(x) > 80) tower(x + (R() - 0.5) * 2, 30 + R() * 6, 9 + R() * 2, 12, 22 + R() * 55, true, -1);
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

// ---------- street lamps, string lights, trees, cars ----------
const POLE = std({ color: 0x15151a, roughness: 0.4, metalness: 0.6 });
for (let x = -132; x <= 132; x += 11) for (const [z, s] of [[6.6, 1], [15.9, -1]]) {
  box(0.16, 5.2, 0.16, POLE, x, 2.75, z); box(0.1, 0.1, 1.1, POLE, x, 5.3, z + s * 0.5); box(0.5, 0.18, 0.4, LEDW, x, 5.2, z + s * 1);
  glow(x, 5.05, z + s * 1, 2.6, 0xffe1b0); puddle(x, 0.03, z + s * 1, 7, 0xffcf8f, 0.32);
  if (s > 0) for (let i = 1; i < 14; i++) { const k = i / 14; bulb(x, 6.2 - Math.sin(k * Math.PI) * 1.4, 6.6 + k * 9.3, 0.09, i % 3 ? 0xffe2a8 : 0xff9ad5); }
}
const LEAF = std({ color: 0x0f2a18, roughness: 0.9, emissive: 0x03100a });
const tree = (x, z, s = 1) => { box(0.22 * s, 2.2 * s, 0.22 * s, LEATHER, x, 1.25 * s, z); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5 * s, 1), LEAF); f.position.set(x, 3.2 * s, z); f.scale.y = 1.3; scene.add(f);
  for (let i = 0; i < 55; i++) { const a = R() * 6.283, y = R() * 2 - 1, r = Math.sqrt(1 - y * y) * 1.55 * s; bulb(x + Math.cos(a) * r, 3.2 * s + y * 1.95 * s, z + Math.sin(a) * r, 0.05, 0xfff0c8); } solid(x - 0.2, x + 0.2, z - 0.2, z + 0.2); };
for (const x of [-49.5, -27.5, -5.5, 5.5, 33.5, 49.5]) tree(x, 5.6);
const cars = [];
{ const body = new THREE.BoxGeometry(4.3, 0.75, 1.85), cab = new THREE.BoxGeometry(2.3, 0.62, 1.65), cabM = std({ color: 0x0a0d14, roughness: 0.1, metalness: 0.8 });
  const cols = [0xf2c200, 0x111111, 0xf2c200, 0xb8bcc4, 0x7a0f1a, 0xf2c200, 0x0d1d3a, 0xe9e9ea, 0xf2c200, 0x222222];
  cols.forEach((c, i) => { const g = new THREE.Group(), dir = i % 2 ? 1 : -1; g.add(place(new THREE.Mesh(body, std({ color: c, roughness: 0.3, metalness: 0.5 })), 0, 0.65, 0)); g.add(place(new THREE.Mesh(cab, cabM), -0.3, 1.3, 0));
    for (const s of [-0.65, 0.65]) { glow(2.18, 0.7, s, 1.4, 0xffffff, g); glow(-2.18, 0.75, s, 0.9, 0xff1d1d, g); }
    g.rotation.y = dir > 0 ? 0 : Math.PI; g.position.set(-140 + i * 28 + R() * 6, 0, dir > 0 ? 13.6 : 8.9); scene.add(g); cars.push({ g, dir, v: 7 + R() * 6 }); }); }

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
const signTex = (txt, px = 120) => ctex(1024, 200, (g, w, h) => { const sp = txt.split('').join(String.fromCharCode(8202)); g.font = `400 ${px}px Didot,"Bodoni 72",Georgia,serif`; const mw = g.measureText(sp).width; if (mw > w * 0.9) px = Math.floor(px * w * 0.9 / mw); g.font = `400 ${px}px Didot,"Bodoni 72",Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,200,110,.9)'; g.shadowBlur = 22; g.fillStyle = '#f6d58c'; g.fillText(txt.split('').join(String.fromCharCode(8202)), w / 2, h / 2 + 6); });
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
  spray(FT, P); }
const tickFountain = (t) => { for (const s of sprays) { const a = s.g.attributes.position; s.P.forEach((d, i) => { const k = ((t / d.L + d.ph) % 1) * d.L; a.setXYZ(i, d.p.x + d.v.x * k, d.p.y + d.v.y * k - 4.9 * k * k, d.p.z + d.v.z * k); }); a.needsUpdate = true; } drops.star.rotation.y = t * 0.6; };

// ================= SAND CITY: lake show, canal district, galleria, restaurants, sky dining, villa =================
const beam = (a, b, t, mat, parent = scene) => { const d = b.clone().sub(a), m = new THREE.Mesh(BOX, mat); m.scale.set(t, d.length(), t); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); parent.add(m); return m; };
const waterMat = (a, b) => new THREE.ShaderMaterial({ uniforms: { uT: TIME, uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) } },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform float uT; uniform vec3 uA; uniform vec3 uB; varying vec3 vW; void main(){ vec2 p = vW.xz; float w = sin(p.x*1.3+uT*1.1)+sin(p.y*1.9-uT*.9)+sin((p.x-p.y)*2.7+uT*1.7)+sin((p.x+p.y)*.7-uT*.5); vec3 c = mix(uA, uB, .5+.22*w); c += smoothstep(2.3,3.4,w)*vec3(.5,.7,.8); gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}' });
const CANALW = waterMat(0x0b5b66, 0x25a8b4), LAKEW = waterMat(0x05173a, 0x1d4f9a), VILLAW = waterMat(0x0a3a4a, 0x2f8fa0);
const waterPlane = (x0, x1, z0, z1, mat, y = 0.06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); scene.add(m); waters.push([x0, x1, z0, z1]); return m; };
const COPE = std({ color: 0xe8dcc0, emissive: 0x3a3020, roughness: 0.6 });
const coping = (x0, x1, z0, z1, sides = 'nsew', lights = true) => { const t = 0.4, y = 0.22;
  if (sides.includes('n')) box(x1 - x0 + t * 2, 0.16, t, COPE, (x0 + x1) / 2, y, z0 - t / 2);
  if (sides.includes('s')) box(x1 - x0 + t * 2, 0.16, t, COPE, (x0 + x1) / 2, y, z1 + t / 2);
  if (sides.includes('w')) box(t, 0.16, z1 - z0, COPE, x0 - t / 2, y, (z0 + z1) / 2);
  if (sides.includes('e')) box(t, 0.16, z1 - z0, COPE, x1 + t / 2, y, (z0 + z1) / 2);
  if (!lights) return;
  for (let x = x0; x <= x1; x += 0.9) { if (sides.includes('n')) bulb(x, 0.34, z0 - 0.2, 0.05); if (sides.includes('s')) bulb(x, 0.34, z1 + 0.2, 0.05); }
  for (let z = z0; z <= z1; z += 0.9) { if (sides.includes('w')) bulb(x0 - 0.2, 0.34, z, 0.05); if (sides.includes('e')) bulb(x1 + 0.2, 0.34, z, 0.05); } };
const waterfall = (x, y0, z, w, h, ry, color = 0x9fdcff) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: { uT: TIME, uC: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uT; uniform vec3 uC; varying vec2 vU; float hs(float n){ return fract(sin(n)*43758.5453); } void main(){ float c = floor(vU.x*70.), r = hs(c); float s = fract(vU.y*2.2 + uT*(1.1+r*.9) + r*7.); float st = smoothstep(0.,.45,s)*smoothstep(1.,.55,s); float a = (.28 + .6*st*(.4+.6*r)) * smoothstep(0.,.05,vU.x) * smoothstep(1.,.95,vU.x) * (.75+.25*vU.y); vec3 col = mix(uC, vec3(1.), st*.55) * a; gl_FragColor = vec4(col, a);\n#include <colorspace_fragment>\n}' }));
  m.position.set(x, y0 + h / 2, z); m.rotation.y = ry; scene.add(m);
  const P = [], dx = Math.cos(ry), dz = -Math.sin(ry), nx = Math.sin(ry), nz = Math.cos(ry);
  for (let i = 0; i < 90; i++) { const u = (R() - 0.5) * w; P.push({ p: V(u * dx, 0, u * dz), v: V(nx * (0.3 + R() * 0.6) + (R() - 0.5) * 0.4, 1 + R() * 1.4, nz * (0.3 + R() * 0.6) + (R() - 0.5) * 0.4), L: 0.25 + R() * 0.25, ph: R() }); }
  spray(V(x, y0 + 0.02, z), P, color, 0.14);
  glow(x + nx * 0.6, y0 + 0.4, z + nz * 0.6, w * 1.2, color, scene, 0.45); glow(x, y0 + h, z, w * 0.7, 0xffffff, scene, 0.25);
};
const fountain = (x, z, s = 1, color = 0x8fdcff) => {
  const ST = std({ color: 0xe6dcc8, emissive: 0x2b261e, roughness: 0.5 });
  const lathe = (pts) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r * s, h * s)), 48), ST); m.position.set(x, 0.15, z); scene.add(m); };
  lathe([[3.3, 0], [3.85, 0], [3.95, 0.15], [3.95, 0.55], [3.75, 0.67], [3.45, 0.63], [3.4, 0.25]]);
  const wm = new THREE.Mesh(new THREE.CircleGeometry(3.42 * s, 48), CANALW); wm.rotation.x = -Math.PI / 2; wm.position.set(x, 0.15 + 0.4 * s, z); scene.add(wm);
  lathe([[0, 0.35], [0.45, 0.35], [0.3, 0.85], [0.28, 1.35], [0.5, 1.45], [1.5, 1.55], [1.55, 1.7], [1.4, 1.75], [0.3, 1.8], [0.22, 2.35], [0.8, 2.45], [0.82, 2.57], [0.2, 2.63], [0.14, 2.95]]);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.96 * s, 0.05, 6, 64), basic({ color })); ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.15 + 0.57 * s, z); scene.add(ring);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; glow(x + Math.cos(a) * 3.1 * s, 0.2 + 0.45 * s, z + Math.sin(a) * 3.1 * s, 1.3 * s, color, scene, 0.7); }
  const P = [], n = Math.round(s * 140), y0 = 0.15;
  for (let i = 0; i < n; i++) { const a = R() * 6.283, q = R() * 0.5; P.push({ p: V(0, 2.95 * s, 0), v: V(Math.cos(a) * q, 4.2 * Math.sqrt(s) + R() * 0.8, Math.sin(a) * q), L: 0.95 * Math.sqrt(s) + R() * 0.2, ph: R() }); }
  for (const [r, y] of [[1.55, 1.7], [0.82, 2.57]]) for (let i = 0; i < n; i++) { const a = R() * 6.283; P.push({ p: V(Math.cos(a) * r * s, y * s, Math.sin(a) * r * s), v: V(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5), L: Math.sqrt(2 * (y - 0.4) * s / 9.8), ph: R() }); }
  spray(V(x, y0, z), P, 0xd8f1ff, 0.15);
  circles.push([x, z, 4.3 * s]);
};
const stripeTex = ctex(64, 256, (g, w, h) => { g.fillStyle = '#f4f0ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8242c'; for (let y = -w; y < h + w; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 24); g.lineTo(w, y + 44); g.lineTo(0, y + 20); g.fill(); } }, true);
const STRIPE = std({ map: stripeTex, emissiveMap: stripeTex, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.5 });
stripeTex.repeat.set(1, 5);
const BLUEC = std({ color: 0x1d4fb0, emissive: 0x0a1f50 }), poleG = new THREE.CylinderGeometry(0.15, 0.15, 4.4, 10);
const mooring = (x, z) => { const m = new THREE.Mesh(poleG, STRIPE); m.position.set(x, 2.1, z); scene.add(m); box(0.34, 0.5, 0.34, BLUEC, x, 4.5, z); const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), GOLD); b.position.set(x, 4.9, z); scene.add(b); glow(x, 4.9, z, 1, 0xffd27a, scene, 0.6); };
const lantern = (x, z) => { box(0.12, 3.6, 0.12, POLE, x, 1.95, z); box(1.3, 0.08, 0.08, POLE, x, 3.6, z); for (const dx of [-0.6, 0, 0.6]) { glow(x + dx, dx ? 3.45 : 4.0, z, 1.4, 0xffe2b0); bulb(x + dx, dx ? 3.45 : 4.0, z, 0.15, 0xfff0d0); } };
const garland = (x0, z0, x1, z1, y = 3.9, sag = 1.1) => { const cols = [0xff5a6e, 0xffd25a, 0x5ad1ff, 0x8cff7a, 0xff9ad5]; for (let i = 0; i <= 22; i++) { const k = i / 22; bulb(x0 + (x1 - x0) * k, y - Math.sin(k * Math.PI) * sag, z0 + (z1 - z0) * k, 0.07, cols[i % 5]); } };
// arched footbridge: L = deck length, O = water opening, rise = deck top above ground, w = width
const bridges = [];
const bridge = (cx, cz, alongX, L, O, rise, w, mat, rail) => {
  const top = (u) => 0.15 + rise * Math.cos(Math.PI / 2 * clamp(u / (L / 2), -1, 1)) ** 0.7;
  const sh = new THREE.Shape(); sh.moveTo(-L / 2, 0); sh.lineTo(-O / 2, 0);
  for (let i = 0; i <= 24; i++) { const a = Math.PI - i / 24 * Math.PI; sh.lineTo(Math.cos(a) * O / 2, Math.sin(a) * (rise - 0.45)); }
  sh.lineTo(L / 2, 0); for (let i = 0; i <= 24; i++) { const u = L / 2 - i / 24 * L; sh.lineTo(u, top(u)); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -w / 2); if (!alongX) g.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.position.set(cx, 0, cz); scene.add(m);
  for (const sd of [-1, 1]) for (let i = 0; i < 12; i++) { const u0 = -L / 2 + i / 12 * L, u1 = u0 + L / 12;
    const P0 = alongX ? V(cx + u0, top(u0) + 0.55, cz + sd * (w / 2 - 0.1)) : V(cx + sd * (w / 2 - 0.1), top(u0) + 0.55, cz - u0), P1 = alongX ? V(cx + u1, top(u1) + 0.55, cz + sd * (w / 2 - 0.1)) : V(cx + sd * (w / 2 - 0.1), top(u1) + 0.55, cz - u1);
    beam(P0, P1, 0.14, rail); beam(P0.clone().setY(P0.y - 0.55), P0, 0.12, rail); bulb(P0.x, P0.y + 0.1, P0.z, 0.07, i % 2 ? 0xffe2a8 : 0xff9ad5); }
  const hw = w / 2 - 0.3, hl = L / 2;
  bridges.push({ r: alongX ? [cx - hl, cx + hl, cz - hw, cz + hw] : [cx - hw, cx + hw, cz - hl, cz + hl], y: (x, z) => top(alongX ? x - cx : cz - z) - 0.15 });
};
// gondolas on looping lanes
const gondolas = [];
const loopPath = (ax, az, bx, bz, half) => { const d = V(bx - ax, 0, bz - az).normalize(), n = V(-d.z, 0, d.x), pts = [];
  const arc = (cx, cz, a0) => { for (let i = 1; i < 10; i++) { const a = a0 + i / 10 * Math.PI; pts.push([cx + (n.x * Math.cos(a) + d.x * Math.sin(a)) * half, cz + (n.z * Math.cos(a) + d.z * Math.sin(a)) * half]); } };
  pts.push([ax + n.x * half, az + n.z * half], [bx + n.x * half, bz + n.z * half]); arc(bx, bz, 0); pts.push([bx - n.x * half, bz - n.z * half], [ax - n.x * half, az - n.z * half]); arc(ax, az, Math.PI);
  const segs = []; let L = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); segs.push([p, q, L, l]); L += l; } return { segs, L }; };
const HULL = std({ color: 0x07070a, roughness: 0.15, metalness: 0.4 }), SILVER = std({ color: 0xd8dde4, metalness: 0.9, roughness: 0.2, emissive: 0x30343a });
const shirtT = ctex(64, 64, (g, w) => { for (let y = 0; y < w; y += 16) { g.fillStyle = '#f4f2ee'; g.fillRect(0, y, w, 8); g.fillStyle = '#121218'; g.fillRect(0, y + 8, w, 8); } }, true); shirtT.repeat.set(1, 2.5);
const SHIRT = std({ map: shirtT, emissiveMap: shirtT, emissive: 0xffffff, emissiveIntensity: 0.3 }), SKIN = std({ color: 0xc89470, emissive: 0x2a1a10 }), STRAW = std({ color: 0xe8cf8a, emissive: 0x3a2c10 });
const hullG = (() => { const s = new THREE.Shape(); s.moveTo(-4.6, 0); s.quadraticCurveTo(-2.5, 0.76, 0, 0.72); s.quadraticCurveTo(2.5, 0.76, 4.6, 0); s.quadraticCurveTo(2.5, -0.76, 0, -0.72); s.quadraticCurveTo(-2.5, -0.76, -4.6, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; })();
const gondola = (a, b, speed, phase, seat = 0xb3122a) => {
  const g = new THREE.Group(); scene.add(g); g.add(new THREE.Mesh(hullG, HULL));
  box(6.4, 0.04, 1.0, std({ color: 0x5a3a1e, emissive: 0x1a0e04 }), 0, 0.575, 0, g);
  const prow = box(0.06, 1.0, 0.4, SILVER, 4.55, 0.85, 0, g); prow.rotation.z = -0.25;
  const st = box(0.06, 0.8, 0.22, HULL, -4.5, 0.8, 0, g); st.rotation.z = 0.35;
  box(1.5, 0.32, 1.0, std({ color: seat, emissive: new THREE.Color(seat).multiplyScalar(0.25) }), 0.4, 0.75, 0, g); box(0.2, 0.7, 1.0, GOLD, -0.4, 0.95, 0, g);
  box(0.3, 0.85, 0.32, LEATHER, -3.4, 1.0, 0, g);
  g.add(place(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.7, 10), SHIRT), -3.4, 1.78, 0));
  g.add(place(new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), SKIN), -3.4, 2.28, 0));
  g.add(place(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 16), STRAW), -3.4, 2.42, 0)); g.add(place(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.13, 12), STRAW), -3.4, 2.49, 0));
  const oar = new THREE.Group(); oar.position.set(-3.1, 1.95, 0.25); g.add(oar); box(0.06, 3.6, 0.06, std({ color: 0x8a6a3a }), 0, -1.4, 0, oar); oar.rotation.z = -0.5;
  glow(4.3, 1.3, 0, 1.2, 0xffd27a, g); glow(-4.4, 1.2, 0, 0.9, 0xffd27a, g);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); gondolas.push({ g, a, b, L, speed, d: phase * 2 * L, oar, ph: R() * 6, yaw: Math.atan2(-(b[1] - a[1]), b[0] - a[0]) });
};
const tickGondolas = (t, dt) => { for (const o of gondolas) { o.d = (o.d + o.speed * dt) % (2 * o.L); const u = o.d < o.L ? o.d / o.L : 2 - o.d / o.L, f = 0.5 - 0.5 * Math.cos(Math.PI * u);
  o.g.position.set(o.a[0] + (o.b[0] - o.a[0]) * f, -0.08 + Math.sin(t * 1.4 + o.ph) * 0.03, o.a[1] + (o.b[1] - o.a[1]) * f); o.g.rotation.set(Math.sin(t * 1.1 + o.ph) * 0.02, o.yaw, 0); o.oar.rotation.z = -0.5 + Math.sin(t * 1.6 + o.ph) * 0.25; } };
const PALM_T = std({ color: 0x5a4030, roughness: 0.9, emissive: 0x140b05 }), FROND = std({ color: 0x1f5226, emissive: 0x07180b, roughness: 0.8, side: THREE.DoubleSide });
const frondG = new THREE.PlaneGeometry(3.0, 0.6); frondG.rotateX(-Math.PI / 2); frondG.translate(1.5, 0, 0);
const palm = (x, z, h = 7, lean = (R() - 0.5) * 0.25) => {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, h, 8), PALM_T); t.position.set(x - Math.sin(lean) * h / 2, 0.15 + h / 2, z); t.rotation.z = lean; scene.add(t);
  const tx = x - Math.sin(lean) * h, ty = 0.15 + Math.cos(lean) * h;
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(frondG, FROND); f.position.set(tx, ty, z); f.rotation.order = 'YXZ'; f.rotation.set(0, i / 9 * 6.283 + R() * 0.3, -0.35 - R() * 0.35); scene.add(f); }
  for (let k = 0; k < 1; k += 1 / 26) bulb(x - Math.sin(lean) * h * k + Math.cos(k * 44) * 0.26, 0.15 + Math.cos(lean) * h * k, z + Math.sin(k * 44) * 0.26, 0.05, 0xfff0c8);
  glow(tx, ty, z, 2.2, 0xffd9a0, scene, 0.35); puddle(x, 0.17, z, 3, 0xffcf8f, 0.3); solid(x - 0.2, x + 0.2, z - 0.2, z + 0.2);
};
const CYP = std({ color: 0x10301c, emissive: 0x04120a, roughness: 0.9 }), cypG = new THREE.ConeGeometry(0.85, 8, 8);
const cypress = (x, z) => { const c = new THREE.Mesh(cypG, CYP); c.position.set(x, 4.55, z); scene.add(c); box(0.2, 0.6, 0.2, LEATHER, x, 0.45, z); glow(x, 0.6, z, 2.4, 0xffc070, scene, 0.6); solid(x - 0.4, x + 0.4, z - 0.4, z + 0.4); };

// ---------- ground for the new districts ----------
const GRASS = std({ map: ctex(256, 256, (g, w) => { g.fillStyle = '#16301a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${40 + R() * 40},${80 + R() * 60},${40 + R() * 30},.35)`; g.fillRect(R() * w, R() * w, 2, 3); } }, true), roughness: 0.95 });
const slab = (x0, x1, z0, z1, mat = PAVE) => { const w = x1 - x0, d = z1 - z0, m = new THREE.Mesh(tileUV(new THREE.BoxGeometry(w, 0.15, d), w, 0.15, d, 3), mat); m.position.set((x0 + x1) / 2, 0.075, (z0 + z1) / 2); scene.add(m); };
slab(-75, 70, -70, 6); slab(-142, -75, 3, 6); slab(70, 142, 3, 6); slab(77, 142, -16, -4); slab(77, 142, -72, -16); slab(70, 77, -72, -60);
slab(-142, -107, -72, 3, GRASS); slab(-103, -75, -72, 3, GRASS); slab(-107, -103, -72, -46, GRASS); slab(-107, -103, -4, 3, GRASS);
slab(-142, 142, 16, 18); slab(-142, -50, 18, 46); slab(50, 142, 18, 46); slab(-142, 142, 46, 95);

// ---------- the lake and its dancing fountains ----------
waterPlane(-50, 50, 18, 46, LAKEW); coping(-50, 50, 18, 46, 'swe', false);
{ const BAL = std({ color: 0xf3e6c8, emissive: 0x5a4a30, roughness: 0.5 });
  box(100.6, 0.16, 0.36, BAL, 0, 1.05, 17.82); box(100.6, 0.22, 0.5, BAL, 0, 0.26, 17.82);
  const n = 280, im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.09, 0.62, 8), BAL, n), mm = new THREE.Matrix4();
  for (let i = 0; i < n; i++) im.setMatrixAt(i, mm.makeTranslation(-50 + 100 * i / (n - 1), 0.67, 17.82)); scene.add(im);
  for (let x = -50; x <= 50; x += 5) { box(0.45, 1.3, 0.45, BAL, x, 0.8, 17.82); if (x % 10 === 0) { glow(x, 1.75, 17.82, 1.5, 0xfff0d0); bulb(x, 1.75, 17.82, 0.16, 0xfff6e0); } } }
const JETS = [];
for (let i = 0; i < 40; i++) { const a = -1.25 + 2.5 * i / 39; JETS.push([30 * Math.sin(a), 35 - 9 * Math.cos(a), 1]); }
for (let i = 0; i < 24; i++) JETS.push([-34 + 68 * i / 23, 41, 0.7]);
const JN = 60, lakeP = [], jetH = JETS.map(() => 2), jetGlow = JETS.map(([x, z]) => glow(x, 0.5, z, 2.2, 0x9fc8ff, scene, 0.5));
JETS.forEach((j, i) => { for (let k = 0; k < JN; k++) lakeP.push({ i, ph: R(), dx: (R() - 0.5) * 0.9, dz: (R() - 0.5) * 0.9 }); });
const lakeG = new THREE.BufferGeometry(); lakeG.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(lakeP.length * 3), 3));
{ const p = new THREE.Points(lakeG, new THREE.PointsMaterial({ map: glowTex, color: 0xe6f3ff, size: 0.6, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })); p.frustumCulled = false; scene.add(p); }
const tickLake = (t, dt) => { const mode = Math.floor(t / 10) % 4, u = t % 10;
  JETS.forEach(([x, z, s], i) => { let h;
    if (mode === 0) h = 6 + 5 * Math.sin(t * 2 - i * 0.35);
    else if (mode === 1) h = (i % 2 ? 10 : 3) + 3 * Math.sin(t * 3);
    else if (mode === 2) h = 2.5 + 12 * Math.exp(-((Math.abs(x) - u * 4) ** 2) / 14);
    else h = u < 7 ? 2 + u * 2 : 2 + 18 * Math.max(0, 1 - (u - 7) / 2);
    jetH[i] += (h * s - jetH[i]) * Math.min(1, dt * 4); jetGlow[i].material.opacity = 0.2 + jetH[i] / 18; });
  const a = lakeG.attributes.position;
  lakeP.forEach((p, n) => { const [x, z] = JETS[p.i], h = jetH[p.i], k = (t * 0.7 + p.ph) % 1; a.setXYZ(n, x + p.dx * k * h * 0.12, 0.06 + 4 * h * k * (1 - k), z + p.dz * k * h * 0.12); }); a.needsUpdate = true; };
// hotel crescent, lake waterfalls, the tower and the wheel
{ const ht = WIN[0].map.clone(); ht.repeat.set(16, 3); ht.needsUpdate = true;
  const hotel = new THREE.Mesh(new THREE.CylinderGeometry(90, 90, 36, 48, 1, true, -0.5, 1.0), basic({ map: ht, side: THREE.BackSide, color: 0xfff0d8 })); hotel.position.set(0, 18, -35); scene.add(hotel);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(90.3, 90.3, 0.7, 48, 1, true, -0.5, 1.0), basic({ color: 0xffd27a, side: THREE.BackSide })); crown.position.set(0, 35.2, -35); scene.add(crown);
  tower(0, 64, 22, 10, 50, false); board('SAND CITY', 'fountains every night', 0, 30, 54.5, Math.PI, 14, 7, '#140a02', '#ffc65a');
  for (const sx of [-1, 1]) { box(10.4, 4.4, 1, COPE, sx * 22, 2.35, 46.7); waterfall(sx * 22, 0.06, 46.15, 10, 4.2, Math.PI, sx < 0 ? 0xffc65a : 0x9fdcff); } }
{ const M = std({ color: 0xb8742a, emissive: 0x6a3a10, roughness: 0.6, metalness: 0.3 }), cx = 60, cz = 32, lv = [[0.15, 8.5], [18, 4.6], [38, 2.3], [62, 0.7]];
  for (let i = 0; i < 3; i++) { const [y0, h0] = lv[i], [y1, h1] = lv[i + 1];
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { beam(V(cx + sx * h0, y0, cz + sz * h0), V(cx + sx * h1, y1, cz + sz * h1), 0.9 - i * 0.25, M); for (let k = 0; k <= 1.001; k += 1 / 14) bulb(cx + sx * (h0 + (h1 - h0) * k) * 1.04, y0 + (y1 - y0) * k, cz + sz * (h0 + (h1 - h0) * k) * 1.04, 0.13, 0xffd27a); }
    for (let k = 0; k < 3; k++) { const ya = y0 + (y1 - y0) * k / 3, yb = y0 + (y1 - y0) * (k + 1) / 3, ha = h0 + (h1 - h0) * k / 3, hb = h0 + (h1 - h0) * (k + 1) / 3;
      for (const s of [-1, 1]) { beam(V(cx - ha, ya, cz + s * ha), V(cx + hb, yb, cz + s * hb), 0.16, M); beam(V(cx + ha, ya, cz + s * ha), V(cx - hb, yb, cz + s * hb), 0.16, M); beam(V(cx + s * ha, ya, cz - ha), V(cx + s * hb, yb, cz + hb), 0.16, M); beam(V(cx + s * ha, ya, cz + ha), V(cx + s * hb, yb, cz - hb), 0.16, M); } }
    box(2 * h1 + 1.4, 0.8, 2 * h1 + 1.4, M, cx, y1, cz); for (let k = 0; k < 16; k++) { const u = (k / 16) * 2 - 1; for (const s of [-1, 1]) { bulb(cx + u * (h1 + 0.75), y1 + 0.45, cz + s * (h1 + 0.75), 0.11, 0xffe9b0); bulb(cx + s * (h1 + 0.75), y1 + 0.45, cz + u * (h1 + 0.75), 0.11, 0xffe9b0); } } }
  for (const [rx, rz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const a = new THREE.Mesh(new THREE.TorusGeometry(5.4, 0.35, 6, 24, Math.PI), M); a.position.set(cx + rx * 7.2, 0.15, cz + rz * 7.2); a.rotation.y = rx ? Math.PI / 2 : 0; scene.add(a); }
  box(0.4, 9, 0.4, M, cx, 66.5, cz); blinkers.push(glow(cx, 71.2, cz, 4, 0xffffff));
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) glow(cx + sx * 8.5, 2, cz + sz * 8.5, 9, 0xffb060, scene, 0.5); }
const wheel = new THREE.Group(), cabins = [], rimM = basic({ color: 0xd65cff });
{ wheel.position.set(-62, 23.5, 36); scene.add(wheel);
  for (const z of [-0.8, 0.8]) wheel.add(place(new THREE.Mesh(new THREE.TorusGeometry(20, 0.3, 8, 96), rimM), 0, 0, z));
  wheel.add(new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.4, 20).rotateX(Math.PI / 2), SILVER));
  const sp = basic({ color: 0x8a7bff }); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; beam(V(0, 0, 0), V(Math.cos(a) * 20, Math.sin(a) * 20, 0), 0.12, sp, wheel); const c = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), basic({ color: i % 2 ? 0xbfe8ff : 0xfff0d8 })); c.scale.set(1.3, 1, 1.3); c.position.set(Math.cos(a) * 21, Math.sin(a) * 21, 0); wheel.add(c); cabins.push(c); }
  for (const z of [-2.4, 2.4]) for (const sx of [-1, 1]) beam(V(-62 + sx * 9, 0.15, 36 + z), V(-62, 23.5, 36 + z * 0.4), 0.6, SILVER);
  glow(-62, 23.5, 34, 12, 0xd65cff, scene, 0.25); }
{ const t = ctex(512, 640, (g, w, h) => { g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w - 6, h * 0.42); g.lineTo(w / 2, h - 6); g.lineTo(6, h * 0.42); g.closePath(); g.fillStyle = '#fbf8ef'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#e8c04a'; g.stroke();
    g.fillStyle = '#ffd94a'; for (let i = 0; i < 44; i++) { const k = i / 44, P = [[w / 2, 26], [w - 30, h * 0.42], [w / 2, h - 26], [30, h * 0.42]], a = P[Math.floor(k * 4)], b = P[(Math.floor(k * 4) + 1) % 4], f = (k * 4) % 1; g.beginPath(); g.arc(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 7, 0, 7); g.fill(); }
    g.textAlign = 'center'; g.fillStyle = '#d42a2a'; g.font = 'italic 700 48px Georgia,serif'; g.fillText('Welcome', w / 2, 190); g.fillStyle = '#1d4fb0'; g.font = '700 30px system-ui,sans-serif'; g.fillText('to fabulous', w / 2, 236);
    g.fillStyle = '#d42a2a'; g.font = '900 84px Georgia,serif'; g.fillText('SAND', w / 2, 320); g.fillText('CITY', w / 2, 400); g.fillStyle = '#1d4fb0'; g.font = '600 26px system-ui,sans-serif'; g.fillText('open all night', w / 2, 446); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.5), basic({ map: t, transparent: true, alphaTest: 0.1 })); s.position.set(-56, 4.6, 18.6); s.rotation.y = Math.PI; scene.add(s);
  for (const sx of [-1, 1]) box(0.22, 2.2, 0.22, SILVER, -56 + sx * 0.9, 1.25, 18.65); glow(-56, 4.6, 18.2, 8, 0xfff2c0, scene, 0.3); }
for (let x = -69.5; x <= 70; x += 11) palm(x, 16.9, 6.5 + R() * 2);

// ---------- canal district: canals, bridges, gondolas ----------
waterPlane(70, 142, -4, 3, CANALW); waterPlane(70, 77, -60, -4, CANALW);
coping(70, 142, -4, 3, 'sw'); coping(77, 142, -4, 3, 'n'); coping(70, 77, -60, -4, 'we'); coping(70, 77, -60, -60, 'n', false);
{ box(1.2, 7, 8.6, COPE, 142.6, 3.65, -0.5); waterfall(141.95, 0.06, -0.5, 7, 6.6, -Math.PI / 2, 0x9fdcff); glow(140, 6.8, -0.5, 6, 0x5ad1ff, scene, 0.35);
  box(8.6, 6, 1.2, COPE, 73.5, 3.15, -60.6); waterfall(73.5, 0.06, -59.95, 6.4, 5.6, 0, 0xff9ad5); }
const PINK = std({ color: 0xf2a6b8, emissive: 0x6a2836, roughness: 0.6 }), WHITE_ST = std({ color: 0xf3ece0, emissive: 0x4a4236, roughness: 0.6 });
bridge(100, -0.5, false, 11, 7, 3.3, 5, PINK, PINK); bridge(128, -0.5, false, 11, 7, 3.3, 4, WHITE_ST, WHITE_ST); bridge(73.5, -22, true, 11, 7, 3.3, 4, WHITE_ST, PINK);
for (const x of [95.5, 104.5, 123.5, 132.5]) for (const z of [-3.5, 2.5]) mooring(x, z);
for (const z of [-14, -30, -44]) for (const x of [70.5, 76.5]) mooring(x, z);
for (let x = 81; x <= 138; x += 9) { lantern(x, 3.5); lantern(x, -4.5); garland(x, 3.5, x, -4.5); }
for (let z = -10; z >= -56; z -= 9) { lantern(69.4, z); lantern(77.6, z); garland(69.4, z, 77.6, z); }
gondola([80, -2], [137, -2], 1.5, 0, 0xb3122a); gondola([82, 1.2], [136, 1.2], 1.3, 0.5, 0x1d4fb0); gondola([86, -0.4], [120, -0.4], 1.1, 0.25, 0xb3122a); gondola([72, -55], [72, -9.5], 1.4, 0.1, 0x1d4fb0); gondola([75, -52], [75, -9.5], 1.2, 0.6, 0xb3122a);
// campanile
{ const BR = std({ color: 0xa8553a, emissive: 0x3a140a, roughness: 0.8 }), x = 82.5, z = -10.5;
  const bel = ctex(256, 256, (g, w) => { g.fillStyle = '#efe6d4'; g.fillRect(0, 0, w, w); for (let i = 0; i < 3; i++) { const gx = 22 + i * 76, gw = 56; const gr = g.createLinearGradient(0, 60, 0, 230); gr.addColorStop(0, '#ffe7a8'); gr.addColorStop(1, '#d08a2a'); g.fillStyle = gr; g.beginPath(); g.moveTo(gx, 230); g.lineTo(gx, 60 + gw / 2); g.arc(gx + gw / 2, 60 + gw / 2, gw / 2, Math.PI, 0); g.lineTo(gx + gw, 230); g.fill(); } });
  box(4.6, 26, 4.6, BR, x, 13.15, z); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.5, 26, 0.5, WHITE_ST, x + sx * 2.2, 13.15, z + sz * 2.2);
  box(5.2, 0.6, 5.2, WHITE_ST, x, 26.4, z); box(4.8, 5, 4.8, basic({ map: bel }), x, 29.2, z); box(5.2, 0.6, 5.2, WHITE_ST, x, 32, z); box(4.2, 3.6, 4.2, std({ color: 0xf3ece0, emissive: 0x5a5040 }), x, 34.1, z);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(3.0, 9, 4), std({ color: 0x3f7a5a, emissive: 0x10281c })); sp.rotation.y = Math.PI / 4; sp.position.set(x, 40.4, z); scene.add(sp);
  const ang = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), GOLD); ang.position.set(x, 45.3, z); scene.add(ang); glow(x, 45.3, z, 3, 0xffd27a);
  for (let k = 0; k <= 1; k += 1 / 10) for (const s of [-1, 1]) { bulb(x - 2.6 + 5.2 * k, 32.4, z + s * 2.62, 0.08); bulb(x + s * 2.62, 32.4, z - 2.6 + 5.2 * k, 0.08); bulb(x - 2.6 + 5.2 * k, 26.8, z + s * 2.62, 0.08); bulb(x + s * 2.62, 26.8, z - 2.6 + 5.2 * k, 0.08); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) glow(x + sx * 2.6, 1.5, z + sz * 2.6, 5, 0xffb060, scene, 0.5);
  solid(x - 2.4, x + 2.4, z - 2.4, z + 2.4); }
fountain(112, -10, 0.6, 0xff9ad5); fountain(64, -26, 0.8, 0xffc65a);
for (const z of [-40, -52, -64]) palm(63, z, 7);
// ---------- GALLERIA DEL SOLE: palazzo facade, painted vault hall, three rooms ----------
const CREAMW = std({ color: 0xf1e3c4, emissive: 0x4a3a22, roughness: 0.6 });
const dogeTex = (w, h) => ctex(Math.round(w * 24), Math.round(h * 24), (g, cw, ch) => { const S = 24, up = (h - 8) * S;
  g.fillStyle = '#f6ebe4'; g.fillRect(0, 0, cw, up);
  const dw = S * 1.1, dh = S * 0.75; for (let r = 0, y = 0; y < up + dh; r++, y += dh / 2) for (let x = (r % 2) * dw / 2; x < cw + dw; x += dw) { g.fillStyle = r % 4 < 2 ? '#d98f9b' : '#efc2c8'; g.beginPath(); g.moveTo(x, y - dh * 0.42); g.lineTo(x + dw * 0.42, y); g.lineTo(x, y + dh * 0.42); g.lineTo(x - dw * 0.42, y); g.fill(); }
  for (let x = 4; x < w - 2; x += 8) { const px = x * S, wy = S * 2.2, ww = S * 2.2, wh = S * 4.2, gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, '#ffe9b0'); gr.addColorStop(1, '#f0a040'); g.fillStyle = '#fbf6ee'; g.fillRect(px - ww / 2 - 6, wy - 10, ww + 12, wh + 16); g.fillStyle = gr; g.beginPath(); g.moveTo(px - ww / 2, wy + wh); g.lineTo(px - ww / 2, wy + ww / 2); g.quadraticCurveTo(px - ww / 2, wy - ww * 0.2, px, wy - ww * 0.35); g.quadraticCurveTo(px + ww / 2, wy - ww * 0.2, px + ww / 2, wy + ww / 2); g.lineTo(px + ww / 2, wy + wh); g.fill(); }
  g.fillStyle = '#fbf6ee'; g.fillRect(0, 0, cw, S * 0.5); g.fillRect(0, up - S * 0.3, cw, S * 0.5);
  const arches = (y0, y1, step, aw, light) => { g.fillStyle = '#fbf6ee'; g.fillRect(0, y0, cw, y1 - y0); for (let x = step / 2; x < w; x += step) { const px = x * S, a = aw * S / 2, gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, light[0]); gr.addColorStop(1, light[1]); g.fillStyle = gr; g.beginPath(); g.moveTo(px - a, y1); g.lineTo(px - a, y0 + a * 1.6); g.quadraticCurveTo(px - a, y0 + a * 0.4, px, y0 + S * 0.3); g.quadraticCurveTo(px + a, y0 + a * 0.4, px + a, y0 + a * 1.6); g.lineTo(px + a, y1); g.fill(); } };
  arches(up + S * 0.2, (h - 5) * S, 1.6, 1.0, ['#5a2a10', '#ffb860']); arches((h - 5) * S, ch, 3.2, 2.3, ['#ffe2a0', '#f09838']);
  g.fillStyle = '#e8d8c4'; g.fillRect(0, (h - 5) * S - 6, cw, 12); });
const facadeMat = (w, h, crop) => { const t = dogeTex(w, h); if (crop) { t.repeat.set(1, crop); t.offset.set(0, 1 - crop); } return basic({ map: t }); };
{ const side = CREAMW;
  const seg = (x0, x1, y0, y1, h) => { const w = x1 - x0, m = new THREE.Mesh(BOX, [side, side, side, side, facadeMat(w, h, (y1 - y0) / h), side]); m.scale.set(w, y1 - y0, 0.6); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -15.7); scene.add(m); };
  seg(86, 100, 0.15, 18.15, 18); seg(104, 136, 0.15, 18.15, 18); seg(100, 104, 5.15, 18.15, 18);
  wall(86, -16, 100, -16); wall(104, -16, 136, -16);
  const ar = new THREE.Mesh(new THREE.TorusGeometry(2, 0.16, 8, 32, Math.PI), GOLD); ar.position.set(102, 3.15, -15.32); scene.add(ar); for (const sx of [-1, 1]) box(0.3, 3, 0.3, GOLD, 102 + sx * 2, 1.65, -15.32);
  glow(102, 2.5, -15, 6, 0xffc070, scene, 0.6); puddle(102, 0.17, -13, 7, 0xffb860, 0.45);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.9), basic({ map: signTex('GALLERIA DEL SOLE', 96), transparent: true, depthWrite: false })); sg.position.set(111, 11.4, -15.3); scene.add(sg);
  for (let x = 86; x <= 136.01; x += 0.6) { bulb(x, 18.3, -15.3, 0.07); bulb(x, 5.3, -15.3, 0.05, 0xfff3dc); }
  for (let y = 0.4; y < 18.2; y += 0.6) for (const x of [86, 136]) bulb(x, y, -15.3, 0.06);
  for (let x = 88; x <= 134; x += 6) glow(x, 1, -14.8, 4, 0xffb060, scene, 0.45);
  // hall x 86..136, z -30..-16
  const tumble = ctex(222, 384, (g) => { const s = 64, hw = Math.sqrt(3) * s / 2, cols = ['#efe6d2', '#8a5228', '#16110e'];
    for (let j = -1; j < 5; j++) for (let i = -1; i < 4; i++) { const cx = i * 2 * hw + (j % 2 ? hw : 0), cy = j * 1.5 * s, P = (a) => [cx + Math.cos(a) * s, cy + Math.sin(a) * s], v = [-90, -30, 30, 90, 150, 210].map((d) => P(d * Math.PI / 180));
      const quad = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
      quad([[cx, cy], v[5], v[0], v[1]], cols[0]); quad([[cx, cy], v[1], v[2], v[3]], cols[2]); quad([[cx, cy], v[3], v[4], v[5]], cols[1]); }
    g.strokeStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(R() * 222, R() * 384); g.lineTo(R() * 222, R() * 384); g.stroke(); } }, true);
  const fl = new THREE.Mesh(tileUV(new THREE.BoxGeometry(50, 0.1, 14), 50, 0.1, 14, 2.2, 3.8), std({ map: tumble, roughness: 0.15, metalness: 0.1, emissive: 0x1a120a })); fl.position.set(111, 0.15, -23); scene.add(fl);
  const fresco = ctex(512, 512, (g, w) => { g.fillStyle = '#c9a050'; g.fillRect(0, 0, w, w);
    for (const [x, y, pw, ph] of [[24, 24, 208, 208], [280, 24, 208, 208], [24, 280, 208, 208], [280, 280, 208, 208]]) { const gr = g.createLinearGradient(0, y, 0, y + ph); gr.addColorStop(0, '#7ab0e0'); gr.addColorStop(1, '#f3d8a8'); g.fillStyle = gr; g.fillRect(x, y, pw, ph);
      for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(x + R() * pw, y + R() * ph, 30 + R() * 30, 12 + R() * 10, 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(150,60,50,.75)'; g.beginPath(); g.ellipse(x + pw / 2, y + ph / 2, 22, 40, R(), 0, 7); g.fill(); g.strokeStyle = '#fff1c0'; g.lineWidth = 10; g.strokeRect(x - 4, y - 4, pw + 8, ph + 8); g.strokeStyle = '#7a5418'; g.lineWidth = 3; g.strokeRect(x - 12, y - 12, pw + 24, ph + 24); } }, true);
  fresco.repeat.set(3, 8);
  const vault = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 50, 40, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), basic({ map: fresco, side: THREE.BackSide, color: 0xfff2dc })); vault.position.set(111, 8.15, -23); scene.add(vault);
  for (const [x, ry] of [[86.25, Math.PI / 2], [135.75, -Math.PI / 2]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(7, 32, 0, Math.PI), basic({ map: fresco, color: 0xfff2dc })); c.position.set(x, 8.15, -23); c.rotation.y = ry; scene.add(c); }
  const inv = basic({ visible: false }), RF = std({ color: 0x8a6a4a, emissive: 0x1a120a });
  const roof = new THREE.Mesh(BOX, [RF, RF, RF, inv, RF, RF]); roof.scale.set(50, 7.2, 14); roof.position.set(111, 11.75, -23); scene.add(roof);
  box(0.4, 8, 14, CREAMW, 86, 4.15, -23); box(0.4, 8, 14, CREAMW, 136, 4.15, -23); wall(86, -30, 86, -16); wall(136, -30, 136, -16);
  const doors = [[93, 97], [112, 116], [127.5, 131.5]]; let x0 = 86;
  for (const [a, b] of [...doors, [136, 136]]) { if (a > x0) { box(a - x0, 8, 0.4, CREAMW, (x0 + a) / 2, 4.15, -30); wall(x0, -30, a, -30); } if (b > a) box(b - a, 3.8, 0.4, CREAMW, (a + b) / 2, 6.25, -30); x0 = b; }
  for (const z of [-17, -29]) box(50, 0.6, 1.2, GOLD, 111, 7.85, z);
  const COLM = std({ color: 0xf4ead4, emissive: 0x3a3020, roughness: 0.35 }), shaft = new THREE.CylinderGeometry(0.42, 0.46, 5.4, 20);
  for (const z of [-17.4, -28.6]) for (let x = 88.5; x < 135; x += 4.5) { if (z > -20 && x > 99 && x < 105) continue; if (z < -20 && doors.some(([a, b]) => x > a - 1.2 && x < b + 1.2)) continue;
    box(1.3, 1.6, 1.3, COLM, x, 1.0, z); box(0.9, 1.0, 0.04, GOLD, x, 1.0, z + (z > -20 ? -0.67 : 0.67)); const c = new THREE.Mesh(shaft, COLM); c.position.set(x, 4.5, z); scene.add(c); box(1.1, 0.5, 1.1, GOLD, x, 7.45, z); circles.push([x, z, 0.95]); glow(x, 6.8, z + (z > -20 ? -0.6 : 0.6), 2.2, 0xffd9a0, scene, 0.55); }
  for (const cx of [96, 126]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.06, 6, 40), GOLD); r.rotation.x = Math.PI / 2; r.position.set(cx, 10.5, -23); scene.add(r); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; bulb(cx + Math.cos(a) * 1.6, 10.35, -23 + Math.sin(a) * 1.6, 0.11, 0xfff3dc); } glow(cx, 10.4, -23, 5, 0xffe0a8, scene, 0.6); }
  fountain(111, -23, 0.5, 0xffc65a);
  const pl = new THREE.PointLight(0xffdcaa, 60, 30, 2); pl.position.set(111, 7, -23); scene.add(pl);
  // rooms behind the hall: ROSSO (86..105), BOLLE (105..123), BLACK BAG ROOM (123..136), z -46..-30
  const room = (x0, x1, wallM, floorM, ceilM) => { const w = x1 - x0, cx = (x0 + x1) / 2; const f = new THREE.Mesh(BOX, floorM); f.scale.set(w, 0.1, 16); f.position.set(cx, 0.15, -38); scene.add(f); box(w, 0.1, 16, ceilM, cx, 6.2, -38); box(w, 6, 0.3, wallM, cx, 3.15, -46); wall(x0, -46, x1, -46); return cx; };
  const ROSSO = std({ color: 0x5a0a10, emissive: 0x2a0306, roughness: 0.7 }), BOLLE = std({ color: 0xf6efe4, emissive: 0x5a5040, roughness: 0.6 }), BLACKW = std({ color: 0x0e0d10, emissive: 0x050405, roughness: 0.3 });
  room(86, 105, ROSSO, std({ color: 0x6a0e16, emissive: 0x1a0204 }), basic({ color: 0x2a0508 })); room(105, 123, BOLLE, std({ color: 0xe9ddc8, emissive: 0x3a3226 }), basic({ color: 0xfff6e8 })); room(123, 136, BLACKW, std({ color: 0x18161a, roughness: 0.15, metalness: 0.2 }), basic({ color: 0x0a090c }));
  for (const [x, m] of [[86.15, ROSSO], [105, BOLLE], [123, BLACKW], [136, BLACKW]]) { box(0.3, 6, 16, m, x, 3.15, -38); wall(x, -46, x, -30); }
  const rf2 = new THREE.Mesh(BOX, [RF, RF, RF, inv, RF, RF]); rf2.scale.set(50, 0.4, 16.4); rf2.position.set(111, 6.45, -38); scene.add(rf2);
  for (const [t, x] of [['ROSSO', 95], ['BOLLE', 114], ['BLACK BAG ROOM', 129.5]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.85), basic({ map: signTex(t, t.length > 6 ? 90 : 130), transparent: true, depthWrite: false })); s.position.set(x, 6.75, -29.75); scene.add(s); }
  // ROSSO: ceiling of hanging red rods with a light at each tip, fluted column, booths, lamp-lit tables
  { const rods = [], cx = 95.5, cz = -38; for (let x = 86.6; x < 104.6; x += 0.45) for (let z = -45.6; z < -30.4; z += 0.45) { const d = Math.hypot(x - cx, z - cz), L = 0.45 + 1.5 * (0.5 + 0.5 * Math.sin(d * 1.4)); rods.push([x, z, L]); bulb(x, 6.15 - L - 0.05, z, 0.05, 0xfff6ea); }
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 5), basic({ color: 0x8a121c }), rods.length), mm = new THREE.Matrix4(), sc = new THREE.Vector3(), q = new THREE.Quaternion();
    rods.forEach(([x, z, L], i) => im.setMatrixAt(i, mm.compose(V(x, 6.15 - L / 2, z), q, sc.set(1, L, 1)))); scene.add(im);
    const ft = ctex(256, 16, (g, w) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#7a0e18' : '#b0222e'; g.fillRect(i * 16, 0, 16, 16); } }, true); ft.repeat.set(3, 1);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 6, 48, 1, true), std({ map: ft, emissiveMap: ft, emissive: 0xffffff, emissiveIntensity: 0.35 })); col.position.set(cx, 3.15, cz); scene.add(col); circles.push([cx, cz, 1.6]);
    const VEL = std({ color: 0xb0262e, emissive: 0x3a0608, roughness: 0.9 }), TBL = std({ color: 0x6b2a1a, emissive: 0x1a0804, roughness: 0.3 }), tg = new THREE.CylinderGeometry(0.6, 0.6, 0.06, 24);
    box(18, 0.9, 1.0, VEL, 95.5, 0.6, -45.2); box(18, 1.2, 0.3, VEL, 95.5, 1.3, -45.6); box(1.0, 0.9, 12, VEL, 86.9, 0.6, -38); box(0.3, 1.2, 12, VEL, 86.5, 1.3, -38);
    for (const [x, z] of [[89, -43.6], [93, -43.6], [98, -43.6], [102, -43.6], [88.6, -40], [88.6, -35], [100.5, -35.5], [91.5, -33]]) { const t = new THREE.Mesh(tg, TBL); t.position.set(x, 0.95, z); scene.add(t); box(0.1, 0.75, 0.1, GOLD, x, 0.55, z); box(0.12, 0.25, 0.12, LEDW, x, 1.12, z); glow(x, 1.2, z, 1.3, 0xffd9a0); circles.push([x, z, 0.8]); }
    const pl = new THREE.PointLight(0xff9a8a, 25, 18, 2); pl.position.set(95.5, 4, -38); scene.add(pl); }
  // BOLLE: ceiling of floating glass bubbles, white columns, white tables with red plates, curved balcony
  { const n = 720, im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), std({ color: 0xffffff, emissive: 0x8a7a64, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55, depthWrite: false }), n), mm = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const s = 0.1 + R() * 0.13; im.setMatrixAt(i, mm.makeScale(s, s, s).setPosition(105.6 + R() * 16.8, 3.6 + R() * 2.4, -45.6 + R() * 15.2)); } scene.add(im);
    const cg = new THREE.CylinderGeometry(0.8, 0.8, 6, 24); for (const [x, z] of [[109, -34], [119, -34], [109, -42], [119, -42]]) { const c = new THREE.Mesh(cg, BOLLE); c.position.set(x, 3.15, z); scene.add(c); circles.push([x, z, 1.1]); glow(x, 5.6, z + 0.9, 2.6, 0xfff0d0, scene, 0.5); }
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.9, 40, 1, true, Math.PI * 0.6, Math.PI * 0.8), std({ color: 0xfbf6ee, emissive: 0x5a5244, side: THREE.DoubleSide })); bal.position.set(114, 3.3, -44.2); scene.add(bal); for (let i = 0; i <= 20; i++) { const a = Math.PI * 0.6 + i / 20 * Math.PI * 0.8; bulb(114 + Math.sin(a) * 3.45, 2.85, -44.2 + Math.cos(a) * 3.45, 0.05, 0xfff3dc); }
    const TW = std({ color: 0xfbf8f2, emissive: 0x4a463e }), RP = std({ color: 0xa8222a, emissive: 0x3a0608 }), tg = new THREE.CylinderGeometry(0.7, 0.7, 0.75, 24), pg = new THREE.CylinderGeometry(0.16, 0.16, 0.03, 16);
    for (const [x, z] of [[107.6, -31.8], [112, -36.5], [116, -36.5], [120.5, -31.8], [112, -40.5], [116.2, -40.5], [107.6, -44], [120.4, -44]]) { const t = new THREE.Mesh(tg, TW); t.position.set(x, 0.58, z); scene.add(t); for (let k = 0; k < 3; k++) { const a = k * 2.09; const p = new THREE.Mesh(pg, RP); p.position.set(x + Math.cos(a) * 0.42, 0.97, z + Math.sin(a) * 0.42); scene.add(p); box(0.5, 0.75, 0.5, TW, x + Math.cos(a) * 1.05, 0.5, z + Math.sin(a) * 1.05); } circles.push([x, z, 1.4]); }
    const pl = new THREE.PointLight(0xfff0d8, 30, 18, 2); pl.position.set(114, 5, -38); scene.add(pl); }
  // BLACK BAG ROOM: gold shelves, backlit, more Coach bags (see EXTRA below)
  { const back = basic({ color: 0xffe2a8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    for (const x of [125.5, 129.5, 133.5]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.6), back); p.position.set(x, 1.75, -45.84); scene.add(p); for (const y of [1.0, 2.25]) box(3.4, 0.06, 0.5, GOLD, x, y, -45.45); }
    wall(123.5, -45.1, 135.5, -45.1); for (let x = 123.4; x < 136; x += 0.5) bulb(x, 6.05, -30.4, 0.05, 0xffd27a); }
}
// ---------- SKY DINING ALTITUDE: tower with a glass dining room 46 m up ----------
const SKY = { x0: 119, x1: 141, z0: -67, z1: -45, y: 46.2 };
const skyCircles = [], skyRects = [];
{ const m = new THREE.Mesh(tileUV(new THREE.BoxGeometry(12, 45.6, 12), 12, 45.6, 12, 8, 16), [WIN[1], WIN[1], ROOF, ROOF, WIN[1], WIN[1]]); m.position.set(130, 22.95, -56); scene.add(m); solid(124, 136, -62, -50);
  const carpet = ctex(256, 256, (g, w) => { g.fillStyle = '#1c2236'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(160,170,200,.35)'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(R() * w, R() * w, 20 + R() * 60, 0, 4); g.stroke(); } }, true);
  const fl = new THREE.Mesh(tileUV(new THREE.BoxGeometry(22, 0.4, 22), 22, 0.4, 22, 3), [ROOF, ROOF, std({ map: carpet, roughness: 0.9, emissive: 0x0a0c14 }), ROOF, ROOF, ROOF]); fl.position.set(130, 46, -56); scene.add(fl);
  box(22, 0.4, 22, basic({ color: 0x1a1c24 }), 130, 51.2, -56);
  const CYAN = basic({ color: 0x5ad1ff });
  for (const s of [-1, 1]) { box(22.4, 0.12, 0.12, CYAN, 130, 45.75, -56 + s * 11.1); box(0.12, 0.12, 22.4, CYAN, 130 + s * 11.1, 45.75, -56); box(22.4, 0.12, 0.12, CYAN, 130, 51.45, -56 + s * 11.1); box(0.12, 0.12, 22.4, CYAN, 130 + s * 11.1, 51.45, -56); box(21, 0.06, 0.3, CYAN, 130, 50.9, -56 + s * 10.3); box(0.3, 0.06, 21, CYAN, 130 + s * 10.3, 50.9, -56); }
  const G2 = std({ color: 0x9fc0e0, roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }), MUL = std({ color: 0xb8bcc4, metalness: 0.8, roughness: 0.3, emissive: 0x2a2c30 });
  for (let i = 0; i < 4; i++) { const G = new THREE.Group(); G.position.set(130, 46.2, -56); G.rotation.y = i * Math.PI / 2; scene.add(G); const E = new THREE.Group(); E.position.z = -10.9; E.rotation.x = -0.22; G.add(E);
    E.add(place(new THREE.Mesh(new THREE.PlaneGeometry(21.8, 5.1), G2), 0, 2.55, 0)); for (let k = -5; k <= 5; k++) box(0.1, 5.1, 0.1, MUL, k * 2.18, 2.55, 0, E); box(21.8, 0.12, 0.12, MUL, 0, 1.1, 0, E); }
  box(3, 4.6, 3, std({ color: 0x2a2c34, metalness: 0.6, roughness: 0.3 }), 130, 48.5, -56); skyCircles.push([130, -56, 2.4]);
  const TM = std({ color: 0xeeeef0, roughness: 0.2, emissive: 0x3a3a40 }), CH = std({ color: 0xb8b4ac, roughness: 0.8, emissive: 0x2a2824 }), NAP = std({ color: 0x1a2a5a });
  const table = (x, z, alongX) => { const L = 5, w = 1.1; box(alongX ? L : w, 0.08, alongX ? w : L, TM, x, 46.95, z); box(alongX ? L - 1 : 0.2, 0.7, alongX ? 0.2 : L - 1, TM, x, 46.55, z); skyRects.push(alongX ? [x - L / 2, x + L / 2, z - 1.3, z + 1.3] : [x - 1.3, x + 1.3, z - L / 2, z + L / 2]);
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const u = -1.8 + k * 1.2, cx = alongX ? x + u : x + s * 0.95, cz = alongX ? z + s * 0.95 : z + u; box(0.5, 0.45, 0.5, CH, cx, 46.45, cz); box(alongX ? 0.5 : 0.08, 0.6, alongX ? 0.08 : 0.5, CH, alongX ? cx : cx + s * 0.25, 46.95, alongX ? cz + s * 0.25 : cz); box(0.26, 0.012, 0.2, NAP, alongX ? cx : x + s * 0.32, 47.0, alongX ? z + s * 0.32 : cz); glow(alongX ? cx : x, 47.15, alongX ? z : cz, 0.35, 0xfff0d0); } };
  for (const x of [124, 130, 136]) { table(x, -63.3, true); table(x, -48.7, true); } table(122.6, -56, false);
  const pl = new THREE.PointLight(0xdfe8ff, 30, 20, 2); pl.position.set(130, 50, -56); scene.add(pl);
  box(0.3, 6, 0.3, SILVER, 130, 54.6, -56); blinkers.push(glow(130, 57.8, -56, 4, 0xff2a2a)); }
const PADS = [{ lv: 0, x: 133.6, z: -23, to: { lv: 1, x: 136, z: -56, yaw: Math.PI / 2 }, label: 'SKY DINING ↑' }, { lv: 1, x: 138.6, z: -56, to: { lv: 0, x: 131.2, z: -23, yaw: Math.PI / 2 }, label: '↓ GALLERIA' }];
for (const p of PADS) { const y = p.lv ? SKY.y + 0.02 : 0.22, d = new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), basic({ color: 0xffd27a, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); d.rotation.x = -Math.PI / 2; d.position.set(p.x, y, p.z); scene.add(d); glow(p.x, y + 0.3, p.z, 2.2, 0xffd27a);
  const t = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTex(p.label, 110), transparent: true, depthWrite: false })); t.position.set(p.x, y + 2.6, p.z); t.scale.set(2.6, 0.5, 1); scene.add(t); }
// ---------- VILLA SABBIA: cypress allee, reflecting canal with a gondola, terrace boutique ----------
waterPlane(-107, -103, -46, -4, VILLAW); coping(-107, -103, -46, -4, 'swe');
{ gondola([-105, -41], [-105, -9], 1.0, 0.2, 0x1d4fb0);
  bridge(-105, -25, true, 8, 4.6, 3.1, 3, WHITE_ST, WHITE_ST);
  for (let z = -8; z >= -44; z -= 6) { cypress(-111, z); cypress(-99, z); }
  for (let z = -10; z >= -40; z -= 10) { palm(-123, z, 8); palm(-87, z, 8); }
  fountain(-117, -26, 0.55, 0xffc65a); fountain(-93, -26, 0.55, 0xffc65a);
  const STUC = (w, h, rows, loggia) => { const t = ctex(Math.round(w * 20), Math.round(h * 20), (g, cw, ch) => { g.fillStyle = '#ead8b8'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#d8c09a'; g.fillRect(0, 0, cw, 18);
      for (let r = 0; r < rows; r++) for (let x = 2; x < w - 1; x += 3.2) { const px = x * 20, y = (1.2 + r * 3.6) * 20, ww = 1.3 * 20, wh = 2.4 * 20, gr = g.createLinearGradient(0, y, 0, y + wh); gr.addColorStop(0, '#ffe9b0'); gr.addColorStop(1, '#f09a40'); g.fillStyle = gr; g.beginPath(); g.moveTo(px, y + wh); g.lineTo(px, y + ww / 2); g.arc(px + ww / 2, y + ww / 2, ww / 2, Math.PI, 0); g.lineTo(px + ww, y + wh); g.fill(); g.fillStyle = '#c8a878'; g.fillRect(px - 4, y + wh, ww + 8, 6); }
      if (loggia) for (let x = 3; x < w - 2; x += 4.6) { const px = x * 20, y = ch - 5.2 * 20, ww = 3 * 20, gr = g.createLinearGradient(0, y, 0, ch); gr.addColorStop(0, '#ffe6a8'); gr.addColorStop(1, '#e08830'); g.fillStyle = gr; g.beginPath(); g.moveTo(px, ch); g.lineTo(px, y + ww / 2); g.arc(px + ww / 2, y + ww / 2, ww / 2, Math.PI, 0); g.lineTo(px + ww, ch); g.fill(); } }); return basic({ map: t }); };
  const ST2 = std({ color: 0xe3cfae, emissive: 0x3a2e1c }), TERRA = std({ map: ctex(128, 128, (g, w) => { g.fillStyle = '#a8482a'; g.fillRect(0, 0, w, w); g.fillStyle = '#7a2e1a'; for (let y = 0; y < w; y += 16) g.fillRect(0, y, w, 3); for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 2, w); }, true), emissive: 0x2a0e06, roughness: 0.8 });
  const block = (x0, x1, z0, z1, h, rows, loggia, ridgeX) => { const w = x1 - x0, d = z1 - z0, front = STUC(w, h, rows, loggia), side = STUC(d, h, rows, false);
    const m = new THREE.Mesh(BOX, [side, side, ST2, ST2, front, ST2]); m.scale.set(w, h, d); m.position.set((x0 + x1) / 2, 0.15 + h / 2, (z0 + z1) / 2); scene.add(m); solid(x0, x1, z0, z1);
    const sh = new THREE.Shape(), span = (ridgeX ? d : w) / 2 + 0.7; sh.moveTo(-span, 0); sh.lineTo(span, 0); sh.lineTo(0, 3); sh.closePath();
    const L = (ridgeX ? w : d) + 1.4, g = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false }); g.translate(0, 0, -L / 2); if (ridgeX) g.rotateY(Math.PI / 2);
    const r = new THREE.Mesh(g, TERRA); r.position.set((x0 + x1) / 2, 0.15 + h, (z0 + z1) / 2); scene.add(r);
    for (let x = x0 - 0.7; x <= x1 + 0.7; x += 0.7) bulb(x, 0.1 + h, z1 + 0.72, 0.07); for (let z = z0 - 0.7; z <= z1 + 0.7; z += 0.7) { bulb(x0 - 0.72, 0.1 + h, z, 0.07); bulb(x1 + 0.72, 0.1 + h, z, 0.07); } };
  block(-122, -88, -68, -56, 10, 1, true, true); block(-131, -122, -68, -50, 8, 2, false, false); block(-88, -79, -68, -50, 8, 2, false, false);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.4), basic({ map: signTex('VILLA SABBIA', 110), transparent: true, depthWrite: false })); sg.position.set(-105, 8.3, -55.9); scene.add(sg);
  for (let x = -121; x <= -89; x += 4) glow(x, 3, -55.5, 4, 0xffb860, scene, 0.4);
  // terrace (y 1.6) with balustrade, side stairs, central cascade
  box(34, 1.6, 9, ST2, -105, 0.95, -51.5);
  const BAL = std({ color: 0xf3e6c8, emissive: 0x5a4a30 }), bg = new THREE.CylinderGeometry(0.06, 0.09, 0.6, 8), mm = new THREE.Matrix4(), xs = [];
  for (let x = -115.8; x <= -94.2; x += 0.32) if (x < -107.2 || x > -102.8) xs.push(x);
  const im = new THREE.InstancedMesh(bg, BAL, xs.length); xs.forEach((x, i) => im.setMatrixAt(i, mm.makeTranslation(x, 2.05, -47.2))); scene.add(im);
  for (const [a, b] of [[-116, -107], [-103, -94]]) { box(b - a, 0.14, 0.32, BAL, (a + b) / 2, 2.42, -47.2); wall(a, -47.1, b, -47.1); }
  wall(-107, -47.1, -103, -47.1);
  for (const [a, b] of [[-122, -116], [-94, -88]]) for (let k = 0; k < 6; k++) box(b - a, 1.6 - k * 0.27, 0.67, ST2, (a + b) / 2, 0.15 + (1.6 - k * 0.27) / 2, -46.67 + k * 0.67);
  waterfall(-105, 0.06, -46.95, 3.8, 1.7, 0, 0xffc65a); waterfall(-105, 1.8, -55.85, 2.6, 5.4, 0, 0xffe2a8);
  { const pool = new THREE.Mesh(new THREE.PlaneGeometry(4, 3.6), VILLAW); pool.rotation.x = -Math.PI / 2; pool.position.set(-105, 1.79, -54); scene.add(pool); waters.push([-107, -103, -55.8, -52.2]); box(4.4, 0.25, 0.3, COPE, -105, 1.88, -52.1); }
  for (const x of [-120, -116, -112, -98, -94, -90]) { box(1.0, 1.0, 0.7, BAL, x, 2.25, -55); glow(x, 3.6, -54.6, 1.8, 0xffd27a, scene, 0.4); }
}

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
const texCache = {}, fit = [];
const bagTex = (k) => texCache[k] || (texCache[k] = (() => { const t = texL.load(`coach/${k}.webp`, () => fit.forEach((f) => f.k === k && f.go())); t.colorSpace = THREE.SRGBColorSpace; return t; })());
const placeBag = (b, [x, y, z], ty, tz, hs) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: bagTex(b.k), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }));
  const go = () => { const im = m.material.map.image; if (!im || !im.width) return; const a = im.width / im.height; m.scale.set(b.w || b.h * a, b.w ? b.w / a : b.h, 1); m.position.y = y + m.scale.y / 2 + 0.01; };
  m.position.set(x, y + 0.3, z); m.scale.set(0.5, 0.5, 1); m.userData.bag = b; scene.add(m); bagMeshes.push(m); fit.push({ k: b.k, go }); go();
  const tg = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.11), basic({ map: tagTex(b), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); tg.position.set(x, ty, tz); scene.add(tg);
  const hl = new THREE.Mesh(new THREE.PlaneGeometry(hs, hs), haloM.clone()); hl.rotation.x = -Math.PI / 2; hl.position.set(x, y + 0.02, z); scene.add(hl); halos.push(hl);
};
for (const b of BAGS) { const [x, y, z] = b.at, ped = z === -14, tz = ped ? -13.47 : z + (x < 0 ? 0.22 : 0.37); placeBag(b, b.at, y - (ped ? 0.25 : x < 0 ? 0.03 : 0.25), tz + 0.03, x < 0 ? 0.75 : 1.1); }
const BK = Object.fromEntries(BAGS.map((b) => [b.k, b]));
[['tabby20', 125.5, 2.28], ['rogue', 129.5, 2.28], ['quiltedtabby', 133.5, 2.28], ['chelsea', 125.5, 1.03], ['jules', 129.5, 1.03], ['brooklyn', 133.5, 1.03]].forEach(([k, x, y]) => placeBag(BK[k], [x, y, -45.4], y - 0.03, -45.17, 0.75));
[['lana', -120], ['upcrafted', -116], ['plaza18', -112], ['ergo', -98], ['brookflap', -94], ['tabbychain', -90]].forEach(([k, x]) => placeBag(BK[k], [x, 2.75, -55], 2.5, -54.62, 0.9));

// ---------- tap a bag: card with Amazon link ----------
const ray = new THREE.Raycaster(), bk = document.getElementById('bk'); let bkOpen = null;
const bkClose = () => { bk.style.display = 'none'; bkOpen = null; };
document.getElementById('bkX').onclick = bkClose;
document.getElementById('bkBuy').onclick = () => { const b = bkOpen; logger.event('buy_click', { action: 'buy', item_id: 'coach_' + b.k, item_name: b.t, house: 'city', store: 'amazon', price: b.p }); window.open(SRCH(b.t + ' black'), '_blank', 'noopener'); };
const openBag = (b, silent) => {
  bkOpen = b;
  document.getElementById('bkImg').src = `coach/${b.k}.webp`; document.getElementById('bkT').textContent = b.t; document.getElementById('bkP').textContent = `Black · about $${b.p.toFixed(2)} on Amazon`;
  bk.style.display = 'flex'; if (!silent) logger.event('view_item', { item_id: 'coach_' + b.k, item_name: b.t, house: 'city', store: 'amazon', price: b.p });
};
const tapBag = (v) => {
  ray.setFromCamera(v, camera); const hit = ray.intersectObjects(bagMeshes)[0]; if (!hit || hit.distance > 12) return false;
  stopTour(); openBag(hit.object.userData.bag); return true;
};

// ---------- walking ----------
const me = { x: 3, z: 17, yaw: 0.12, pitch: 0.12, lv: 0 };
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
  if (!ok(me.x, me.z) || ok(nx, nz)) { me.x = nx; me.z = nz; } else if (ok(nx, me.z)) me.x = nx; else if (ok(me.x, nz)) me.z = nz;
  for (const p of PADS) if (p.lv === me.lv && Math.hypot(me.x - p.x, me.z - p.z) < 0.7) { Object.assign(me, p.to); camY = null; logger.event('elevator', { page: 'city', to: p.to.lv ? 'sky' : 'galleria' }); break; }
};

// ---------- guided tour: across the avenue, into the trunk tower, out to the fountain, into the atelier ----------
const EYE = 1.75;
const stops = [
  { p: [-35, 22, 22], l: [-5, 6, -10], d: 0.8 },
  { p: [-16, 9, 5], l: [-16, 2, -8], d: 1.2, at: 'trunk' },
  { p: [-18.6, -10.6], l: [-19, 2.5, -13.2], h: 1.2, d: 1.6, act: 'tabby20' },
  { p: [-13.6, -9.5], l: [-13, 1.6, -13.2] },
  { p: [-16, -4], l: [-16, 3, 4] },
  { p: [-16, 1.5], l: [10, 3, -1] },
  { p: [8, 6.5], l: [18, 2.2, -0.6], at: 'atelier' },
  { p: [18, -5.5], l: [18, 1.5, -14] },
  { p: [18, -11], l: [18, 1.5, -22.3] },
  { p: [15.5, -11.5], l: [13, 1.4, -14] },
  { p: [18, 3.6], l: [0, 5, 32] },
  { p: [2.5, 16.6], l: [0, 7, 34], h: 1.5, at: 'lake' },
  { p: [24, 12, 20], l: [60, 28, 32] },
  { p: [64, -14, 6], l: [64, 1, -26] },
  { p: [73.5, -30, 7], l: [73.5, 1, -50] },
  { p: [92, 7, 4], l: [100, 2.5, -6], at: 'canal' },
  { p: [100, -0.5, 5.05], l: [135, 1.5, -0.5] },
  { p: [102, -12], l: [102, 4, -20] },
  { p: [102, -19], l: [128, 6, -23], at: 'galleria' },
  { p: [95, -27], l: [95.5, 4, -38], at: 'rosso' },
  { p: [92, -35], l: [99, 3.5, -42] },
  { p: [114, -31.5], l: [114, 4, -42], at: 'bolle' },
  { p: [117, -40], l: [109, 3, -34] },
  { p: [129.5, -38], l: [129.5, 1.6, -45.5], at: 'bagroom' },
  { p: [131.5, -26], l: [133.6, 0.3, -23] },
  { p: [136, -56, SKY.y + EYE], l: [120, 47, -56] },
  { p: [123, -61, SKY.y + EYE], l: [60, 25, -10], at: 'sky' },
  { p: [137, -49, SKY.y + EYE], l: [100, 30, -10] },
  { p: [-40, 0, 38], l: [-105, 6, -40] },
  { p: [-109, 2], l: [-105, 4, -56], at: 'villa' },
  { p: [-109.5, -42], l: [-105, 4, -56] },
  { p: [-112, -51, 1.6 + EYE], l: [-112, 3, -55] },
  { p: [-96, -51, 1.6 + EYE], l: [-94, 3, -55] },
  { p: [-80, 8, 18], l: [-62, 22, 36], d: 1 },
  { p: [-15, 30, 30], l: [60, 22, 32], d: 2 },
];
let tour = null, camY = null;
const tourBtn = document.getElementById('tour');
function stopTour() { if (!tour) return; tour = null; tourBtn.innerHTML = '&#9654; Tour'; me.lv = camera.position.y > 30 ? 1 : 0; if (me.lv) { me.x = clamp(me.x, SKY.x0 + 2, SKY.x1 - 2); me.z = clamp(me.z, SKY.z0 + 2, SKY.z1 - 2); } camY = camera.position.y; }
const startTour = () => {
  const f = V(-Math.sin(me.yaw) * Math.cos(me.pitch), Math.sin(me.pitch), -Math.cos(me.yaw) * Math.cos(me.pitch)), c = camera.position.clone();
  tour = { k: 0, t: 0, P: [c, ...stops.map((s) => V(s.p[0], s.p[2] ?? EYE, s.p[1]))], L: [c.clone().add(f.multiplyScalar(6)), ...stops.map((s) => V(...s.l))], S: [{}, ...stops] };
  tourBtn.innerHTML = '&#9632; Stop'; logger.event('tour_start', { page: 'city' });
};
tourBtn.addEventListener('click', (e) => { e.stopPropagation(); if (tour) stopTour(); else startTour(); });
const look = new THREE.Vector3(), pos = new THREE.Vector3();
const tourStep = (dt) => {
  const k = tour.k; if (k >= tour.P.length - 1) { tourDone = true; stopTour(); return; }
  const st = tour.S[k + 1], seg = st.d || clamp(tour.P[k].distanceTo(tour.P[k + 1]) / 9, 1.3, 3.5); tour.t += dt;
  if (st.act && !tour.acted && tour.t > seg) { tour.acted = true; openBag(BK[st.act], true); }
  if (tour.t > seg + (st.h ?? 0.35)) { tour.t = 0; tour.k++; if (tour.acted) { tour.acted = false; bkClose(); } return; }
  const s = ease(clamp(tour.t / seg, 0, 1)); pos.lerpVectors(tour.P[k], tour.P[k + 1], s); look.lerpVectors(tour.L[k], tour.L[k + 1], s);
  camera.position.copy(pos); camera.lookAt(look);
  me.x = pos.x; me.z = pos.z; const d = look.clone().sub(pos); me.yaw = Math.atan2(-d.x, -d.z); me.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
};

// ---------- loop ----------
let simT = 0, tourDone = false;
const update = (dt) => {
  simT += dt; const t = simT;
  if (tour) tourStep(dt); else if (!bkOpen) { step(dt); const ty = floorY(me.x, me.z) + EYE; camY = camY == null ? ty : camY + (ty - camY) * Math.min(1, dt * 8); camera.position.set(me.x, camY, me.z); camera.rotation.set(me.pitch, me.yaw, 0); }
  TIME.value = t; tickLake(t, dt); tickGondolas(t, dt);
  wheel.rotation.z = t * 0.05; cabins.forEach((c) => { c.rotation.z = -wheel.rotation.z; }); rimM.color.setHSL((t * 0.04) % 1, 0.85, 0.62);
  sky.position.copy(camera.position);
  tickFountain(t);
  for (const c of cars) { c.g.position.x += c.dir * c.v * dt; if (c.g.position.x > 150) c.g.position.x = -150; if (c.g.position.x < -150) c.g.position.x = 150; }
  blinkers.forEach((b, i) => { b.material.opacity = Math.sin(t * 2.4 + i) > 0.3 ? 1 : 0.08; });
  halos.forEach((h, i) => { h.material.opacity = 0.35 + 0.3 * Math.sin(t * 2.2 + i); });
};
if (q.has('capture')) {
  document.head.insertAdjacentHTML('beforeend', '<style>#joy,#hint,#tour{display:none!important}</style>');
  update(0); renderer.render(scene, camera);
  setTimeout(() => {
    window.__startTour = () => { tourDone = false; startTour(); };
    window.__skip = (dt, n) => { for (let i = 0; i < n; i++) update(dt); return tour ? tour.k : -1; };
    window.__advance = (dt, n = 1) => { for (let i = 0; i < n; i++) update(dt); renderer.render(scene, camera); return tourDone; };
  }, 2500);
} else {
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => { update(Math.min(clock.getDelta(), 0.05)); renderer.render(scene, camera); });
}
logger.event('shop_loaded', { page: 'city', load_ms: Math.round(performance.now()) });
const hint = document.getElementById('hint'); setTimeout(() => { hint.style.opacity = '0'; }, 8000);
{ const st = stops.find((s) => s.at && s.at === q.get('at')); if (st) { const [x, z, py = EYE] = st.p, [lx, ly, lz] = st.l; me.x = x; me.z = z; me.lv = py > 30 ? 1 : 0; me.yaw = Math.atan2(-(lx - x), -(lz - z)); me.pitch = Math.atan2(ly - py, Math.hypot(lx - x, lz - z)); } }
if (q.has('tour') || q.has('stop')) setTimeout(() => { startTour(); const k = clamp(+q.get('stop') || 0, 0, stops.length - 1); if (k) tour.k = k; }, 600);

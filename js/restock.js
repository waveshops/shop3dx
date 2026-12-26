// Restock set: an empty trunk-store shelf; 19 bathroom essentials fly onto it, then the "Buy the set" button appears and is tapped.
// restock.html. ?capture = frame-stepped for tools/record_tour.py; ?full fills the window instead of the iPhone frame.
import { FRAME } from './frame.js';
import * as THREE from 'three';
import { logger } from './logger.js';
import { amazonUrl } from './products.js';

const q = new URLSearchParams(location.search), CAPTURE = q.has('capture');
const W = () => innerWidth, H = () => innerHeight;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W(), H(), false); renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1a120c);
const camera = new THREE.PerspectiveCamera(42, W() / H(), 0.05, 40);
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = (k) => 1 - (1 - k) ** 3;
const std = (o) => new THREE.MeshStandardMaterial(o), basic = (o) => new THREE.MeshBasicMaterial(o);
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
let seed = 5; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const fitCam = () => { const a = W() / H(); camera.aspect = a; const vt = Math.tan(THREE.MathUtils.degToRad(21)); const d = Math.max(1.5 / vt, 0.9 / (vt * a)); camera.position.set(0, 1.2, d); camera.lookAt(0, 0.86, 0); camera.updateProjectionMatrix(); };
addEventListener('resize', () => { renderer.setSize(W(), H(), false); fitCam(); }); fitCam();

scene.add(new THREE.HemisphereLight(0xfff4e6, 0x3a2a1a, 1.1));
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(1.2, 3, 4); scene.add(key);
const fill = new THREE.DirectionalLight(0xffe6c0, 0.8); fill.position.set(-2, 1, 3); scene.add(fill);

// ---------- floor + shelf unit (the trunk store's back-wall shelves) ----------
const MARBLE = ctex(512, 512, (g, w) => { g.fillStyle = '#e9e1d3'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(120,105,90,.35)'; for (let i = 0; i < 26; i++) { g.lineWidth = 0.6 + R() * 1.6; g.beginPath(); let x = R() * w, y = R() * w; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - 0.3) * 90; y += (R() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = 'rgba(150,130,100,.55)'; g.lineWidth = 2; g.strokeRect(0, 0, w, w); });
MARBLE.wrapS = MARBLE.wrapT = THREE.RepeatWrapping; MARBLE.repeat.set(6, 6);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), std({ map: MARBLE, roughness: 0.25, metalness: 0.05 })); floor.rotation.x = -Math.PI / 2; floor.position.z = 2; scene.add(floor);
const WOOD = std({ color: 0x3b2416, roughness: 0.55 }), WOOD2 = std({ color: 0x2a190f, roughness: 0.5 });
const box = (w, h, d, m, x, y, z, p = scene) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
const UW = 1.56, ROWS = [0.62, 1.12, 1.62], RH = 0.46, TOP = ROWS[2] + RH + 0.04;
box(6, 3.2, 0.1, WOOD2, 0, 1.6, -0.36);
box(UW + 0.16, TOP + 0.1, 0.06, WOOD, 0, (TOP + 0.1) / 2, -0.3);
box(UW + 0.16, ROWS[0] - 0.02, 0.5, WOOD, 0, (ROWS[0] - 0.02) / 2, -0.06);
const panel = basic({ map: ctex(256, 160, (g, w, h) => { const r = g.createRadialGradient(w / 2, h * 0.35, 10, w / 2, h * 0.5, w * 0.62); r.addColorStop(0, '#f3d9a6'); r.addColorStop(1, '#b98a4c'); g.fillStyle = r; g.fillRect(0, 0, w, h); }) });
for (const cx of [-0.395, 0.395]) for (const y of ROWS) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.71, RH - 0.035), panel); p.position.set(cx, y + RH / 2, -0.265); scene.add(p); }
for (const x of [-UW / 2 - 0.04, 0, UW / 2 + 0.04]) box(0.08, TOP - ROWS[0] + 0.06, 0.32, WOOD, x, (TOP + ROWS[0]) / 2, -0.13);
for (const y of [...ROWS, TOP]) box(UW + 0.16, 0.035, 0.34, WOOD, 0, y - 0.0175, -0.12);
const sl = new THREE.SpotLight(0xffe2b0, 6, 8, 0.5, 0.6); sl.position.set(0, 3.4, 1.8); sl.target.position.set(0, 1.1, -0.2); scene.add(sl, sl.target);

// ---------- the 19 products (procedural, matched to the photo) ----------
const M = { beige: std({ color: 0xdccbb6, roughness: 0.7 }), cream: std({ color: 0xece2d2, roughness: 0.7 }), white: std({ color: 0xf6f3ee, roughness: 0.6 }), black: std({ color: 0x161616, roughness: 0.4 }),
  glass: std({ color: 0xeef3ee, roughness: 0.05, transparent: true, opacity: 0.38, depthWrite: false }), bamboo: std({ color: 0xc9a274, roughness: 0.7 }), tan: std({ color: 0xc8996e, roughness: 0.8 }), card: std({ color: 0xd8c9b2, roughness: 0.85 }), grey: std({ color: 0x4a4440, roughness: 0.5 }), steel: std({ color: 0xc8ccd0, metalness: 0.8, roughness: 0.3 }) };
const G = () => new THREE.Group();
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
const lathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const bottle = (r, h) => lathe([[0, 0], [r * 0.9, 0], [r, r * 0.25], [r, h - r * 0.45], [r * 0.82, h - r * 0.08], [r * 0.4, h], [0, h]]);
const P = {
  tp: () => { const g = G(); add(g, lathe([[0.022, 0], [0.058, 0], [0.06, 0.006], [0.06, 0.104], [0.058, 0.11], [0.022, 0.11], [0.022, 0]], 40), M.white); return g; },
  tissue: () => { const g = G(); add(g, new THREE.BoxGeometry(0.24, 0.1, 0.12), M.card, 0, 0.05, 0); const t = add(g, new THREE.SphereGeometry(0.05, 14, 10), M.white, 0, 0.105, 0); t.scale.set(1.6, 0.6, 0.7); return g; },
  swabs: () => { const g = G(); add(g, new THREE.CylinderGeometry(0.042, 0.042, 0.075, 18), M.white, 0, 0.04, 0);
    for (let i = 0; i < 9; i++) { const s = add(g, new THREE.CylinderGeometry(0.0025, 0.0025, 0.12, 5), M.bamboo, (i - 4) * 0.008, 0.07, 0.01 * Math.sin(i)); s.rotation.z = (i - 4) * 0.05; add(g, new THREE.SphereGeometry(0.006, 6, 4), M.white, (i - 4) * 0.008 - Math.sin((i - 4) * 0.05) * 0.06, 0.13, 0.01 * Math.sin(i)); }
    add(g, new THREE.CylinderGeometry(0.048, 0.048, 0.11, 24, 1, true), M.glass, 0, 0.055, 0); add(g, new THREE.TorusGeometry(0.048, 0.004, 6, 24).rotateX(Math.PI / 2), M.steel, 0, 0.11, 0); return g; },
  roll: () => { const g = G(); add(g, new THREE.CylinderGeometry(0.034, 0.034, 0.14, 20), M.cream, 0, 0.07, 0); add(g, new THREE.CylinderGeometry(0.0345, 0.0345, 0.035, 20), M.beige, 0, 0.09, 0); return g; },
  pump: (m) => () => { const g = G(); add(g, bottle(0.045, 0.13), m); add(g, new THREE.CylinderGeometry(0.014, 0.016, 0.03, 12), M.black, 0, 0.145, 0); add(g, new THREE.CylinderGeometry(0.006, 0.006, 0.03, 8), M.black, 0, 0.17, 0); add(g, new THREE.BoxGeometry(0.045, 0.012, 0.014), M.black, 0.016, 0.186, 0); return g; },
  tube: () => { const g = G(); add(g, new THREE.CylinderGeometry(0.02, 0.02, 0.03, 16), M.black, 0, 0.015, 0); const t = add(g, new THREE.CylinderGeometry(0.03, 0.021, 0.15, 20), M.white, 0, 0.105, 0); t.scale.z = 0.55; add(g, new THREE.BoxGeometry(0.06, 0.008, 0.018), M.white, 0, 0.183, 0); return g; },
  floss: () => { const g = G(); const s = add(g, new THREE.SphereGeometry(0.035, 18, 12), M.cream, 0, 0.034, 0); s.scale.set(1, 1.05, 0.5); return g; },
  glassb: () => { const g = G(); add(g, bottle(0.04, 0.12), M.glass); add(g, bottle(0.034, 0.1), std({ color: 0xe8efe0, roughness: 0.2, transparent: true, opacity: 0.35 })); add(g, new THREE.CylinderGeometry(0.019, 0.019, 0.03, 16), M.black, 0, 0.135, 0); return g; },
  cup: () => { const g = G(); const geo = new THREE.CylinderGeometry(0.042, 0.04, 0.1, 48, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getZ(i)); if (r > 0.01) { const f = 1 + 0.06 * Math.abs(Math.sin(a * 12)); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); } } geo.computeVertexNormals(); add(g, geo, M.white, 0, 0.05, 0);
    for (const k of [-1, 0, 1]) { const b = G(); b.position.set(k * 0.014, 0.03, 0); b.rotation.z = -k * 0.2; g.add(b); add(b, new THREE.BoxGeometry(0.009, 0.17, 0.006), M.bamboo, 0, 0.085, 0); add(b, new THREE.BoxGeometry(0.011, 0.03, 0.012), M.cream, 0, 0.16, 0.006); } return g; },
  stick: () => { const g = G(); add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.125, 20), M.cream, 0, 0.0625, 0); return g; },
  jar: () => { const g = G(); add(g, new THREE.CylinderGeometry(0.06, 0.06, 0.05, 32), M.cream, 0, 0.025, 0); add(g, new THREE.CylinderGeometry(0.062, 0.062, 0.022, 32), M.grey, 0, 0.061, 0); return g; },
  razor: () => { const g = G(); const r = G(); r.rotation.x = -0.28; r.position.z = 0.03; g.add(r); add(r, new THREE.CylinderGeometry(0.007, 0.008, 0.13, 10), M.bamboo, 0, 0.065, 0); add(r, new THREE.BoxGeometry(0.008, 0.03, 0.006), M.steel, 0, 0.14, 0); add(r, new THREE.BoxGeometry(0.048, 0.016, 0.012), M.steel, 0, 0.16, 0); add(g, new THREE.CylinderGeometry(0.02, 0.022, 0.008, 16), M.cream, 0, 0.004, 0.03); return g; },
  minipump: () => { const g = G(); add(g, new THREE.CylinderGeometry(0.028, 0.028, 0.1, 20), M.white, 0, 0.05, 0); add(g, new THREE.CylinderGeometry(0.024, 0.026, 0.03, 16), M.black, 0, 0.115, 0); add(g, new THREE.BoxGeometry(0.012, 0.012, 0.02), M.black, 0.01, 0.13, 0); return g; },
  soap: () => { const g = G(); const s = new THREE.Shape(), w = 0.07, d = 0.048, r = 0.015; s.moveTo(-w + r, -d); s.lineTo(w - r, -d); s.quadraticCurveTo(w, -d, w, -d + r); s.lineTo(w, d - r); s.quadraticCurveTo(w, d, w - r, d); s.lineTo(-w + r, d); s.quadraticCurveTo(-w, d, -w, d - r); s.lineTo(-w, -d + r); s.quadraticCurveTo(-w, -d, -w + r, -d);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3 }); geo.rotateX(-Math.PI / 2); geo.translate(0, 0.008, 0); add(g, geo, M.cream); return g; },
  bandage: () => { const g = G(); const bt = ctex(64, 160, (c, w, h) => { c.fillStyle = '#c8996e'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8d4bc'; c.fillRect(10, 56, w - 20, 48); c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 6; y < h; y += 10) for (let x = 6; x < w; x += 10) c.fillRect(x, y, 2, 2); });
    for (const k of [-1, 0, 1]) { const b = add(g, new THREE.BoxGeometry(0.03, 0.08, 0.004), [M.tan, M.tan, M.tan, M.tan, std({ map: bt, roughness: 0.8 }), M.tan], k * 0.018, 0.043, -0.01 + k * 0.004); b.rotation.set(-0.18, 0, k * 0.28); } return g; },
};
// slots: row (0 bottom), cell (-1 left, 1 right), order in the photo
const ITEMS = [
  [2, -1, 'tp', 'Toilet paper'], [2, -1, 'tp', 'Toilet paper'], [2, 1, 'tissue', 'Tissues'], [2, 1, 'swabs', 'Cotton swabs'], [2, -1, 'roll', 'Paper roll'],
  [1, -1, 'pumpB', 'Hand soap'], [1, -1, 'tube', 'Toothpaste'], [1, -1, 'floss', 'Floss'], [1, -1, 'glassb', 'Mouthwash'], [1, 1, 'cup', 'Bamboo toothbrushes'], [1, 1, 'pumpT', 'Shampoo'], [1, 1, 'pumpC', 'Conditioner'], [1, 1, 'pumpW', 'Body wash'],
  [0, -1, 'stick', 'Deodorant'], [0, -1, 'jar', 'Body cream'], [0, -1, 'razor', 'Razor'], [0, 1, 'minipump', 'Face wash'], [0, 1, 'soap', 'Bar soap'], [0, 1, 'bandage', 'Bandages'],
];
const MAKE = { ...P, pumpB: P.pump(M.beige), pumpT: P.pump(std({ color: 0xd2bfa8, roughness: 0.7 })), pumpC: P.pump(M.cream), pumpW: P.pump(M.white) };
const SC = 1.8, shadowT = ctex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const glowT = ctex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const items = [];
{ const groups = {}; ITEMS.forEach((it, i) => { const k = it[0] + ':' + it[1]; (groups[k] = groups[k] || []).push(i); });
  for (const [k, idx] of Object.entries(groups)) { const [row, cell] = k.split(':').map(Number), cx = cell * 0.395, n = idx.length;
    const gs = idx.map((i) => { const g = MAKE[ITEMS[i][2]](); g.scale.setScalar(SC); const bb = new THREE.Box3().setFromObject(g); return [g, bb.max.x - bb.min.x, (bb.max.x + bb.min.x) / 2]; });
    const gap = (0.68 - gs.reduce((a, c) => a + c[1], 0)) / (n + 1); let run = cx - 0.34 + gap;
    idx.forEach((i, j) => { const [g, w, mid] = gs[j]; const x = run + w / 2 - mid; run += w + gap; const y = ROWS[row] + 0.0005, z = -0.1;
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(w, 0.06) * 1.5, 0.12), basic({ map: shadowT, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); sh.rotation.x = -Math.PI / 2; sh.position.set(x, ROWS[row] + 0.001, z); scene.add(sh);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); gl.position.set(x, y + 0.08, z + 0.05); gl.scale.setScalar(0.35); scene.add(gl);
      const side = i % 2 ? 1 : -1, from = V(side * (1.6 + R() * 0.8), 0.2 + R() * 2.2, 1.6 + R() * 1.2);
      g.visible = false; scene.add(g); items[i] = { g, to: V(x, y, z), from, sh, gl, spin: (R() < 0.5 ? -1 : 1) * (Math.PI * 2 + R() * 2), tilt: (R() - 0.5) * 1.2, name: ITEMS[i][3] }; }); } }

// ---------- timeline ----------
const T0 = 0.9, GAP = 0.42, FLY = 0.75, T_BUY = T0 + GAP * (ITEMS.length - 1) + FLY + 0.5, T_TAP = T_BUY + 1.4, T_END = T_TAP + 2.2;
const buy = document.getElementById('buy'), tap = document.getElementById('tap'), cnt = document.getElementById('cnt'), replay = document.getElementById('replay');
const URL_SET = amazonUrl({ title: 'bathroom essentials restock set toilet paper tissues soap toothbrush' });
let t = 0, done = false, tapped = false, landed = 0;
const reset = () => { t = 0; done = false; tapped = false; landed = -1; for (const it of items) { it.g.visible = false; it.sh.material.opacity = 0; it.gl.material.opacity = 0; } buy.className = ''; buy.firstChild.textContent = 'Buy the set'; tap.className = ''; cnt.textContent = ''; cnt.style.opacity = 1; replay.style.display = 'none'; };
const qb = new THREE.Vector3(), qc = new THREE.Vector3();
const update = (dt) => {
  t += dt; let n = 0;
  items.forEach((it, i) => { const k = clamp((t - T0 - i * GAP) / FLY, 0, 1);
    if (k <= 0) { it.g.visible = false; return; }
    it.g.visible = true; const e = ease(k); qc.set((it.from.x + it.to.x) / 2, Math.max(it.from.y, it.to.y) + 0.7, (it.from.z + it.to.z) / 2);
    qb.copy(it.from).multiplyScalar((1 - e) ** 2).addScaledVector(qc, 2 * (1 - e) * e).addScaledVector(it.to, e * e); it.g.position.copy(qb);
    it.g.rotation.set(it.tilt * (1 - e), it.spin * (1 - e), 0);
    const land = clamp((t - T0 - i * GAP - FLY) / 0.25, 0, 1), sq = land > 0 && land < 1 ? 1 - 0.12 * Math.sin(land * Math.PI) : 1; it.g.scale.set(SC / Math.sqrt(sq), SC * sq, SC / Math.sqrt(sq));
    it.sh.material.opacity = 0.7 * e * e; it.gl.material.opacity = land > 0 ? 0.9 * (1 - land) : 0; if (k >= 1) n++; });
  if (n !== landed) { landed = n; cnt.textContent = n ? `${n} of ${ITEMS.length} on the shelf` + (n === ITEMS.length ? ' ✓' : '') : ''; }
  if (t > T_BUY && !buy.classList.contains('on')) { buy.classList.add('on'); cnt.textContent = 'The whole set, ready to ship'; }
  if (t > T_TAP && !tapped) { tapped = true; const r = buy.getBoundingClientRect(), b = document.body.getBoundingClientRect(), s = FRAME ? FRAME.s : 1; tap.style.left = (r.left - b.left + r.width / 2) / s + 'px'; tap.style.top = (r.top - b.top + r.height / 2) / s + 'px'; tap.className = 'on'; buy.classList.add('press'); }
  if (tapped && t > T_TAP + 0.25 && !tap.classList.contains('ring')) { tap.classList.add('ring'); buy.classList.remove('press'); buy.firstChild.textContent = 'Added to cart ✓'; }
  if (t > T_END && !done) { done = true; if (!CAPTURE) replay.style.display = 'block'; }
};
buy.onclick = () => { logger.event('buy_click', { action: 'buy_set', item_id: 'restock_set', item_name: 'Bathroom restock set (19)', house: 'restock', store: 'amazon', price: 0 }); window.open(URL_SET, '_blank', 'noopener'); };
replay.onclick = () => { reset(); logger.event('restock_replay', {}); };
reset();
if (CAPTURE) {
  update(0); renderer.render(scene, camera);
  setTimeout(() => { window.__startTour = reset; window.__advance = (dt, n = 1) => { for (let i = 0; i < n; i++) update(dt); renderer.render(scene, camera); return done; }; window.__skip = (dt, n) => { for (let i = 0; i < n; i++) update(dt); return 0; }; }, 1500);
} else {
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => { update(Math.min(clock.getDelta(), 0.05)); renderer.render(scene, camera); });
  logger.event('page_view_restock', {});
}

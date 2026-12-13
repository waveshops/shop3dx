// The comedy club stage: brick wall, red curtains, neon sign, mic, spotlight, a seated crowd and Biscuit the Husky (with a red bow tie).
// buildStage(scene, { sign }) adds it all and returns the lights, crowd and dog parts that the page animates.
import * as THREE from 'three';
import { dot } from './fx.js';
import { makePuppy } from './assets.js';

export async function buildStage(scene, { sign: sign_ = 'COMEDY NIGHT' } = {}) {
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = (k) => k * k * (3 - 2 * k), rnd = (a, b) => a + Math.random() * (b - a);
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; scene.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, s = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; scene.add(c); return c; };
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// ---------- the club ----------
const brick = tex(512, 512, (g, w, h) => { g.fillStyle = '#2a1712'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = 0; c < 9; c++) { const x = c * 64 - (r % 2) * 32, y = r * 32; g.fillStyle = `hsl(${8 + Math.random() * 10},${38 + Math.random() * 15}%,${22 + Math.random() * 12}%)`; g.fillRect(x + 2, y + 2, 60, 28); } });
brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(4, 2);
box(14, 7, 0.3, M(0xffffff, { map: brick, roughness: 1 }), 0, 3.5, -4.2);
const wood = tex(256, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = `hsl(28,${40 + Math.random() * 10}%,${18 + Math.random() * 8}%)`; g.fillRect(0, i * 16, w, 15); } });
wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(3, 2);
box(9, 0.6, 4.4, M(0xffffff, { map: wood, roughness: 0.6 }), 0, 0.3, -2);
box(9, 0.06, 0.06, M(0xd8b04a, { metalness: 0.8, roughness: 0.3 }), 0, 0.6, 0.2);
box(30, 0.05, 20, M(0x120d0d, { roughness: 0.95 }), 0, 0, 7);
// curtains: folded red velvet on both sides and a valance on top
const velvet = M(0x8e0e1c, { roughness: 0.9 });
for (const s of [-1, 1]) for (let i = 0; i < 9; i++) cyl(0.2, 0.2, 6.6, velvet, s * (3.3 + i * 0.3), 3.3, -3.7 + (i % 2) * 0.1, 10);
for (let i = 0; i < 30; i++) cyl(0.18, 0.18, 1.1, velvet, -6 + i * 0.42, 6.4, -3.4 + (i % 2) * 0.08, 10);
// neon sign
const neon = tex(1024, 256, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, w, h); g.font = '900 120px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = '#ff3aa8'; g.shadowBlur = 30; g.strokeStyle = '#ff7ac8'; g.lineWidth = 8; g.strokeText(sign_, w / 2, h / 2); g.shadowBlur = 0; g.fillStyle = '#ffe2f2'; g.fillText(sign_, w / 2, h / 2); });
const sign = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: neon, transparent: true, toneMapped: false })); sign.position.set(0, 4.6, -4.03); scene.add(sign);
// stool, water glass, mic stand
const steel = M(0x222226, { metalness: 0.9, roughness: 0.3 });
cyl(0.24, 0.24, 0.06, M(0x6b1f1f), 1.15, 1.42, -1.7); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, l = cyl(0.018, 0.018, 0.85, steel, 1.15 + Math.cos(a) * 0.14, 1.0, -1.7 + Math.sin(a) * 0.14, 8); l.rotation.set(Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15); }
cyl(0.04, 0.035, 0.14, new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.45, roughness: 0.05 }), 1.15, 1.52, -1.7, 16);
cyl(0.18, 0.2, 0.03, steel, 0, 0.62, -0.25); cyl(0.014, 0.014, 0.75, steel, 0, 1.0, -0.25, 8);
const boom = new THREE.Group(); boom.position.set(0, 1.36, -0.25); boom.rotation.x = -0.75; scene.add(boom);
{ const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 8), steel); p.position.y = 0.16; boom.add(p); const mic = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), M(0x9a9aa2, { metalness: 0.8, roughness: 0.45 })); mic.position.y = 0.34; boom.add(mic); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.02, 0.14, 12), M(0x111111)); h.position.y = 0.26; boom.add(h); }
// lights
scene.add(new THREE.HemisphereLight(0x6a5a8a, 0x100808, 0.35));
const spot = new THREE.SpotLight(0xfff1d6, 0, 14, 0.32, 0.45, 1.2); spot.position.set(0, 7.5, 3.2); spot.target.position.set(0, 0.6, -1.0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); scene.add(spot, spot.target);
const fill = new THREE.PointLight(0xff4a7a, 0, 9, 1.6); fill.position.set(-3, 3, -1); scene.add(fill);
const fill2 = new THREE.PointLight(0x4a7aff, 0, 9, 1.6); fill2.position.set(3, 3, -1); scene.add(fill2);
const beam = new THREE.Mesh(new THREE.ConeGeometry(1.25, 7, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
beam.position.set(0, 4.1, 1.1); beam.rotation.x = -0.6; scene.add(beam);
const pool = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), new THREE.MeshBasicMaterial({ map: dot(), color: 0xfff0c8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.61, -1.0); scene.add(pool);
// dust motes in the spotlight
const mp = new Float32Array(240 * 3); for (let i = 0; i < 240; i++) { mp[i * 3] = rnd(-1, 1); mp[i * 3 + 1] = rnd(0.7, 5); mp[i * 3 + 2] = rnd(-1.5, 2); }
const motes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(mp, 3)), new THREE.PointsMaterial({ map: dot(), size: 0.035, color: 0xfff2d0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(motes);

// ---------- audience: seated silhouettes at little candle-lit tables ----------
const crowd = [], skins = [0xf1c7a6, 0xd9a07a, 0xa86b45, 0x6e4426, 0xe8b894], tops = [0x2b3a55, 0x4a2330, 0x2f4a3a, 0x3a3a3a, 0x5a4a2a, 0x262640, 0x553040], hairs = [0x1a1210, 0x3b2516, 0x6b4a2a, 0xb08850, 0x222222];
const candles = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
  if (r === 0 && (c === 3)) continue;
  const x = (c - 3) * 1.05 + (r % 2) * 0.45 + rnd(-0.1, 0.1), z = 1.9 + r * 1.35 + rnd(-0.1, 0.1), g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.42, 4, 10), M(tops[(r * 7 + c) % tops.length])); body.position.y = 0.78; body.scale.z = 0.75; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), M(skins[(r * 3 + c) % skins.length], { roughness: 0.6 })); head.position.y = 1.3; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.137, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), M(hairs[(r + c * 2) % hairs.length], { roughness: 1 })); hair.rotation.x = 0.35; head.add(hair);
  const hands = []; for (const s of [-1, 1]) { const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M(skins[(r * 3 + c) % skins.length])); hnd.position.set(s * 0.12, 0.95, -0.2); g.add(hnd); hands.push(hnd); }
  crowd.push({ g, head, hands, ph: Math.random() * 6, k: 0 });
  if (c % 2 === 0) { cyl(0.32, 0.32, 0.04, M(0x1a1414, { roughness: 0.4 }), x + 0.5, 0.74, z - 0.35, 18); cyl(0.03, 0.05, 0.72, steel, x + 0.5, 0.36, z - 0.35, 8); candles.push(V(x + 0.5, 0.84, z - 0.35)); }
}
const cg = new THREE.Points(new THREE.BufferGeometry().setFromPoints(candles), new THREE.PointsMaterial({ map: dot(), size: 0.22, color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(cg);
for (const p of candles.filter((_, i) => i % 3 === 0)) { const l = new THREE.PointLight(0xff9a40, 0.6, 2.2, 2); l.position.copy(p).add(V(0, 0.1, 0)); scene.add(l); }

// ---------- the comedian ----------
const dog = await makePuppy('husky.glb', 0.95);
let head = null, neck = null, tail = null, bow = null;
if (dog) {
  dog.root.position.set(0, 0.6, -1.1); scene.add(dog.root);
  dog.model.traverse((o) => { if (o.isBone && o.name === 'Head') head = o; if (o.isBone && o.name === 'Neck3') neck = o; if (o.isBone && o.name === 'Tail2') tail = o; });
  const red = M(0xd4202c, { roughness: 0.5 }); bow = new THREE.Group(); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.09, 4), red); w.rotation.z = s * Math.PI / 2; w.position.x = s * 0.045; bow.add(w); } bow.add(new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), red)); scene.add(bow);
}
  return { spot, fill, fill2, beam, pool, motes, mp, sign, crowd, dog, head, neck, tail, bow };
}

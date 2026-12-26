// Book ad: the Restock Set's shelf, emptied, holding one book. The book flies to the centre, opens and shows each page for 1/3 second.
// #stage data-pop="8-23" lifts each of those pages' top photo (photos/NN.jpg, data-popx = horizontal focus 0-1) out to near full screen, then flicks it away.
// Used by the book pages. ?capture = frame-stepped for tools/record_tour.py.
import * as THREE from 'three';

const CAPTURE = new URLSearchParams(location.search).has('capture');
const stage = document.getElementById('stage'), canvas = document.getElementById('c');
const N = 26, PAGE_S = 1 / 3, TURN_S = 0.26;
const POP_S = 5 / 6, T_FLY = 1, FLY_S = 1, T_OPEN = 8 / 3, CLOSE_S = 0.6;
const [POP_A, POP_B] = (stage.dataset.pop || '0-0').split('-').map((x) => x - 1), POPX = (stage.dataset.popx || '').split(',').map(Number);
const isPop = (i) => POP_A > 0 && i >= POP_A && i <= POP_B;
const TURN = [T_OPEN]; for (let i = 1; i < N; i++) TURN.push(TURN[i - 1] + (isPop(i) ? POP_S : PAGE_S));
const T_CLOSE = TURN[N - 1], T_END = T_CLOSE + 4;
const W = () => stage.clientWidth, H = () => stage.clientHeight;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (k) => k * k * (3 - 2 * k), V = (x, y, z) => new THREE.Vector3(x, y, z);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(CAPTURE ? devicePixelRatio : Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1a120c);
const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 20);
const std = (o) => new THREE.MeshStandardMaterial(o), flat = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// ---------- the Restock Set shelf (same build as restock.js, no products) ----------
let seed = 5; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
scene.add(new THREE.HemisphereLight(0xfff4e6, 0x3a2a1a, 1.1));
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(1.2, 3, 4); scene.add(key);
const fill = new THREE.DirectionalLight(0xffe6c0, 0.8); fill.position.set(-2, 1, 3); scene.add(fill);
const MARBLE = ctex(512, 512, (g, w) => { g.fillStyle = '#e9e1d3'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(120,105,90,.35)'; for (let i = 0; i < 26; i++) { g.lineWidth = 0.6 + R() * 1.6; g.beginPath(); let x = R() * w, y = R() * w; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - 0.3) * 90; y += (R() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = 'rgba(150,130,100,.55)'; g.lineWidth = 2; g.strokeRect(0, 0, w, w); });
MARBLE.wrapS = MARBLE.wrapT = THREE.RepeatWrapping; MARBLE.repeat.set(6, 6);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), std({ map: MARBLE, roughness: 0.25, metalness: 0.05 })); floor.rotation.x = -Math.PI / 2; floor.position.z = 2; scene.add(floor);
const WOOD = std({ color: 0x3b2416, roughness: 0.55 }), WOOD2 = std({ color: 0x2a190f, roughness: 0.5 });
const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); scene.add(o); return o; };
const UW = 1.56, ROWS = [0.62, 1.12, 1.62], RH = 0.46, TOP = ROWS[2] + RH + 0.04;
box(6, 3.2, 0.1, WOOD2, 0, 1.6, -0.4);
box(UW + 0.16, TOP + 0.1, 0.06, WOOD, 0, (TOP + 0.1) / 2, -0.3);
box(UW + 0.16, ROWS[0] - 0.02, 0.5, WOOD, 0, (ROWS[0] - 0.02) / 2, -0.06);
const panel = new THREE.MeshBasicMaterial({ map: ctex(256, 160, (g, w, h) => { const r = g.createRadialGradient(w / 2, h * 0.35, 10, w / 2, h * 0.5, w * 0.62); r.addColorStop(0, '#f3d9a6'); r.addColorStop(1, '#b98a4c'); g.fillStyle = r; g.fillRect(0, 0, w, h); }) });
for (const cx of [-0.395, 0.395]) for (const y of ROWS) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.71, RH - 0.035), panel); p.position.set(cx, y + RH / 2, -0.262); scene.add(p); }
for (const x of [-UW / 2 - 0.04, 0, UW / 2 + 0.04]) box(0.08, TOP - ROWS[0] + 0.06, 0.32, WOOD, x, (TOP + ROWS[0]) / 2, -0.13);
for (const y of [...ROWS, TOP]) box(UW + 0.16, 0.035, 0.34, WOOD, 0, y - 0.0175, -0.12);
const sl = new THREE.SpotLight(0xffe2b0, 6, 8, 0.5, 0.6); sl.position.set(0, 3.4, 1.8); sl.target.position.set(0, 1.1, -0.2); scene.add(sl, sl.target);

// ---------- the book: origin at the spine, pages run to +x ----------
const PH = 0.385, PW = PH * 8.5 / 11, BT = 0.007, SEG = 14, GAP = 0.0011;
const loader = new THREE.TextureLoader();
const image = (url) => new Promise((ok) => loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, () => ok(null)));
const page = (i) => image(`./pages/${String(i + 1).padStart(2, '0')}.jpg`);
const book = new THREE.Group(); scene.add(book);
const block = new THREE.Mesh(new THREE.BoxGeometry(PW - 0.002, PH - 0.003, BT), flat({ color: 0xe9e4d8 })); block.position.set(PW / 2, 0, -BT / 2 - GAP * 3); book.add(block);
const leaves = [];
for (let i = 0; i < N; i++) {
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(PW, PH, SEG, 1), front = flat({ color: 0xffffff }), back = flat({ color: 0xf4efe4, side: THREE.BackSide });
  g.add(new THREE.Mesh(geo, front), new THREE.Mesh(geo, back)); g.visible = i < 2; book.add(g); leaves.push({ g, geo, front, back, last: -1 });
}
const bend = (L, p, z0) => {
  const id = p + z0 * 1000; if (L.last === id) return; L.last = id;
  const th = Math.PI * p, curl = -0.95 * Math.sin(th), pos = L.geo.attributes.position, du = PW / SEG; let x = 0, z = 0;
  for (let j = 0; j <= SEG; j++) { for (let r = 0; r < 2; r++) { const i = r * (SEG + 1) + j; pos.setX(i, x); pos.setZ(i, z + z0); } const a = clamp(th + curl * ((j + 0.5) / SEG), 0, Math.PI); x += Math.cos(a) * du; z += Math.sin(a) * du; }
  pos.needsUpdate = true; L.geo.computeBoundingSphere(); const s = 1 - 0.3 * Math.sin(th); L.front.color.setScalar(s); L.back.color.setRGB(0.96 * s, 0.94 * s, 0.9 * s);
};
const dim = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), flat({ color: 0x07060a, transparent: true, opacity: 0, depthWrite: false })); scene.add(dim);
const shelfP = V(-0.395 - PW / 2, ROWS[1] + PH / 2 + 0.004, -0.13), shelfQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.14, 0, 0));
const midP = V(0, 0, 0), endP = V(0, 0, 0), eul = new THREE.Euler(), spin = new THREE.Quaternion();

// ---------- the photo card that lifts off a recipe page ----------
const PHOTO_H = 384 / 1056, SRC = 3 / 2, card = new THREE.Group(), cards = [];
const layer = (m, o) => { const x = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flat({ transparent: true, depthTest: false, depthWrite: false, ...m })); x.renderOrder = o; card.add(x); return x; };
const shade = layer({ map: ctex(128, 128, (g) => { g.filter = 'blur(9px)'; g.fillStyle = '#000'; g.fillRect(22, 22, 84, 84); }) }, 10), frame = layer({ color: 0xffffff }, 11), photo = layer({ color: 0xffffff }, 12);
card.visible = false; scene.add(card);
const from = V(0, 0, 0), to = V(0, 0, 0), roll = new THREE.Quaternion(), ZAX = V(0, 0, 1);
const popCard = (i) => {
  const u = isPop(i) ? t - TURN[i - 1] : -1, tex = cards[i]; card.visible = !!tex && u >= 0.22 && u < POP_S + 0.03; if (!card.visible) return;
  const k = clamp((u - 0.22) / 0.2), g = 1 - (1 - k) ** 3, f = clamp((u - 0.65) / 0.2), fl = f * f, side = i % 2 ? 1 : -1;
  const vt = Math.tan(THREE.MathUtils.degToRad(21)), a = W() / H(), d = camera.position.distanceTo(midP) * 0.9, vh = 2 * d * vt, vw = vh * a;
  const h1 = Math.min(0.74 * vh, 0.93 * vw / 0.75) * (1 + 0.03 * clamp((u - 0.42) / 0.23)), w1 = h1 * 0.75, w = PW + (w1 - PW) * g, h = PH * PHOTO_H + (h1 - PH * PHOTO_H) * g;
  from.copy(book.localToWorld(V(PW / 2, PH / 2 - PH * PHOTO_H / 2, 0.002))); to.copy(camera.localToWorld(V(side * fl * vw * 1.25, fl * vh * 0.22, -d)));
  card.position.lerpVectors(from, to, g); card.quaternion.copy(camera.quaternion).multiply(roll.setFromAxisAngle(ZAX, side * (-0.03 * g - fl * 0.6)));
  const dv = PHOTO_H * PH / PW * SRC, v = dv + (1 - dv) * g, uw = v * (w / h) / SRC, b = 0.018 * w1 * g;
  if (photo.material.map !== tex) { const had = photo.material.map; photo.material.map = tex; if (!had) photo.material.needsUpdate = true; }
  tex.repeat.set(uw, v); tex.offset.set(clamp(0.5 + ((POPX[i - POP_A] || 0.5) - 0.5) * g - uw / 2, 0, 1 - uw), (1 - v) / 2);
  photo.scale.set(w, h, 1); frame.scale.set(w + b * 2, h + b * 2, 1); shade.scale.set(w * 1.5, h * 1.5, 1); shade.position.set(0, -0.02 * h, 0); shade.material.opacity = 0.6 * g;
};

const layout = () => {
  const a = W() / H(), vt = Math.tan(THREE.MathUtils.degToRad(21)); renderer.setSize(W(), H(), false);
  camera.aspect = a; camera.position.set(0, 1.2, Math.max(1.5 / vt, 0.9 / (vt * a))); camera.lookAt(0, 1.13, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const at = (fillW, fillH, y) => { const d = Math.max(PW / fillW / (2 * vt * a), PH / fillH / (2 * vt)), hh = d * vt; return camera.localToWorld(V(-PW / 2, y * hh, -d)); };
  midP.copy(at(0.86, 0.6, -0.07)); endP.copy(at(0.6, 0.44, 0.04));
  dim.quaternion.copy(camera.quaternion); dim.position.copy(camera.localToWorld(V(0, 0, -(camera.position.distanceTo(endP) + 0.3))));
};
new ResizeObserver(layout).observe(stage); layout();

const caps = [...document.querySelectorAll('[data-cap]')], bar = document.getElementById('prog');
let t = 0, done = false;
const update = (dt) => {
  t += dt;
  const k = clamp((t - T_FLY) / FLY_S), e = smooth(k), ck = clamp((t - T_CLOSE) / CLOSE_S), c = smooth(ck);
  book.position.lerpVectors(shelfP, midP, e).lerp(endP, c); if (t > 0.5 && t < T_FLY) book.position.y += 0.006 * Math.max(0, Math.sin((t - 0.5) * 12));
  book.position.z += Math.sin(Math.PI * k) * 0.12;
  spin.setFromEuler(eul.set(0, Math.sin(Math.PI * k) * -0.75 + (ck >= 1 ? Math.sin((t - T_CLOSE - CLOSE_S) * 1.8) * 0.13 : 0), 0));
  book.quaternion.copy(shelfQ).slerp(camera.quaternion, e).multiply(spin);
  dim.material.opacity = 0.74 * e;
  const closing = t >= T_CLOSE, cur = closing ? 0 : TURN.filter((x) => x <= t).length;
  leaves.forEach((L, i) => {
    const near = closing ? i < 2 : i >= cur - 3 && i <= cur + 1; L.g.visible = near; if (!near) return;
    const p = closing ? (i ? 0 : 1 - c) : i < N - 1 ? smooth(clamp((t - TURN[i]) / TURN_S)) : 0;
    bend(L, p, (p > 0.5 ? i - cur + 3 : cur - i + 1) * GAP);
  });
  popCard(closing ? 0 : cur > 0 && t < TURN[cur - 1] + 0.1 && isPop(cur - 1) ? cur - 1 : cur); stage.classList.toggle('pop', POP_A > 0 && !closing && t > TURN[POP_A - 1]);
  const phase = t < T_OPEN ? 0 : t < T_CLOSE ? 1 : 2;
  caps.forEach((el) => el.classList.toggle('on', +el.dataset.cap === phase)); if (bar) bar.style.width = clamp((t - T_OPEN) / (T_CLOSE - T_OPEN)) * 100 + '%';
  if (t > T_END) done = true;
};
const load = async (i) => { const tx = await page(i); if (tx) { leaves[i].front.map = tx; leaves[i].front.needsUpdate = true; renderer.initTexture(tx); } };
await load(0);
const rest = Promise.all(Array.from({ length: N - 1 }, (_, i) => load(i + 1)).concat(Array.from({ length: POP_A > 0 ? POP_B - POP_A + 1 : 0 }, async (_, k) => { const i = POP_A + k, tx = await image(`./photos/${String(i + 1).padStart(2, '0')}.jpg`); if (tx) { cards[i] = tx; renderer.initTexture(tx); } })));
const reset = () => { t = 0; done = false; update(0); };
reset(); renderer.render(scene, camera); stage.classList.add('ready');
if (CAPTURE) {
  await rest;
  window.__startTour = reset; window.__skip = (dt, n) => { for (let i = 0; i < n; i++) update(dt); };
  window.__advance = (dt, n = 1) => { for (let i = 0; i < n; i++) update(dt); renderer.render(scene, camera); return done; };
} else {
  let ready = false, seen = true; rest.then(() => { ready = true; });
  new IntersectionObserver(([x]) => { seen = x.isIntersecting; }).observe(stage);
  document.getElementById('replay').onclick = reset;
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05); if (!seen) return;
    if (ready || t + dt < T_OPEN) update(dt); renderer.render(scene, camera); if (done) reset();
  });
}

// 2D Cafe: a walk-in black-and-white comic-book cafe and store (inspired by the real 2D Cafe). No products yet; the only colour is the teddy bear.
// cafe2d.html. Options: ?iphone (phone frame), ?tour (start the guided tour).
import { FRAME } from './frame.js';
import * as THREE from 'three';
import { makeTeddy } from './teddy.js';
import { makeBook, PH } from './book.js';
import { makeXmasShow } from './xmasshow.js';
import { pulseOutline } from './outline.js';
import { logger } from './logger.js';
import { buildCafe } from './cafescene.js';
import { BOOKS, FEATURED } from './books.js';
import { amazonUrl } from './products.js';

const q = new URLSearchParams(location.search);
const W = () => innerWidth, H = () => innerHeight;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W(), H(), false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xffffff); scene.fog = new THREE.Fog(0xffffff, 24, 70);
const camera = new THREE.PerspectiveCamera(62, W() / H(), 0.05, 150); camera.rotation.order = 'YXZ';
addEventListener('resize', () => { renderer.setSize(W(), H(), false); camera.aspect = W() / H(); camera.updateProjectionMatrix(); });

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = (k) => k * k * (3 - 2 * k);
const { tex, flat, plane, FONT, teddyChair, pendants } = buildCafe(scene);

// ---------- the teddy bear: the only thing in colour ----------
const teddy = makeTeddy(); teddy.scale.setScalar(1.2); teddy.position.set(0, 0.48, -0.03); teddyChair.add(teddy);

// ---------- a book on the back shelf: tap it to read ----------
const book = makeBook({ scene, camera });
book.shelf.position.set(-0.7, 1.18 + PH / 2, -25.6); book.shelf.rotation.x = -0.08;
{ const t = tex(256, 128, (g, w, h) => { g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.font = `700 48px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('tap me! \u2192', w / 2, h / 2 + 2); });
  plane(0.26, 0.13, flat(t), -1.02, 1.3, -25.55); }
const book2 = makeBook({ scene, camera, src: './book2/pages.json', mode: 'pager', delay: 1, title: 'Kids Holiday Pack', px: [600, 900] });
book2.shelf.position.set(0.7, 1.18 + PH / 2, -25.6); book2.shelf.rotation.x = -0.08;
{ const t = tex(256, 128, (g, w, h) => { g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.font = `700 48px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('\u2190 tap me!', w / 2, h / 2 + 2); });
  plane(0.26, 0.13, flat(t), 1.02, 1.3, -25.55); }
const book3 = makeBook({ scene, camera, src: './book3/pages.json', mode: 'pager', delay: 1, title: 'Kids Holiday Book', px: [600, 900] });
book3.shelf.position.set(1.95, 1.18 + PH / 2, -25.6); book3.shelf.rotation.x = -0.08;
const books = [book, book2, book3], busy = () => books.some((b) => b.busy());

// ---------- black-and-white Christmas tree in the back right corner: tap it for the colour glow-up ----------
const TREE = V(5.3, 0, -24.8), show = makeXmasShow({ scene, camera, at: TREE });
const bookGlow = books.map((b) => pulseOutline(b.shelf, { width: 0.2 })), treeGlow = pulseOutline(show.tree, { width: 0.025 });

// ---------- Amazon books: 12 bestsellers face-out on the back-left shelf; the featured memoir at eye level, gold-outlined ----------
const ray = new THREE.Raycaster(), texL = new THREE.TextureLoader(), shopBooks = [];
const shopBook = (b, x, y) => {
  const t = texL.load(`books/${b.k}.jpg`); t.colorSpace = THREE.SRGBColorSpace;
  const dark = new THREE.MeshBasicMaterial({ color: 0x111111 }), pg = new THREE.MeshBasicMaterial({ color: 0xf3ecdc });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.152, 0.229, 0.03), [pg, dark, pg, pg, new THREE.MeshBasicMaterial({ map: t }), dark]);
  m.position.set(x, y + 0.1145, -25.6); m.rotation.x = -0.08; m.userData.book = b; scene.add(m); shopBooks.push(m); return m;
};
const feat = shopBook(BOOKS.find((b) => b.k === FEATURED), -1.95, 1.18), featGlow = pulseOutline(feat, { width: 0.1 });
BOOKS.filter((b) => b.k !== FEATURED && !b.news).forEach((b, i) => shopBook(b, -3.2 + (i % 4 - 1.5) * 0.29, 0.66 + Math.floor(i / 4) * 0.52));
const bk = document.getElementById('bk'); let bkOpen = null;
const bkClose = () => { bk.style.display = 'none'; bkOpen = null; };
const bkBuy = (action) => { const b = bkOpen; logger.event('buy_click', { action, item_id: 'book_' + b.k, item_name: b.title, house: 'cafe2d', store: 'amazon', price: 0 }); window.open(amazonUrl({ url: action === 'audible' ? b.audible : b.url }), '_blank', 'noopener'); };
document.getElementById('bkBuy').onclick = () => bkBuy('buy'); document.getElementById('bkAud').onclick = () => bkBuy('audible'); document.getElementById('bkX').onclick = bkClose;
const tapShopBook = (v) => {
  ray.setFromCamera(v, camera); const hit = ray.intersectObjects(shopBooks)[0]; if (!hit || hit.distance > 8) return false;
  const b = bkOpen = hit.object.userData.book; stopTour();
  document.getElementById('bkImg').src = `books/${b.k}.jpg`; document.getElementById('bkT').textContent = b.title; document.getElementById('bkA').textContent = b.author + ' · ' + b.genre;
  bk.style.display = 'flex'; logger.event('view_item', { item_id: 'book_' + b.k, item_name: b.title, house: 'cafe2d', store: 'amazon', price: 0 }); return true;
};
{ const t = tex(256, 128, (g, w, h) => { g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.font = `700 40px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('\u2605 tap the tree \u2605', w / 2, h / 2 + 2); });
  plane(0.7, 0.35, flat(t), TREE.x, 3.2, -25.95); }

// ---------- walking ----------
const areas = [[-9, 9, 0.35, 12.8], [-0.75, 0.75, -0.5, 0.5], [-5.6, 5.6, -11.6, -0.35], [-1.4, 1.4, -12.5, -11.5], [-6.3, 6.3, -25.4, -12.4]];
const ok = (x, z) => areas.some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1) && Math.hypot(x - TREE.x, z - TREE.z) > 1.1;
const me = { x: 0, z: 10, yaw: 0, pitch: -0.04 };
const keys = {}, joy = { x: 0, y: 0 };
addEventListener('keydown', (e) => { if (e.key === 'Escape') { books.forEach((b) => b.close()); show.stop(); bkClose(); } if (show.active()) return; const ob = books.find((b) => b.busy()); if (ob) { if (e.key === 'ArrowRight') ob.next(); if (e.key === 'ArrowLeft') ob.prev(); if (e.key.startsWith('Arrow')) e.preventDefault(); return; } keys[e.key.toLowerCase()] = 1; if (e.key.startsWith('Arrow')) e.preventDefault(); stopTour(); });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = 0; });
let drag = null, down = null;
canvas.addEventListener('pointerdown', (e) => { stopTour(); down = { x: e.clientX, y: e.clientY, t: performance.now() }; if (busy() || show.active()) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!drag || drag.id !== e.pointerId) return; me.yaw += (e.clientX - drag.x) * 0.005; me.pitch = clamp(me.pitch + (e.clientY - drag.y) * 0.004, -1.1, 1.1); drag.x = e.clientX; drag.y = e.clientY; });
canvas.addEventListener('pointerup', (e) => { drag = null; if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && performance.now() - down.t < 450) { const v = new THREE.Vector2(e.clientX / W() * 2 - 1, -(e.clientY / H()) * 2 + 1), ob = books.find((b) => b.busy()); if (show.active()) show.tap(v); else if (ob) ob.tap(v); else if (!books.some((b) => b.tap(v)) && !tapShopBook(v)) show.tap(v); } down = null; });
canvas.addEventListener('pointercancel', () => { drag = null; });
const jEl = document.getElementById('joy'), kEl = document.getElementById('knob');
let jId = null;
const jMove = (e) => { const r = jEl.getBoundingClientRect(), s = FRAME ? FRAME.s : 1, R = r.width / 2 / s; let dx = e.clientX - (r.left / s + R), dy = e.clientY - (r.top / s + R); if (FRAME) { dx = e.clientX - ((r.left - document.body.getBoundingClientRect().left) / s + R); dy = e.clientY - ((r.top - document.body.getBoundingClientRect().top) / s + R); } const l = Math.hypot(dx, dy), m = Math.min(l, R * 0.7) / (l || 1); joy.x = dx * m / (R * 0.7); joy.y = dy * m / (R * 0.7); kEl.style.transform = `translate(${dx * m}px,${dy * m}px)`; };
jEl.addEventListener('pointerdown', (e) => { stopTour(); jId = e.pointerId; jEl.setPointerCapture(jId); jMove(e); e.preventDefault(); });
jEl.addEventListener('pointermove', (e) => { if (e.pointerId === jId) jMove(e); });
const jEnd = () => { jId = null; joy.x = joy.y = 0; kEl.style.transform = ''; };
jEl.addEventListener('pointerup', jEnd); jEl.addEventListener('pointercancel', jEnd);
const step = (dt) => {
  const k = (a, b) => (keys[a] || keys[b] ? 1 : 0);
  const fwd = k('arrowup', 'w') - k('arrowdown', 's') - joy.y, side = k('d', '') - k('a', '');
  me.yaw += (k('arrowleft', 'q') - k('arrowright', 'e')) * 1.8 * dt - joy.x * 1.7 * dt;
  if (!fwd && !side) return;
  const sp = 2.4 * dt, fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
  const nx = me.x + (fx * fwd + -fz * side) * sp, nz = me.z + (fz * fwd + fx * side) * sp;
  if (ok(nx, nz)) { me.x = nx; me.z = nz; } else if (ok(nx, me.z)) me.x = nx; else if (ok(me.x, nz)) me.z = nz;
};

// ---------- guided tour ----------
const stops = [
  [0, 10, 0, 3, 0], [-2.2, 6, -4.6, 1.6, 4], [0, 2, 0, 1.8, -6], [-1.2, -1.6, -3.3, 1.1, -3.9], [1.2, -4.5, 6, 2.2, -4],
  [-1, -8, -3.6, 1.5, -11.5], [0, -10.6, 0, 2.2, -14], [0, -14.5, 0, 2.6, -26], [3.4, -19, 7, 1.4, -19], [-3.4, -22, -7, 1.4, -21], [0, -16, 0, 2.4, -26], [0, -24.1, 0, 1.3, -25.7], [2.6, -21.4, 5.3, 1.4, -24.8],
];
let tour = null;
const tourBtn = document.getElementById('tour');
function stopTour() { if (!tour) return; tour = null; tourBtn.textContent = '▶ Tour'; }
const startTour = () => {
  const f = V(-Math.sin(me.yaw) * Math.cos(me.pitch), Math.sin(me.pitch), -Math.cos(me.yaw) * Math.cos(me.pitch));
  tour = { k: 0, t: 0, P: [V(me.x, 1.6, me.z), ...stops.map((s) => V(s[0], 1.6, s[1]))], L: [V(me.x, 1.6, me.z).add(f.multiplyScalar(4)), ...stops.map((s) => V(s[2], s[3], s[4]))] };
  tourBtn.textContent = '■ Stop'; logger.event('tour_start', { page: 'cafe2d' });
};
tourBtn.addEventListener('click', (e) => { e.stopPropagation(); if (tour) stopTour(); else startTour(); });
const look = new THREE.Vector3(), pos = new THREE.Vector3();
const tourStep = (dt) => {
  tour.t += dt; const seg = 3.6, hold = 1.4;
  if (tour.t > seg + hold) { tour.t = 0; tour.k++; }
  if (tour.k >= tour.P.length - 1) { tour.k = tour.P.length - 2; tour.t = seg; const p = tour.P.at(-1), d = tour.L.at(-1).clone().sub(p); me.x = p.x; me.z = p.z; me.yaw = Math.atan2(-d.x, -d.z); me.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); stopTour(); return; }
  const s = ease(clamp(tour.t / seg, 0, 1)), k = tour.k;
  pos.lerpVectors(tour.P[k], tour.P[k + 1], s); look.lerpVectors(tour.L[k], tour.L[k + 1], s);
  camera.position.copy(pos); camera.lookAt(look);
  me.x = pos.x; me.z = pos.z; const d = look.clone().sub(pos); me.yaw = Math.atan2(-d.x, -d.z); me.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
};

// ---------- loop ----------
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  if (show.tick(dt)) { /* tree show drives the camera */ } else if (busy()) { /* reading: camera holds still */ } else if (tour) tourStep(dt); else { step(dt); camera.position.set(me.x, 1.6, me.z); camera.rotation.set(me.pitch, me.yaw, 0); }
  teddy.userData.tick(t); books.forEach((b) => b.tick(dt));
  bookGlow.forEach((g, i) => g.tick(t + i * 0.6, !books[i].busy())); treeGlow.tick(t + 1.2, !show.active()); featGlow.tick(t + 0.3, !bkOpen);
  pendants.forEach((p, i) => { p.rotation.y = t * 0.15 + i; });
  renderer.render(scene, camera);
});
logger.event('shop_loaded', { page: 'cafe2d', load_ms: Math.round(performance.now()) });
const hint = document.getElementById('hint'); setTimeout(() => { hint.style.opacity = '0'; }, 7000);
if (q.has('tour')) setTimeout(startTour, 600);

// 2D Cafe: a walk-in black-and-white comic-book cafe and store (inspired by the real 2D Cafe). No products yet; the only colour is the teddy bear.
// cafe2d.html. Options: ?iphone (phone frame), ?tour (start the guided tour).
import { FRAME } from './frame.js';
import * as THREE from 'three';
import { makeTeddy } from './teddy.js';
import { makeBook, PH } from './book.js';
import { makeXmasShow } from './xmasshow.js';
import { pulseOutline } from './outline.js';
import { logger } from './logger.js';

const q = new URLSearchParams(location.search);
const W = () => innerWidth, H = () => innerHeight;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W(), H(), false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xffffff); scene.fog = new THREE.Fog(0xffffff, 24, 70);
const camera = new THREE.PerspectiveCamera(62, W() / H(), 0.05, 150); camera.rotation.order = 'YXZ';
addEventListener('resize', () => { renderer.setSize(W(), H(), false); camera.aspect = W() / H(); camera.updateProjectionMatrix(); });
scene.add(new THREE.HemisphereLight(0xffffff, 0x9a9a9a, 1.3));
const sun = new THREE.DirectionalLight(0xffffff, 1.3); sun.position.set(5, 10, 7); scene.add(sun);
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = (k) => k * k * (3 - 2 * k);

// ---------- ink style: white toon surfaces, black edge lines and a black silhouette hull ----------
const grad = new THREE.DataTexture(new Uint8Array([205, 205, 205, 255, 236, 236, 236, 255, 255, 255, 255, 255]), 3, 1);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const WHITE = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: grad });
const BLACK = new THREE.MeshBasicMaterial({ color: 0x111111 });
const LINE = new THREE.LineBasicMaterial({ color: 0x000000 });
const hulls = {};
const hullM = (w) => hulls[w] || (hulls[w] = new THREE.ShaderMaterial({ uniforms: { w: { value: w } }, side: THREE.BackSide,
  vertexShader: 'uniform float w; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * w, 1.0); }',
  fragmentShader: 'void main(){ gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); }' }));
const ink = (geo, mat, x, y, z, parent = scene, hull = 0.012) => {
  const m = new THREE.Mesh(geo, mat || WHITE); m.position.set(x, y, z);
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), LINE));
  if (hull) m.add(new THREE.Mesh(geo, hullM(hull)));
  parent.add(m); return m;
};
const box = (w, h, d, x, y, z, parent, mat, hull) => ink(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent, hull);
const cyl = (r1, r2, h, x, y, z, parent, mat, hull, seg = 20) => ink(new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z, parent, hull);
const tex = (w, h, draw, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#111'; g.lineCap = g.lineJoin = 'round'; draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const flat = (t, o = {}) => new THREE.MeshBasicMaterial({ map: t, ...o });
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.stroke(); };
const plane = (w, h, mat, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); scene.add(m); return m; };
const FONT = '"Marker Felt","Chalkboard SE","Comic Sans MS","Comic Neue",system-ui,sans-serif';

// ---------- hand-drawn doodles for the murals ----------
const D = {
  bottle(g, x, y, s) { rr(g, x - .14 * s, y - .1 * s, .28 * s, .5 * s, .06 * s); g.strokeRect(x - .05 * s, y - .32 * s, .1 * s, .22 * s); rr(g, x - .1 * s, y + .05 * s, .2 * s, .18 * s, .02 * s); },
  cup(g, x, y, s) { g.beginPath(); g.moveTo(x - .2 * s, y - .1 * s); g.lineTo(x + .2 * s, y - .1 * s); g.lineTo(x + .15 * s, y + .22 * s); g.lineTo(x - .15 * s, y + .22 * s); g.closePath(); g.stroke(); g.beginPath(); g.arc(x + .22 * s, y + .03 * s, .08 * s, -1.4, 1.4); g.stroke(); g.beginPath(); g.ellipse(x, y + .26 * s, .3 * s, .05 * s, 0, 0, 6.283); g.stroke();
    for (let i = -1; i <= 1; i++) { const sx = x + i * .09 * s; g.beginPath(); g.moveTo(sx, y - .16 * s); g.bezierCurveTo(sx - .06 * s, y - .24 * s, sx + .06 * s, y - .3 * s, sx, y - .4 * s); g.stroke(); } },
  cake(g, x, y, s) { g.strokeRect(x - .3 * s, y, .6 * s, .25 * s); g.strokeRect(x - .22 * s, y - .2 * s, .44 * s, .2 * s); g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(x - .2 * s + i * .1 * s, y); g.arc(x - .25 * s + i * .1 * s, y, .05 * s, 0, Math.PI); } g.stroke(); g.strokeRect(x - .015 * s, y - .34 * s, .03 * s, .14 * s); g.beginPath(); g.ellipse(x, y - .39 * s, .02 * s, .04 * s, 0, 0, 6.283); g.fill(); },
  bread(g, x, y, s) { g.beginPath(); g.ellipse(x, y, .34 * s, .16 * s, 0, 0, 6.283); g.stroke(); for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(x + i * .12 * s - .05 * s, y - .08 * s); g.lineTo(x + i * .12 * s + .05 * s, y + .04 * s); g.stroke(); } },
  croissant(g, x, y, s) { for (let i = 0; i < 5; i++) { const a = Math.PI * (0.2 + i * 0.15); g.beginPath(); g.ellipse(x + Math.cos(a) * .22 * s, y - Math.sin(a) * .12 * s + .08 * s, .1 * s * (1 - Math.abs(i - 2) * .2), .12 * s, a, 0, 6.283); g.stroke(); } },
  donut(g, x, y, s) { g.beginPath(); g.arc(x, y, .22 * s, 0, 6.283); g.stroke(); g.beginPath(); g.arc(x, y, .07 * s, 0, 6.283); g.stroke(); for (let i = 0; i < 9; i++) { const a = i * .7, r = .15 * s; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a + .2) * r * 1.1, y + Math.sin(a + .2) * r * 1.1); g.stroke(); } },
  glass(g, x, y, s) { g.beginPath(); g.moveTo(x - .13 * s, y - .3 * s); g.quadraticCurveTo(x - .13 * s, y, x, y); g.quadraticCurveTo(x + .13 * s, y, x + .13 * s, y - .3 * s); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + .25 * s); g.moveTo(x - .1 * s, y + .25 * s); g.lineTo(x + .1 * s, y + .25 * s); g.stroke(); },
  house(g, x, y, s) { g.strokeRect(x - .25 * s, y - .05 * s, .5 * s, .35 * s); g.beginPath(); g.moveTo(x - .3 * s, y - .05 * s); g.lineTo(x, y - .3 * s); g.lineTo(x + .3 * s, y - .05 * s); g.stroke(); g.strokeRect(x - .06 * s, y + .12 * s, .12 * s, .18 * s); g.strokeRect(x - .2 * s, y + .02 * s, .09 * s, .08 * s); g.strokeRect(x + .11 * s, y + .02 * s, .09 * s, .08 * s); },
  star(g, x, y, s) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = (i % 2 ? .1 : .25) * s, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.stroke(); },
  heart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + .22 * s); g.bezierCurveTo(x - .35 * s, y - .02 * s, x - .15 * s, y - .3 * s, x, y - .1 * s); g.bezierCurveTo(x + .15 * s, y - .3 * s, x + .35 * s, y - .02 * s, x, y + .22 * s); g.stroke(); },
  eye(g, x, y, s) { g.beginPath(); g.moveTo(x - .25 * s, y); g.quadraticCurveTo(x, y - .22 * s, x + .25 * s, y); g.quadraticCurveTo(x, y + .22 * s, x - .25 * s, y); g.stroke(); g.beginPath(); g.arc(x, y, .07 * s, 0, 6.283); g.fill(); },
};
const food = ['bottle', 'cup', 'cake', 'bread', 'croissant', 'donut', 'glass'], deco = ['house', 'star', 'heart', 'eye', 'cup', 'star'];
const panels = (g, w, h, kinds, top, bot, pw) => {
  g.lineWidth = 5; g.beginPath(); g.moveTo(0, bot + 14); g.lineTo(w, bot + 14); g.stroke();
  for (let x = 0; x < w; x += 34) { g.lineWidth = 3; g.beginPath(); g.moveTo(x, bot + 14); g.lineTo(x, h); g.stroke(); }
  for (let px = 20; px + pw <= w; px += pw + 30) {
    g.lineWidth = 6; g.strokeRect(px, top, pw, bot - top); g.lineWidth = 3; g.strokeRect(px + 12, top + 12, pw - 24, bot - top - 24);
    const cols = 3, rows = 2, cw = (pw - 40) / cols, ch = (bot - top - 40) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { g.lineWidth = 5; D[kinds[(Math.random() * kinds.length) | 0]](g, px + 20 + cw * (c + .5) + (Math.random() - .5) * 20, top + 20 + ch * (r + .5) + (Math.random() - .5) * 14, Math.min(cw, ch) * (0.95 + Math.random() * 0.3)); }
  }
};
const muralCafe = tex(2400, 840, (g, w, h) => {
  panels(g, w, h, food, 150, 620, 360);
  g.font = `700 64px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4;
  for (let x = 200; x < w; x += 800) { g.strokeRect(x - 170, 30, 340, 90); g.fillText(['COFFEE', 'BAKERY', 'be the art'][(x / 800) | 0], x, 76); }
});
const bricks = (g, w, h, bw, bh, black = 0.07) => { g.lineWidth = 3; for (let r = 0; r * bh < h; r++) for (let x = -(r % 2) * bw / 2; x < w; x += bw) { if (Math.random() < black) g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6); g.strokeRect(x + 3, r * bh + 3, bw - 6, bh - 6); } };
const brickCafe = tex(2400, 840, (g, w, h) => {
  bricks(g, w, h, 90, 40);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.fillStyle = '#fff';
  for (const [t, y, s] of [['2D', 330, 300], ['CAFE', 590, 230]]) { g.font = `900 ${s}px ${FONT}`; g.strokeText(t, 1550, y); g.fillText(t, 1550, y); }
});
const muralStore = tex(2800, 840, (g, w, h) => {
  g.lineWidth = 3; for (let x = 0; x < w; x += 52) for (let r = 0; r < 2; r++) { const cx = x + r * 26, cy = 30 + r * 44; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(cx + Math.cos(i * Math.PI / 3) * 26, cy + Math.sin(i * Math.PI / 3) * 26); g.closePath(); if (Math.random() < 0.12) g.fill(); g.stroke(); }
  panels(g, w, h, deco, 160, 620, 420);
});
const facadeTex = tex(512, 256, (g, w, h) => bricks(g, w, h, 128, 64, 0.03), 0.5, 1);
const archTex = tex(512, 256, (g, w, h) => bricks(g, w, h, 128, 64, 0.06), 0.5, 1);
const tileTex = tex(256, 256, (g, w, h) => { g.strokeStyle = '#bdbdbd'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, 14, 26);
const slabTex = tex(256, 256, (g, w, h) => { g.strokeStyle = '#c4c4c4'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); }, 27, 9);

// ---------- floor, ceiling and walls ----------
plane(14, 26, flat(tileTex), 0, 0, -13, 0, -Math.PI / 2);
plane(40, 13.5, flat(slabTex), 0, 0, 6.75, 0, -Math.PI / 2);
plane(300, 300, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, -0.02, 0, 0, -Math.PI / 2);
plane(14, 26, new THREE.MeshBasicMaterial({ color: 0x1c1c1c }), 0, 4.2, -13, 0, Math.PI / 2);
plane(12, 4.2, flat(muralCafe), -6, 2.1, -6, Math.PI / 2);
plane(12, 4.2, flat(brickCafe), 6, 2.1, -6, -Math.PI / 2);
plane(14, 4.2, flat(muralStore), -7, 2.1, -19, Math.PI / 2);
plane(14, 4.2, flat(muralStore), 7, 2.1, -19, -Math.PI / 2);
plane(14, 4.2, flat(muralStore), 0, 2.1, -26);
for (const [a, b] of [[[-6, 0], [-6, -12]], [[6, 0], [6, -12]], [[-7, -12], [-7, -26]], [[7, -12], [7, -26]], [[-7, -26], [7, -26]]]) for (const y of [0.01, 4.19]) {
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(a[0], y, a[1]), V(b[0], y, b[1])]), LINE); scene.add(l);
}
const shapeWall = (pts, holes, mat, z) => {
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) if (p.arc) s.absarc(p.arc[0], p.arc[1], p.arc[2], Math.PI, 0, true); else s.lineTo(p[0], p[1]);
  for (const [x0, y0, x1, y1] of holes) { const hp = new THREE.Path(); hp.moveTo(x0, y0); hp.lineTo(x1, y0); hp.lineTo(x1, y1); hp.lineTo(x0, y1); hp.closePath(); s.holes.push(hp); }
  const geo = new THREE.ShapeGeometry(s, 24), m = new THREE.Mesh(geo, mat); m.position.z = z;
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 1), LINE)); scene.add(m); return m;
};
// arch between the cafe and the store
shapeWall([[-7, 0], [-1.6, 0], [-1.6, 2.3], { arc: [0, 2.3, 1.6] }, [1.6, 0], [7, 0], [7, 4.2], [-7, 4.2]], [], flat(archTex, { side: THREE.DoubleSide }), -12);
{ const trim = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.06, 8, 40, Math.PI), BLACK); trim.position.set(0, 2.3, -12); scene.add(trim); for (const s of [-1, 1]) box(0.12, 2.3, 0.12, s * 1.6, 1.15, -12, scene, BLACK, 0); }
// storefront with two big windows and the door
const winHoles = [[-5.2, 0.5, -1.5, 2.9], [1.5, 0.5, 5.2, 2.9]];
shapeWall([[-9, 0], [-0.9, 0], [-0.9, 2.5], [0.9, 2.5], [0.9, 0], [9, 0], [9, 7], [-9, 7]], winHoles, flat(facadeTex, { side: THREE.DoubleSide }), 0);
const frame = (x0, y0, x1, y1, z, mull = 0) => {
  const t = 0.09, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  box(x1 - x0 + t, t, t * 1.6, cx, y0, z, scene, BLACK, 0); box(x1 - x0 + t, t, t * 1.6, cx, y1, z, scene, BLACK, 0);
  box(t, y1 - y0, t * 1.6, x0, cy, z, scene, BLACK, 0); box(t, y1 - y0, t * 1.6, x1, cy, z, scene, BLACK, 0);
  for (let i = 1; i <= mull; i++) box(t * 0.6, y1 - y0, t, x0 + (x1 - x0) * i / (mull + 1), cy, z, scene, BLACK, 0);
};
const glass = new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false });
for (const [x0, y0, x1, y1] of winHoles) { frame(x0, y0, x1, y1, 0, 2); plane(x1 - x0, y1 - y0, glass, (x0 + x1) / 2, (y0 + y1) / 2, 0); }
frame(-0.9, 0, 0.9, 2.5, 0);
for (let i = 0; i < 5; i++) { const x = -7 + i * 3.5; frame(x - 0.9, 4.6, x + 0.9, 6.3, 0.01, 1); }
box(18.4, 0.25, 0.4, 0, 7.05, 0.1, scene, WHITE, 0.01);
box(18.4, 0.18, 0.25, 0, 3.7, 0.08, scene, WHITE, 0.01);
{ const signT = tex(1024, 280, (g, w, h) => { g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.font = `900 200px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2D CAFE', w / 2, h / 2 + 8); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(3, 0.82, 0.16), [WHITE, WHITE, WHITE, WHITE, flat(signT), WHITE]); m.position.set(0, 3.15, 0.14); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), LINE)); scene.add(m); }

// ---------- furniture (all bare for now) ----------
const chair = (x, z, ry, parent = scene) => {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; parent.add(c);
  box(0.42, 0.04, 0.42, 0, 0.46, 0, c);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = cyl(0.016, 0.016, 0.46, sx * 0.18, 0.23, sz * 0.18, c, WHITE, 0.01, 8); l.rotation.set(sz * 0.08, 0, -sx * 0.08); }
  const back = box(0.42, 0.36, 0.03, 0, 0.68, -0.2, c); back.rotation.x = -0.1;
  for (let i = -1; i <= 1; i++) box(0.05, 0.2, 0.035, i * 0.11, 0.66, -0.205, c, BLACK, 0).rotation.x = -0.1;
  return c;
};
const roundTable = (x, z, chairs, r = 0.36) => {
  cyl(r, r, 0.04, x, 0.74, z); cyl(0.03, 0.03, 0.72, x, 0.37, z, scene, WHITE, 0.01, 10); cyl(0.22, 0.24, 0.03, x, 0.015, z);
  return chairs.map((a) => chair(x + Math.sin(a) * 0.64, z + Math.cos(a) * 0.64, a + Math.PI));
};
const pendant = (x, z, y = 4.2, drop = 1.3) => {
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(x, y, z), V(x, y - drop, z)]), LINE));
  const g = new THREE.Group(); g.position.set(x, y - drop - 0.25, z); scene.add(g);
  for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 6, 40), BLACK); t.rotation.y = i * Math.PI / 3; g.add(t); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 6, 40), BLACK); ring.rotation.x = Math.PI / 2; g.add(ring);
  ink(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0, g, 0.008);
  return g;
};
const pendants = [];
// cafe: tables by the brick wall and by the mural wall
for (const z of [-2.6, -5.6, -8.6]) { roundTable(2.7, z, [Math.PI / 2, -Math.PI / 2]); pendants.push(pendant(2.7, z)); }
const tA = [-3, -3.6], tAng = Math.atan2(-0.83, -0.55);
const [teddyChair] = roundTable(tA[0], tA[1], [tAng, tAng + Math.PI]); pendants.push(pendant(tA[0], tA[1]));
roundTable(-3.2, -6.8, [Math.PI / 2, -Math.PI / 2]); pendants.push(pendant(-3.2, -6.8));
// counter, empty pastry case, back bar with the espresso machine, menu board
{ const front = tex(1024, 256, (g, w, h) => { g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); for (let x = 40; x < w; x += 40) { g.lineWidth = 3; g.beginPath(); g.moveTo(x, 30); g.lineTo(x, h - 30); g.stroke(); } g.font = `700 70px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillRect(w / 2 - 230, h / 2 - 55, 460, 110); g.strokeRect(w / 2 - 230, h / 2 - 55, 460, 110); g.fillStyle = '#111'; g.fillText('ORDER HERE', w / 2, h / 2 + 4); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.06, 0.7), [WHITE, WHITE, WHITE, WHITE, flat(front), WHITE]); m.position.set(-3.7, 0.53, -10.4); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), LINE)); m.add(new THREE.Mesh(m.geometry, hullM(0.012))); scene.add(m);
  box(4.3, 0.05, 0.8, -3.7, 1.085, -10.4, scene, BLACK, 0);
  const caseG = new THREE.BoxGeometry(1.6, 0.6, 0.6), pc = new THREE.Mesh(caseG, glass); pc.position.set(-2.6, 1.41, -10.4); pc.add(new THREE.LineSegments(new THREE.EdgesGeometry(caseG), LINE)); scene.add(pc);
  for (const y of [1.3, 1.52]) box(1.56, 0.015, 0.56, -2.6, y, -10.4, scene, WHITE, 0);
  box(4.4, 0.9, 0.6, -3.6, 0.45, -11.65); box(4.5, 0.05, 0.66, -3.6, 0.92, -11.65, scene, BLACK, 0);
  box(0.85, 0.5, 0.5, -4.4, 1.2, -11.6); box(0.85, 0.06, 0.5, -4.4, 1.48, -11.6, scene, BLACK, 0);
  for (const s of [-1, 1]) { cyl(0.06, 0.06, 0.08, -4.4 + s * 0.22, 1.02, -11.33, scene, BLACK, 0, 12); cyl(0.012, 0.012, 0.18, -4.4 + s * 0.38, 1.25, -11.33, scene, BLACK, 0, 6).rotation.x = 0.4; }
  box(0.7, 0.04, 0.2, -4.4, 0.97, -11.3);
  cyl(0.1, 0.1, 0.3, -3.5, 1.1, -11.6); cyl(0.14, 0.06, 0.22, -3.5, 1.36, -11.6);
  const menu = tex(1024, 400, (g, w, h) => { g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(16, 16, w - 32, h - 32); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `700 90px ${FONT}`; g.fillText('2D CAFE', w / 2, 120); g.font = `500 54px ${FONT}`; g.fillText('coffee · tea · bakery', w / 2, 220); g.fillText('be the art', w / 2, 320); });
  plane(2.6, 1.0, flat(menu), -3.6, 2.85, -11.97); }
// outside: striped umbrella tables and planters by the door
const stripe = tex(512, 64, (g, w, h) => { for (let i = 0; i < 16; i += 2) g.fillRect(i * w / 16, 0, w / 16, h); });
for (const x of [-4.6, 4.6]) {
  roundTable(x, 4, [0, Math.PI / 2, Math.PI, -Math.PI / 2], 0.42);
  cyl(0.025, 0.025, 2.4, x, 1.2, 4, scene, BLACK, 0, 8);
  const u = ink(new THREE.ConeGeometry(1.5, 0.55, 16, 1, true), new THREE.MeshBasicMaterial({ map: stripe, side: THREE.DoubleSide }), x, 2.55, 4, scene, 0.015);
  ink(new THREE.SphereGeometry(0.05, 10, 8), WHITE, 0, 0.3, 0, u, 0.01);
}
for (const x of [-1.6, 1.6]) { box(0.7, 0.6, 0.7, x, 0.3, 0.8); for (let i = 0; i < 3; i++) ink(new THREE.SphereGeometry(0.22, 16, 12), WHITE, x + (i - 1) * 0.16, 0.72 + (i % 2) * 0.12, 0.8 + (i % 2 ? 0.08 : -0.06), scene, 0.012); }
box(40, 0.18, 0.35, 0, 0.09, 13.4);
for (let x = -20; x < 20; x += 4) box(2, 0.01, 0.15, x + 1, 0.01, 17.5, scene, BLACK, 0);
// store: the black "be the art" sign, empty wall shelves, bare tables and the checkout
{ const t = tex(1200, 400, (g, w, h) => { g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(22, 22, w - 44, h - 44); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#fff'; g.shadowBlur = 30; g.font = `italic 500 190px "Brush Script MT","Segoe Script","Snell Roundhand",${FONT}`; g.fillText('be the art', w / 2, h / 2 + 10); g.shadowBlur = 0; });
  const s = plane(3.9, 1.3, flat(t), 0, 2.6, -25.93); s.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(4.1, 1.5)), LINE)); }
const shelfUnit = (x, z, ry) => {
  const u = new THREE.Group(); u.position.set(x, 0, z); u.rotation.y = ry; scene.add(u);
  for (const s of [-1, 1]) box(0.05, 2.3, 0.42, s * 0.62, 1.15, 0, u);
  for (let i = 0; i < 5; i++) box(1.24, 0.04, 0.42, 0, 0.12 + i * 0.52, 0, u);
  box(1.3, 0.06, 0.44, 0, 2.3, 0, u, BLACK, 0);
};
for (const z of [-14.6, -16.2, -17.8, -20.2, -21.8, -23.4]) { shelfUnit(-6.75, z, Math.PI / 2); shelfUnit(6.75, z, -Math.PI / 2); }
for (const x of [-3.2, -1.95, -0.7, 0.7, 1.95, 3.2]) shelfUnit(x, -25.75, 0);
for (const [x, z] of [[-2.6, -18], [2.6, -18], [0, -21.6]]) {
  box(1.8, 0.06, 0.95, x, 0.8, z);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.06, 0.77, 0.06, x + sx * 0.82, 0.385, z + sz * 0.4, scene, WHITE, 0.008);
  box(1.6, 0.04, 0.8, x, 0.3, z);
}
box(2.4, 1.0, 0.7, 4.6, 0.5, -14.2); box(2.5, 0.05, 0.8, 4.6, 1.02, -14.2, scene, BLACK, 0);
{ const r = box(0.4, 0.25, 0.3, 4.1, 1.17, -14.2); r.rotation.y = 0.3; box(0.38, 0.02, 0.22, 4.1, 1.31, -14.2, scene, BLACK, 0).rotation.set(-0.5, 0.3, 0); }
for (const z of [-15.5, -19.5, -23.5]) for (const x of [-3, 3]) pendants.push(pendant(x, z));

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
{ const t = tex(256, 128, (g, w, h) => { g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.font = `700 40px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('\u2605 tap the tree \u2605', w / 2, h / 2 + 2); });
  plane(0.7, 0.35, flat(t), TREE.x, 3.2, -25.95); }

// ---------- walking ----------
const areas = [[-9, 9, 0.35, 12.8], [-0.75, 0.75, -0.5, 0.5], [-5.6, 5.6, -11.6, -0.35], [-1.4, 1.4, -12.5, -11.5], [-6.3, 6.3, -25.4, -12.4]];
const ok = (x, z) => areas.some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1) && Math.hypot(x - TREE.x, z - TREE.z) > 1.1;
const me = { x: 0, z: 10, yaw: 0, pitch: -0.04 };
const keys = {}, joy = { x: 0, y: 0 };
addEventListener('keydown', (e) => { if (e.key === 'Escape') { books.forEach((b) => b.close()); show.stop(); } if (show.active()) return; const ob = books.find((b) => b.busy()); if (ob) { if (e.key === 'ArrowRight') ob.next(); if (e.key === 'ArrowLeft') ob.prev(); if (e.key.startsWith('Arrow')) e.preventDefault(); return; } keys[e.key.toLowerCase()] = 1; if (e.key.startsWith('Arrow')) e.preventDefault(); stopTour(); });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = 0; });
let drag = null, down = null;
canvas.addEventListener('pointerdown', (e) => { stopTour(); down = { x: e.clientX, y: e.clientY, t: performance.now() }; if (busy() || show.active()) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!drag || drag.id !== e.pointerId) return; me.yaw += (e.clientX - drag.x) * 0.005; me.pitch = clamp(me.pitch + (e.clientY - drag.y) * 0.004, -1.1, 1.1); drag.x = e.clientX; drag.y = e.clientY; });
canvas.addEventListener('pointerup', (e) => { drag = null; if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && performance.now() - down.t < 450) { const v = new THREE.Vector2(e.clientX / W() * 2 - 1, -(e.clientY / H()) * 2 + 1), ob = books.find((b) => b.busy()); if (show.active()) show.tap(v); else if (ob) ob.tap(v); else if (!books.some((b) => b.tap(v))) show.tap(v); } down = null; });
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
  bookGlow.forEach((g, i) => g.tick(t + i * 0.6, !books[i].busy())); treeGlow.tick(t + 1.2, !show.active());
  pendants.forEach((p, i) => { p.rotation.y = t * 0.15 + i; });
  renderer.render(scene, camera);
});
logger.event('shop_loaded', { page: 'cafe2d', load_ms: Math.round(performance.now()) });
const hint = document.getElementById('hint'); setTimeout(() => { hint.style.opacity = '0'; }, 7000);
if (q.has('tour')) setTimeout(startTour, 600);

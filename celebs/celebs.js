// Celebrity Brand Rooms: one room per celebrity along a gallery. ?capture skips the render loop (window.__draw renders one frame).
import * as THREE from 'three';
import { ROOMS } from './rooms.js';

const $ = (s) => document.querySelector(s), canvas = $('#c'), CAPTURE = new URLSearchParams(location.search).has('capture');
const FONT = 'Anton,Impact,sans-serif', BODY = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
const RW = 3.5, RD = 2.3, RH = 4.0, GAP = 0.3, STEP = RW + GAP, FOV = 46;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#fff3e2');
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 60);
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o }), flat = (o) => new THREE.MeshBasicMaterial(o);
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// Draws text centred in a box: wraps to at most `lines`, then shrinks until every line fits, so nothing is ever cut off.
const fitText = (g, text, x, y, w, h, font, max, lines = 1) => {
  const words = text.split(' ');
  for (let s = max; s > 6; s--) {
    g.font = font.replace('$', s);
    const L = ['']; for (const k of words) { const t = L[L.length - 1] ? L[L.length - 1] + ' ' + k : k; if (g.measureText(t).width <= w || !L[L.length - 1]) L[L.length - 1] = t; else L.push(k); }
    if (L.length <= lines && L.length * s * 1.16 <= h && L.every((l) => g.measureText(l).width <= w)) { g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, x, y + (i - (L.length - 1) / 2) * s * 1.16)); return; }
  }
};

scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c7b4, 2.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.5); scene.add(sun, sun.target);

const hits = [], rooms = [];
const box = (p, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
const plane = (p, w, h, m, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); p.add(o); return o; };

// ---------- products: original stand-in shapes in the room's colour, base at y = 0 ----------
const cyl = (p, rt, rb, h, m, y, seg = 28) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.y = y + h / 2; p.add(o); return o; };
const label = (r, w, h, dark) => flat({ map: ctex(Math.round(w * 1400), Math.round(h * 1400), (g, W, H) => { g.fillStyle = dark ? r.c : '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = dark ? r.ink : (r.ink === '#fff' ? r.c : r.ink); fitText(g, r.brand, W / 2, H / 2, W * 0.84, H * 0.8, `$px ${FONT}`, H * 0.7, 3); }) });
const SHAPES = {
  tube(g, r, m) { cyl(g, 0.055, 0.055, 0.07, m.dark, 0); const b = cyl(g, 0.085, 0.06, 0.3, m.main, 0.07); b.scale.z = 0.62; box(g, 0.17, 0.03, 0.02, m.main, 0, 0.385, 0); plane(g, 0.115, 0.1, label(r, 0.115, 0.1), 0, 0.23, 0.056); },
  stick(g, r, m) { cyl(g, 0.055, 0.055, 0.22, m.main, 0); cyl(g, 0.057, 0.057, 0.015, m.gold, 0.22); cyl(g, 0.055, 0.055, 0.19, m.dark, 0.235); plane(g, 0.09, 0.08, label(r, 0.09, 0.08), 0, 0.11, 0.057); },
  lipstick(g, r, m) { cyl(g, 0.06, 0.06, 0.18, m.dark, 0); cyl(g, 0.05, 0.05, 0.07, m.gold, 0.18); const t = cyl(g, 0.036, 0.036, 0.13, m.main, 0.25); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 20, 12), m.main); tip.position.y = 0.38; tip.scale.y = 1.2; g.add(tip); plane(g, 0.1, 0.08, label(r, 0.1, 0.08), 0, 0.09, 0.062); },
  jar(g, r, m) { cyl(g, 0.15, 0.14, 0.16, m.main, 0); cyl(g, 0.152, 0.152, 0.08, m.dark, 0.165); plane(g, 0.19, 0.09, label(r, 0.19, 0.09), 0, 0.08, 0.151); },
  jar2(g, r, m) { cyl(g, 0.115, 0.115, 0.25, m.main, 0); cyl(g, 0.12, 0.12, 0.08, m.white, 0.25); plane(g, 0.17, 0.13, label(r, 0.17, 0.13), 0, 0.125, 0.118); },
  perfume(g, r, m) { box(g, 0.23, 0.26, 0.1, m.main, 0, 0.13, 0); cyl(g, 0.03, 0.03, 0.03, m.gold, 0.26); cyl(g, 0.05, 0.05, 0.09, m.dark, 0.29); plane(g, 0.17, 0.12, label(r, 0.17, 0.12), 0, 0.13, 0.052); },
  palette(g, r, m) { box(g, 0.42, 0.03, 0.17, m.dark, 0, 0.015, 0.03); const l = box(g, 0.42, 0.24, 0.025, m.dark, 0, 0.14, -0.07); plane(g, 0.34, 0.15, label(r, 0.34, 0.15), 0, 0.15, -0.056); ['#7a4630', '#c98a6b', '#e8b7a0', '#a33f55', '#5c2b3a'].forEach((c, i) => box(g, 0.065, 0.012, 0.11, std(c), -0.16 + i * 0.08, 0.034, 0.03)); },
  compact(g, r, m) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 44), m.main); l.rotation.x = Math.PI / 2; l.position.set(0, 0.2, -0.1); g.add(l); cyl(g, 0.17, 0.17, 0.05, m.dark, 0, 44); cyl(g, 0.13, 0.13, 0.008, std('#f0b8a8'), 0.048, 44); plane(g, 0.2, 0.13, label(r, 0.2, 0.13), 0, 0.22, -0.083); },
  dropper(g, r, m) { cyl(g, 0.075, 0.075, 0.21, m.main, 0); cyl(g, 0.04, 0.04, 0.06, m.gold, 0.21); cyl(g, 0.025, 0.032, 0.1, m.dark, 0.27); plane(g, 0.11, 0.1, label(r, 0.11, 0.1), 0, 0.1, 0.077); },
  bar(g, r, m) { const b = box(g, 0.22, 0.42, 0.035, m.main, 0, 0.21, 0); box(g, 0.22, 0.05, 0.037, m.gold, 0, 0.025, 0); box(g, 0.22, 0.05, 0.037, m.gold, 0, 0.395, 0); plane(g, 0.2, 0.16, label(r, 0.2, 0.16), 0, 0.21, 0.019); g.rotation.x = -0.06; },
  box(g, r, m) { box(g, 0.42, 0.3, 0.16, m.main, 0, 0.15, 0); box(g, 0.43, 0.04, 0.17, m.gold, 0, 0.29, 0); plane(g, 0.34, 0.17, label(r, 0.34, 0.17), 0, 0.145, 0.082); },
  pouch(g, r, m) { const b = cyl(g, 0.15, 0.15, 0.36, m.main, 0, 4); b.rotation.y = Math.PI / 4; b.scale.z = 1; b.geometry.scale(1, 1, 1); b.scale.set(1, 1, 1); g.scale.z = 0.55; box(g, 0.215, 0.04, 0.2, m.gold, 0, 0.36, 0); plane(g, 0.19, 0.17, label(r, 0.19, 0.17), 0, 0.18, 0.109); },
  pump(g, r, m) { cyl(g, 0.09, 0.09, 0.27, m.main, 0); cyl(g, 0.045, 0.06, 0.04, m.white, 0.27); cyl(g, 0.014, 0.014, 0.05, m.white, 0.31); box(g, 0.13, 0.025, 0.045, m.white, -0.03, 0.37, 0); plane(g, 0.14, 0.13, label(r, 0.14, 0.13), 0, 0.14, 0.092); },
  deo(g, r, m) { const b = cyl(g, 0.09, 0.09, 0.22, m.main, 0); const t = cyl(g, 0.088, 0.09, 0.1, m.dark, 0.225); b.scale.z = t.scale.z = 0.6; plane(g, 0.12, 0.11, label(r, 0.12, 0.11), 0, 0.11, 0.056); },
  pack(g, r, m) { box(g, 0.42, 0.2, 0.2, m.main, 0, 0.1, 0); box(g, 0.2, 0.02, 0.11, m.white, 0, 0.21, 0); plane(g, 0.32, 0.13, label(r, 0.32, 0.13), 0, 0.1, 0.102); },
  duffel(g, r, m) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.24, 8, 24), m.main); b.rotation.z = Math.PI / 2; b.position.y = 0.13; g.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 28, Math.PI), m.dark); h.position.set(0, 0.24, 0); g.add(h); plane(g, 0.17, 0.08, label(r, 0.17, 0.08), 0, 0.13, 0.133); },
  backpack(g, r, m) { box(g, 0.27, 0.33, 0.13, m.main, 0, 0.165, 0); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.13, 28, 1, false, 0, Math.PI), m.main); t.rotation.set(Math.PI / 2, Math.PI / 2, 0, 'YXZ'); t.rotation.set(-Math.PI / 2, 0, 0); t.scale.z = 0.5; box(g, 0.21, 0.15, 0.04, m.dark, 0, 0.1, 0.08); const h = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 8, 20, Math.PI), m.dark); h.position.y = 0.33; g.add(h); plane(g, 0.16, 0.08, label(r, 0.16, 0.08), 0, 0.1, 0.102); },
  case(g, r, m) { box(g, 0.27, 0.34, 0.14, m.main, 0, 0.2, 0); for (const x of [-0.08, 0, 0.08]) box(g, 0.012, 0.32, 0.146, m.dark, x, 0.2, 0); for (const x of [-0.1, 0.1]) { box(g, 0.035, 0.03, 0.05, m.dark, x, 0.015, 0.03); box(g, 0.012, 0.1, 0.012, m.gold, x * 0.6, 0.42, -0.04); } box(g, 0.14, 0.018, 0.02, m.dark, 0, 0.475, -0.04); plane(g, 0.17, 0.08, label(r, 0.17, 0.08), 0, 0.2, 0.076); },
};

// ---------- rooms ----------
const loader = new THREE.TextureLoader(), GOLD = std('#d6a94a', { metalness: 0.35, roughness: 0.35 }), WHITE = std('#ffffff');
const CX = [-0.58, 0.58], SY = [2.02, 1.17, 0.32], UH = 2.87, SW = 2.5, SZ = -RD + 0.2;
const floorMat = flat({ map: ctex(256, 256, (g, w) => { g.fillStyle = '#f7e6cf'; g.fillRect(0, 0, w, w); g.fillStyle = '#efd9bb'; g.fillRect(0, 0, w / 2, w / 2); g.fillRect(w / 2, w / 2, w / 2, w / 2); }) });
floorMat.map.wrapS = floorMat.map.wrapT = THREE.RepeatWrapping; floorMat.map.repeat.set(ROOMS.length * STEP / 1.2 + 8, 14);
const total = ROOMS.length * STEP, ground = plane(scene, total + 10, 16, floorMat, (total - STEP) / 2, -0.001, 5); ground.rotation.x = -Math.PI / 2;

ROOMS.forEach((r, i) => {
  const g = new THREE.Group(); g.position.x = i * STEP; scene.add(g); rooms.push(g);
  const wall = std(r.wall, { roughness: 0.9 }), main = std(r.c), dark = std(new THREE.Color(r.c).multiplyScalar(0.55));
  const m = { main, dark, gold: GOLD, white: WHITE };
  box(g, RW, RH, 0.1, wall, 0, RH / 2, -RD - 0.05);
  for (const s of [-1, 1]) box(g, GAP / 2, RH, RD + 0.1, wall, s * (RW / 2 + GAP / 4), RH / 2, -RD / 2);
  for (const s of [-1, 1]) box(g, GAP / 2, RH, 0.06, main, s * (RW / 2 + GAP / 4), RH / 2, 0.03);
  const rug = plane(g, RW, RD, flat({ color: new THREE.Color(r.wall).lerp(new THREE.Color(r.c), 0.35) }), 0, 0.004, -RD / 2); rug.rotation.x = -Math.PI / 2;
  // sign: on the back wall above the shelf, so it is in view whenever the shelf is
  const sw = 2.5, sh = 0.62; box(g, sw + 0.08, sh + 0.08, 0.06, GOLD, 0, 3.42, SZ - 0.05);
  plane(g, sw, sh, flat({ map: ctex(1250, 310, (k, w, h) => { k.fillStyle = r.c; k.fillRect(0, 0, w, h); k.fillStyle = r.ink; fitText(k, r.name.toUpperCase(), w / 2, h * 0.38, w * 0.9, h * 0.58, `$px ${FONT}`, 160); fitText(k, r.brand, w / 2, h * 0.8, w * 0.9, h * 0.28, `600 $px ${BODY}`, 66); }) }), 0, 3.42, SZ - 0.018);
  // shelf unit
  box(g, SW, UH, 0.05, std('#fffaf2', { roughness: 0.9 }), 0, UH / 2 + 0.02, -RD + 0.03);
  for (const x of [-SW / 2 - 0.03, 0, SW / 2 + 0.03]) box(g, 0.06, UH + 0.06, 0.36, main, x, UH / 2 + 0.03, SZ);
  box(g, SW + 0.12, 0.06, 0.36, main, 0, UH + 0.03, SZ); box(g, SW + 0.12, 0.3, 0.36, main, 0, 0.15, SZ);
  for (const y of SY) box(g, SW, 0.035, 0.36, main, 0, y - 0.0175, SZ);
  const slots = [['photo', 0], ['prod', 0], ['prod', 1], ['photo', 1], ['prod', 2], ['prod', 3]];
  slots.forEach(([kind, n], s) => {
    const x = CX[s % 2] * 1.06, y = SY[Math.floor(s / 2)], z = SZ;
    if (kind === 'photo') {
      const f = new THREE.Group(); f.position.set(x, y, z + 0.02); f.rotation.x = -0.05; g.add(f);
      const ph = 0.71, pw = ph * 0.8; box(f, pw + 0.07, ph + 0.07, 0.03, GOLD, 0, ph / 2 + 0.035, 0); box(f, pw + 0.03, ph + 0.03, 0.03, WHITE, 0, ph / 2 + 0.035, 0.003);
      const t = loader.load(`./photos/${r.id}-${n + 1}.jpg`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const p = plane(f, pw, ph, flat({ map: t }), 0, ph / 2 + 0.035, 0.02); p.userData = { room: i, photo: n }; hits.push(p);
    } else {
      const pr = r.p[n], o = new THREE.Group(); SHAPES[pr.k](o, r, m); const bb = new THREE.Box3().setFromObject(o).getSize(V()), k = Math.min(0.56 / bb.y, 0.74 / bb.x, 0.3 / bb.z, 1.7); o.scale.multiplyScalar(k); o.position.set(x, y + 0.17, z - 0.02); g.add(o); pr.obj = o;
      const tw = 1.08, th = 0.18; plane(g, tw, th, flat({ map: ctex(864, 144, (k, w, h) => { k.fillStyle = '#fff'; k.fillRect(0, 0, w, h); k.strokeStyle = r.c; k.lineWidth = 6; k.strokeRect(3, 3, w - 6, h - 6); k.fillStyle = '#1d1420'; fitText(k, pr.t, w / 2, h / 2 + 2, w * 0.93, h * 0.86, `700 $px ${BODY}`, 64, 2); }) }), x, y + 0.075, SZ + 0.187);
      const hit = plane(g, 1.16, 0.8, flat({ transparent: true, opacity: 0, depthWrite: false }), x, y + 0.4, SZ + 0.2); hit.userData = { room: i, prod: n }; hits.push(hit);
    }
  });
});

// ---------- camera: frame the sign and the whole shelf at any screen shape ----------
let cur = 0, yaw = 0, pitch = 0, from = null, tw = 1, W = 1, H = 1;
const pose = { x: 0, back: 0 };
const bars = () => ({ top: $('#top').getBoundingClientRect().bottom, bot: innerHeight - $('#nav').getBoundingClientRect().top });
let dist = 5, midY = 1.9;
const fit = () => {
  W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H;
  const { top, bot } = bars(), free = Math.max(0.4, (H - top - bot) / H), vt = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const needH = 3.9, needW = 2.8; dist = Math.max(needH / (2 * vt * free), needW / (2 * vt * camera.aspect));
  camera.updateProjectionMatrix();
  midY = 1.88 + ((bot - top) / H) * -vt * dist; // centre the room in the space between the bars
};
const SHELF_Z = -RD + 0.38;
const place = () => {
  const cx = pose.x, z = SHELF_Z + dist + pose.back;
  camera.position.set(cx + Math.sin(yaw) * 1.1, midY + pitch, z); camera.lookAt(cx, midY, SHELF_Z - 0.2);
  sun.position.set(cx + 1.5, 4.5, 5); sun.target.position.set(cx, 1.2, -RD);
};
const names = $('#list');
ROOMS.forEach((r, i) => { const b = document.createElement('button'); b.style.cssText = `--c:${r.c};--k:${r.ink}`; b.innerHTML = `<b>${r.name}</b><i>${r.brand}</i>`; b.onclick = () => { go(i); $('#rooms').close(); }; names.append(b); });
const log = (n, p) => window.gtag && gtag('event', n, p);
const go = (i, now) => {
  cur = (i + ROOMS.length) % ROOMS.length; const r = ROOMS[cur]; from = { x: pose.x }; tw = now ? 1 : 0; if (now) pose.x = cur * STEP;
  yaw = pitch = 0; $('#where').innerHTML = `<b>${r.name}</b><i>Room ${cur + 1} of ${ROOMS.length}</i>`; document.documentElement.style.setProperty('--c', r.c); document.documentElement.style.setProperty('--k', r.ink);
  history.replaceState(null, '', '#' + r.id); log('room_view', { room: r.id });
};
const step = (dt) => {
  if (tw < 1) { tw = Math.min(1, tw + dt / 0.9); const k = tw * tw * (3 - 2 * tw); pose.x = from.x + (cur * STEP - from.x) * k; pose.back = Math.sin(Math.PI * k) * 1.3; }
  const a = performance.now() / 1000; ROOMS[cur].p.forEach((p, i) => { p.obj.rotation.y = Math.sin(a * 1.1 + i) * 0.16; });
  rooms.forEach((g, i) => { g.visible = i === cur || (tw < 1 && Math.abs(g.position.x - pose.x) < STEP * (1 + Math.ceil(camera.aspect * 1.4))); }); // only the current room at rest, so no neighbour's sign is cut by the screen edge
  scene.background.lerp(new THREE.Color(ROOMS[cur].wall).lerp(new THREE.Color('#ffffff'), 0.45), tw < 1 ? 0.12 : 1);
  place();
};

// ---------- cards ----------
const card = $('#card');
let CRED = {}; fetch('./credits.json').then((x) => x.json()).then((x) => { x.forEach((c) => { CRED[c.file] = c; }); });
const open = ({ room, prod, photo }) => {
  const r = ROOMS[room]; $('#cb').style.cssText = `--c:${r.c};--k:${r.ink}`;
  if (prod != null) {
    const p = r.p[prod]; $('#cImg').hidden = true; $('#cT').textContent = p.t; $('#cS').textContent = `${r.brand} · ${r.name}`; $('#cN').textContent = r.id === 'hailey' ? 'Rhode is sold on Amazon by outside sellers. Check the seller and price before you buy.' : 'Shape shown is a stand-in. See real photos, price and seller on Amazon.';
    const a = $('#cA'); a.hidden = false; a.href = p.url; a.onclick = () => log('buy_click', { room: r.id, item: p.t, store: 'amazon' });
  } else {
    const f = `${r.id}-${photo + 1}.jpg`, c = CRED[f]; $('#cImg').hidden = false; $('#cImg').src = './photos/' + f; $('#cImg').alt = r.name; $('#cT').textContent = r.name; $('#cS').textContent = r.brand; $('#cA').hidden = true; $('#cN').textContent = c ? `Photo: ${c.by}, ${c.lic}. Background changed.` : '';
  }
  card.showModal();
};
for (const d of document.querySelectorAll('dialog')) { d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.x')) d.close(); }); }
$('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1); $('#where').onclick = () => $('#rooms').showModal(); $('#info').onclick = () => $('#about').showModal();
addEventListener('keydown', (e) => { if (document.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });

// ---------- drag to look, swipe to change room, tap to shop ----------
const ray = new THREE.Raycaster(); let dn = null;
const pick = (x, y) => { ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, 1 - (y / H) * 2), camera); const h = ray.intersectObjects(hits.filter((o) => o.userData.room === cur))[0]; return h && h.object.userData; };
canvas.addEventListener('pointerdown', (e) => { dn = { x: e.clientX, y: e.clientY, t: performance.now(), yaw, pitch }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!dn) { canvas.style.cursor = pick(e.clientX, e.clientY) ? 'pointer' : 'grab'; return; } yaw = clamp(dn.yaw - (e.clientX - dn.x) / W * 1.6, -0.7, 0.7); pitch = clamp(dn.pitch + (e.clientY - dn.y) / H * 1.2, -0.5, 0.5); });
canvas.addEventListener('pointerup', (e) => { if (!dn) return; const dx = e.clientX - dn.x, d = Math.hypot(dx, e.clientY - dn.y), q = performance.now() - dn.t; dn = null; if (d < 8) { const h = pick(e.clientX, e.clientY); if (h) open(h); } else if (q < 350 && Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); });
canvas.addEventListener('pointercancel', () => { dn = null; });

addEventListener('resize', fit);
const start = Math.max(0, ROOMS.findIndex((r) => '#' + r.id === location.hash));
document.fonts.load('40px Anton').finally(() => {});
fit(); go(start, true);
const draw = () => { step(1 / 60); renderer.render(scene, camera); };
window.__go = (i) => { go(i, true); fit(); draw(); }; window.__draw = draw; window.__pick = pick;
if (!CAPTURE) { let last = performance.now(); renderer.setAnimationLoop((t) => { step(Math.min(0.05, (t - last) / 1000)); last = t; renderer.render(scene, camera); }); } else draw();
window.__ready = true;

// A 6 x 9 in hardcover book that sits on a shelf. Tap it: it flies to the centre of the screen, the cover opens and the pages
// flip like a flip book, each page curling as it turns. Then tap the right/left half to turn one page, or the buttons to flip or close.
// Arrows (buttons, keys or tapping a page half) turn pages by hand. Pages come from book/pages.json: { "cover": "cover.jpg", "pages": ["01.jpg", "02.jpg", ...] } (files in web/book/). Any image
// size works; each is fitted onto a 2:3 right-hand page (left pages stay blank). With no pages listed, a hand-drawn flip-book demo is used.
import * as THREE from 'three';

export const PW = 0.152, PH = 0.229, BT = 0.022;
const SEG = 20, EPS = 0.0006, PX = [400, 600];
const FONT = '"Marker Felt","Chalkboard SE","Comic Sans MS","Comic Neue",system-ui,sans-serif';
const ease = (k) => k * k * (3 - 2 * k), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const cv = (draw, mirror = false, [w, h] = PX) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  if (mirror) { g.translate(w, 0); g.scale(-1, 1); }
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#111'; g.lineCap = g.lineJoin = 'round'; draw(g, w, h); return c;
};
const toTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const fit = (img) => (g, w, h) => { const s = Math.min(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s; g.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih); };
const cup = (g, x, y, s) => { g.beginPath(); g.moveTo(x - .2 * s, y - .1 * s); g.lineTo(x + .2 * s, y - .1 * s); g.lineTo(x + .15 * s, y + .22 * s); g.lineTo(x - .15 * s, y + .22 * s); g.closePath(); g.stroke(); g.beginPath(); g.arc(x + .22 * s, y + .03 * s, .08 * s, -1.4, 1.4); g.stroke(); g.beginPath(); g.ellipse(x, y + .26 * s, .3 * s, .05 * s, 0, 0, 6.283); g.stroke();
  for (let i = -1; i <= 1; i++) { const sx = x + i * .09 * s; g.beginPath(); g.moveTo(sx, y - .16 * s); g.bezierCurveTo(sx - .06 * s, y - .24 * s, sx + .06 * s, y - .3 * s, sx, y - .4 * s); g.stroke(); } };
const coverArt = (g, w, h) => {
  g.lineWidth = 10; g.strokeRect(18, 18, w - 36, h - 36); g.lineWidth = 4; g.strokeRect(34, 34, w - 68, h - 68);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${w * 0.17}px ${FONT}`; g.fillText('be the', w / 2, h * 0.22); g.fillText('art', w / 2, h * 0.22 + w * 0.18);
  g.lineWidth = 7; cup(g, w / 2, h * 0.62, w * 0.55); g.font = `700 ${w * 0.075}px ${FONT}`; g.fillText('2D CAFE', w / 2, h * 0.88);
};
const demoPage = (n, frames, num) => (g, w, h) => {
  g.strokeStyle = '#d4d4d4'; g.lineWidth = 2; g.strokeRect(12, 12, w - 24, h - 24); g.strokeStyle = g.fillStyle = '#111';
  const ground = h * 0.78; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.08, ground); g.lineTo(w * 0.92, ground); g.stroke();
  const k = n / (frames - 1), ph = (n * 0.9) % Math.PI, bx = w * 0.12 + k * w * 0.5, up = Math.sin(ph), sq = up < 0.3 ? 1.3 : 1, r = w * 0.055;
  g.fillStyle = 'rgba(0,0,0,0.15)'; g.beginPath(); g.ellipse(bx, ground + 4, r * (1.2 - up * 0.6), 5, 0, 0, 6.283); g.fill(); g.fillStyle = '#111';
  g.beginPath(); g.ellipse(bx, ground - r / sq - up * h * 0.42, r * sq, r / sq, 0, 0, 6.283); g.fill();
  const fx = w * 0.76, fy = ground - Math.max(0, Math.sin(n * 0.8)) * h * 0.06, a = -1.3 + Math.sin(n * 0.9) * 0.7; g.lineWidth = 5;
  g.beginPath(); g.arc(fx, fy - h * 0.205, w * 0.045, 0, 6.283); g.stroke();
  g.beginPath(); g.moveTo(fx, fy - h * 0.175); g.lineTo(fx, fy - h * 0.08); g.lineTo(fx - w * 0.04, fy); g.moveTo(fx, fy - h * 0.08); g.lineTo(fx + w * 0.04, fy);
  g.moveTo(fx, fy - h * 0.15); g.lineTo(fx - w * 0.06, fy - h * 0.1); g.moveTo(fx, fy - h * 0.15); g.lineTo(fx + Math.cos(a) * w * 0.1, fy - h * 0.15 + Math.sin(a) * w * 0.1); g.stroke();
  g.textAlign = 'center'; g.font = `600 ${w * 0.05}px ${FONT}`; g.fillText(String(num), w / 2, h * 0.93);
  if (num === 1) { g.font = `700 ${w * 0.09}px ${FONT}`; g.fillText('flip me!', w / 2, h * 0.14); }
};
const loadImg = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

// mode 'flipbook': pages riffle through after opening. mode 'pager': one page at a time, pausing `delay` seconds between turns.
export function makeBook({ scene, camera, src = './book/pages.json', mode = 'flipbook', delay = 1, title = 'be the art', px = PX }) {
  const base = src.replace(/[^/]*$/, ''), url = (f) => (/^(https?:)?\//.test(f) ? f : base + f);
  const cfgP = fetch(src, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  // ---- the closed book on the shelf ----
  const coverC = cv(coverArt, false, [256, 384]);
  const spine = toTex(cv((g, w, h) => { g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${w * 0.5}px ${FONT}`; g.fillText(title, 0, 0); g.restore(); }, false, [48, 384]));
  const edge = toTex(cv((g, w, h) => { g.strokeStyle = '#bbb'; g.lineWidth = 1; for (let y = 4; y < h; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, false, [64, 64]));
  const B = (o) => new THREE.MeshBasicMaterial(o);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, BT), [B({ map: edge }), B({ map: spine }), B({ map: edge }), B({ map: edge }), B({ map: toTex(coverC) }), B({ color: 0x111111 })]);
  shelf.add(new THREE.LineSegments(new THREE.EdgesGeometry(shelf.geometry), new THREE.LineBasicMaterial({ color: 0x000000 })));
  const hit = new THREE.Mesh(new THREE.BoxGeometry(PW * 2.6, PH * 1.8, 0.3), B({ visible: false })); shelf.add(hit);
  scene.add(shelf);
  cfgP.then(async (cfg) => { if (!cfg || !cfg.cover) return; const im = await loadImg(url(cfg.cover)); if (im) { shelf.material[4].map = toTex(cv(fit(im), false, [300, 450])); shelf.material[4].needsUpdate = true; } });

  // ---- the open-book rig, placed in front of the camera when opened ----
  const rig = new THREE.Group(), book = new THREE.Group(); rig.visible = false; book.visible = false; rig.add(book); scene.add(rig);
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), B({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false, fog: false })); backdrop.position.z = -0.25; rig.add(backdrop);
  const board = (z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(PW + 0.005, PH + 0.008, 0.002), B({ color: 0x111111 })); m.position.set(PW / 2 + 0.0015, 0, z); return m; };
  book.add(board(-0.002));
  const endPage = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), B({ map: toTex(cv((g, w, h) => { g.textAlign = 'center'; g.font = `700 ${w * 0.08}px ${FONT}`; g.fillText('~ the end ~', w / 2, h / 2); })) }));
  endPage.position.set(PW / 2, 0, -0.0004); book.add(endPage);
  // cover: rigid, hinged at the spine (x = 0)
  const cover = { g: new THREE.Group(), p: 0, dir: -1, start: 0, dur: 0.7, rigid: true };
  { const f = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), B({ map: toTex(cv(coverArt)) })); f.position.set(PW / 2, 0, 0.0012);
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), B({ side: THREE.BackSide, map: toTex(cv((g, w, h) => { g.textAlign = 'center'; g.font = `600 ${w * 0.06}px ${FONT}`; g.fillText('this book lives at', w / 2, h * 0.45); g.font = `800 ${w * 0.1}px ${FONT}`; g.fillText('2D CAFE', w / 2, h * 0.55); }, true)) }));
    inside.position.set(PW / 2, 0, -0.0012); const b = board(0); cover.g.add(f, b, inside); book.add(cover.g); }
  let leaves = [], ready = null;
  const makeLeaf = (front, back) => {
    const geo = new THREE.PlaneGeometry(PW, PH, SEG, 1), fm = B({ map: toTex(front) }), bm = B({ map: toTex(back), side: THREE.BackSide });
    const g = new THREE.Group(); g.add(new THREE.Mesh(geo, fm), new THREE.Mesh(geo, bm)); book.add(g);
    return { g, geo, fm, bm, p: 0, dir: -1, start: 0, dur: 0.5, zR: 0, zL: 0, last: -1 };
  };
  const shape = (L) => {
    const th = Math.PI * ease(L.p), k = -0.9 * Math.sin(th) * L.dir, z0 = L.zR + (L.zL - L.zR) * L.p, pos = L.geo.attributes.position, du = PW / SEG;
    let x = 0, z = 0;
    for (let j = 0; j <= SEG; j++) {
      for (let r = 0; r < 2; r++) { const i = r * (SEG + 1) + j; pos.setX(i, x); pos.setZ(i, z + z0); }
      const a = clamp(th + k * ((j + 0.5) / SEG), 0, Math.PI); x += Math.cos(a) * du; z += Math.sin(a) * du;
    }
    pos.needsUpdate = true; L.geo.computeBoundingSphere();
    const sh = 1 - 0.28 * Math.sin(th); L.fm.color.setScalar(sh); L.bm.color.setScalar(sh); L.last = L.p;
  };
  const build = async () => {
    const cfg = await cfgP;
    const list = Array.isArray(cfg) ? cfg : (cfg && cfg.pages) || [];
    let draws = [];
    if (list.length) { const imgs = await Promise.all(list.map((f) => loadImg(url(f)))); draws = imgs.flatMap((im) => [im ? fit(im) : () => {}, () => {}]); }
    else { const F = 16; for (let i = 0; i < F * 2; i++) draws.push(demoPage(i >> 1, F, i + 1)); }
    if (cfg && cfg.cover) { const im = await loadImg(url(cfg.cover)); if (im) cover.g.children[0].material.map = toTex(cv(fit(im), false, px)); }
    if (draws.length % 2) draws.push(() => {});
    const n = draws.length / 2;
    for (let i = 0; i < n; i++) { const L = makeLeaf(cv(draws[2 * i], false, px), cv(draws[2 * i + 1], true, px)); L.zR = (n - i) * EPS; L.zL = 0.0016 + (i + 1) * EPS; shape(L); leaves.push(L); }
    cover.zR = (n + 1) * EPS; cover.zL = 0;
  };

  // ---- buttons ----
  const ui = document.createElement('div');
  ui.style.cssText = 'position:absolute;left:50%;bottom:max(30px,env(safe-area-inset-bottom));transform:translateX(-50%);display:none;gap:12px;z-index:5';
  const btn = (t, fn) => { const b = document.createElement('button'); b.className = 'ink'; b.textContent = t; b.style.cssText = 'padding:8px 16px;font-size:18px;cursor:pointer'; b.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); ui.append(b); };
  btn('◀', () => prev()); if (mode === 'flipbook') btn('⟲ Flip', () => flipAll()); btn('▶', () => next()); btn('✕ Close', () => close());
  document.body.append(ui);

  // ---- state ----
  let state = 'shelf', now = 0, fly = 0, auto = null;
  const next = () => { auto = null; if (state !== 'open') return; const L = leaves.find((l) => l.dir < 0); if (L) { L.dir = 1; L.dur = 0.8; L.start = now; } };
  const prev = () => { auto = null; if (state !== 'open') return; const L = [...leaves].reverse().find((l) => l.dir > 0); if (L) { L.dir = -1; L.dur = 0.8; L.start = now; } };
  const jobs = [], later = (s, fn) => jobs.push({ at: now + s, fn });
  const from = { p: new THREE.Vector3(), q: new THREE.Quaternion() }, to = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
  const run = (dir, stagger, dur) => { (dir > 0 ? leaves : [...leaves].reverse()).forEach((L, i) => { L.dir = dir; L.dur = dur; L.start = now + i * stagger; }); };
  const flipAll = () => { if (state !== 'open') return; const done = leaves.filter((L) => L.dir > 0).length; if (done > leaves.length / 2) run(-1, 0.05, 0.35); else run(1, 0.12, 0.55); };
  const open = () => {
    state = 'fly-in'; fly = 0; ready = ready || build();
    const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
    const d = Math.max(0.42, (PW * 2.3 / 2) / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect), (PH * 1.35 / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    rig.position.copy(camera.position).addScaledVector(fwd, d); rig.quaternion.copy(camera.quaternion); rig.updateMatrixWorld(); rig.visible = true;
    shelf.getWorldPosition(from.p); shelf.getWorldQuaternion(from.q); to.p.copy(rig.localToWorld(new THREE.Vector3(PW / 2, 0, BT / 2))); to.q.copy(rig.quaternion);
    from.home = from.home || { p: from.p.clone(), q: from.q.clone() };
  };
  const close = () => {
    if (state !== 'open') return; state = 'closing'; auto = null; ui.style.display = 'none';
    run(-1, 0.03, 0.3); const t = leaves.length * 0.03 + 0.35;
    later(t, () => { cover.dir = -1; cover.dur = 0.5; cover.start = now; });
    later(t + 0.55, () => { book.visible = false; shelf.visible = true; state = 'fly-out'; fly = 0; });
  };
  const ray = new THREE.Raycaster();
  return {
    shelf,
    busy: () => state !== 'shelf',
    close, next, prev,
    tap(ndc) {
      ray.setFromCamera(ndc, camera);
      if (state === 'shelf') { if (ray.intersectObject(hit, false).length || ray.intersectObject(shelf, false).length) { open(); return true; } return false; }
      if (state !== 'open') return true;
      const h = ray.intersectObject(backdrop, false)[0];
      if (!h) return true;
      const lp = book.worldToLocal(h.point.clone());
      if (Math.abs(lp.y) > PH / 2 + 0.02 || Math.abs(lp.x) > PW + 0.03) { close(); return true; }
      if (lp.x > 0) next(); else prev();
      return true;
    },
    tick(dt) {
      now += dt;
      for (let i = jobs.length - 1; i >= 0; i--) if (jobs[i].at <= now) { const j = jobs.splice(i, 1)[0]; j.fn(); }
      if (state === 'fly-in' || state === 'fly-out') {
        fly = Math.min(1, fly + dt / 0.9); const e = ease(state === 'fly-in' ? fly : 1 - fly);
        shelf.position.lerpVectors(from.home.p, to.p, e).y += Math.sin(Math.PI * e) * 0.12; shelf.quaternion.slerpQuaternions(from.home.q, to.q, e);
        shelf.rotateY(Math.sin(Math.PI * e) * 0.6); backdrop.material.opacity = 0.72 * e;
        if (fly >= 1 && state === 'fly-out') { state = 'shelf'; rig.visible = false; shelf.position.copy(from.home.p); shelf.quaternion.copy(from.home.q); }
        else if (fly >= 1) { state = 'wait'; ready.then(() => { shelf.visible = false; book.visible = true; state = 'open'; ui.style.display = 'flex'; cover.dir = 1; cover.dur = 0.7; cover.start = now; if (mode === 'pager') auto = now + 0.7 + delay; else later(0.75, () => run(1, 0.12, 0.55)); }); }
      }
      if (auto !== null && state === 'open' && now >= auto) { const L = leaves.find((l) => l.dir < 0); if (L) { L.dir = 1; L.dur = 0.9; L.start = now; auto = now + 0.9 + delay; } else auto = null; }
      if (cover.start <= now) cover.p = clamp(cover.p + cover.dir * dt / cover.dur, 0, 1);
      cover.g.rotation.y = -Math.PI * ease(cover.p); cover.g.position.z = (cover.zR || 0) + ((cover.zL || 0) - (cover.zR || 0)) * cover.p;
      for (const L of leaves) { if (L.start <= now) L.p = clamp(L.p + L.dir * dt / L.dur, 0, 1); if (L.p !== L.last) shape(L); }
    },
  };
}

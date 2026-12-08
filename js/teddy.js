// Dapper teddy bear (full colour): shaggy tan fur, aviator sunglasses, checked shirt, striped tie, brown vest, tan field jacket with red trim.
// makeTeddy() returns a seated bear (origin at seat level, facing +z) with tick(t) for idle motion. Plain meshes, so it exports to .glb for iOS too.
import * as THREE from 'three';

const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const fur = (base, light) => tex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6.28, l = 3 + Math.random() * 6; g.strokeStyle = Math.random() < 0.5 ? light : 'rgba(70,40,15,0.45)'; g.lineWidth = 1 + Math.random(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
const gingham = () => tex(128, 128, (g, w, h) => { g.fillStyle = '#f4f6fb'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(70,100,160,0.45)'; for (let i = 0; i < 8; i++) { g.fillRect(i * 16, 0, 6, h); g.fillRect(0, i * 16, w, 6); } });
const stripes = () => tex(64, 256, (g, w, h) => { g.fillStyle = '#1d4a33'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.6); for (let i = -12; i < 12; i++) { g.fillStyle = i % 2 ? '#1a2550' : '#b33a2a'; g.fillRect(-200, i * 22, 400, i % 2 ? 9 : 4); } g.restore(); });
const tweed = () => tex(128, 128, (g, w, h) => { g.fillStyle = '#5a3d27'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(130,95,60,0.5)' : 'rgba(40,25,15,0.5)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });

export function makeTeddy() {
  const S = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  const furM = S(0xffffff, { map: fur('#a8743f', 'rgba(222,170,110,0.6)'), roughness: 1 });
  const muzM = S(0xffffff, { map: fur('#c99a68', 'rgba(240,205,160,0.6)'), roughness: 1 });
  const jacket = S(0xb98a4e, { roughness: 0.9 }), red = S(0xb3262c), cord = S(0x7a5530, { roughness: 1 });
  const vest = S(0xffffff, { map: tweed(), roughness: 1 }), shirt = S(0xffffff, { map: gingham() }), tie = S(0xffffff, { map: stripes() });
  const pants = S(0x6b5a45), shoe = S(0x3a2414, { roughness: 0.5 }), dark = S(0x2a1810, { roughness: 0.4 });
  const gold = S(0xd8b45a, { metalness: 0.9, roughness: 0.25 }), lens = S(0x2f3a2c, { metalness: 0.6, roughness: 0.08, transparent: true, opacity: 0.88 });
  const ink = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide });
  const root = new THREE.Group(), body = new THREE.Group(), headG = new THREE.Group();
  root.add(body);
  const add = (parent, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, outline = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m);
    if (outline) { const o = new THREE.Mesh(geo, ink); o.scale.setScalar(1 + outline); m.add(o); }
    return m;
  };
  const sph = (r, ws = 24, hs = 18) => new THREE.SphereGeometry(r, ws, hs);
  // torso: jacket over vest, shirt and tie showing in the open front
  add(body, new THREE.CapsuleGeometry(0.2, 0.22, 6, 20), jacket, 0, 0.32, 0, 1.08, 1, 0.85, 0.04);
  add(body, new THREE.PlaneGeometry(0.2, 0.3), vest, 0, 0.33, 0.173);
  add(body, new THREE.PlaneGeometry(0.11, 0.1), shirt, 0, 0.46, 0.176).rotation.x = -0.25;
  add(body, new THREE.PlaneGeometry(0.045, 0.24), tie, 0, 0.37, 0.18);
  add(body, new THREE.SphereGeometry(0.022, 10, 8), tie, 0, 0.49, 0.178, 1, 0.8, 0.6);
  for (let i = 0; i < 4; i++) add(body, new THREE.SphereGeometry(0.009, 8, 6), dark, 0.07, 0.42 - i * 0.055, 0.176);
  for (const s of [-1, 1]) {
    // jacket fronts with red lapel trim and a collar
    const front = add(body, new THREE.BoxGeometry(0.09, 0.36, 0.02), jacket, s * 0.15, 0.32, 0.165); front.rotation.set(0, s * -0.35, s * 0.08);
    const lap = add(body, new THREE.BoxGeometry(0.022, 0.26, 0.022), red, s * 0.105, 0.38, 0.182); lap.rotation.z = s * 0.32;
    const col = add(body, new THREE.BoxGeometry(0.09, 0.07, 0.03), cord, s * 0.09, 0.53, 0.12); col.rotation.set(-0.5, s * -0.5, s * 0.5);
    add(body, new THREE.BoxGeometry(0.08, 0.06, 0.01), jacket, s * 0.15, 0.2, 0.186);
    // arms: tan sleeves with corduroy cuffs, paws resting on the table edge
    const arm = new THREE.Group(); arm.position.set(s * 0.24, 0.48, 0); body.add(arm); arm.rotation.set(-0.95, 0, s * 0.18);
    add(arm, new THREE.CapsuleGeometry(0.065, 0.24, 6, 14), jacket, 0, -0.17, 0, 1, 1, 1, 0.05);
    add(arm, new THREE.CylinderGeometry(0.072, 0.072, 0.05, 16), cord, 0, -0.33, 0);
    add(arm, sph(0.07), furM, 0, -0.39, 0.01, 1, 0.9, 1, 0.05);
    // legs: seated, thighs forward, little shoes
    add(root, new THREE.CapsuleGeometry(0.075, 0.18, 6, 14), pants, s * 0.1, 0.08, 0.14, 1, 1, 1, 0.05).rotation.x = Math.PI / 2;
    add(root, new THREE.CapsuleGeometry(0.065, 0.16, 6, 14), pants, s * 0.1, -0.08, 0.3, 1, 1, 1, 0.05);
    add(root, sph(0.07), shoe, s * 0.1, -0.24, 0.34, 1, 0.6, 1.4, 0.05);
  }
  // head
  headG.position.set(0, 0.62, 0.01); body.add(headG);
  add(headG, sph(0.2, 32, 24), furM, 0, 0.13, 0, 1.05, 0.95, 0.95, 0.03);
  add(headG, sph(0.1), muzM, 0, 0.07, 0.16, 1.1, 0.8, 0.85, 0.04);
  add(headG, sph(0.032), dark, 0, 0.11, 0.245, 1.25, 0.85, 0.8);
  const mouth = add(headG, new THREE.TorusGeometry(0.028, 0.006, 6, 16, Math.PI), dark, 0, 0.045, 0.24); mouth.rotation.z = Math.PI;
  for (const s of [-1, 1]) {
    add(headG, sph(0.075), furM, s * 0.16, 0.3, -0.02, 1, 1, 0.55, 0.05);
    add(headG, sph(0.045), muzM, s * 0.16, 0.3, 0.015, 1, 1, 0.4);
    // aviators: teardrop lenses in a thin gold frame
    const l = add(headG, new THREE.CircleGeometry(0.06, 24), lens, s * 0.072, 0.17, 0.195, 1.05, 0.85, 1); l.rotation.set(-0.15, s * 0.35, 0);
    const f = add(headG, new THREE.TorusGeometry(0.06, 0.005, 6, 28), gold, s * 0.072, 0.17, 0.197, 1.05, 0.85, 1); f.rotation.set(-0.15, s * 0.35, 0);
    const arm = add(headG, new THREE.CylinderGeometry(0.004, 0.004, 0.2, 6), gold, s * 0.15, 0.18, 0.09); arm.rotation.x = Math.PI / 2;
  }
  const br = add(headG, new THREE.CylinderGeometry(0.004, 0.004, 0.05, 6), gold, 0, 0.2, 0.215); br.rotation.z = Math.PI / 2;
  root.userData.tick = (t) => { headG.rotation.y = Math.sin(t * 0.35) * 0.35; headG.rotation.x = Math.sin(t * 0.6) * 0.04; body.scale.y = 1 + Math.sin(t * 1.6) * 0.012; };
  return root;
}

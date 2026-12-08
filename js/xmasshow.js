// 2D Cafe Christmas tree: stands black and white; tap it and it turns to colour, then plays the tiktok.html tree glow-up
// (ornaments fly on with the beat, garland, gifts, "wait for it…", star, lights, confetti) under a drone camera. No dancers.
import * as THREE from 'three';
import { catalog, buildItem, money } from './products.js';
import { dot, makeSparkle, makeBursts } from './fx.js';
import { CSS, makeAudio } from './ad3.js';
import { FRAME } from './frame.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = (k) => k * k * (3 - 2 * k), rnd = (a, b) => a + Math.random() * (b - a);
const back = (k) => { const c = 2.2; k -= 1; return 1 + (c + 1) * k * k * k + c * k * k; };
const BEAT = 0.45, LOOP = 44, DROP = 24, FADE = 0.9, BLEND = 1.4, PAL = [0xff3b3b, 0xffd34d, 0x3bff7a, 0x6fc3ff, 0xff7af5, 0xffffff];

// at: floor point of the tree. arc: [from, to] camera angles (around the tree) that stay inside the room.
export function makeXmasShow({ scene, camera, at, arc = [-1.6, 0.15], url = 'waveshops.com' }) {
  const S = at.clone();
  // every tree material renders through a saturation mix: 0 = black and white, 1 = full colour
  const SAT = { value: 0 }, seen = new WeakSet();
  const desat = (o) => o.traverse((m) => [].concat(m.material || []).forEach((mt) => {
    if (seen.has(mt) || mt.isPointsMaterial || mt.isLineBasicMaterial) return; seen.add(mt);
    mt.onBeforeCompile = (sh) => { sh.uniforms.uSat = SAT; sh.fragmentShader = 'uniform float uSat;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.rgb = mix(vec3(dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114))), gl_FragColor.rgb, uSat);'); };
    mt.customProgramCacheKey = () => 'desat'; mt.needsUpdate = true; }));

  const tree = buildItem('xmastree'); tree.position.copy(S); scene.add(tree); tree.updateMatrixWorld(true);
  const ry0 = tree.rotation.y, inst = tree.children.filter((c) => c.isInstancedMesh), orns = inst.slice(0, 4), leds = inst[4];
  const star = tree.children.find((c) => c.geometry?.type === 'OctahedronGeometry'); if (star) star.visible = false;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pv = new THREE.Vector3(), sv = new THREE.Vector3();
  const pops = [];
  orns.forEach((m) => { const base = []; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, m4); base.push(m4.clone()); } m.userData.base = base; m.userData.n = m.count; });
  orns.forEach((m) => m.userData.base.forEach((b, i) => { const w = Math.floor((i * 8) / m.userData.n); pops.push({ m, i, at: (2 + w) * BEAT, from: rnd(-1, 1) }); }));
  pops.sort((a, b) => a.at - b.at); orns.forEach((m) => { m.userData.at = pops.filter((p) => p.m === m).map((p) => p.at); });
  // glow halos on the lights, in tree space so they turn with it
  const lp = [], gcol = []; if (leds) for (let i = 0; i < leds.count; i++) { leds.getMatrixAt(i, m4); m4.decompose(pv, q, sv); lp.push(pv.clone()); gcol.push(...[[1, 0.8, 0.4], [1, 0.25, 0.25], [0.3, 1, 0.45], [0.4, 0.6, 1], [1, 0.5, 0.9]][i % 5]); }
  const glow = new THREE.Points(new THREE.BufferGeometry().setFromPoints(lp).setAttribute('color', new THREE.Float32BufferAttribute(gcol, 3)), new THREE.PointsMaterial({ map: dot(), size: 0.3, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  glow.visible = false; glow.frustumCulled = false; tree.add(glow);
  // sparkling dust swirling around the tree
  const DN = 1800, dA = new Float32Array(DN), dR = new Float32Array(DN), dY = new Float32Array(DN), dS = new Float32Array(DN), dP = new Float32Array(DN);
  const dpos = new Float32Array(DN * 3), dcol = new Float32Array(DN * 3), dbase = new Float32Array(DN * 3);
  for (let i = 0; i < DN; i++) { dA[i] = Math.random() * 6.283; dR[i] = 0.5 + Math.pow(Math.random(), 0.7) * 1.6; dY[i] = Math.random() * 3.4; dS[i] = 0.25 + Math.random() * 0.6; dP[i] = Math.random() * 6.283; dbase.set([[1, 0.85, 0.45], [1, 0.95, 0.75], [1, 1, 1], [1, 0.7, 0.3]][i % 4], i * 3); }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dpos, 3)).setAttribute('color', new THREE.BufferAttribute(dcol, 3)), new THREE.PointsMaterial({ map: dot(), size: 0.06, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  dust.frustumCulled = false; dust.renderOrder = 6; dust.visible = false; scene.add(dust);
  // garland, gifts and the star
  const gp = []; for (let i = 0; i < 260; i++) { const k = i / 259, y = 0.4 + k * 1.75, r = 0.9 * (1 - (y - 0.25) / 1.95 * 0.85) * 1.07 + 0.03; gp.push([Math.sin(k * Math.PI * 9) * r, y, Math.cos(k * Math.PI * 9) * r]); }
  const gar = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 8, 6), new THREE.MeshStandardMaterial({ color: 0xb3121c, roughness: 0.3 }), gp.length);
  gp.forEach(([x, y, z], i) => { m4.makeTranslation(x, y, z); gar.setMatrixAt(i, m4); }); tree.add(gar);
  const gifts = [['giftbox', -0.62, 0.42, 0.3], ['ornbin', 0.6, 0.48, -0.4], ['giftbox', 0.05, 0.85, 1.9]].map(([k, x, z, ry], i) => { const g = buildItem(k); g.position.set(x, 0, z); g.rotation.y = ry; tree.add(g); return { g, at: (16 + i) * BEAT }; });
  const bigStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), new THREE.MeshStandardMaterial({ color: 0xe3c164, metalness: 0.9, roughness: 0.2, emissive: 0xffb23a, emissiveIntensity: 0 })); bigStar.scale.set(1, 1.4, 0.4); scene.add(bigStar);
  desat(tree); desat(bigStar);
  const flyM = orns.map((m) => m.material), flyers = [], flyG = new THREE.SphereGeometry(0.06, 12, 8);
  const sparkle = makeSparkle(scene, 140), fxb = makeBursts(scene);
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.8, 12), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(S.x, 1.4, S.z); scene.add(hit);

  const dress = () => {
    orns.forEach((m) => { m.count = m.userData.n; m.userData.base.forEach((b, i) => m.setMatrixAt(i, b)); m.instanceMatrix.needsUpdate = true; });
    gar.count = gp.length; gifts.forEach((G) => { G.g.visible = true; G.g.position.y = 0; G.g.scale.set(1, 1, 1); });
    bigStar.visible = true; bigStar.position.set(S.x, 2.38, S.z); bigStar.rotation.set(0, 0, 0);
  };
  dress(); if (leds) leds.visible = false;

  // overlay: captions, timer, chips, flash and the receipt, as in the ad
  let ui = [], styled = false, audio = null, cap, timer, flash, chip, rc;
  const mkUI = () => {
    if (!styled) { styled = true; const st = document.createElement('style'); st.textContent = CSS.replace(/(\d*\.?\d+)v([wh])\b/g, 'calc($1 * var(--v$2, 1v$2))') + '.tk-x{position:fixed;right:12px;top:max(12px,env(safe-area-inset-top));padding:8px 14px;font-size:18px;cursor:pointer;z-index:60}'; document.head.append(st); }
    if (!FRAME) { const r = document.documentElement.style; r.setProperty('--vw', Math.min(innerWidth, 560) / 100 + 'px'); r.setProperty('--vh', innerHeight / 100 + 'px'); }
    const div = (cls, html = '') => { const d = document.createElement('div'); d.className = 'ad-ui ' + cls; d.innerHTML = html; document.body.append(d); ui.push(d); return d; };
    cap = div('tk-cap'); timer = div('tk-timer'); flash = div('tk-flash'); chip = div('tk-chip');
    const items = [['xmastree', 'tree'], ['ornbin', 'ornaments'], ['beadgarland', 'garland'], ['giftbox', 'gifts'], ['starlantern', 'stars']].filter(([k]) => catalog[k]), sum = items.reduce((s, [k]) => s + catalog[k].cents, 0);
    rc = div('tk-rcpt', `<b>Get the look</b>${items.map(([k, n]) => `<div><span>${n}</span><span>${money(catalog[k].cents)}</span></div>`).join('')}<div class="tot"><span>total</span><span>${money(sum)}</span></div><div class="url">Shop it in 3D at ${url}</div>`);
    const x = document.createElement('button'); x.className = 'ad-ui ink tk-x'; x.textContent = '✕'; x.addEventListener('click', (e) => { e.stopPropagation(); finish(); }); document.body.append(x); ui.push(x);
  };
  const say = (t, big) => { cap.classList.remove('on'); setTimeout(() => { cap.textContent = t; cap.classList.toggle('big', !!big); cap.classList.add('on'); }, 90); };
  const chipAt = (t, x, y) => { chip.textContent = t; chip.style.left = x + '%'; chip.style.top = y + '%'; chip.classList.remove('on'); void chip.offsetWidth; chip.classList.add('on'); setTimeout(() => chip.classList.remove('on'), 900); };
  const flashIt = () => { flash.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => flash.classList.remove('on'))); };
  const EV = [
    [0, () => { say('POV: decorating my tree in 10 seconds'); timer.classList.add('on'); }],
    [2, () => chipAt('+ ornaments', 30, 62)], [10, () => chipAt('+ garland', 70, 55)], [16, () => chipAt('+ gifts', 34, 72)],
    [20, () => { say('wait for it…'); document.body.classList.add('tk-dark'); audio?.riser(4 * BEAT); }],
    [DROP, () => { say('GLOW UP', true); timer.classList.remove('on'); document.body.classList.remove('tk-dark'); document.body.classList.add('tk-glow'); flashIt(); audio?.boom(); audio?.sparkle();
      fxb.confetti(V(S.x, 2.6, S.z + 0.6)); fxb.confetti(V(S.x - 0.8, 2.2, S.z + 1)); fxb.confetti(V(S.x + 0.6, 2.2, S.z + 1)); sparkle.set(tree); }],
    [34, () => { say('shop my exact tree 👇'); rc.classList.add('on'); [...rc.querySelectorAll('div')].forEach((d, i) => setTimeout(() => { d.classList.add('on'); audio?.ching(); }, 250 + i * 260)); }],
    [43, () => { cap.classList.remove('on'); rc.classList.remove('on'); flashIt(); }],
  ];

  // drone: sweeps the open side of the corner while rising and dipping three times, up to looking down from above
  const cp = V(0, 0, 0), look = V(0, 0, 0), tq = new THREE.Quaternion(), lm = new THREE.Matrix4(), UP = V(0, 1, 0);
  const droneAt = (b) => { const k = b / LOOP, hk = 0.5 - 0.5 * Math.cos(k * Math.PI * 6), a = (arc[0] + arc[1]) / 2 + (arc[1] - arc[0]) / 2 * Math.sin(k * Math.PI * 4), d = 3.4 - 2 * hk;
    cp.set(S.x + Math.sin(a) * d, 1.3 + 2.5 * hk, S.z + Math.cos(a) * d); look.set(S.x, 1.25 - 0.35 * hk, S.z); lm.lookAt(cp, look, UP); tq.setFromRotationMatrix(lm); };

  let phase = 'idle', st = 0, T = 0, Tg = 0, lastE = -1, fwT = 0, colored = false;
  const p0 = V(0, 0, 0), q0 = new THREE.Quaternion(), pE = V(0, 0, 0), qE = new THREE.Quaternion();
  const start = () => {
    if (phase !== 'idle') return; phase = 'show'; st = 0; lastE = -1; fwT = 0;
    p0.copy(camera.position); q0.copy(camera.quaternion); mkUI();
    audio = audio || makeAudio(true); audio?.resume(); document.body.classList.add('ad');
    pops.forEach((p) => { p.fl = false; }); gifts.forEach((G) => { G.hit = false; });
  };
  const finish = () => {
    if (phase !== 'show') return; phase = 'out'; st = 0; pE.copy(camera.position); qE.copy(camera.quaternion);
    ui.forEach((d) => d.remove()); ui = []; document.body.classList.remove('ad', 'tk-dark', 'tk-glow');
    flyers.forEach((F) => scene.remove(F.f)); flyers.length = 0;
    colored = true; SAT.value = 1; dress(); if (leds) leds.visible = true; glow.visible = true; dust.visible = true; sparkle.set(tree);
  };
  const shine = (dt, boost) => {
    tree.rotation.y += dt * (phase === 'show' ? 0.45 : 0.12);
    glow.material.size = 0.26 + 0.06 * Math.sin(Tg * 7); glow.material.opacity = 0.75 + 0.25 * Math.sin(Tg * 3.3);
    if (bigStar.visible) bigStar.material.emissiveIntensity = glow.visible ? 1.4 + 0.5 * Math.sin(Tg * 6) : 0;
    if (dust.visible) { for (let i = 0; i < DN; i++) { dA[i] += dt * dS[i] * boost / dR[i]; dY[i] += dt * 0.12 * boost; if (dY[i] > 3.4) dY[i] = 0; const j = i * 3, rr = dR[i] + Math.sin(Tg * 0.8 + dP[i]) * 0.12;
        dpos[j] = S.x + Math.cos(dA[i]) * rr; dpos[j + 1] = dY[i] + Math.sin(Tg * 1.3 + dP[i]) * 0.08; dpos[j + 2] = S.z + Math.sin(dA[i]) * rr;
        const tw = Math.max(0, Math.sin(Tg * (2 + dS[i] * 5) + dP[i])) ** 3 * boost; dcol[j] = dbase[j] * tw; dcol[j + 1] = dbase[j + 1] * tw; dcol[j + 2] = dbase[j + 2] * tw; }
      dust.geometry.attributes.position.needsUpdate = dust.geometry.attributes.color.needsUpdate = true; }
    sparkle.tick(dt); fxb.tick(dt);
  };
  const beats = (dt, b, t) => {
    if (lastE < 0) { if (leds) leds.visible = false; glow.visible = false; sparkle.set(null); dust.visible = true;
      fxb.burst(V(S.x, 1.3, S.z), 220, 2, { size: 0.05, add: true, map: true, cols: [0xffe08a, 0xffffff, 0xff7a7a, 0x7affa0], life: 0.9, g: 0, drag: 0.9 }); }
    const eb = Math.floor(b * 2);
    if (eb !== lastE) { lastE = eb; const bi = eb >> 1, half = eb & 1, drums = bi < 20 || (bi >= DROP && bi < 43);
      if (audio && drums) { if (!half) { audio.kick(bi === DROP ? 1 : 0.7); if (bi % 2) audio.clap(); audio.bass([130.81, 130.81, 174.61, 196][(bi >> 2) % 4] * (bi % 2 ? 1.5 : 1)); } audio.hat(half ? 0.08 : 0.04);
        const mel = [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659, 0, 0, 0], f = mel[eb % 16]; if (f && bi >= 2) audio.bell(f, bi >= DROP ? 0.13 : 0.09); }
      if (!half) for (const [e2, fn] of EV) if (e2 === bi) fn(); }
    if (b < DROP) { const left = clamp(10 - (b - 2) / (DROP - 2) * 10, 0, 10); timer.textContent = '0:' + left.toFixed(1).padStart(4, '0'); timer.classList.toggle('hot', left < 3); }
    for (const m of orns) { const ats = m.userData.at; let c = 0; while (c < ats.length && ats[c] <= t) c++; m.count = c;
      for (let i = 0; i < c; i++) { const age = t - ats[i]; if (age > 0.4 && age < 0.6 + dt) { m.setMatrixAt(i, m.userData.base[i]); continue; } if (age >= 0.4) continue;
        m.userData.base[i].decompose(pv, q, sv); sv.multiplyScalar(Math.max(0.01, back(clamp(age / 0.3, 0, 1)))); m4.compose(pv, q, sv); m.setMatrixAt(i, m4); }
      m.instanceMatrix.needsUpdate = true; }
    for (const p of pops) { if (p.fl || p.at - t > 0.38 || p.at < t || (p.i % 3)) continue; p.fl = true;
      p.m.userData.base[p.i].decompose(pv, q, sv); const to = tree.localToWorld(pv.clone()), fr = camera.position.clone().lerp(to, 0.45).add(V(p.from * 1.2, -1.4, 0));
      const f = new THREE.Mesh(flyG, flyM[orns.indexOf(p.m)]); scene.add(f); flyers.push({ f, fr, to, t0: p.at - 0.38 }); }
    for (let i = flyers.length; i--;) { const F = flyers[i], k = clamp((t - F.t0) / 0.38, 0, 1); F.f.position.lerpVectors(F.fr, F.to, k); F.f.position.y += Math.sin(k * Math.PI) * 0.6;
      if (k >= 1) { scene.remove(F.f); flyers.splice(i, 1); audio?.pop(); fxb.burst(F.to, 14, 0.8, { size: 0.05, add: true, map: true, cols: [0xffe08a, 0xffffff], life: 0.5, g: 0, drag: 0.9 }); } }
    gar.count = Math.floor(gp.length * clamp((b - 10) / 6, 0, 1));
    for (const G of gifts) { const a = t - G.at; G.g.visible = a > -0.4; if (!G.g.visible) continue;
      if (a < 0) { G.g.position.y = 3.2 * (a / -0.4) ** 2; G.g.scale.set(0.9, 1.15, 0.9); }
      else { const k = clamp(a / 0.35, 0, 1), sq = Math.sin(k * Math.PI) * (1 - k) * 0.35; G.g.position.y = Math.abs(Math.sin(k * Math.PI)) * 0.18 * (1 - k); G.g.scale.set(1 + sq, 1 - sq, 1 + sq);
        if (!G.hit) { G.hit = true; audio?.thud(); const w = G.g.getWorldPosition(V(0, 0, 0)); fxb.burst(V(w.x, 0.05, w.z), 60, 1.6, { size: 0.06, map: true, cols: [0xffffff, 0xe8f2ff], life: 0.9, g: 2, drag: 0.92, lift: 0.8 }); } } }
    const sa = t - DROP * BEAT; bigStar.visible = sa > -1.6;
    if (bigStar.visible) { const k = ease(clamp((sa + 1.6) / 1.6, 0, 1)); bigStar.position.set(S.x + (1 - k) * 1.2, 0.6 + k * 1.78 + Math.sin(k * Math.PI) * 0.5, S.z + (1 - k) * 1.5); bigStar.rotation.y = (1 - k) * 18 + t * (sa > 0 ? 1.2 : 0); }
    const lit = sa > 0; if (leds) leds.visible = lit; glow.visible = lit;
    if (b >= DROP && b < 42 && (fwT -= dt) <= 0) { fwT = rnd(0.35, 0.8); fxb.burst(V(S.x + rnd(-3, 0.8), rnd(3.1, 3.9), S.z + rnd(-0.5, 3)), 90, rnd(1.6, 2.4), { size: 0.14, add: true, map: true, cols: PAL, life: 1.6, g: 2, drag: 0.97, even: Math.random() < 0.5 }); }
  };
  const ray = new THREE.Raycaster();
  return {
    tree,
    active: () => phase !== 'idle',
    start,
    stop: finish,
    tap(ndc) {
      if (phase !== 'idle') return true;
      ray.setFromCamera(ndc, camera); const h = ray.intersectObject(hit, false)[0];
      if (h && h.distance < 10) { start(); return true; } return false;
    },
    // returns true while the show is driving the camera
    tick(dt) {
      Tg += dt;
      if (phase === 'idle') { if (colored) shine(dt, 1); return false; }
      st += dt;
      if (phase === 'show') {
        SAT.value = Math.max(SAT.value, ease(clamp(st / FADE, 0, 1)));
        T = st - FADE; const b = Math.max(0, T) / BEAT;
        droneAt(b); const w = ease(clamp(st / BLEND, 0, 1)); camera.position.lerpVectors(p0, cp, w); camera.quaternion.slerpQuaternions(q0, tq, w);
        if (T >= 0) beats(dt, b, T);
        shine(dt, b >= DROP ? 1.6 : 1);
        if (b >= LOOP) finish();
      } else {
        const w = ease(clamp(st / BLEND, 0, 1)); camera.position.lerpVectors(pE, p0, w); camera.quaternion.slerpQuaternions(qE, q0, w); shine(dt, 1);
        if (w >= 1) phase = 'idle';
      }
      camera.updateMatrixWorld(); return true;
    },
  };
}

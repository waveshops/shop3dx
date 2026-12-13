// Stand-up comedy night: a husky at the mic roasts Jensen Huang for asking AI before every decision.
// Separate page (standup.html), iPhone portrait. Options: &voice=0 (captions only), &auto (start without a tap).
import { FRAME } from './frame.js';
import * as THREE from 'three';
import { makeBursts } from './fx.js';
import { buildStage } from './stage.js';

const q = new URLSearchParams(location.search);
const W = () => innerWidth, H = () => innerHeight;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W(), H(), false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x07060a); scene.fog = new THREE.Fog(0x07060a, 9, 22);
const camera = new THREE.PerspectiveCamera(50, W() / H(), 0.05, 80);
addEventListener('resize', () => { renderer.setSize(W(), H(), false); camera.aspect = W() / H(); camera.updateProjectionMatrix(); });
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = (k) => k * k * (3 - 2 * k), rnd = (a, b) => a + Math.random() * (b - a);
const { spot, fill, fill2, beam, pool, motes, mp, sign, crowd, dog, head, neck, tail, bow } = await buildStage(scene);

// ---------- UI ----------
const st = document.createElement('style');
st.textContent = `.su{position:fixed;z-index:10;pointer-events:none;font-family:system-ui,-apple-system,sans-serif}
.su-sub{left:6vw;right:16vw;bottom:24vh;text-align:center;font:900 6.2vw/1.18 system-ui,sans-serif;color:#fff;text-shadow:0 0 .6vw #000,0 .3vw 0 #000,0 -.2vw 0 #000,.2vw 0 0 #000,-.2vw 0 0 #000;opacity:0;transition:opacity .15s}
.su-sub.on{opacity:1}.su-sub i{font-style:normal;color:#ffe27a}
.su-title{left:0;right:0;top:12vh;text-align:center;color:#fff;opacity:0;transform:scale(.8);transition:all .5s cubic-bezier(.3,1.6,.5,1)}
.su-title.on{opacity:1;transform:none}.su-title b{display:block;font:900 12vw/1 system-ui,sans-serif;color:#ff7ac8;text-shadow:0 0 3vw #ff3aa8}.su-title span{font:700 5vw/1.6 system-ui,sans-serif}
.su-tag{left:6vw;top:7vh;background:#fff;color:#111;font:800 4vw/1 system-ui,sans-serif;padding:1.6vw 3vw;border-radius:2vw;transform:rotate(-3deg);opacity:0;transition:opacity .3s}.su-tag.on{opacity:1}
.su-rim{left:50%;top:40vh;transform:translate(-50%,-50%) scale(.3) rotate(-8deg);font:900 9vw/1 system-ui,sans-serif;color:#ffe27a;text-shadow:0 .5vw 0 #000;opacity:0;transition:all .25s cubic-bezier(.3,1.9,.5,1)}.su-rim.on{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-8deg)}
.su-end{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(0,0,0,.6);color:#fff;opacity:0;transition:opacity .6s;text-align:center}.su-end.on{opacity:1}
.su-end b{font:900 9vw/1.1 system-ui,sans-serif}.su-end span{margin-top:3vw;font:900 6vw/1 system-ui,sans-serif;background:#d4202c;padding:3vw 6vw;border-radius:99px}
.su-start{inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);color:#fff;font:800 6vw system-ui,sans-serif;pointer-events:auto;cursor:pointer}`.replace(/(\d*\.?\d+)v([wh])\b/g, 'calc($1 * var(--v$2, 1v$2))');
document.head.append(st);
const div = (cls, html = '') => { const d = document.createElement('div'); d.className = 'su ' + cls; d.innerHTML = html; document.body.append(d); return d; };
const sub = div('su-sub'), title = div('su-title', '<b>COMEDY NIGHT</b><span>Biscuit the Husky</span>'), tag = div('su-tag', 'Tonight: AI advice for CEOs'), rim = div('su-rim', 'ba-dum-tss!'), end = div('su-end', '<b>Biscuit, everybody!</b><span>waveshops.com</span>');

// ---------- sound: rimshot, applause, room tone ----------
let ac = null, out = null, noise = null;
const audioInit = () => { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); out = ac.createGain(); out.gain.value = 0.8; out.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ac.resume(); };
const hit = (t, v, a, d, type, f, qv = 1) => { if (!ac) return; const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = qv;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + a + d + 0.05); };
const tom = (t, f, v) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.5, t + 0.25); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.35); };
const rimshot = () => { if (!ac) return; const t = ac.currentTime + 0.02; tom(t, 220, 0.5); hit(t, 0.35, 0.002, 0.12, 'bandpass', 1800); tom(t + 0.16, 160, 0.5); hit(t + 0.16, 0.35, 0.002, 0.12, 'bandpass', 1600); hit(t + 0.36, 0.3, 0.003, 1.4, 'highpass', 6000); };
const applause = (dur = 2.4, v = 0.12) => { if (!ac) return; const t0 = ac.currentTime; for (let i = 0; i < dur * 90; i++) { const t = t0 + Math.random() * dur, fade = 1 - (t - t0) / dur; hit(t, v * (0.4 + 0.6 * fade) * rnd(0.5, 1), 0.002, rnd(0.02, 0.05), 'bandpass', rnd(900, 2600), 1.2); } hit(t0, v * 0.6, 0.2, dur, 'bandpass', 1400, 0.4); };

// ---------- the set ----------
const SET = [
  ['Hi everybody, I\'m Biscuit.', 'Yes, a dog doing comedy.', 'Relax, I\'m house-trained. Mostly.', 0],
  ['So, Jensen Huang. Runs NVIDIA.', 'He makes the chips that power every AI on the planet.', 'And every morning he asks that AI: what should I wear today?', 'And the AI says: Jensen. The leather jacket. It is always the leather jacket.', 1],
  ['Before every big decision, he asks his AI for the facts.', 'Should we build a bigger chip? Yes.', 'Should we build an even bigger chip? Yes.', 'Should I take a day off? Error. Question not found.', 1],
  ['His AI reads him the news every morning.', 'Good news, Jensen. NVIDIA stock is up.', 'Why? Because everybody is buying AI.', 'Who makes the AI chips? You do.', 'That is not news, buddy. That is a mirror.', 1],
  ['He asked his AI: what is the most important fact I need today?', 'It said: your GPUs are sold out.', 'He said: I MAKE the GPUs!', 'It said: then you should probably know they are sold out.', 1],
  ['He asked AI to cater a company party.', 'It ordered ten thousand chips.', 'Potato chips.', 'Honestly? Best party they ever had.', 1],
  ['I asked an AI for advice once.', 'It said: Biscuit, stop chasing your tail.', 'Jensen asked the same AI. It said: buy more tails. Demand is through the roof.', 1],
  ['But I get it, Jensen. I make decisions without AI.', 'Treat? Yes. Walk? Yes. Bath?', 'Let me check with my AI and get back to you.', 1],
  ['You have been a great crowd. I\'m Biscuit!', 'Tip your waiter, and give your human a treat.', 0],
];
const voiceOn = q.get('voice') !== '0' && 'speechSynthesis' in window;
let voice = null; const pickVoice = () => { const vs = speechSynthesis.getVoices(); voice = vs.find((v) => /en-US/.test(v.lang) && /Samantha|Aaron|Google US|Alex|Fred/i.test(v.name)) || vs.find((v) => /^en/.test(v.lang)) || null; };
if (voiceOn) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
let talking = false, punch = 0, cheer = 0;
const speak = (text) => new Promise((res) => {
  const words = text.split(' '); sub.innerHTML = words.map((w, i) => `<span data-i="${i}">${w}</span>`).join(' '); sub.classList.add('on'); talking = true;
  const done = () => { talking = false; res(); }, est = 0.45 + words.length * 0.33;
  if (!voiceOn) { let i = 0; const tm = setInterval(() => { sub.querySelectorAll('span').forEach((s) => { s.style.color = +s.dataset.i === i ? '#ffe27a' : ''; }); if (++i > words.length) clearInterval(tm); }, est * 1000 / words.length); return setTimeout(done, est * 1000); }
  const u = new SpeechSynthesisUtterance(text.replace(/MAKE/g, 'make')); if (voice) u.voice = voice; u.rate = 1.04; u.pitch = 1.35;
  let ci = 0; const starts = []; words.reduce((p, w) => { starts.push(p); return p + w.length + 1; }, 0);
  u.onboundary = (e) => { while (ci + 1 < starts.length && starts[ci + 1] <= e.charIndex) ci++; sub.querySelectorAll('span').forEach((s) => { s.style.color = +s.dataset.i === ci ? '#ffe27a' : ''; }); };
  let fin = false; const f = () => { if (!fin) { fin = true; done(); } }; u.onend = f; u.onerror = f; setTimeout(f, (est * 2 + 3) * 1000); speechSynthesis.speak(u);
});

// camera shots
let shotFn = null, shotT = 0, shotDur = 1;
const shot = (fn, dur = 6) => { shotFn = fn; shotT = 0; shotDur = dur; };
const look = V(0, 0, 0);
const SHOTS = {
  wide: (k) => [V(0.3 - 0.6 * k, 2.4 - 0.2 * k, 9.5 - 1.2 * k), V(0, 1.4, -1.6), 46],
  medium: (k) => [V(0.55 - 0.25 * k, 1.45, 2.6 - 0.4 * k), V(0, 1.2, -1.1), 46],
  close: (k) => [V(0.2, 1.35, 1.25 - 0.25 * k), V(0, 1.2, -1.1), 42],
  side: (k) => [V(-2.6 + 0.4 * k, 1.5, 0.9), V(0, 1.15, -1.1), 46],
  crowd: (k) => [V(0.8 - 1.6 * k, 1.9, -0.4), V(0, 1.1, 4.5), 55],
  over: (k) => [V(-0.4 + 0.3 * k, 1.25, 4.2 - 0.3 * k), V(0, 1.2, -1.1), 34],
};
shot(SHOTS.wide, 8);

let lights = 0, T = 0;
async function run() {
  shot(SHOTS.wide, 9); await wait(0.6); lights = 1; applause(3.2, 0.14); cheer = 3; title.classList.add('on'); await wait(2.6); title.classList.remove('on'); tag.classList.add('on');
  const cams = ['medium', 'side', 'over', 'medium', 'side', 'over', 'medium', 'side'];
  for (let j = 0; j < SET.length; j++) {
    const lines = SET[j].slice(0, -1), isJoke = SET[j][SET[j].length - 1];
    for (let i = 0; i < lines.length; i++) {
      const last = i === lines.length - 1;
      if (i === 0) shot(SHOTS[j === 0 ? 'medium' : cams[j % cams.length]], 9); else if (last && isJoke) shot(SHOTS.close, 4);
      await speak(lines[i]); await wait(last ? 0.15 : 0.12);
    }
    sub.classList.remove('on');
    if (isJoke) { punch = 1; rimshot(); rim.classList.add('on'); await wait(0.5); shot(SHOTS[j % 2 ? 'crowd' : 'wide'], 3); applause(2.2, 0.12); cheer = 2.2; await wait(0.9); rim.classList.remove('on'); await wait(1.2); }
    else await wait(0.4);
    if (j === 1) tag.classList.remove('on');
  }
  shot(SHOTS.wide, 6); applause(4, 0.16); cheer = 4; fx.confetti(V(0, 3.2, -0.6)); fx.confetti(V(-1.5, 3, -0.4)); fx.confetti(V(1.5, 3, -0.4)); await wait(1.4); end.classList.add('on');
}
const fx = makeBursts(scene);

const start = () => { audioInit(); run(); };
if (q.has('auto')) start(); else { const s = div('su-start', 'Tap to start the show'); s.onclick = () => { s.remove(); start(); }; }

// ---------- loop ----------
const clock = new THREE.Clock(), tmp = V(0, 0, 0);
renderer.setAnimationLoop(() => {
  const dt = Math.min(0.05, clock.getDelta()); T += dt;
  shotT += dt; const [p, l, fov] = shotFn(ease(clamp(shotT / shotDur, 0, 1)));
  camera.position.copy(p).add(tmp.set(Math.sin(T * 0.7) * 0.02, Math.sin(T * 0.9) * 0.015, 0)); look.copy(l); camera.lookAt(look); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  const L = (lights += 0) ? clamp(spot.intensity / 260 + dt * 0.8, 0, 1) : 0;
  spot.intensity = 260 * L; fill.intensity = fill2.intensity = 6 * L; beam.material.opacity = 0.07 * L; pool.material.opacity = 0.55 * L; motes.material.opacity = 0.6 * L;
  for (let i = 0; i < mp.length; i += 3) { mp[i + 1] += dt * 0.05; if (mp[i + 1] > 5) mp[i + 1] = 0.7; mp[i] += Math.sin(T + i) * dt * 0.02; } motes.geometry.attributes.position.needsUpdate = true;
  sign.material.opacity = 0.85 + 0.15 * Math.sin(T * 23) * (Math.sin(T * 0.7) > 0.95 ? 1 : 0.1);
  cheer = Math.max(0, cheer - dt); punch = Math.max(0, punch - dt * 2);
  for (const C of crowd) { const on = cheer > 0 ? 1 : 0; C.k += (on - C.k) * Math.min(1, dt * 6);
    C.head.position.y = 1.3 + Math.abs(Math.sin(T * 9 + C.ph)) * 0.05 * C.k; C.head.rotation.z = Math.sin(T * 0.5 + C.ph) * 0.08;
    C.hands.forEach((hn, i) => { const clap = Math.sin(T * 16 + C.ph) * 0.5 + 0.5; hn.position.set((i ? 1 : -1) * (0.04 + 0.08 * clap * C.k + 0.08 * (1 - C.k)), 0.95 + 0.35 * C.k, -0.2 - 0.05 * C.k); }); }
  if (dog) { dog.mixer.update(dt);
    if (head) { head.rotation.x += talking ? Math.sin(T * 14) * 0.12 + 0.05 : 0; head.rotation.z += talking ? Math.sin(T * 3.1) * 0.12 : punch * 0.3; }
    if (tail) tail.rotation.y += Math.sin(T * (cheer > 0 ? 18 : 6)) * (cheer > 0 ? 0.6 : 0.25);
    dog.root.position.y = 0.6 + (cheer > 0 ? Math.abs(Math.sin(T * 8)) * 0.05 : 0);
    if (neck && bow) { dog.model.updateMatrixWorld(true); neck.getWorldPosition(bow.position); bow.position.z += 0.12; bow.position.y -= 0.08; } }
  fx.tick(dt);
  renderer.render(scene, camera);
});
if (FRAME) document.body.style.background = '#000';

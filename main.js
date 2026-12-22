import * as THREE from 'three';
import * as A from './art.js';
import * as B from './art2.js';
import * as C from './art3.js';
import { makeMap, route } from './map.js';
import { scenery } from './scenery.js';
import { THEMES } from './themes.js';
import * as snd from './audio.js';
import { U, DIST, setTheme, tex, cutout, shade, sky, wall, sprite } from './tiles.js';
import { LEVELS, MOTION } from './level.js';
import { DT, H, newState, step, moverPos, foePos, foeAlive, looseY } from './sim.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* ---------- Bühne ---------- */
const stage = $('stage'), renderer = new THREE.WebGLRenderer({ canvas: stage, antialias: true, powerPreference: 'high-performance' });
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 1, 160);
const plane = new THREE.PlaneGeometry(1, 1), box = new THREE.BoxGeometry(1, 1, 1);
let zoom = 1, halfW = 11, slow = 0, seen = 0, dpr = Math.min(devicePixelRatio, 2), size = '', far = 1;
// Gemessen wird die Leinwand selbst, in jedem Bild: iPhones melden beim Drehen (vor allem als Home-Bildschirm-App) kurz noch die alten Fenstermaße
function fit() {
  const w = stage.clientWidth || innerWidth, h = stage.clientHeight || innerHeight, now = `${w}x${h}x${dpr}`; if (now === size) return; size = now;
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  zoom = clamp(16.5 / (13 * w / h), .94, 1.75); halfW = 6.5 * zoom * w / h; far = zoom;
}
fit();
// Kein Hineinzoomen durch zwei Finger oder Doppeltippen
for (const n of ['gesturestart', 'dblclick']) addEventListener(n, e => e.preventDefault(), { passive: false });

const add = (mat, w, h, x, y, z, order = z) => { const m = new THREE.Mesh(plane, mat); m.scale.set(w, h, 1); m.position.set(x, y + h / 2, z); m.renderOrder = order; (root || scene).add(m); return m; };
const texOf = new Map();
function piece(pen, x, y, z, o = {}) {           // Fliesenbild mit Schatten, x = Mitte, y = Unterkante
  const s = o.s || 1; if (!texOf.has(pen)) texOf.set(pen, tex(pen.cv)); const t = texOf.get(pen);
  if (o.shadow !== 0) add(shade(t, o.shadow ?? .3), pen.w * s, pen.h * s, x + .22 * s, y - .16 * s, z - .1, z - .1);
  return add(cutout(t, pen.w * s, pen.h * s, { ts: 1, ...o }), pen.w * s, pen.h * s, x, y, z);
}

const backdrop = new THREE.Mesh(plane, sky()); backdrop.scale.set(460, 130, 1); backdrop.position.set(0, 5, -62); backdrop.renderOrder = -100; scene.add(backdrop);
const live = [];                                 // bewegte Kulissen: f(t, camX)

/* ---------- Level aufbauen ---------- */
let root = null, L = LEVELS[0], T = THEMES.lisboa, beams = [];
function clear() {
  if (root) { scene.remove(root); const seen = new Set(); root.traverse(o => { if (o.geometry && o.geometry !== plane && o.geometry !== box) o.geometry.dispose(); const u = o.material?.uniforms; if (!u) return; for (const k of ['map', 'pat', 'border']) if (u[k]) seen.add(u[k].value); o.material.dispose(); }); for (const t of seen) t.dispose(); }
  texOf.clear(); live.length = 0; beams = []; root = new THREE.Group(); scene.add(root);
}
const edge = id => id === 'lisboa' ? A.pattern(4) : id in OLD ? B.border2(OLD[id]) : C.border3(['sintra', 'milfontes', 'caldas', 'barcelos'].indexOf(id)), OLD = { porto: 0, alentejo: 1, algarve: 2 };
const SPRING = { lisboa: (w, h) => A.laundryLine(w), porto: (w, h) => B.awning(w, h), alentejo: (w, h) => B.hay(w, h), algarve: (w, h) => B.umbrella(w, h), sintra: C.cushion, milfontes: C.net, caldas: C.mushroom, barcelos: C.bigDrum };
const groundAt = (x, y) => { let g = -99; for (const [a, b, top] of L.blocks) if (x > a && x < b && top <= y) g = Math.max(g, top); return g; };

const motif = {};
function build(id, load) {
  clear(); L = LEVELS.find(l => l.id === id); T = THEMES[id]; setTheme(T, T.mode > 3 ? motif[id] ??= tex(C.motifs(id).cv) : null); const R = T.ramps, S = () => state;
  const band = (t, uw, x0, x1, topY, z, s, haze, ts, sway, o = {}) => { const w = x1 - x0, m = cutout(t, uw * s, 8 * s, { ts, haze, ...o }), geo = new THREE.PlaneGeometry(1, 1), n = w / (uw * s), uv = geo.attributes.uv; for (let i = 0; i < 4; i++) uv.setX(i, uv.getX(i) * n); const e = new THREE.Mesh(geo, m); e.scale.set(w, 8 * s, 1); e.position.set((x0 + x1) / 2, topY - 4 * s, z); e.renderOrder = z; root.add(e); if (sway) live.push(t => { const a = calm ? t * .15 : t; m.uniforms.off.value.x = Math.sin(a * .55 + z) * .05 * sway + a * .006 * sway; e.position.y = topY - 4 * s + Math.sin(a * .9 + z * 2) * .12; }); };
  const beam = (x, y) => {
    const g = document.createElement('canvas'); g.width = 512; g.height = 128; const c = g.getContext('2d'), q = c.createLinearGradient(0, 0, 512, 0); q.addColorStop(0, 'rgba(255,214,90,.95)'); q.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = q; c.filter = 'blur(5px)'; c.beginPath(); c.moveTo(0, 60); c.lineTo(512, 6); c.lineTo(512, 122); c.lineTo(0, 68); c.fill();
    const geo = new THREE.PlaneGeometry(1, 1), t = tex(g); geo.translate(.5, 0, 0); beams = [0, 1].map(() => { const m = new THREE.Mesh(geo, sprite(t)); m.position.set(x, y, -3.1); m.renderOrder = -3.2; m.material.uniforms.tint.value.w = 0; root.add(m); return m; });
  };
  const jobs = scenery(id, { piece, live, band, beam, tex, calm, T, L });
  jobs.push(() => {                              // begehbare Mauern
    const pats = { lisboa: [0, 1, 3].map(k => A.pattern(k)), porto: [0, 1].map(k => B.pattern2(k)), alentejo: [2, 3].map(k => B.pattern2(k)), algarve: [4, 5].map(k => B.pattern2(k)), sintra: [0, 1].map(C.pattern3), milfontes: [2, 3].map(C.pattern3), caldas: [4, 5].map(C.pattern3), barcelos: [6, 7].map(C.pattern3) }[id].map(p => tex(p.cv, 2));
    const border = tex(edge(id).cv, 2);
    const look = { porto: [{}, { ramp: R.wine }], alentejo: [{ ramp: R.cobalt }, { ramp: R.cobalt }], algarve: [{}, { ramp: R.cliff }], sintra: [{}, { ramp: R.pena }], caldas: [{}, { ramp: R.lobster }], barcelos: [{}, { ramp: R.red }] }[id] || [];
    const panelOf = x => L.panels.reduce((a, p, i) => x >= p.x - .1 ? i : a, 0);
    for (const [x0, x1, top] of L.blocks) { const cuts = [x0, ...L.panels.slice(1).map(p => p.x).filter(x => x > x0 && x < x1), x1]; for (let i = 0; i < cuts.length - 1; i++) { const a = cuts[i], b = cuts[i + 1], k = panelOf(a), m = new THREE.Mesh(box, wall(pats[k], border, top, look[k])), h = 12 + top; m.scale.set(b - a, h, 3.6); m.position.set((a + b) / 2, top - h / 2, -1); m.renderOrder = -2; root.add(m); } }
    L.platforms.forEach(([x, y, w, kind], i) => {
      if (kind === 'line') { const g = groundAt(x + w / 2, y), h = id === 'lisboa' ? 2.62 : y - g, p = SPRING[id](w, h), m = piece(p, x + w / 2, y - h, -.25, { shadow: 0, ramp: { porto: R.wine, alentejo: R.wheat, algarve: R.cliff, sintra: R.cobalt, milfontes: R.wine, caldas: R.lobster, barcelos: R.red }[id] }); live.push(t => { const u = t - S().spring[i], k = u >= 0 && u < .7 ? Math.sin(u * 22) * Math.exp(-u * 6) * .16 : 0; m.scale.y = p.h * (1 - k); m.position.y = y - h + p.h * (1 - k) / 2; }); return; }
      if (kind === 'rail') { const p = new A.Pen(14, 1.4, 70, 2); p.rect(0, .7, 14, .3, .6, .85); for (let q = .3; q < 14; q += .9) p.rect(q, .55, .35, .5, .35, .7); for (let q = .8; q < 13.8; q += 3.1) p.curve(c => c.arc(q + 1.5, -.5, 1.4, .5, 2.64), .8, .12); p.rim(.05); piece(p, x + w / 2, y - 1.02, -.3, { shadow: 0 }); return; }
      if (kind === 'tree') { const g = groundAt(x + w / 2, y), h = y - (g < -50 ? -4 : g), p = B.cork(w, h, 1); piece(p, x + w / 2, y - h, -.3, { shadow: 0, ramp: R.olive || R.forest, gold: ['#dd9058', '#a04e28'] }); return; }
      if (kind === 'cabbage') { piece(C.cabbage(w), x + w / 2, y - 2.33, -.15, { shadow: 0 }); return; }
      if (kind === 'rock') { const p = B.rockTop(w); piece(p, x + w / 2, y - 2.8, .1, { shadow: 0, ramp: R.cliff }); return; }
      if (kind === 'bridge' && id === 'barcelos') { const h = y - groundAt(x + w / 2, y) + .5; piece(C.stoneBridge(w, h), x + w / 2, y - h + .1, -.6, { shadow: 0, ramp: R.stone }); }
      else if (kind === 'bridge') { const n = w, p = new A.Pen(n, 2.2, 60, 3); for (let q = 0; q < n; q += 1.35) p.line([[q, 2.1], [q + .675, .4], [q + 1.35, 2.1]], .75, .13); p.line([[0, .4], [n, .4]], .8, .16); for (let q = .675; q < n; q += 1.35) p.ell(q, .4, .13, .13, A.yel(1), null, .85, .04); p.rim(.06); piece(p, x + w / 2, y - 2.55, -.6, { shadow: 0, ramp: R.iron }); const r = new A.Pen(n, 1.3, 60, 4); for (let q = .1; q < n; q += .3) r.line([[q, 0], [q, 1.1]], .75, .045); r.line([[0, 1.12], [n, 1.12]], .85, .1); r.rim(.04); piece(r, x + w / 2, y - .02, -1.1, { shadow: 0, ramp: R.iron }); }
      const mat = wall(pats[0], border, y, { ts: .5, onlyBorder: 1, plain: 1, ...look[panelOf(x)] }), m = new THREE.Mesh(box, mat), d = kind === 'bridge' ? 2.2 : 1.7; m.scale.set(w, .5, d); m.position.set(x + w / 2, y - .25, -.15); m.renderOrder = -1; root.add(m);
      if (kind === 'loose') live.push(t => { const o = looseY(S(), i), on = S().loose[i] >= 0; m.position.y = y - .25 + o; m.position.x = x + w / 2 + (on && !o ? Math.sin(t * 70) * .05 : 0); m.rotation.z = o * .03; mat.uniforms.offY.value = o; m.visible = o > -14; });
    });
  }, () => {                                     // bewegte Plattformen: Bild, Versatz von der linken Kante zur Mitte, Höhe der Trittfläche im Bild
    const art = { tram: () => [A.tram(), 2.7, .05], boat: () => [A.boat(), 1.8, 1.02], rabelo: () => [A.rabelo(), 2.5, 1.05, { ramp: R.wine }], balloon: () => [B.balloon(), 1.8, 4.24, { ramp: R.wine }], blade: () => [B.plank(2.8), 1.4, .6], fisher: () => [B.fisher(), 1.9, 1.06, { ramp: R.cliff }],
      sphere: () => [B.plank(2.8), 1.4, .6, { ramp: R.pena }], lantern: () => [C.lantern(), 1.5, 2.4, { ramp: R.pena }], surf: () => [C.surf(3.4), 1.7, .5, { ramp: R.wine }], plane: () => [C.plane(), 2.5, 3.24, { ramp: R.wine }], lily: () => [C.lily(3.4), 1.7, .78], cabin: () => [C.cabin(), 1.4, 2.6, { ramp: R.red }], cart: () => [C.cart(), 2.05, 2.08, { ramp: R.wood }] }, made = {};
    L.movers.forEach((m, i) => { const [p, ox, oy, o] = made[m.kind] ??= art[m.kind](), z = { tram: 0, rabelo: -.4, boat: .3, fisher: .3, balloon: -.1, blade: .1, lantern: -.1, surf: .3, lily: .3, plane: 0, cart: -.1, sphere: .1, cabin: .1 }[m.kind], e = piece(p, 0, 0, z, { shadow: 0, ts: 1, ...o }); live.push(t => { const q = moverPos(L, i, t); e.position.set(q.x + ox, q.y - oy + p.h / 2, z); if (m.kind === 'plane') { const d = moverPos(L, i, t + .05).x - q.x; e.scale.x += ((d < 0 ? -p.w : p.w) - e.scale.x) * .06; } if (!['tram', 'blade', 'sphere', 'cabin', 'cart'].includes(m.kind)) e.rotation.z = Math.sin(t * 1.5 + i) * .02; }); });
  }, () => {                                     // Gegner
    const cob = THEMES.lisboa.base, mk = (pen, ramp, k = .5) => { const t = tex(pen.cv), m = cutout(t, pen.w, pen.h, { ts: 9, flip: 0, ramp }); m.uniforms.lift.value = m.uniforms.foe.value = 1; m.side = THREE.DoubleSide; const e = new THREE.Mesh(plane, m); e.scale.set(pen.w, pen.h, 1); e.renderOrder = k; e.w = pen.w; e.h = pen.h; root.add(e); return e; };
    const dark = ['#fff6ea', '#d8b9a0', '#7a5247', '#3d2526', '#170d12'], plum = ['#fff', '#eab8dc', '#a2448f', '#5b2168', '#230c33'];
    const crab = ['#fff', '#ffc9b0', '#e8553a', '#a3231f', '#3a0b16'], W = THEMES.barcelos.ramps, Q = THEMES.caldas.ramps, G = THEMES.caldas.base;
    const FLY = { gull: [A.gullBody, A.gullWing, cob, 1, 1.5, 9], stork: [B.stork, A.gullWing, cob, 1.25, 1.9, 5], owl: [C.owl, C.owlWing, dark, 1, 1.3, 7], magpie: [C.magpie, C.owlWing, cob, .9, 1.3, 9], wasp: [C.wasp, C.waspWing, dark, 1, 1.2, 34] };
    const WALK = { pig: [B.pig, dark], crab: [B.crab, crab], lizard: [C.lizard, G], snail: [C.snail, Q.clay], monkey: [C.monkey, W.wood] }, LEAP = { octopus: [B.octopus, plum], frog: [C.frog, G] };
    L.foes.forEach((f, i) => {
      const alive = () => foeAlive(S(), i), at = t => foePos(L, i, t), go = MOTION[f.kind];
      if (go === 'fly') { const [body, wing, ramp, sx, wh, hz] = FLY[f.kind], b = mk(body(), ramp), w = mk(wing(), ramp, .6); live.push(t => { const p = at(t), v = alive(); b.visible = w.visible = v; if (!v) return; const u = Math.sin(t * hz + i); b.position.set(p.x, p.y, .1); b.scale.x = b.w * p.dir; w.scale.set(p.dir * sx, wh * u, 1); w.position.set(p.x - .15 * p.dir, p.y + .1 + wh * .46 * u, .12); }); }
      else if (go === 'roll') { const dr = f.kind === 'drum', e = mk(dr ? C.drum() : A.barrel(), dr ? W.red : { porto: R.ochre }[id] || cob); live.push(t => { const p = at(t); e.visible = p.live && alive(); if (!e.visible) return; const s = 1.5 * Math.min(1, p.fade); e.scale.set(s, s, 1); e.position.set(p.x, p.y - .02, .1); e.rotation.z = p.x * 1.5; }); }
      else if (go === 'walk') { const [pen, ramp] = WALK[f.kind], e = mk(pen(), ramp), sl = f.kind === 'snail'; live.push(t => { const p = at(t); e.visible = alive(); const h = sl ? 0 : Math.abs(Math.sin(t * 9 + i)) * .08; e.position.set(p.x, f.y - .55 + e.h / 2 + h, .1); e.scale.x = e.w * p.dir * (sl ? 1 + .07 * Math.sin(t * 5) : 1); e.rotation.z = sl ? 0 : Math.sin(t * 9 + i) * .05; }); }
      else if (LEAP[f.kind]) { const [pen, ramp] = LEAP[f.kind], e = mk(pen(), ramp); live.push(t => { const p = at(t); e.visible = alive(); e.position.set(p.x, p.y, .1); e.scale.set(e.w * (1 - .12 * Math.abs(p.dir)), e.h * (1 + .14 * Math.abs(p.dir)), 1); e.rotation.z = Math.sin(t * 5) * .12; }); }
      else { const e = mk(A.sardine(), cob); live.push(t => { const p = at(t); e.visible = alive(); e.position.set(p.x, p.y, .1); e.rotation.z = p.dir > 0 ? Math.PI : 0; if (Math.abs(p.dir) < .25) e.rotation.z = Math.PI * (p.dir + .25) * 2; }); }
    });
  }, () => {                                     // Fundstücke
    const nm = sprite(tex((B.TREATS[id] || A.nata)())), glow = halo(); L.treats.forEach(([x, y], i) => { const e = new THREE.Mesh(plane, nm); e.renderOrder = .3; root.add(e); live.push(t => { e.visible = !S().natas[i] && Math.abs(x - U.uCam.value.x) < halfW + 4; if (e.visible) { e.position.set(x, y + Math.sin(t * 2.6 + x) * .09, .05); e.scale.set(.82, .82 + Math.sin(t * 2.6 + x) * .03, 1); } }); });
    L.relics.forEach(([x, y], i) => { const g = new THREE.Mesh(plane, glow), e = new THREE.Mesh(plane, sprite(tex(A.relic(i, id)))); g.scale.set(4.4, 4.4, 1); g.position.set(x, y, -.1); g.renderOrder = .29; e.renderOrder = .31; root.add(g, e); live.push(t => { g.visible = e.visible = !S().relics[i]; e.position.set(x, y + Math.sin(t * 2) * .12, .05); e.rotation.y = Math.sin(t * 1.3) * .8; e.scale.set(1.35, 1.35, 1); g.rotation.z = t * .3; }); });
  });
  let k = 0; const mine = root, next = () => { if (root !== mine) return; jobs[k++](); load(k / jobs.length); if (k < jobs.length) setTimeout(next, 0); }; setTimeout(next, 0);
}

function halo() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 8, 64, 64, 64); q.addColorStop(0, 'rgba(255,214,90,.75)'); q.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return sprite(tex(c)); }

/* ---------- Der Galo ---------- */
const gc = Object.assign(document.createElement('canvas'), { width: 320, height: 320 }), gx = gc.getContext('2d'), gt = tex(gc); 
const hero = new THREE.Mesh(plane, sprite(gt)); hero.renderOrder = 1; scene.add(hero);
const blob = new THREE.Mesh(plane, sprite((() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(8,16,60,.6)'); q.addColorStop(1, 'rgba(8,16,60,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return tex(c); })())); blob.rotation.x = -Math.PI / 2; blob.renderOrder = -1; scene.add(blob);
const pose = { phase: 0, run: 0, lean: 0, squash: 1, tail: 0, wing: 0, beak: 0, blink: false, air: false, t: 0 };
function animate(s, x, y, dt, t) {
  const sp = Math.abs(s.vx) / 8.6; pose.t = t; pose.air = !s.ground; pose.run += (Math.min(1, sp) - pose.run) * Math.min(1, dt * 14); pose.phase += Math.abs(s.vx) * dt * 2.1;
  pose.lean += ((s.ground ? sp * .13 : clamp(-s.vy * .012, -.2, .16)) - pose.lean) * Math.min(1, dt * 12); pose.tail += (clamp(-s.vy * .02, -.25, .3) - pose.tail) * Math.min(1, dt * 10);
  const flying = !s.ground && (s.gliding || t - flapAt < .28); pose.wing = flying ? -.9 + Math.sin(t * (s.gliding ? 30 : 44)) * .9 : s.ground ? Math.sin(pose.phase * 2) * .12 * pose.run : -.35;
  pose.squash += (1 - pose.squash) * Math.min(1, dt * 11); pose.beak = s.stun > 0 || s.done ? .06 + .05 * Math.sin(t * 20) : 0; pose.blink = t % 3.4 < .12; if (s.done) { pose.wing = -.9 + Math.sin(t * 18) * .6; }
  A.galo(gx, pose); gt.needsUpdate = true;
  hero.position.set(x, y + 1.5 - .3 - .02, .15); hero.scale.set(3 * s.face, 3, 1); hero.material.uniforms.tint.value.w = s.inv > 0 && Math.sin(t * 38) > .3 ? .35 : 1; hero.material.uniforms.glow.value = clamp(s.stun * 3, 0, .7); hero.visible = !s.over;
  let g = -99; for (const [a, b, top] of L.blocks) if (x > a - .2 && x < b + .2 && top <= y + .1) g = Math.max(g, top); for (const [a, q, w, k] of L.platforms) if (k !== 'line' && x > a && x < a + w && q <= y + .1) g = Math.max(g, q);
  blob.visible = g > -50 && !s.over; blob.position.set(x, g + .03, .1); const k = clamp(1.5 - (y - g) * .16, .4, 1.5); blob.scale.set(k, k * .8, 1);
}

/* ---------- Scherben ---------- */
const MAX = 220, shards = new THREE.InstancedMesh(plane, new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying vec3 vC; void main(){ vC=instanceColor; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); }' }), MAX), bits = Array.from({ length: MAX }, () => ({ life: 0 })), dummy = new THREE.Object3D(); let bi = 0;
shards.frustumCulled = false; shards.renderOrder = 2; const COL = { blue: [[.96, .97, .96], [.27, .45, .79], [.07, .2, .56]], gold: [[1, .84, .36], [1, .95, .8], [.93, .62, .12]], red: [[.85, .17, .12], [1, .82, .25], [1, 1, 1]], sea: [[.96, .97, 1], [.7, .8, .93], [.27, .45, .79]] }, tmpC = new THREE.Color();
for (let i = 0; i < MAX; i++) shards.setColorAt(i, tmpC); scene.add(shards);
function burst(x, y, n, pal, pow = 8, size = .24) { if (calm) n >>= 1; for (let i = 0; i < n; i++) { const b = bits[bi], a = Math.random() * 6.3, v = pow * (.3 + Math.random()), c = COL[pal][i % 3]; Object.assign(b, { x, y, z: .3 + Math.random() * .4, vx: Math.cos(a) * v, vy: Math.sin(a) * v + pow * .5, r: a, vr: Math.random() * 14 - 7, life: .5 + Math.random() * .5, s: size * (.5 + Math.random()) }); tmpC.setRGB(...c, THREE.LinearSRGBColorSpace); shards.setColorAt(bi, tmpC); bi = (bi + 1) % MAX; } shards.instanceColor.needsUpdate = true; }
function updateBits(dt) { bits.forEach((b, i) => { if (b.life > 0) { b.life -= dt; b.vy -= 30 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; } const s = b.life > 0 ? b.s * Math.min(1, b.life * 4) : 0; dummy.position.set(b.x || 0, b.y || 0, b.z || 0); dummy.rotation.set(b.r, b.r * .7, b.r); dummy.scale.set(s, s, s); dummy.updateMatrix(); shards.setMatrixAt(i, dummy.matrix); }); shards.instanceMatrix.needsUpdate = true; }

/* ---------- Eingabe ---------- */
const keys = {}, touch = { left: 0, right: 0, jump: 0 }; const MAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump' };
addEventListener('keydown', e => { const k = MAP[e.code]; if (k && !(e.target.closest?.('button') && e.code === 'Space')) { keys[k] = 1; e.preventDefault(); } if (e.repeat) return; if (e.code === 'KeyM') toggleSound(); if (e.code === 'Escape' || e.code === 'KeyP') pause(); if (mode === 'map' && !tale) { if (k === 'right' || e.code === 'ArrowUp') pick(Math.min(lv + 1, open() - 1)); if (k === 'left' || e.code === 'ArrowDown') pick(Math.max(lv - 1, 0)); } if (mode !== 'play' && mode !== 'load' && (e.code === 'Enter' || e.code === 'Space') && !e.target.closest?.('button')) $('go').click(); });
addEventListener('keyup', e => { const k = MAP[e.code]; if (k) keys[k] = 0; }); addEventListener('blur', () => { grab.clear(); for (const k in keys) keys[k] = 0; if (mode === 'play') pause(); });
document.querySelectorAll('#pad [data-k]').forEach(b => { const k = b.dataset.k, set = v => e => { e.preventDefault(); touch[k] = v; b.classList.toggle('on', !!v); if (v) try { b.setPointerCapture(e.pointerId); } catch { /* egal */ } }; b.addEventListener('pointerdown', set(1)); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, set(0)); b.addEventListener('contextmenu', e => e.preventDefault()); });
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') document.body.classList.add('touch'); }); if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
function input() { const p = navigator.getGamepads?.()?.[0], x = p?.axes[0] || 0; return { left: keys.left || touch.left || x < -.35 || p?.buttons[14]?.pressed, right: keys.right || touch.right || x > .35 || p?.buttons[15]?.pressed, jump: keys.jump || touch.jump || p?.buttons[0]?.pressed }; }

/* ---------- Spielablauf ---------- */
let lv = 0, state = newState(0), loaded = false, mode = 'load', tale = false, prev = { x: state.x, y: state.y }, acc = 0, clock = 0, last = 0, flapAt = -9, front = -34, shake = 0, runTime = 0, goalAt = -1; const cam = { x: 2, y: 5 };
const hud = () => { $('natas').textContent = state.natas.reduce((a, b) => a + b, 0); document.querySelectorAll('#hearts i').forEach((e, i) => e.classList.toggle('lost', i >= state.hearts)); document.querySelectorAll('.relics i').forEach(e => e.classList.toggle('got', !!state.relics[+e.dataset.i])); };
const store = (() => { try { return JSON.parse(localStorage.getItem('galo-azulejos')) || {}; } catch { return {}; } })();
document.querySelectorAll('.relics').forEach(r => { for (let i = 0; i < 4; i++) { const e = document.createElement('i'); e.dataset.i = i; r.append(e); } });
// Die Tafel übernimmt Rahmen, Farben und Fundstücke der gewählten Region
const looks = {};
function dress(id) {
  const H = THEMES[id], k = looks[id] ??= (() => {
    const P = { lisboa: [A.pattern(4), A.pattern(0)], porto: [B.border2(0), B.pattern2(0), H.ramps.wine], alentejo: [B.border2(1), B.pattern2(3), H.ramps.cobalt], algarve: [B.border2(2), B.pattern2(4), H.ramps.cliff] }[id] || [edge(id), C.pattern3({ sintra: 0, milfontes: 2, caldas: 4, barcelos: 6 }[id])];
    return { frame: `url(${A.frame(P[0], P[1], P[2] || H.base, H.gold[0])})`, treat: (B.TREATS[id] || A.nata)().toDataURL(), relics: [0, 1, 2, 3].map(i => `url(${A.relic(i, id).toDataURL()})`) };
  })(), css = document.documentElement.style;
  $('card').style.setProperty('--frame', k.frame); css.setProperty('--ink', H.ui[0]); css.setProperty('--cobalt', H.ui[1]); document.querySelectorAll('.relics i').forEach(e => { e.style.backgroundImage = k.relics[+e.dataset.i]; }); $('nataIcon').src = k.treat; $('nataIcon').alt = LEVELS[lv].treat; $('total').textContent = LEVELS[lv].treats.length;
}
const badge = { lisboa: () => [A.tram(), THEMES.lisboa.base], sintra: () => [C.pena(), THEMES.sintra.ramps.pena], milfontes: () => [C.nest(3), THEMES.milfontes.ramps.cliff], algarve: () => [B.arches(9), THEMES.algarve.ramps.cliff], alentejo: () => [B.cork(4.6, 5.2), THEMES.alentejo.ramps.olive, '#c87542'], caldas: () => [C.frogKing(), THEMES.caldas.ramps.aqua], porto: () => [A.rabelo(), THEMES.porto.ramps.wine], barcelos: () => [C.coach(), THEMES.barcelos.ramps.red] };
function stamp(l) {                               // Bildkachel eines Ortes
  const c = Object.assign(document.createElement('canvas'), { width: 192, height: 192 }), g = c.getContext('2d'), [pen, ramp, au] = badge[l.id](), H = THEMES[l.id], big = A.colorize(pen.cv, 400, ramp, au || H.gold[0]), q = Math.min(164 / pen.w, 164 / pen.h);
  g.fillStyle = H.sky[1]; g.fillRect(0, 0, 192, 192); g.fillStyle = H.sky[2]; g.globalAlpha = .55; g.fillRect(0, 0, 192, 68); g.globalAlpha = 1; g.drawImage(big, 96 - pen.w * q / 2, 182 - pen.h * q, pen.w * q, pen.h * q); g.strokeStyle = 'rgba(70,75,85,.4)'; g.lineWidth = 2; for (const v of [64, 128]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 192); g.moveTo(0, v); g.lineTo(192, v); g.stroke(); } return c;
}

/* ---------- Oberwelt ---------- */
const N = LEVELS.length, all = location.hash === '#alle' || location.hash === '#test';
const open = () => { if (all) return N; let k = 0; while (k < N && store[LEVELS[k].id]) k++; return Math.min(k + 1, N); }, done = () => LEVELS.every(l => store[l.id]);
let world = null, landed = false, walk = 0, fresh = 0; const walker = { x: 0, y: 0, vx: 0, vy: 0, ground: true, gliding: false, stun: 0, inv: 0, done: false, over: false, face: 1 };
const nodes = LEVELS.map((l, i) => { const b = document.createElement('button'), n = document.createElement('span'), m = document.createElement('small'); b.type = 'button'; b.id = 'ort-' + l.id; n.textContent = l.short || l.name; b.append(n, m); b.addEventListener('click', () => { b.blur(); if (i === lv && i < open() && !tale) return select(i); pick(i); }); $('nodes').append(b); return b; });
function marks() { const k = open(); LEVELS.forEach((l, i) => { const b = nodes[i], r = store[l.id], on = i < k; b.dataset.state = on ? r ? 'done' : 'open' : 'locked'; b.toggleAttribute('aria-current', i === lv); b.lastChild.textContent = !on ? '' : r ? `${r.r}/4` : 'neu'; b.setAttribute('aria-label', `${l.name}, ${on ? r ? `geschafft, ${r.r} von 4 Meisterkacheln` : 'offen' : 'noch gesperrt'}`); }); }
// Ort auf der Karte wählen, der Galo läuft hin
function pick(i) {
  lv = i; tale = false; const l = LEVELS[i], k = open(), r = store[l.id], on = i < k; dress(l.id); marks(); document.querySelectorAll('.relics i').forEach(e => e.classList.toggle('got', +e.dataset.i < (r?.r || 0)));
  card(`Ort ${i + 1} von ${N}`, on ? l.name : 'Noch unbemalt', on ? `${l.style}.${r ? ` Bisher ${r.r} von 4 Meisterkacheln und ${r.n} von ${l.treats.length} ${l.treat}.` : ''}` : `Hier geht es weiter, sobald ${LEVELS[k - 1].name} geschafft ist.`, 'Loslaufen', r ? 'Geschichte lesen' : '');
  $('go').disabled = !on; if (!landed) lookAt(i);
}
function toMap(i = lv) {
  mode = 'map'; snd.stop(); clear(); L = LEVELS[0]; setTheme(THEMES.lisboa);
  if (!world) { world = makeMap(LEVELS.map(stamp)); walk = Math.min(i, open() - 1); } landed = true;
  scene.add(world.root); backdrop.visible = false; hero.renderOrder = 1; far = 0; size = ''; world.show(open(), done()); pick(i);
}
function intro() { tale = true; card('', 'O Galo e os Azulejos', 'In Barcelos wartet die Braut, aber der Galo steckt in Lissabon fest. Und unterwegs ist ganz Portugal noch unbemalt! Lauf mit ihm nach Hause, Ort für Ort, dann malen sich die Fliesen neu.', 'Auf die Reise'); document.body.classList.add('intro'); }
function leaveMap() { if (world) scene.remove(world.root); backdrop.visible = true; size = ''; fit(); }
function story(i = lv) {                          // Geschichte des Ortes, mit Quellen
  tale = true; const l = LEVELS[i], [t, text, src] = l.story; card(`Azulejo-Geschichte: ${l.name}`, t, text, mode === 'win' ? 'Zur Karte' : 'Zurück zur Karte', ''); $('go').disabled = false;
  const p = document.createElement('small'); p.append('Quellen: '); src.forEach(([n, u], k) => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = n; p.append(k ? ', ' : '', a); }); $('text').append(p); $('card').scrollTop = 0;
}
function drawMap(dt) {
  clock += dt; const k = open(), to = Math.min(lv, k - 1), wait = !world.revealed() && to > walk, d = to - walk, len = i => { const a = LEVELS[i].at, b = LEVELS[Math.min(i + 1, N - 1)].at; return Math.max(3, Math.hypot(a[0] - b[0], a[1] - b[1])); };
  if (d && !wait) { const i = clamp(Math.floor(d > 0 ? walk + 1e-6 : walk - 1e-6), 0, N - 2), v = dt * (6 + Math.abs(d) * 5) / len(i); walk = Math.abs(d) <= v ? to : walk + Math.sign(d) * v; }
  const i = Math.min(Math.floor(walk), N - 1), [x, y] = route(i, walk - i), dx = x - walker.x, moving = d && !wait; walker.vx = moving ? 7 : 0; if (Math.abs(dx) > .002 && moving) walker.face = Math.sign(dx); walker.x = x; walker.y = y;
  animate(walker, x, y, dt, clock); blob.visible = false; hero.position.set(x + (moving ? 0 : 1.5), y + 1.05, .3); hero.scale.set(2.5 * walker.face, 2.5, 1); hero.visible = true;
  // Ausschnitt: view merkt sich Mitte und Maßstab (Pixel je Fliese), die Tafel bleibt frei
  const W = stage.clientWidth, H = stage.clientHeight; if (!tale || !free.w) { const r = $('card').getBoundingClientRect(), wide = W / H > 1.15, top = parseFloat(getComputedStyle($('hud')).marginTop) || 0; free = wide ? { x: r.right, y: 0, w: W - r.right, h: H } : { x: 0, y: top, w: W, h: r.top - top - 10 }; }
  const s = landed ? 1 : 1 - Math.exp(-dt * 7), goal = view.u ? clamp(view.u, whole(), 64) : whole(); landed = false;
  if (!grab.size) { view.x += view.vx * dt; view.y += view.vy * dt; view.vx *= Math.exp(-dt * 5); view.vy *= Math.exp(-dt * 5); }
  view.x = clamp(view.x, -11, 11); view.y = clamp(view.y, -19, 19);
  const e = grab.size ? 1 : s; eye.x += (view.x - eye.x) * e; eye.y += (view.y - eye.y) * e; eye.u += (goal - eye.u) * e; const u = eye.u;
  cam.x = eye.x - (free.x + free.w / 2 - W / 2) / u; cam.y = eye.y + (free.y + free.h / 2 - H / 2) / u;
  const small = 30 / u, big = Math.max(1, 17 / u); world.draw(dt, clock, k, lv, calm, small); hero.scale.set(2.5 * big * walker.face, 2.5 * big, 1); hero.position.set(x + (moving ? 0 : 1.5 * big), y + 1.05 * big, .3);
  camera.position.set(cam.x, cam.y, H / u / (2 * Math.tan(Math.PI / 12))); U.uCam.value.copy(camera.position); U.uTime.value = clock; U.uDusk.value = 0; updateBits(dt); renderer.render(scene, camera);
  $('nodes').classList.toggle('far', u < 21); nodes.forEach((b, i) => { const q = Math.max(2.1, small * (i === lv ? 1.25 : 1)), [X, Y] = spot(i); b.style.transform = `translate(${X.toFixed(1)}px,${(Y + (q / 2 - 1.05) * u).toFixed(1)}px) translate(-50%,0)`; b.style.setProperty('--u', `${(q * u).toFixed(1)}px`); });
}
// Bildschirmort einer Bildkachel, gemessen an ihrer Unterkante im Normalmaß
const spot = i => { const [a, c] = LEVELS[i].at; return [stage.clientWidth / 2 + (a - cam.x) * eye.u, stage.clientHeight / 2 - (c - .25 - cam.y) * eye.u]; };
// Karte mit Finger, Maus oder Trackpad verschieben und zoomen
const view = { x: 0, y: .4, u: 0, vx: 0, vy: 0 }, eye = { x: 0, y: .4, u: 12 }, grab = new Map(); let free = { x: 0, y: 0, w: 0, h: 0 }, moved = 0;
const whole = () => Math.max(5, Math.min(free.w / 23, free.h / 41));
function zoomAt(f, px, py) { const u0 = eye.u, u1 = clamp(u0 * f, whole(), 64), dx = px - (free.x + free.w / 2), dy = py - (free.y + free.h / 2); view.x = eye.x + dx / u0 - dx / u1; view.y = eye.y - dy / u0 + dy / u1; view.u = u1; view.vx = view.vy = 0; }
function wholeMap() { Object.assign(view, { x: 0, y: .4, u: 0, vx: 0, vy: 0 }); }
function lookAt(i) { const [X, Y] = spot(i), m = 50; if (X < free.x + m || X > free.x + free.w - m || Y < free.y + m + 20 || Y > free.y + free.h - m) { [view.x, view.y] = LEVELS[i].at; view.vx = view.vy = 0; } }
{ const n = $('nodes'), mid = () => { const p = [...grab.values()]; return [p.reduce((a, q) => a + q.x, 0) / p.length, p.reduce((a, q) => a + q.y, 0) / p.length, p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0]; };
  n.addEventListener('pointerdown', e => { if (e.button) return; if (!grab.size) moved = 0; grab.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp }); try { n.setPointerCapture(e.pointerId); } catch { /* egal */ } if (grab.size > 1) moved = 99; Object.assign(view, { x: eye.x, y: eye.y, vx: 0, vy: 0 }); });
  n.addEventListener('pointermove', e => { const p = grab.get(e.pointerId); if (!p) return; const [ax, ay, ad] = mid(), dt = Math.max(8, e.timeStamp - p.t) / 1000; p.x = e.clientX; p.y = e.clientY; p.t = e.timeStamp; const [bx, by, bd] = mid(), dx = (bx - ax) / eye.u, dy = (by - ay) / eye.u; moved += Math.hypot(bx - ax, by - ay); if (moved < 7) return; view.x -= dx; view.y += dy; view.vx = view.vx * .6 - dx / dt * .4; view.vy = view.vy * .6 + dy / dt * .4; if (ad && bd) { eye.x = view.x; eye.y = view.y; zoomAt(bd / ad, bx, by); eye.x = view.x; eye.y = view.y; eye.u = view.u; } });
  const end = e => { if (!grab.delete(e.pointerId)) return; if (e.type === 'pointerup' && !grab.size && moved < 7) { let best = 34, hit = -1; nodes.forEach((b, i) => { const [X, Y] = spot(i), d = Math.hypot(e.clientX - X, e.clientY - (Y - 1.15 * eye.u)); if (d < best) { best = d; hit = i; } }); if (hit >= 0) nodes[hit].click(); } };
  n.addEventListener('pointerup', end); n.addEventListener('pointercancel', end);
  n.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey) zoomAt(Math.exp(-e.deltaY * .012), e.clientX, e.clientY); else { view.x += e.deltaX / eye.u; view.y -= e.deltaY / eye.u; view.vx = view.vy = 0; } }, { passive: false });
  const at = f => () => zoomAt(clamp((view.u || whole()) * f, whole(), 64) / eye.u, free.x + free.w / 2, free.y + free.h / 2); $('zin').addEventListener('click', at(1.6)); $('zout').addEventListener('click', at(1 / 1.6)); $('zall').addEventListener('click', wholeMap); }
let bannerT; function banner(i) { $('bname').textContent = L.panels[i].name; $('bsub').textContent = L.panels[i].sub; $('banner').classList.add('show'); clearTimeout(bannerT); bannerT = setTimeout(() => $('banner').classList.remove('show'), 3200); }
function card(kicker, title, text, button, alt = '') { $('alt').textContent = alt; $('alt').hidden = !alt; $('go').disabled = false; $('title').textContent = title; $('text').textContent = text; $('go').textContent = button; $('kick').textContent = kicker; document.body.dataset.mode = mode; document.body.classList.toggle('tale', tale); document.body.classList.remove('intro'); $('go').focus({ preventScroll: true }); }
function play() { mode = 'play'; document.body.dataset.mode = 'play'; $('go').blur(); snd.start(); last = performance.now(); }
function pause() { if (mode !== 'play' || state.done) return; mode = 'pause'; snd.stop(); card('', 'Kurze Pause', 'Der Galo putzt sich die Federn. Es geht genau hier weiter.', 'Weiterlaufen', 'Zur Karte'); }
function begin(panel, keep) { const old = state; state = newState(lv, panel); if (keep) { state.natas = old.natas; state.relics = old.relics; } prev = { x: state.x, y: state.y }; acc = 0; front = Math.min(front, state.x + 6); cam.x = state.x + 3; goalAt = -1; hud(); banner(panel); play(); }
// In einen Ort hineingehen: Wand malen, dann loslaufen
function select(i, saved = null) {
  leaveMap(); lv = i; tale = false; loaded = false; mode = 'load'; snd.stop(); L = LEVELS[i]; state = newState(i); prev = { x: state.x, y: state.y }; acc = 0; goalAt = -1; front = -34; runTime = 0; far = zoom; cam.x = state.x; dress(L.id); marks(); hud();
  card('Fliesen werden gemalt', L.name, `${L.style}.`, 'Loslaufen');
  snd.theme(THEMES[L.id]); $('bar').style.width = 0;
  build(L.id, p => {
    $('bar').style.width = p * 100 + '%'; if (p < 1) return; loaded = true; slow = 0;
    if (saved) { state.natas = saved.natas; state.relics = saved.relics; begin(saved.panel, true); runTime = saved.runTime || 0; state.hearts = saved.hearts; hud(); pause(); } else { front = -20; begin(0, false); }
  });
}
$('go').addEventListener('click', () => { if (mode === 'pause') play(); else if (mode === 'over') begin(state.panel, true); else if (mode === 'win') toMap(fresh); else if (mode === 'map') { if (tale) pick(lv); else if (lv < open()) select(lv); } });
$('alt').addEventListener('click', () => { if (mode === 'map' || mode === 'win') story(); else toMap(lv); });
function toggleSound() { const m = $('snd').getAttribute('aria-pressed') !== 'true'; $('snd').setAttribute('aria-pressed', m); $('snd').setAttribute('aria-label', m ? 'Ton einschalten' : 'Ton ausschalten'); snd.mute(m); }
$('snd').addEventListener('click', () => { toggleSound(); $('snd').blur(); }); $('pause').addEventListener('click', () => { $('pause').blur(); pause(); });

function react(ev) {
  for (const [k, x, y, i] of ev) {
    snd.fx(k);
    if (k === 'jump') { pose.squash = 1.2; burst(x, y, 4, 'blue', 3, .12); } if (k === 'flap') { flapAt = clock; pose.squash = 1.1; burst(x, y + .6, 6, 'red', 4, .13); } if (k === 'land') { pose.squash = .82; burst(x, y, 5, 'blue', 3, .12); } if (k === 'spring') { pose.squash = 1.3; burst(x, y, 8, 'blue', 5, .16); }
    if (k === 'nata') { burst(x, y, 7, 'gold', 5, .15); hud(); } if (k === 'relic') { burst(x, y, 40, 'gold', 11, .26); hud(); } if (k === 'stomp') { burst(x, y, 24, i === 'barrel' ? 'gold' : 'blue', 9); shake = .16; pose.squash = 1.15; }
    if (k === 'hurt') { burst(x, y + .8, 16, 'red', 8, .2); shake = .3; hud(); } if (k === 'splash') { burst(x, -1, 34, 'sea', 12, .26); hud(); } if (k === 'fall' || k === 'back') hud(); if (k === 'crack') burst(x, y - .3, 8, 'blue', 4, .16);
    if (k === 'panel') { banner(x); hud(); } if (k === 'goal') { goalAt = clock; for (const q of [-4, 0, 4]) burst(x + q, y + 6, 26, q ? 'gold' : 'red', 10, .3); }
    if (k === 'over') { hud(); mode = 'over'; card('', 'In Scherben', `Macht nichts, Fliesen kann man kleben. Weiter geht es am Anfang von „${L.panels[state.panel].name}“.`, 'Noch einmal', 'Zur Karte'); }
  }
}
function win() {
  mode = 'win'; const first = !store[L.id], home = lv === N - 1; const n = state.natas.reduce((a, b) => a + b, 0), r = state.relics.reduce((a, b) => a + b, 0), m = Math.floor(runTime / 60), s = String(Math.floor(runTime % 60)).padStart(2, '0');
  const b = store[L.id]; if (!b || r > b.r || (r === b.r && n > b.n)) { store[L.id] = { r, n }; try { localStorage.setItem('galo-azulejos', JSON.stringify(store)); } catch { /* ohne Speicher geht es auch */ } } marks();
  fresh = first && !home ? lv + 1 : lv; const sum = `${n} von ${L.treats.length} ${L.treat}, ${r} von 4 Meisterkacheln, ${m}:${s} Minuten.`;
  if (home) card(first ? 'Endlich zu Hause' : '', 'Die Hochzeit kann beginnen', `Der Galo ist bei seiner Braut angekommen. ${sum}${done() ? ' Schau dir die Karte an, jetzt ist ganz Portugal bemalt.' : ''}`, 'Zur Karte', 'Geschichte lesen');
  else card(first ? `Nächster Ort: ${LEVELS[lv + 1].name}` : '', r === 4 ? `${L.name} ist vollständig` : `${L.name} geschafft`, `${sum}${r === 4 ? ' Keine Kachel fehlt.' : ' Ein paar Meisterkacheln liegen noch weit oben.'}`, 'Zur Karte', 'Geschichte lesen');
}

function draw(dt) {
  fit(); if (mode === 'map') return drawMap(dt);
  const k = acc / DT, x = mix(prev.x, state.x, k), y = mix(prev.y, state.y, k), t = state.t - DT * (1 - k); clock += dt;
  const now = mode === 'load' ? clock : t;
  for (const f of live) f(now, cam.x);
  animate(state, x, y, dt, clock);
  // Kamera
  const wide = halfW > 9, title = mode === 'load', tx = title ? x - (wide ? halfW * .52 : 0) : x + (state.done ? (halfW > 9 ? (mode === 'win' ? 2.5 - halfW * .5 : 0) : 2) : clamp(halfW * .26, 1, 3.4) + state.vx * .12 * (halfW / 11)), ty = title ? (wide ? 4.3 : -4.5 * zoom) : state.done ? y + 7.2 : Math.max(4, y * .72 + 2.9);
  const s = 1 - Math.exp(-dt * (title ? 60 : 4.2)); cam.x += (tx - cam.x) * s; cam.y += (ty - cam.y) * (1 - Math.exp(-dt * 3.4)); shake = Math.max(0, shake - dt); const q = calm ? 0 : shake * .7;
  far += ((state.done ? Math.max(zoom, 1.32) : zoom) - far) * (title ? 1 : 1 - Math.exp(-dt * 1.6)); const z = DIST * far; camera.position.set(cam.x + Math.sin(clock * 71) * q, cam.y + Math.cos(clock * 83) * q, z); U.uCam.value.copy(camera.position);
  const goal = title ? x + halfW * 1.7 : x + halfW * .95; if (state.done) front += dt * 26; else front = Math.max(front, Math.min(goal, front + dt * (title ? 19 : 40))); U.uFront.value = front;
  U.uTime.value = clock; U.uDusk.value = mix(T.dusk[2], T.dusk[3], smooth(T.dusk[0], T.dusk[1], cam.x)); backdrop.position.x = cam.x * .82;
  const lit = goalAt >= 0 ? smooth(.2, 1.4, clock - goalAt) : 0; beams.forEach((b, i) => { b.material.uniforms.tint.value.w = lit * .85; const a = clock * .7 + i * Math.PI; b.scale.set(34 * Math.cos(a), 7, 1); b.rotation.z = .1 * Math.sin(a); b.visible = lit > 0; });
  speak(); updateBits(dt); renderer.render(scene, camera);
}
// Sprechblase der Figur am Anfang jedes Bildes
let said = -1;
function speak() {
  let i = -1, hx = 0; if (mode === 'play' && !state.done && !$('banner').classList.contains('show')) L.panels.forEach((p, k) => { const h = p.host ?? (k ? p.x + 7.6 : 6.4); if (p.say && Math.abs(state.x - h) < 6.5) { i = k; hx = h; } });
  if (i !== said) { said = i; if (i >= 0) $('say').textContent = L.panels[i].say; $('say').classList.toggle('show', i >= 0); } if (i < 0) return;
  const W = stage.clientWidth, H = stage.clientHeight, u = H / (13 * far), half = $('say').offsetWidth / 2 + 8, X = W / 2 + (hx - cam.x) * u, Y = H / 2 - (L.panels[i].y + 5.7 - cam.y) * u;
  $('say').style.transform = `translate(${clamp(X, half, W - half).toFixed(1)}px,${Math.max(Y, $('say').offsetHeight + 66).toFixed(1)}px) translate(-50%,-100%)`;
}
function advance(dt, forced) {
  if (mode === 'play') { acc += dt; if (!state.done) runTime += dt; const ev = []; while (acc >= DT && !state.over) { prev = { x: state.x, y: state.y }; step(state, forced || input(), ev); acc -= DT; if (Math.hypot(state.x - prev.x, state.y - prev.y) > 2) prev = { x: state.x, y: state.y }; } if (state.over) acc = 0; react(ev); if (goalAt >= 0 && clock - goalAt > 4.2) win(); }
}
function frame(now) { requestAnimationFrame(frame); if (window.__hold) return; const dt = clamp((now - last) / 1000, 0, .05); last = now; tune(now); advance(dt); draw(dt); }
// Wird es ruckelig, sinkt die Auflösung schrittweise
function tune(now) { const d = now - seen; seen = now; if (d > 200 || mode === 'load') return; slow = slow * .97 + (d > 21 ? .03 : 0); if (slow > .55 && dpr > .8) { dpr = Math.max(.75, dpr * .8); slow = 0; } }

requestAnimationFrame(frame);
const boot = saved => { const i = saved?.lv; if (LEVELS[i] && saved.natas?.length === LEVELS[i].treats.length) select(i, saved); else { toMap(open() - 1); if (!Object.keys(store).length) intro(); } };
const hot = window.claude?.hot; hot?.snapshot?.(() => mode === 'play' || mode === 'pause' ? { lv, panel: state.panel, natas: state.natas, relics: state.relics, hearts: state.hearts, runTime } : {});
hot?.ready ? hot.ready(boot) : boot(hot?.data);
if (location.hash === '#test' || location.hash === '#karte') window.__t = { toMap, pick, story, win, store, marks, get world() { return world; }, get walk() { return walk; }, eye, view, spot, advance, draw, select, get state() { return state; }, set state(v) { state = v; }, get mode() { return mode; }, set front(v) { front = v; }, cam };

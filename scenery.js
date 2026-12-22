// Kulissen je Region. Jeder Eintrag ist ein Arbeitsschritt, damit der Ladebalken vorankommt.
import * as A from './art.js';
import * as B from './art2.js';

export function scenery(id, kit) {
  const { piece, live, band, tex, calm, T, L } = kit, R = T.ramps;
  const sunAt = (x, y, s, o = {}) => { const e = piece(A.sun(), x, y, -50, { ts: 1.6, haze: .05, s, ...o }); live.push(t => { e.rotation.z = calm ? 0 : Math.sin(t * .15) * .12; }); };
  const clouds = (list, o = {}) => { for (const [i, x, y, z, k] of list) { const m = piece(A.cloud(i), x, y, z, { ts: 1.3, haze: .12, s: k, shadow: .1, ...o }), x0 = m.position.x; live.push(t => { m.position.x = x0 + (calm ? 0 : Math.sin(t * .05 + i) * 3); }); } };
  const bob = (m, a = .16, r = .035) => { const y0 = m.position.y, k = m.position.x; live.push(t => { m.rotation.z = Math.sin(t * .8 + k) * r; m.position.y = y0 + Math.sin(t * 1.1 + k) * a; }); };
  const props = (pen, list, o = {}) => { for (const [x, y, s = 1] of list) piece(pen, x, y - .05, o.z ?? -1.3, { ...o, s: s * (o.s || 1) }); };
  const mill = (x, y, z, k, haze, o = {}) => { piece(A.mill(), x, y, z, { s: k, haze, ...o }); const r = piece(A.sails(), x, y + 1.4 * k, z + .3, { s: k, haze: haze * .7, shadow: 0, ...o }); live.push(t => { r.rotation.z = -t * .6; }); };
  const seas = (x0, o = {}) => { const w = [.16, .28, .4].map((d, i) => tex(A.waves(i + 3, d).cv, 1)); band(w[0], 8, x0 - 8, 340, 1.6, -40, 2, .4, 1.6, .5, o); band(w[0], 8, x0 - 8, 330, .7, -28, 1.7, .32, 1.5, .7, o); band(w[1], 8, x0 - 8, 320, .1, -16, 1.4, .2, 1.2, -.8, o); band(w[1], 8, x0 - 6, 310, -.5, -8.5, 1.15, .1, 1, 1, o); band(w[2], 8, x0, 300, -.75, -2.6, 1, 0, 1, -1, o); band(w[2], 8, x0, 300, -1.25, 1.1, .9, 0, .9, 1, o); };
  const hosts = (pen, o = {}) => L.panels.forEach((p, i) => piece(pen, i ? p.x + 7.6 : 6.4, p.y - .05, -1.5, o));
  const lighthouse = (x, y, o = {}) => { piece(A.lighthouse(), x, y, -3, { s: .86, ...o }); kit.beam(x, y + 14.4 * .86); };

  if (id === 'lisboa') return [
    () => { sunAt(22, 6, 1.35); clouds([[1, -14, 12, -44, 1.6], [2, 44, 13, -42, 1.5], [3, 74, 11, -38, 1.3], [4, 108, 14, -44, 1.7], [5, 140, 11.5, -40, 1.3], [6, 176, 15, -44, 1.6], [7, 206, 12.5, -40, 1.5]]); },
    () => { piece(A.alfama(), 24, -5.6, -34, { ts: 1.5, haze: .34, s: 1.12 }); piece(A.dome(), 56, -3, -21, { ts: 1.2, haze: .3 }); },
    () => { const t = A.town(11, 25, { low: 4, high: 3.6, laundry: 1 }); piece(t, -15, -1.6, -6.5, { haze: .2 }); piece(t, 72, -1.6, -8, { haze: .22 }); },
    () => { piece(A.town(23, 21, { low: 3, high: 3.2 }), 11, -1.6, -7.5, { haze: .22 }); piece(A.town(37, 20, { low: 3.2, high: 4.2, laundry: 1 }), 44, -1.8, -7, { haze: .2 }); },
    () => { piece(A.jeronimos(), 94, -1.6, -17, { ts: 1.1, haze: .3 }); piece(A.bridge25(), 108, -4.5, -36, { ts: 1.5, haze: .3 }); piece(A.cristo(), 138, -4, -38, { ts: 1.4, haze: .34, s: 1.1 }); },
    () => { piece(A.belem(), 122, -1.4, -10, { haze: .13 }); const c = A.caravel(); for (const [x, z, k, h] of [[105, -12.5, .95, .16], [140, -7.5, .8, .12]]) bob(piece(c, x, -1.2, z, { haze: h, s: k, shadow: 0 })); },
    () => { piece(A.cliffs(3), 176, -5, -30, { ts: 1.4, haze: .32, s: 1.1 }); piece(A.cliffs(8), 222, -4, -24, { ts: 1.3, haze: .25, s: 1.1 }); piece(A.bigWave(), 192, -2.4, -13, { ts: 1.1, haze: .1, s: .95 }); },
    () => { mill(167, .8, -7.5, 1, .1); mill(187, .3, -12, .9, .15); lighthouse(230, 1.6); },
    () => { const g = A.portal(); for (const p of L.panels.slice(1)) piece(g, p.x + 1, p.y - .1, -1.6); hosts(A.convite()); },
    () => { props(A.lamp(), [[-3, 0], [13.4, 0], [31.5, 3], [47.5, 1], [64, .5], [90, .5], [206.6, 2], [222, 2]]); props(A.albarrada(), [[-6, 0], [20, 0], [39.4, 1], [98.2, .5], [102.6, .5], [131, 1], [138, 0], [171.4, 3.5], [235, 2]], { s: .72 }); props(A.pine(), [[121.6, 1], [150, 2], [163, 2], [207, 2], [238, 2]], { z: -2.2, s: 1.15 }); },
    () => { const roof = tex(A.roofs(4).cv, 1); band(roof, 16, -40, 84, -.3, -9.5, 1, .3, 1); band(roof, 16, -50, 86, -.6, -24, 1.4, .42, 1.4); seas(92); },
  ];

  if (id === 'porto') return [
    () => { sunAt(40, 4, 1.25); clouds([[1, -8, 12, -44, 1.6], [2, 66, 14, -42, 1.4], [3, 100, 12.5, -40, 1.4], [4, 140, 14, -44, 1.7], [5, 182, 12, -40, 1.3]], { haze: .2 }); },
    () => { piece(A.clerigos(), 14, -3, -20, { ts: 1.1, haze: .26, ramp: R.ochre }); piece(B.carmo(), 54, -2.4, -14, { haze: .2 }); },
    () => { piece(A.town(51, 21, { min: 1.7, var: .8, low: 5, high: 3.4, base: .1, lit: .3 }), -13, -1.6, -7, { haze: .16, ramp: R.wine }); piece(A.town(71, 19, { min: 1.7, var: .7, low: 4.6, high: 3.8, lit: .3 }), 8, -1.6, -7.4, { haze: .16 }); },
    () => { piece(A.town(67, 20, { min: 1.6, var: .8, low: 6, high: 4, lit: .4 }), 32, -1.6, -8, { haze: .18, ramp: R.ochre }); },
    () => { piece(A.town(83, 17, { min: 1.7, var: .8, low: 6.4, high: 3.4, lit: .4 }), 74, -1.6, -7.6, { haze: .16, ramp: R.wine }); piece(A.town(95, 13, { min: 1.7, var: .7, low: 5, high: 3.4, lit: .4 }), 92, -1.6, -8.6, { haze: .18 }); },
    () => { piece(A.luis(), 114, -3.2, -19, { ts: 1.2, haze: .16, ramp: R.iron }); piece(A.vineyard(), 34, -5, -36, { ts: 1.5, haze: .36, s: 1.1 }); },
    () => { piece(A.vineyard(), 130, -5, -36, { ts: 1.5, haze: .3, s: 1.15 }); piece(A.vineyard(), 186, -5, -32, { ts: 1.4, haze: .26, s: 1.2 }); },
    () => { const c = B.cellar(); piece(c, 142, -.8, -7, { haze: .1, ramp: R.wine }); piece(c, 172, -.6, -11, { haze: .18, ramp: R.ochre }); bob(piece(A.rabelo(), 90.5, -1.2, -12, { s: 1.3, haze: .15, shadow: 0, ramp: R.wine })); },
    () => { piece(B.pilar(), 209, 1.7, -3.6, { ramp: R.ochre }); },
    () => { piece(A.portal(), 93, .4, -1.6, { ramp: R.wine }); hosts(A.convite(), { ramp: R.wine }); },
    () => { props(A.lamp(), [[-3, 0], [14, 0], [24.6, 3], [38.6, 4.5], [68, 4.5], [102, .5], [131.6, .5], [169, 3.5], [188, 2], [220, 2]], { ramp: R.iron }); props(B.vine(), [[-6, 0], [28, 4.5], [78.6, 4.5], [84.6, 2.5], [88, .5], [148.6, .5], [157, 3.5], [189.8, 2], [219, 2]], { s: .85 }); props(A.albarrada(), [[19.6, 1.5], [153.8, 2], [167, 3.5]], { s: .7, ramp: R.ochre }); },
    () => { const roof = tex(A.roofs(4).cv, 1); band(roof, 16, -40, 90, -.4, -9.5, 1, .3, 1, 0, { ramp: R.wine }); band(roof, 16, -50, 92, -.8, -24, 1.4, .42, 1.4, 0, { ramp: R.wine }); seas(40, { ramp: R.river }); },
  ];

  if (id === 'alentejo') return [
    () => { sunAt(20, 5, 1.8, { ramp: ['#fff3c4', '#ffc93f', '#e0662a', '#a83a22', '#5b1d1f'], gold: ['#ffd257', '#ee8a2c'] }); clouds([[1, 90, 14, -44, 1.4], [3, 148, 13, -42, 1.3]], { haze: .3 }); },
    () => { const f = B.fields(4); for (const [x, z, h] of [[10, -36, .42], [58, -38, .45], [108, -36, .4], [156, -38, .4], [200, -36, .38]]) piece(f, x, -6.4, z, { ts: 1.6, haze: h, s: 1.25, ramp: R.olive }); },
    () => { const f = B.fields(9, 36, 7); for (const [x, z] of [[-8, -20], [27, -21], [60, -20], [96, -21], [130, -20], [165, -21], [200, -20]]) piece(f, x, -4.4, z, { ts: 1.3, haze: .2, s: 1.05, ramp: R.wheat }); },
    () => { const m = B.monte(3); piece(m, 14, -1.3, -8, { haze: .08, gold: T.blue }); piece(m, 88, -1.4, -9, { haze: .1, gold: T.blue }); piece(B.monte(8), 54, -1.2, -11, { haze: .12, gold: T.blue }); piece(B.monte(5), 148, -1.2, -9.5, { haze: .1, gold: T.blue }); },
    () => { piece(B.temple(), 118, -1.6, -8.5, { haze: .06, ramp: R.stone, s: 1.15 }); },
    () => { const m = A.mill(); for (const v of [0, 4]) { const w = L.movers[v], s = 1.25; piece(m, w.x, w.y - 6.4 * s * .8, -3.4, { s: s * .96, gold: T.blue }); const a = piece(B.arms(w.r + .3), w.x, w.y - w.r - .8, -1.2, { shadow: 0 }); live.push(t => { a.rotation.z = Math.PI * 2 * t / w.period; }); } },
    () => { piece(B.burg(), 211, 5.6, -4.4, { ramp: ['#fffaf0', '#ecd8b0', '#c98a55', '#7d4a30', '#1f2f6b'] }); },
    () => { piece(B.gate(0), 94.5, .8, -1.7, { gold: T.blue }); hosts(B.pastor(), { ramp: R.stone }); },
    () => { props(B.cork(4.6, 5.2), [[-7, 0, 1], [27.5, 1, .8], [100, 1, 1], [110, 1, .7], [172, 3, .9]], { z: -2.4, ramp: R.olive, gold: ['#dd9058', '#a04e28'] }); props(B.anta(), [[70, 2.5], [150.4, 1]], { z: -2.2, s: .8, ramp: R.stone }); },
    () => { props(B.sunflowers(), [[-3, 0], [3, 0], [18, 0], [22.4, 1], [45.6, 1], [57, 1], [67.4, 2.5], [93.4, 1], [134, 1], [148, 1], [184.6, 6]], { ramp: R.olive }); props(B.jug(), [[11, 0], [29.2, 1], [61, 1], [105, 1], [138.4, 1], [175, 3], [181, 4.5], [203, 6], [221, 6]], { s: .8, gold: T.blue }); },
    () => { const w = tex(A.roofs(4).cv, 1), f = tex(furrows().cv, 1); band(f, 8, -40, 330, -.6, -10.5, 1.3, .12, 1.1, 0, { ramp: R.wheat }); band(f, 8, -60, 340, -2.2, -26, 1.8, .3, 1.4, 0, { ramp: R.wheat }); band(f, 8, -60, 340, -3.4, -34, 2, .4, 1.5, 0, { ramp: R.olive }); band(f, 8, -30, 300, -3.2, -3.2, 1, 0, 1, 0, { ramp: R.wheat }); w.dispose(); },
  ];

  return [
    () => { sunAt(22, 7, 1.4, { ramp: R.cliff }); clouds([[1, -10, 13, -44, 1.4], [2, 64, 14, -42, 1.4], [4, 104, 12.5, -44, 1.6], [6, 150, 14, -42, 1.4], [7, 190, 13, -40, 1.3]], { haze: .1 }); },
    () => { for (const [k, x, z, h] of [[3, 8, -34, .3], [8, 58, -36, .32], [12, 112, -34, .3], [15, 164, -34, .28], [19, 214, -32, .24]]) piece(A.cliffs(k), x, -5.4, z, { ts: 1.5, haze: h, s: 1.12, ramp: R.cliff }); },
    () => { piece(B.arches(4), 66, -3, -15, { ts: 1.1, haze: .1, ramp: R.cliff }); },
    () => { piece(B.arches(9), 120, -2.6, -14, { ts: 1.1, haze: .1, ramp: R.cliff }); piece(B.arches(4), 172, -2.8, -16, { ts: 1.1, haze: .13, ramp: R.cliff }); },
    () => { const s = B.stack(3), q = B.stack(6, 7); for (const [p, x, z, k] of [[s, 40, -9, 1], [q, 34, -12, .9], [q, 88, -8, 1], [s, 148, -8, 1], [q, 155, -11, 1], [s, 184, -9, .9]]) piece(p, x, -2, z, { s: k, haze: -z * .008, ramp: R.cliff }); },
    () => { const a = B.casa(3), b = B.casa(11); for (const [p, x, z] of [[a, -14, -6], [b, -5.6, -7], [a, 3.4, -6.4], [b, 12.4, -7.4], [a, 26, -8.5]]) piece(p, x, -1.2, z, { haze: .05 }); },
    () => { const c = A.caravel(); bob(piece(c, 100, -1.4, -24, { haze: .24, s: 1, shadow: 0 })); bob(piece(B.fisher(), 47, -.9, -7, { shadow: 0, s: .9 }), .12); bob(piece(B.fisher(), 134, -1, -8, { shadow: 0, haze: .06, ramp: R.cliff }), .12); },
    () => { lighthouse(212, 1.6, { ramp: ['#fffdf5', '#fbd9bd', '#ee6f4a', '#c33a34', '#0d2f5c'] }); },
    () => { piece(B.gate(1), 94, 1.9, -1.7); hosts(B.pescador()); },
    () => { props(B.orangeTree(), [[-8, 0], [15, 0, .8], [49, 1, .8], [98.4, 2], [139, 1, .8], [161, 3, .7], [190, 2], [222, 2]], { z: -2.2, ramp: R.green, s: 1.05 }); props(B.agave(), [[-3, 0], [21.6, .5], [29, .5], [57, 1], [68.6, 4, .7], [108.6, 2], [127.4, 1], [169.6, 4.5, .8], [188, 2], [203.4, 2]], { ramp: R.green, s: .8 }); },
    () => { seas(15); },
  ];
}
function furrows() {                              // Ackerfurchen, nahtlos wiederholbar, 8 breit
  const p = new A.Pen(8, 8, 80, 71); p.c.fillStyle = 'rgb(190,190,190)'; p.c.fillRect(0, 0, 8, 7.4); for (let r = 0; r < 9; r++) { const y = 7.4 - r * .85; p.path(c => { c.moveTo(0, y); for (let x = 0; x <= 8; x += 1) c.quadraticCurveTo(x + .5, y + .28, x + 1, y); c.lineTo(9, y - .95); c.lineTo(0, y - .95); c.closePath(); }, .18 + (r % 3) * .13, null, .72, .05); for (let x = .15; x < 8; x += .33) p.line([[x, y - .1], [x + .02, y - .5 - p.r() * .2]], .5, .045); } return p;
}

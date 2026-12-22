// Die Oberwelt: Portugal als gerahmtes Fliesenbild. 1 Einheit = 1 Fliese, Norden ist oben.
import * as THREE from 'three';
import * as A from './art.js';
import { tex, mural, sprite } from './tiles.js';
import { LEVELS } from './level.js';

export const BOX = [-14, -23, 14, 23];
const X = lon => (lon + 7.85) * 6.4, Y = lat => (lat - 39.5) * 7.4, P = a => a.map(([o, l]) => [X(o), Y(l)]);
const COAST = P([[-8.87, 41.87], [-8.83, 41.69], [-8.79, 41.53], [-8.69, 41.15], [-8.65, 41], [-8.75, 40.64], [-8.8, 40.45], [-8.91, 40.19], [-8.85, 40.02], [-9.08, 39.6], [-9.2, 39.42], [-9.41, 39.36], [-9.33, 39.2], [-9.42, 38.96], [-9.5, 38.78], [-9.42, 38.69], [-9.2, 38.69], [-9.02, 38.84], [-8.94, 38.8], [-9.05, 38.66], [-9.24, 38.62], [-9.2, 38.41], [-9.0, 38.45], [-8.8, 38.5], [-8.8, 38.35], [-8.8, 38.1], [-8.88, 37.95], [-8.8, 37.72], [-8.8, 37.44], [-8.88, 37.25], [-9, 37.02], [-8.92, 37], [-8.67, 37.1], [-8.4, 37.08], [-8.2, 37.08], [-7.9, 36.98], [-7.6, 37.1], [-7.41, 37.18]]);
const BORDER = P([[-7.41, 37.18], [-7.44, 37.47], [-7.5, 37.58], [-7.27, 37.98], [-7, 38.02], [-6.95, 38.2], [-7.3, 38.43], [-7.2, 38.72], [-7.03, 38.87], [-7, 39.05], [-7.25, 39.25], [-7.32, 39.4], [-7.53, 39.65], [-7.02, 39.67], [-6.88, 39.9], [-6.87, 40.26], [-6.8, 40.4], [-6.8, 40.85], [-6.92, 41.03], [-6.6, 41.22], [-6.3, 41.45], [-6.2, 41.58], [-6.55, 41.7], [-6.59, 41.95], [-7.15, 41.95], [-7.4, 41.83], [-7.9, 41.87], [-8.15, 41.82], [-8.2, 42.1], [-8.65, 42.05], [-8.87, 41.87]]);

// Weg des Galo zwischen zwei Orten, leicht geschwungen
export function route(i, u) {
  const [ax, ay] = LEVELS[i].at, [bx, by] = LEVELS[Math.min(i + 1, LEVELS.length - 1)].at, k = [.5, .2, .1, .3, -.12, .14, .3, 0][i] || 0, mx = (ax + bx) / 2 - (by - ay) * k, my = (ay + by) / 2 + (bx - ax) * k, v = 1 - u;
  return [v * v * ax + 2 * u * v * mx + u * u * bx, v * v * ay + 2 * u * v * my + u * u * by];
}

function paint() {
  const [x0, y0, x1, y1] = BOX, p = new A.Pen(x1 - x0, y1 - y0, 60, 77), c = p.c; c.translate(-x0, -y0);
  const ink = '#152a63', smooth = pts => { c.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const [a, b] = pts[i], [d, e] = pts[i + 1]; c.quadraticCurveTo(a, b, (a + d) / 2, (b + e) / 2); } c.lineTo(...pts.at(-1)); };
  const land = () => { smooth(COAST); smoothOn(BORDER); c.closePath(); }, smoothOn = pts => { for (let i = 1; i < pts.length - 1; i++) { const [a, b] = pts[i], [d, e] = pts[i + 1]; c.quadraticCurveTo(a, b, (a + d) / 2, (b + e) / 2); } c.lineTo(...pts.at(-1)); };
  const text = (s, x, y, size, col, o = {}) => { c.save(); c.translate(x, y); c.rotate(o.r || 0); c.scale(1, -1); c.font = `400 ${size}px "IM Fell Double Pica SC",Georgia,serif`; c.textAlign = o.a || 'center'; if ('letterSpacing' in c) c.letterSpacing = (o.s || 0) + 'px'; if (o.h) { c.lineWidth = size * .28; c.strokeStyle = o.h; c.strokeText(s, 0, 0); } c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
  // Meer: kräftiges Kobalt, zur Küste hin heller
  let q = c.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, '#2450a8'); q.addColorStop(.35, '#4a7fd0'); q.addColorStop(1, '#6ea0dd'); c.fillStyle = q; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let y = y0 + .5; y < y1; y += .62) for (let x = x0 + (y * 7 % 1.4); x < x1; x += 1.7) { const a = x + p.j(.25), b = y + p.j(.1); p.curve(k => { k.moveTo(a, b); k.quadraticCurveTo(a + .2, b + .2, a + .4, b); k.quadraticCurveTo(a + .6, b + .2, a + .8, b); }, p.r() < .5 ? '#8fb6e6' : '#234a9c', .05); }
  for (const [w, col] of [[2.3, 'rgba(190,215,243,.28)'], [1.4, 'rgba(210,228,247,.4)'], [.6, 'rgba(240,246,250,.75)']]) p.curve(() => smooth(COAST), col, w);
  // Spanien als blasse Nachbarfläche
  c.beginPath(); c.moveTo(...COAST[0]); smoothOn([...BORDER].reverse()); c.lineTo(X(-7.1), Y(37.2)); c.lineTo(X(-6.6), Y(36.95)); c.lineTo(X(-6.35), Y(36.6)); c.lineTo(x1 + 1, y0); c.lineTo(x1 + 1, y1 + 1); c.lineTo(X(-8.75), y1 + 1); c.lineTo(X(-8.95), Y(42.2)); c.closePath(); c.fillStyle = '#e9e6d6'; c.fill(); c.strokeStyle = '#8a93ad'; c.lineWidth = .07; c.stroke();
  c.save(); c.clip(); for (let u = -40; u < 40; u += .42) p.line([[x0 + u, y0], [x0 + u + 26, y1]], '#d4d1c4', .04); c.restore();
  // Land: Frühlingsgrün im Norden, Weizengold im Alentejo, Orange an der Algarve
  c.beginPath(); land(); q = c.createLinearGradient(0, 18, 0, -19); for (const [k, col] of [[0, '#8fb35c'], [.22, '#a9c169'], [.42, '#cfd07c'], [.56, '#eccf77'], [.8, '#efbf5d'], [.93, '#ee9a50'], [1, '#e88a4a']]) q.addColorStop(k, col); c.fillStyle = q; c.fill();
  c.save(); c.clip(); for (let i = 0; i < 260; i++) { const x = -10 + p.r() * 20, y = -19 + p.r() * 38; p.ell(x, y, .5 + p.r() * .9, .25 + p.r() * .4, `rgba(255,250,225,${.06 + p.r() * .12})`, null, null); }
  for (let i = 0; i < 26; i++) { const x = -5 + p.r() * 6, y = -14 + p.r() * 11; for (let k = 0; k < 4; k++) p.curve(z => { z.moveTo(x, y + k * .16); z.quadraticCurveTo(x + .5, y + .16 + k * .16, x + 1, y + k * .16); }, '#c98f36', .045); }
  const river = (pts, w) => { p.curve(() => smooth(P(pts)), ink, w + .1); p.curve(() => smooth(P(pts)), '#5b92d8', w); };
  river([[-6.9, 41.03], [-7.3, 41.17], [-7.8, 41.13], [-8.2, 41.05], [-8.5, 41.1], [-8.75, 41.14]], .3); river([[-7.5, 39.66], [-7.9, 39.52], [-8.35, 39.45], [-8.55, 39.2], [-8.8, 38.98], [-9, 38.82]], .32); river([[-7.4, 40.4], [-7.9, 40.3], [-8.42, 40.2], [-8.9, 40.13]], .18); river([[-7.2, 38.5], [-7.45, 38.2], [-7.65, 37.8], [-7.45, 37.5], [-7.4, 37.15]], .2); river([[-8.3, 37.5], [-8.55, 37.62], [-8.82, 37.72]], .15);
  const hill = (x, y, s, col = '#7d9b50') => p.path(k => { k.moveTo(x - s, y); k.quadraticCurveTo(x - s * .3, y + s * .4, x, y + s * 1.15); k.quadraticCurveTo(x + s * .4, y + s * .4, x + s, y); k.closePath(); }, col, null, ink, .06).poly([[x - s * .28, y + s * .7], [x, y + s * 1.15], [x + s * .3, y + s * .66], [x, y + s * .55]], '#fbf8ec', null, null);
  for (const [x, y, s] of [[1.4, 6.4, .8], [2.5, 5.7, 1], [3.7, 6.2, .8], [2, 4.9, .7], [-.6, 14.9, .6], [1.2, 15.6, .7], [3.4, 14.6, .6], [5.8, 13.8, .6], [-5.9, -16.3, .55], [.5, -16, .5], [4.4, -.4, .6]]) hill(x, y, s);
  const tree = (x, y, s, f) => p.line([[x, y], [x, y + .5 * s]], ink, .09 * s).ell(x, y + .8 * s, .45 * s, .36 * s, f, null, ink, .05);
  for (const [x, y] of [[-2.2, -5.2], [-1.2, -6.7], [3, -10.4], [4.2, -7.6], [-3.4, -8.6], [-.6, -11.6], [2.4, -13.3], [-3, -11.4], [3.4, -4.2], [-1.6, -2.4]]) tree(x, y, 1, '#6d8b3f'); for (const [x, y] of [[-5.6, 3.6], [-4.9, 4.2], [-5.7, 5.2], [-4.6, 5.6], [-5.6, 6.6]]) p.ell(x, y + .5, .2, .52, '#4d7a3c', null, ink, .05);
  for (const [x, y] of [[-.4, -17.2], [.6, -17.4], [-4.8, -17]]) { tree(x, y, .9, '#4f8a4a'); for (const [a, b] of [[-.15, .7], [.15, .8], [0, .6]]) p.ell(x + a, y + b, .08, .08, '#f58a1c', null, null); }
  for (const [x, y] of [[-1.6, 11.5], [-.2, 12.2], [1.2, 11.4]]) for (let k = 0; k < 3; k++) p.curve(z => { z.moveTo(x - .6, y + k * .22); z.quadraticCurveTo(x, y + .3 + k * .22, x + .6, y + k * .22); }, '#4a7034', .06);
  c.restore(); c.beginPath(); land(); c.strokeStyle = ink; c.lineWidth = .16; c.stroke();
  // Gepunkteter Weg
  for (let i = 0; i < LEVELS.length - 1; i++) { const n = 60; let d = 0, last = route(i, 0); for (let k = 1; k <= n; k++) { const r = route(i, k / n); d += Math.hypot(r[0] - last[0], r[1] - last[1]); last = r; if (d > .5) { d = 0; p.ell(...r, .15, .15, '#fffdf2', null, '#a3231c', .08); } } }
  // Städte am Rand der Reise
  for (const [n, o, l, a, dx = .3] of [['Coimbra', -8.42, 40.2, 'left'], ['Braga', -8.1, 41.5, 'left'], ['Bragança', -6.76, 41.8, 'right', -.3], ['Évora', -7.9, 38.4, 'left'], ['Faro', -7.93, 37.03, 'left', .4], ['Serra da Estrela', -7.35, 40.14, 'center', 0]]) { if (n !== 'Serra da Estrela') p.ell(X(o), Y(l), .15, .15, '#fffdf2', null, ink, .07); text(n, X(o) + dx, Y(l) - .2, .72, ink, { a, h: 'rgba(255,252,238,.75)' }); }
  text('OCEANO', -9.6, 8.6, .95, '#f4f8fd'); text('ATLÂNTICO', -9.6, 7.4, .95, '#f4f8fd'); text('ESPANHA', 8.1, 3, 1.3, '#8a93ad', { r: Math.PI / 2, s: .5 });
  // Kompassrose, Schiffe, Seeungeheuer
  const [kx, ky] = [-10.2, 14.4]; p.ell(kx, ky, 2, 2, 'rgba(247,248,243,.92)', null, ink, .1).ell(kx, ky, 1.72, 1.72, null, null, ink, .05); for (const [r, a0, f, g] of [[1.25, Math.PI / 4, '#4573c9', '#b2ccec'], [2.35, 0, '#f6c12c', '#13338f']]) for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 2, t = [kx + r * Math.cos(a), ky + r * Math.sin(a)]; for (const [s, col] of [[1, f], [-1, g]]) p.poly([[kx, ky], t, [kx + .42 * Math.cos(a + s * .78), ky + .42 * Math.sin(a + s * .78)]], col, null, ink, .05); } text('N', kx, ky + 2.55, .9, '#fff', { h: ink });
  const ship = (x, y, s) => { p.path(k => { k.moveTo(x - s, y); k.quadraticCurveTo(x - s * .7, y - s * .55, x, y - s * .55); k.quadraticCurveTo(x + s * .8, y - s * .5, x + s * 1.1, y + s * .15); k.closePath(); }, '#a86c3a', null, ink, .08); for (const [m, h] of [[-.35, 1.2], [.35, 1.5]]) { p.line([[x + m * s, y], [x + m * s, y + h * s * 1.15]], ink, .08); p.path(k => { k.moveTo(x + (m - .35) * s, y + h * s); k.lineTo(x + (m + .35) * s, y + h * s); k.quadraticCurveTo(x + (m + .62) * s, y + h * s * .55, x + (m + .3) * s, y + h * s * .15); k.lineTo(x + (m - .3) * s, y + h * s * .15); k.quadraticCurveTo(x + (m - .1) * s, y + h * s * .55, x + (m - .35) * s, y + h * s); }, '#fffdf2', null, ink, .07); p.line([[x + (m + .1) * s, y + h * s * .75], [x + (m + .1) * s, y + h * s * .35]], '#d92b20', .13 * s).line([[x + (m - .1) * s, y + h * s * .55], [x + (m + .3) * s, y + h * s * .55]], '#d92b20', .13 * s); } p.curve(k => { k.moveTo(x - s * 1.3, y - s * .5); for (let i = 0; i < 5; i++) k.quadraticCurveTo(x - s * 1.3 + (i + .5) * s * .55, y - s * (i % 2 ? .7 : .35), x - s * 1.3 + (i + 1) * s * .55, y - s * .5); }, '#f4f8fd', .1); };
  ship(-11, 2.8, 1); ship(-10.6, -9.2, 1.2); ship(3.6, -19.4, .8);
  for (const [x, r] of [[-11.6, .55], [-10.2, .75], [-8.8, .55]]) p.curve(k => k.arc(x, -15.6, r, 0, Math.PI), ink, .62).curve(k => k.arc(x, -15.6, r, 0, Math.PI), '#5aae88', .46); p.path(k => { k.moveTo(-8, -15.6); k.bezierCurveTo(-8.2, -14, -7.8, -13.6, -7.3, -13.7); k.lineTo(-6.8, -14); k.lineTo(-7.3, -14.3); k.bezierCurveTo(-7.5, -14.4, -7.5, -15, -7.5, -15.6); k.closePath(); }, '#5aae88', null, ink, .08).ell(-7.5, -13.95, .08, .08, ink, null, null).poly([[-12.2, -15.6], [-12.7, -14.7], [-12, -15]], '#5aae88', null, ink, .08); p.line([[-12.7, -15.6], [-6.8, -15.6]], '#f4f8fd', .1);
  return p.cv;
}

export function makeMap(badges) {
  const root = new THREE.Group(), plane = new THREE.PlaneGeometry(1, 1), N = LEVELS.length;
  const spots = { value: Array.from({ length: 24 }, () => new THREE.Vector4()) }, want = spots.value.map(() => 0); let first = true;
  const wall = new THREE.Mesh(plane, mural(tex(paint()), tex(A.pattern(4).cv, 2), tex(A.pattern(0).cv, 2), BOX, spots)); wall.scale.set(260, 220, 1); wall.renderOrder = -3; root.add(wall);
  const blank = document.createElement('canvas'); blank.width = blank.height = 192; { const g = blank.getContext('2d'); g.fillStyle = '#f2f3ee'; g.fillRect(0, 0, 192, 192); g.strokeStyle = '#8a97b8'; g.lineWidth = 7; g.setLineDash([14, 12]); g.strokeRect(16, 16, 160, 160); g.setLineDash([]); g.lineWidth = 11; g.lineCap = 'round'; g.strokeRect(68, 90, 56, 44); g.beginPath(); g.arc(96, 88, 20, Math.PI, 0); g.stroke(); }
  const frame = cv => { const c = Object.assign(document.createElement('canvas'), { width: 224, height: 224 }), g = c.getContext('2d'); g.shadowColor = 'rgba(8,16,60,.5)'; g.shadowBlur = 12; g.shadowOffsetY = 5; g.fillStyle = '#fff'; g.fillRect(12, 10, 200, 200); g.shadowColor = 'transparent'; g.drawImage(cv, 18, 16, 188, 188); g.strokeStyle = '#f6c12c'; g.lineWidth = 7; g.strokeRect(17, 15, 190, 190); return tex(c); };
  const none = frame(blank), tiles = LEVELS.map((l, i) => { const m = new THREE.Mesh(plane, sprite(none)); m.position.set(l.at[0], l.at[1] + .9, .1); m.renderOrder = .1; root.add(m); return { m, on: frame(badges[i]), open: false, pop: 0 }; });
  let k = 0; const at = [];                      // Aufdeckpunkte: je Ort einer, dazwischen zwei auf dem Weg
  for (let i = 0; i < N; i++) { if (i) for (const u of [.33, .67]) { at.push([i, 4.1]); const r = route(i - 1, u); spots.value[k++].set(r[0], r[1], 0, 0); } at.push([i, 5.3]); spots.value[k++].set(LEVELS[i].at[0], LEVELS[i].at[1], 0, 0); }
  return {
    root,
    // open = Zahl der offenen Orte, all = alles geschafft, dann ist die ganze Karte bemalt
    show(open, all) { at.forEach(([i, r], j) => { const s = spots.value[j]; s.w = all ? 48 : i < open ? r : 0; want[j] = s.w && s.w + 1; if (first && (all || i < open - 1)) s.z = want[j]; }); first = false; },
    draw(dt, t, open, sel, calm, min = 0) {              // min = Mindestgröße der Bildkacheln beim Herauszoomen
      spots.value.forEach((s, j) => { if (s.z < want[j] && (j === 0 || at[j][0] === 0 || spots.value[j - 1].z > Math.min(want[j - 1], 3) * .6)) s.z = Math.min(want[j], calm ? want[j] : s.z + dt * (want[j] > 9 ? 11 : 6)); });
      tiles.forEach((q, i) => { const s = spots.value[i * 3], on = i < open && s.z > 1.2; if (on !== q.open) { q.open = on; q.m.material.uniforms.map.value = on ? q.on : none; q.pop = on ? 1 : 0; } q.pop = Math.max(0, q.pop - dt * 1.6); const z = Math.max(i === sel ? 2.5 : 2.05, min * (i === sel ? 1.25 : 1)) * (1 + .25 * Math.sin(q.pop * Math.PI)); q.m.scale.set(z, z, 1); q.m.renderOrder = i === sel ? .12 : .1; q.m.rotation.z = i === sel && !calm ? Math.sin(t * 2) * .03 : 0; });
    },
    revealed: () => spots.value.every((s, j) => s.z >= want[j]),
  };
}

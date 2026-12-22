// Alle Bilder werden hier zur Laufzeit gemalt, es gibt keine Bilddateien.
// Gemalt wird "Pigmentdichte" in Grau: weiß = blanke Glasur, schwarz = sattes Kobalt.
// Gelb (fehlender Blaukanal) bleibt Gelb. Die Farbe macht erst der Kachel-Shader.

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const g = d => { const v = Math.round(255 * (1 - d)); return `rgb(${v},${v},${v})`; };
export const yel = (a = 1, d = .06) => { const v = 255 * (1 - d); return `rgb(${v | 0},${v | 0},${v * (1 - a) | 0})`; };
const FOE = yel(1);
const ink = d => typeof d === 'string' ? d : g(d);
const TAU = Math.PI * 2;

// Zeichenfläche in Welteinheiten, y zeigt nach oben
export class Pen {
  constructor(w, h, ppu = 80, seed = 1) {
    this.w = w; this.h = h; this.ppu = ppu; this.r = rng(seed);
    this.cv = document.createElement('canvas');
    this.cv.width = Math.round(w * ppu); this.cv.height = Math.round(h * ppu);
    const c = this.c = this.cv.getContext('2d');
    c.setTransform(ppu, 0, 0, -ppu, 0, h * ppu); c.lineJoin = c.lineCap = 'round';
  }
  j(a = .02) { return (this.r() - .5) * 2 * a; }
  paint(f, f2, s = .82, lw = .05) {
    const c = this.c;
    if (f != null) {
      if (f2 != null) { const b = this.box, q = c.createLinearGradient(b[0], b[3], b[2], b[1]); q.addColorStop(0, ink(f)); q.addColorStop(.55, ink(f)); q.addColorStop(1, ink(f2)); c.fillStyle = q; }
      else c.fillStyle = ink(f);
      c.fill();
    }
    if (s != null) { c.strokeStyle = ink(s); c.lineWidth = lw; c.stroke(); }
    return this;
  }
  poly(p, f, f2, s, lw) {                      // leicht zittrige Kanten wie von Hand
    const c = this.c; c.beginPath(); let b = [1e9, 1e9, -1e9, -1e9];
    p.forEach(([x, y], i) => {
      b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
      if (!i) return c.moveTo(x, y);
      const [px, py] = p[i - 1]; c.quadraticCurveTo((px + x) / 2 + this.j(.025), (py + y) / 2 + this.j(.025), x + this.j(.008), y + this.j(.008));
    });
    c.closePath(); this.box = b; return this.paint(f, f2, s, lw);
  }
  rect(x, y, w, h, f, f2, s, lw) { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f, f2, s, lw); }
  ell(x, y, rx, ry, f, f2, s, lw, rot = 0) { this.c.beginPath(); this.c.ellipse(x, y, rx, ry, rot, 0, TAU); this.box = [x - rx, y - ry, x + rx, y + ry]; return this.paint(f, f2, s, lw); }
  path(fn, f, f2, s, lw, box) { this.c.beginPath(); fn(this.c); this.box = box || [0, 0, this.w, this.h]; return this.paint(f, f2, s, lw); }
  line(p, d = .8, lw = .05) {
    const c = this.c; c.beginPath(); c.moveTo(...p[0]);
    for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [x, y] = p[i]; c.quadraticCurveTo((a + x) / 2 + this.j(.03), (b + y) / 2 + this.j(.03), x, y); }
    c.strokeStyle = ink(d); c.lineWidth = lw; c.stroke(); return this;
  }
  curve(fn, d = .8, lw = .05) { const c = this.c; c.beginPath(); fn(c); c.strokeStyle = ink(d); c.lineWidth = lw; c.stroke(); return this; }
  hatch(x, y, w, h, gap = .12, d = .35, lw = .025, slope = .6) {
    const c = this.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (let u = -h * slope; u < w; u += gap) this.line([[x + u, y], [x + u + h * slope, y + h]], d, lw);
    c.restore(); return this;
  }
  arch(x, y, w, h, f, f2, s, lw) {             // Rundbogen-Öffnung
    return this.path(c => { c.moveTo(x, y); c.lineTo(x, y + h - w / 2); c.arc(x + w / 2, y + h - w / 2, w / 2, Math.PI, 0, true); c.lineTo(x + w, y); c.closePath(); }, f, f2, s, lw, [x, y, x + w, y + h]);
  }
  merlons(x, y, w, n, mw, mh, d = .08, d2 = .3) { for (let i = 0; i < n; i++) this.rect(x + (w - mw) * i / (n - 1), y, mw, mh, d, d2, .8, .035); return this; }
  tree(x, y, s, d = .5) {                      // Schirmpinie
    this.line([[x, y], [x + .1 * s, y + 1.4 * s], [x, y + 2.4 * s]], .75, .16 * s);
    this.line([[x, y + 1.5 * s], [x - .8 * s, y + 2.6 * s]], .75, .07 * s); this.line([[x, y + 1.6 * s], [x + .8 * s, y + 2.5 * s]], .75, .07 * s);
    for (const [a, b, r] of [[-1, 2.7, .7], [1, 2.6, .7], [-.4, 3, .8], [.5, 3, .75], [0, 2.75, .8]]) this.ell(x + a * s, y + b * s, r * s, r * .55 * s, d * .7, d + .25, .8, .03);
    for (let i = 0; i < 26; i++) { const a = x + this.j(1.5) * s, b = y + (2.7 + this.j(.35)) * s; this.curve(c => c.arc(a, b, .13 * s, 0, Math.PI), .75, .03); }
    return this;
  }
  cypress(x, y, s) { this.path(c => { c.moveTo(x, y); c.bezierCurveTo(x - .55 * s, y + .8 * s, x - .2 * s, y + 2.2 * s, x, y + 3 * s); c.bezierCurveTo(x + .2 * s, y + 2.2 * s, x + .55 * s, y + .8 * s, x, y); }, .45, .85, .8, .03, [x - .4 * s, y, x + .4 * s, y + 3 * s]); return this; }
  // Weißer Glasurrand um das ganze Motiv, wie bei frei konturierten "figuras de convite"
  rim(r = .09, color = '#fff') {
    const o = document.createElement('canvas'); o.width = this.cv.width; o.height = this.cv.height;
    const c = o.getContext('2d'), q = r * this.ppu;
    for (let i = 0; i < 20; i++) c.drawImage(this.cv, q * Math.cos(i / 20 * TAU), q * Math.sin(i / 20 * TAU));
    c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, o.width, o.height);
    c.globalCompositeOperation = 'source-over'; c.drawImage(this.cv, 0, 0); this.cv = o; return this;
  }
}

/* ---------- Häuser ---------- */
function house(p, x, y, w, h, o = {}) {
  const r = p.r, lean = p.j(.05), base = o.base ?? .03 + r() * .12;
  p.poly([[x, y], [x + w, y], [x + w + lean, y + h], [x + lean, y + h]], base, base + .16, .8, .055);
  const look = r();
  if (look < .32) {                            // gekachelte Fassade
    const c = p.c; c.save(); c.beginPath(); c.rect(x + .06, y + 1.9, w - .12, h - 2); c.clip();
    for (let a = x; a < x + w + .4; a += .36) for (let b = y + 1.9; b < y + h + .3; b += .36) p.poly([[a, b + .18], [a + .18, b], [a + .36, b + .18], [a + .18, b + .36]], null, null, .36, .03).ell(a + .18, b + .18, .05, .05, .45, null, null);
    c.restore();
  } else if (look < .55) p.hatch(x + w * .72, y + .1, w * .27, h - .2, .13, .3);
  // Dach
  const rh = o.roof ?? .7 + r() * .7;
  p.poly([[x - .2, y + h - .05], [x + w + .2, y + h - .05], [x + w - .15, y + h + rh], [x + .15, y + h + rh]], .42, .66, .85, .055);
  for (let a = x; a < x + w; a += .27) p.line([[a, y + h], [a + (x + w / 2 - a) * .12, y + h + rh - .05]], .78, .03);
  for (let a = x - .18; a < x + w + .1; a += .27) p.curve(c => c.arc(a + .13, y + h - .03, .13, Math.PI, 0), .85, .04);
  if (r() < .5) { const a = x + w * (.25 + r() * .4); p.rect(a, y + h + rh * .6, .4, .9, .1, .3).rect(a - .06, y + h + rh * .6 + .9, .52, .12, .4); }
  // Fenster
  const n = Math.max(1, Math.floor(w / 1.25)), fl = Math.max(1, Math.floor((h - 1.9) / 1.75));
  for (let k = 0; k < fl; k++) for (let i = 0; i < n; i++) {
    const cx = x + w * (i + .5) / n, b = y + 2.15 + k * 1.75, ww = .56, wh = 1;
    p.rect(cx - ww / 2 - .08, b - .08, ww + .16, wh + .16, 0, null, .7, .04);
    const lit = r() < (o.lit ?? .13);
    p.rect(cx - ww / 2, b, ww, wh, lit ? yel(.75) : .72, lit ? yel(1, .15) : .9, .85, .035);
    p.line([[cx, b], [cx, b + wh]], 0, .05).line([[cx - ww / 2, b + wh * .6], [cx + ww / 2, b + wh * .6]], 0, .05);
    const t = r();
    if (t < .4) {                              // Eisenbalkon
      p.rect(cx - .5, b - .16, 1, .09, .75); for (let q = -.46; q <= .47; q += .115) p.line([[cx + q, b - .1], [cx + q, b + .34]], .85, .028);
      p.line([[cx - .5, b + .35], [cx + .5, b + .35]], .85, .05);
      if (r() < .5) for (let q = 0; q < 7; q++) p.ell(cx + p.j(.45), b - .12 + p.j(.18), .1, .08, .5, null, .8, .02);
    } else if (t < .62) { p.rect(cx - ww / 2 - .3, b, .22, wh, .4, .55, .8, .03).rect(cx + ww / 2 + .08, b, .22, wh, .4, .55, .8, .03); }
    else if (t < .74) p.ell(cx, b - .1, .28, .1, .55, null, .8, .03);
  }
  // Tür
  const dx = x + w * (.25 + r() * .3); p.arch(dx - .08, y, .96, 1.62, 0, null, .7, .04).arch(dx, y, .8, 1.5, .55, .8);
  p.line([[dx + .4, y], [dx + .4, y + 1.4]], .9, .03); if (w > 2.6) p.rect(dx + 1.1, y + .55, .6, .6, .7, .9).line([[dx + 1.4, y + .55], [dx + 1.4, y + 1.15]], 0, .04);
}
export function town(seed, w = 25, o = {}) {
  const p = new Pen(w, o.h ?? 13, o.ppu ?? 74, seed); let x = .5;
  while (x < w - 2.2) { const ww = Math.min(w - .5 - x, (o.min ?? 2.1) + p.r() * (o.var ?? 1.9)), h = (o.low ?? 5) + p.r() * (o.high ?? 4.4); house(p, x, 0, ww, h, o); x += ww + (p.r() < .16 ? .5 : .02); }
  if (o.laundry) for (let k = 0; k < 3; k++) laundry(p, 2 + k * 7.5 + p.r() * 2, 5 + p.r() * 1.4, 4);
  return p.rim();
}
function laundry(p, x, y, w) {
  const sag = u => y - Math.sin(u * Math.PI) * .35;
  p.curve(c => { c.moveTo(x, y); for (let i = 1; i <= 12; i++) c.lineTo(x + w * i / 12, sag(i / 12)); }, .85, .045);
  for (let u = .1; u < .88; u += .17) {
    const a = x + u * w, b = sag(u + .05), t = p.r(), d = p.r() < .5 ? .04 : .45;
    if (t < .4) p.poly([[a, b], [a + .5, b], [a + .52, b - .8], [a, b - .84]], d, d + .2, .75, .035).line([[a + .02, b - .6], [a + .5, b - .58]], .6, .05);
    else if (t < .75) p.poly([[a - .1, b - .2], [a + .08, b], [a + .42, b], [a + .6, b - .2], [a + .48, b - .32], [a + .42, b - .25], [a + .42, b - .85], [a + .08, b - .85], [a + .08, b - .25], [a + .02, b - .32]], d, d + .2, .75, .035);
    else p.poly([[a, b], [a + .4, b], [a + .42, b - .9], [a + .24, b - .9], [a + .2, b - .35], [a + .16, b - .9], [a - .02, b - .9]], d + .1, d + .3, .75, .035);
  }
}
export function laundryLine(w = 4) { const p = new Pen(w + .6, 3, 110, 5); for (const x of [.3, w + .3]) p.rect(x - .07, 0, .14, 2.75, .35, .7).ell(x, 2.78, .13, .13, yel(.9), null, .8, .03); laundry(p, .3, 2.62, w); return p.rim(.06); }

/* ---------- Lissabon ---------- */
export function alfama() {                     // Burghügel mit Castelo de São Jorge
  const p = new Pen(46, 17, 44, 21);
  p.path(c => { c.moveTo(0, 0); c.bezierCurveTo(5, 5, 9, 9, 16, 11); c.bezierCurveTo(22, 12.4, 28, 12, 32, 9); c.bezierCurveTo(38, 5, 42, 3, 46, 0); c.closePath(); }, .16, .36, .7, .07);
  const top = x => x < 16 ? 11 * Math.sin(x / 16 * 1.45) : x < 31 ? 11.2 : 11.2 * Math.cos((x - 31) / 15 * 1.5);
  for (let i = 0; i < 60; i++) { const x = 7 + p.r() * 30, y = top(x) - .3 - p.r() * 1.4; p.ell(x, y, .6, .42, .4, .7, .75, .035); }
  // Burg
  p.rect(15, 10.6, 15, 2, .08, .3, .8, .06); p.merlons(15, 12.6, 15, 20, .42, .42);
  for (const [x, h] of [[15, 3.4], [19, 4.3], [23.6, 3.6], [28.2, 4.6]]) { p.rect(x, 10.6, 2, h, .06, .34, .82, .06).merlons(x - .1, 10.6 + h, 2.2, 5, .3, .4); p.rect(x + .85, 10.6 + h - 1.3, .24, .6, .85); p.hatch(x + 1.3, 10.7, .65, h - .2, .16, .4); }
  p.line([[29.2, 15.6], [29.2, 16.9]], .85, .06).poly([[29.2, 16.85], [30.5, 16.6], [29.2, 16.2]], yel(1), null, .8, .04);
  // Häusermeer am Hang
  const rows = [9, 7.6, 6.2, 4.8, 3.4, 2, .6];
  rows.forEach((y, k) => { for (let x = 1; x < 44; x += 1.1 + p.r() * .7) { if (top(x) < y + 1.7) continue; const w = 1 + p.r() * .6, h = 1 + p.r() * .5, d = .02 + p.r() * .12; p.rect(x, y, w, h, d, d + .2, .72, .04).poly([[x - .1, y + h], [x + w + .1, y + h], [x + w - .15, y + h + .42], [x + .15, y + h + .42]], .42, .62, .78, .04); for (let q = .25; q < w - .2; q += .38) p.rect(x + q, y + h * .45, .16, .28, p.r() < .12 ? yel(1) : .8, null, null); } });
  return p.rim(.14);
}
export function dome() {                       // Panteão / Basílica
  const p = new Pen(12, 15, 60, 8);
  p.rect(1, 0, 10, 6, .05, .22).rect(.7, 6, 10.6, .4, .15, .3);
  for (let i = 0; i < 4; i++) { const x = 1.5 + i * 2.5; p.rect(x - .2, .2, .28, 5.8, 0, .2, .65, .04).arch(x + .5, 1.2, 1, 2.6, .55, .85).rect(x + .55, 4.5, .9, .8, .5, .8); }
  for (const x of [.7, 9]) { p.rect(x, 6.4, 2.3, 3.4, .06, .28).arch(x + .75, 7.1, .8, 1.9, .6, .85); p.path(c => { c.moveTo(x - .1, 9.8); c.bezierCurveTo(x + .2, 11.4, x + 2.1, 11.4, x + 2.4, 9.8); c.closePath(); }, .25, .6, .82, .05, [x, 9.8, x + 2.4, 11]); p.line([[x + 1.15, 11], [x + 1.15, 12]], .85, .07); }
  p.rect(3.4, 6.4, 5.2, 2.2, .06, .28); for (let i = 0; i < 6; i++) p.arch(3.65 + i * .82, 6.7, .5, 1.6, .6, .8);
  p.path(c => { c.moveTo(3.2, 8.6); c.bezierCurveTo(3.4, 13.4, 8.6, 13.4, 8.8, 8.6); c.closePath(); }, .2, .62, .82, .06, [3.2, 8.6, 8.8, 12.2]);
  for (let i = -2; i <= 2; i++) p.curve(c => { c.moveTo(6 + i * .95, 8.65); c.quadraticCurveTo(6 + i * 1, 11, 6, 12.2); }, .7, .05);
  p.rect(5.5, 12.1, 1, .9, 0, .3).path(c => { c.arc(6, 13, .55, 0, Math.PI); c.closePath(); }, .4, .7, .8, .05, [5.4, 13, 6.5, 13.6]).line([[6, 13.5], [6, 14.6]], .85, .07).line([[5.7, 14.2], [6.3, 14.2]], .85, .07);
  return p.rim(.12);
}
export function tram() {
  const p = new Pen(5.8, 4.3, 120, 2); const Y = yel(.95, .03), Y2 = yel(.95, .22);
  p.rect(.3, .55, 5.2, 1.35, Y, Y2, .9, .06).rect(.3, 1.75, 5.2, 1.05, 0, .06, .9, .05);
  for (let i = 0; i < 5; i++) p.rect(.55 + i * .97, 1.86, .78, .82, .55, .85, .9, .045).line([[.65 + i * .97, 1.95], [.95 + i * .97, 2.55]], .1, .05);
  p.path(c => { c.moveTo(.1, 2.8); c.quadraticCurveTo(.3, 3.2, .9, 3.22); c.lineTo(4.9, 3.22); c.quadraticCurveTo(5.5, 3.2, 5.7, 2.8); c.closePath(); }, .1, .4, .9, .06);
  p.rect(.15, .42, 5.5, .2, .75).rect(1.9, .85, 2, .55, 0, null, .85, .04);
  for (const x of [1.2, 4.6]) p.ell(x, .38, .36, .36, .85, null, .95, .05).ell(x, .38, .15, .15, .2, null, null);
  p.ell(5.35, 1.35, .15, .15, yel(1), null, .9, .04).ell(.45, 1.35, .15, .15, 0, null, .9, .04);
  const c = p.c; c.save(); c.scale(1, -1); c.font = '700 .46px Georgia,serif'; c.textAlign = 'center'; c.fillStyle = g(.9); c.fillText('28', 2.9, -.96); c.restore();
  p.line([[2.8, 3.2], [3.6, 4.15]], .9, .06).line([[3.3, 4.18], [3.9, 4.1]], .9, .07);
  return p.rim(.07);
}
export function lamp() {
  const p = new Pen(1.7, 4.9, 100, 4);
  p.rect(.62, 0, .46, .35, .55, .8).rect(.77, .3, .16, 3, .5, .85).ell(.85, 1.2, .16, .1, .5, .8).ell(.85, 3.1, .18, .1, .5, .8);
  p.curve(c => { c.moveTo(.85, 2.9); c.bezierCurveTo(.2, 2.9, .25, 3.4, .45, 3.2); }, .85, .06).curve(c => { c.moveTo(.85, 2.9); c.bezierCurveTo(1.5, 2.9, 1.45, 3.4, 1.25, 3.2); }, .85, .06);
  p.poly([[.6, 3.35], [1.1, 3.35], [1.27, 4.1], [.43, 4.1]], yel(.7, 0), yel(1), .9, .06).line([[.85, 3.35], [.85, 4.1]], .85, .04).poly([[.35, 4.1], [1.35, 4.1], [1, 4.5], [.7, 4.5]], .6, .85).ell(.85, 4.6, .09, .1, .8);
  return p.rim(.06);
}

/* ---------- Belém ---------- */
export function belem() {
  const p = new Pen(16, 17, 74, 9);
  p.poly([[1, 0], [15.4, 0], [15, 4.6], [1.4, 4.6]], .04, .24, .85, .07); p.hatch(12.4, .1, 2.6, 4.4, .16, .4);
  for (let i = 0; i < 8; i++) p.ell(2.4 + i * 1.65, 1.9, .36, .3, .8, null, .85, .05);
  p.curve(c => { c.moveTo(1.2, 3); for (let i = 0; i < 40; i++) c.lineTo(1.2 + i * .35, 3 + (i % 2) * .16); }, .7, .06);
  const shields = (x, y, w, n) => { for (let i = 0; i < n; i++) { const a = x + w * i / n + .06, s = w / n - .12; p.path(c => { c.moveTo(a, y + .95); c.lineTo(a, y + .3); c.quadraticCurveTo(a + s / 2, y - .15, a + s, y + .3); c.lineTo(a + s, y + .95); c.quadraticCurveTo(a + s / 2, y + 1.25, a, y + .95); }, 0, .15, .8, .045, [a, y, a + s, y + 1]); p.line([[a + s / 2, y + .16], [a + s / 2, y + .95]], yel(1, .1), .13).line([[a + .12, y + .62], [a + s - .12, y + .62]], yel(1, .1), .13); } };
  shields(1.2, 4.6, 14, 14);
  const turret = (x, y, s = 1) => { p.poly([[x + .2 * s, y - .7 * s], [x + .7 * s, y - .7 * s], [x + .95 * s, y], [x - .05 * s, y]], .15, .4).rect(x, y, .9 * s, 1.3 * s, .03, .3).rect(x + .36 * s, y + .4 * s, .16 * s, .5 * s, .85); p.path(c => { c.moveTo(x - .08 * s, y + 1.3 * s); c.bezierCurveTo(x - .1 * s, y + 2 * s, x + .35 * s, y + 2.15 * s, x + .45 * s, y + 2.35 * s); c.bezierCurveTo(x + .55 * s, y + 2.15 * s, x + s, y + 2 * s, x + .98 * s, y + 1.3 * s); c.closePath(); }, .2, .6, .85, .05, [x, y, x + s, y + 2 * s]); for (const q of [.2, .45, .7]) p.curve(c => { c.moveTo(x + q * s, y + 1.32 * s); c.quadraticCurveTo(x + (q * 1.25 - .11) * s, y + 1.9 * s, x + .45 * s, y + 2.3 * s); }, .75, .035); };
  for (const x of [.5, 14.5]) turret(x, 4.8);
  // Hauptturm
  p.rect(5, 5.5, 6, 7.4, .03, .26, .85, .07).hatch(9.8, 5.6, 1.1, 7.2, .15, .38);
  p.curve(c => { for (const y of [7.9, 10.6]) { c.moveTo(4.9, y); c.lineTo(11.1, y); } }, .8, .11);
  p.rect(5.6, 8.05, 4.8, .8, 0, .2); for (let i = 0; i < 7; i++) p.arch(5.75 + i * .67, 8.9, .5, 1.3, .65, .85); for (let q = 5.7; q < 10.4; q += .22) p.line([[q, 8.1], [q, 8.8]], .6, .035); p.rect(5.5, 10.2, 5, .22, .3);
  for (const x of [6.1, 8.9]) { p.arch(x, 6, .95, 1.5, 0, null, .7).arch(x + .12, 6, .7, 1.3, .7, .9); p.arch(x, 11, .95, 1.5, 0, null, .7).arch(x + .12, 11, .7, 1.3, .7, .9); }
  p.ell(8, 7, .42, .42, 0, .2).line([[8, 6.7], [8, 7.3]], .8, .1).line([[7.7, 7], [8.3, 7]], .8, .1);
  shields(4.7, 12.8, 6.6, 7); for (const x of [4.3, 10.8]) turret(x, 12.6);
  p.rect(6.3, 13.9, 3.4, 1.7, .05, .28).merlons(6.2, 15.6, 3.6, 6, .38, .45); p.arch(7.6, 14, .8, 1.3, .7, .9);
  return p.rim(.1);
}
export function bridge25() {
  const p = new Pen(64, 16, 36, 3), Y = 5.6, T = [15, 47];
  const cab = x => { if (x < 15) return Y + .4 + 9.4 * (x / 15) ** 2; if (x > 47) return Y + .4 + 9.4 * ((64 - x) / 17) ** 2; const u = (x - 31) / 16; return Y + 1 + 8.8 * u * u; };
  for (let x = 1; x < 64; x += 1) p.line([[x, Y], [x, cab(x)]], .55, .05);
  p.rect(0, Y - .7, 64, .22, .6).rect(0, Y, 64, .28, .5, .7); for (let x = 0; x < 64; x += 1.2) p.line([[x, Y - .6], [x + .6, Y], [x + 1.2, Y - .6]], .65, .06);
  p.curve(c => { c.moveTo(0, cab(0)); for (let x = 0; x <= 64; x += .5) c.lineTo(x, cab(x)); }, .8, .17);
  for (const x of T) { p.poly([[x - 1.3, 0], [x + 1.3, 0], [x + 1, 1.6], [x - 1, 1.6]], .15, .4, .8, .07); p.poly([[x - .8, 1.6], [x - .5, 1.6], [x - .38, 15.4], [x - .66, 15.4]], .35, .6, .8, .07).poly([[x + .5, 1.6], [x + .8, 1.6], [x + .66, 15.4], [x + .38, 15.4]], .35, .6, .8, .07); for (let y = 1.7; y < 14; y += 2.3) if (y < 4 || y > 6) p.line([[x - .6, y], [x + .6, y + 2.2]], .75, .1).line([[x + .6, y], [x - .6, y + 2.2]], .75, .1); }
  return p.rim(.1);
}
export function cristo() {
  const p = new Pen(12, 19, 44, 6);
  p.path(c => { c.moveTo(0, 0); c.quadraticCurveTo(6, 5, 12, 0); }, .3, .5, .7, .06);
  for (const x of [4.1, 7]) p.rect(x, 1.6, .9, 9, .05, .35); p.arch(4.9, 1.6, 2.2, 8.2, .25, .45).rect(3.7, 10.5, 4.6, .8, .1, .35);
  p.poly([[5.3, 11.3], [6.7, 11.3], [6.5, 15.3], [10, 15.5], [10, 16], [6.5, 16.1], [5.5, 16.1], [2, 16], [2, 15.5], [5.5, 15.3]], .04, .35, .8, .06).ell(6, 16.6, .4, .5, .05, .3); for (const x of [5.6, 6, 6.35]) p.line([[x, 11.4], [x, 15.2]], .55, .05);
  return p.rim(.12);
}
export function caravel() {
  const p = new Pen(13, 14, 74, 12);
  for (const [x, h] of [[3.2, 9.6], [6.6, 13], [9.8, 10]]) p.line([[x, 2], [x, h]], .85, .17);
  const sail = (x, y, w, h, cross) => { p.path(c => { c.moveTo(x - w / 2, y + h); c.quadraticCurveTo(x, y + h - .25, x + w / 2, y + h); c.bezierCurveTo(x + w * .62, y + h * .6, x + w * .72, y + h * .3, x + w / 2 + .1, y); c.quadraticCurveTo(x + .3, y + .55, x - w / 2, y); c.bezierCurveTo(x - w * .28, y + h * .35, x - w * .32, y + h * .7, x - w / 2, y + h); }, 0, .3, .85, .06, [x - w / 2, y, x + w * .7, y + h]); p.line([[x - w / 2 - .25, y + h + .05], [x + w / 2 + .25, y + h + .05]], .85, .12);
    if (cross) { const a = x + .22, b = y + h * .5, s = h * .26; for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.poly([[a + ux * s * .1 - uy * s * .16, b + uy * s * .1 - ux * s * .16], [a + ux * s - uy * s * .36, b + uy * s - ux * s * .36], [a + ux * s + uy * s * .36, b + uy * s + ux * s * .36], [a + ux * s * .1 + uy * s * .16, b + uy * s * .1 + ux * s * .16]], yel(1, .08), null, .6, .03); } };
  sail(6.7, 4.6, 4, 4.1, 1); sail(6.7, 9.3, 2.8, 2.4, 0); sail(9.9, 5, 2.4, 3, 1);
  p.path(c => { c.moveTo(3.4, 9.7); c.quadraticCurveTo(1.7, 6.4, .5, 5.2); c.quadraticCurveTo(3.6, 4.7, 4.9, 5.4); c.quadraticCurveTo(4.5, 7.6, 3.4, 9.7); }, .04, .3, .85, .06, [.5, 5, 4.6, 9]);
  p.curve(c => { for (const [a, b, d, e] of [[6.6, 12.6, 1.2, 3.8], [6.6, 12.6, 11.8, 3.9], [9.8, 9.8, 12.8, 5]]) { c.moveTo(a, b); c.lineTo(d, e); } }, .6, .04);
  p.path(c => { c.moveTo(.8, 4.4); c.lineTo(3.2, 4.1); c.lineTo(3.4, 3.1); c.quadraticCurveTo(6.5, 2.4, 9.8, 3.1); c.lineTo(10, 3.7); c.lineTo(12.4, 4.4); c.bezierCurveTo(11.8, 2, 11, .4, 9, .2); c.lineTo(3.4, .2); c.bezierCurveTo(1.6, .5, 1, 2.4, .8, 4.4); }, .3, .75, .9, .08, [.8, .2, 12.4, 4.4]);
  p.curve(c => { for (const y of [.9, 1.5, 2.1]) { c.moveTo(1.6, y + .4); c.quadraticCurveTo(6.5, y - .35, 11.4, y + .4); } }, .85, .05); for (let i = 0; i < 6; i++) p.rect(3.6 + i * 1.05, 1.6, .36, .34, yel(.8), null, .9, .04);
  p.poly([[6.6, 13], [8.3, 13.5], [8, 13.1], [8.4, 12.7], [6.6, 12.6]], yel(1), null, .8, .04); p.line([[12, 4.2], [12.9, 5.2]], .85, .14);
  return p.rim(.09);
}
export function jeronimos() {
  const p = new Pen(26, 14, 60, 14);
  p.rect(.5, 0, 25, 6.4, .04, .2, .82, .07);
  for (let i = 0; i < 9; i++) { const x = 1 + i * 2.75; if (i === 4) continue; p.rect(x - .28, 0, .32, 6.8, 0, .25, .7, .045).poly([[x - .32, 6.8], [x + .08, 6.8], [x - .12, 8]], .1, .5, .8, .045); p.arch(x + .55, .8, 1.5, 4.6, .55, .85).line([[x + 1.3, .8], [x + 1.3, 4.6]], .05, .09).curve(c => { c.arc(x + .93, 4, .36, 0, Math.PI); c.moveTo(x + 2.03, 4); c.arc(x + 1.67, 4, .36, 0, Math.PI); }, .05, .08); p.ell(x + 1.3, 4.85, .2, .2, 0, null, .7, .03); }
  for (let x = .5; x < 25.4; x += .5) p.path(c => { c.moveTo(x, 6.4); c.quadraticCurveTo(x + .25, 7.5, x + .5, 6.4); }, 0, .3, .72, .04, [x, 6.4, x + .5, 7.2]);
  p.rect(11.5, 0, 3.6, 8.2, .03, .2, .85, .06).arch(12.2, 0, 2.2, 4, .25, .5).arch(12.6, 0, 1.4, 3.2, .7, .9); for (const x of [11.4, 14.9]) p.poly([[x, 0], [x + .4, 0], [x + .4, 8.4], [x + .2, 9.9], [x, 8.4]], .02, .35); p.arch(12.7, 4.8, 1.2, 2.5, .6, .85).ell(13.3, 7.7, .28, .28, yel(1), null, .8, .04);
  p.rect(20.6, 6.4, 3.2, 4.4, .04, .28).arch(21.5, 7.4, 1.3, 2.6, .6, .85); p.path(c => { c.moveTo(20.5, 10.8); c.bezierCurveTo(20.6, 13, 23.8, 13, 23.9, 10.8); c.closePath(); }, .25, .6, .85, .06, [20.5, 10.8, 23.9, 12.6]); p.line([[22.2, 12.4], [22.2, 13.7]], .85, .08);
  return p.rim(.12);
}
export function boat() {                       // bemalter Moliceiro
  const p = new Pen(4.4, 2.4, 120, 7);
  p.path(c => { c.moveTo(.15, 2.1); c.quadraticCurveTo(.5, 1.25, 1.1, 1.02); c.lineTo(3.4, 1.02); c.quadraticCurveTo(4, 1.2, 4.2, 1.75); c.bezierCurveTo(4.1, .7, 3.8, .25, 3.2, .12); c.lineTo(1.3, .12); c.bezierCurveTo(.5, .3, .1, 1.1, .15, 2.1); }, .55, .85, .92, .06);
  p.path(c => { c.moveTo(.45, 1.05); c.quadraticCurveTo(2.2, .55, 4, 1.02); c.lineTo(3.95, .82); c.quadraticCurveTo(2.2, .35, .5, .83); c.closePath(); }, yel(1), null, .9, .04);
  for (let i = 0; i < 5; i++) p.ell(1.2 + i * .5, .36, .1, .1, 0, null, null); p.rect(1, .95, 2.5, .12, .1, .3); return p.rim(.06);
}

/* ---------- Porto ---------- */
export function luis() {                       // Ponte Dom Luís I
  const p = new Pen(48, 18, 48, 5), arc = x => { const u = (x - 24) / 19; return 14 * (1 - u * u); };
  for (const x of [4.2, 43]) { p.rect(x - 1.3, 0, 3.4, 15.4, .06, .3, .8, .07); for (let y = .8; y < 15; y += .8) p.line([[x - 1.3, y], [x + 2.1, y]], .35, .04); p.rect(x - 1.6, 14.6, 4, .5, .1, .3); }
  p.curve(c => { c.moveTo(5, .3); for (let x = 5; x <= 43; x += .5) c.lineTo(x, arc(x)); }, .82, .2).curve(c => { c.moveTo(5, 2.6); for (let x = 5; x <= 43; x += .5) c.lineTo(x, arc(x) * .9 + 2.55); }, .82, .24);
  for (let x = 5; x < 43; x += 1) { const a = arc(x), b = a * .9 + 2.55, x2 = x + 1, a2 = arc(x2), b2 = a2 * .9 + 2.55; p.line([[x, a], [x, b]], .7, .07).line([[x, a], [x2, b2]], .6, .06).line([[x, b], [x2, a2]], .6, .06); }
  for (let x = 7; x < 43; x += 2.8) { if (arc(x) > 4) p.line([[x, 4], [x, arc(x)]], .6, .06); if (arc(x) * .9 + 2.5 < 14.6) p.line([[x, arc(x) * .9 + 2.5], [x, 15]], .7, .1); }
  p.rect(2, 3.5, 44, .4, .45, .7); p.rect(0, 15, 48, .7, .3, .55, .85, .07); for (let x = 0; x < 48; x += .7) p.line([[x, 15.1], [x + .35, 15.6], [x + .7, 15.1]], .8, .05); for (let x = 0; x < 48; x += .4) p.line([[x, 15.7], [x, 16.3]], .7, .035); p.line([[0, 16.3], [48, 16.3]], .8, .08);
  return p.rim(.1);
}
export function clerigos() {
  const p = new Pen(6, 19, 60, 15);
  p.rect(1, 0, 4, 6, .04, .3).rect(.7, 6, 4.6, .4, .1, .35).rect(1.3, 6.4, 3.4, 4, .04, .3).rect(1, 10.4, 4, .4, .1, .35).rect(1.6, 10.8, 2.8, 3, .04, .3).rect(1.3, 13.8, 3.4, .3, .1, .35);
  p.arch(2.3, 1.2, 1.4, 3.6, .55, .85).arch(2.4, 7, 1.2, 2.6, .6, .85).arch(2.5, 11.3, 1, 1.9, .6, .85).ell(3, 5.3, .35, .35, 0, .2);
  for (const [x, y] of [[.9, 6.4], [5.1, 6.4], [1.2, 10.8], [4.8, 10.8], [1.5, 14.1], [4.5, 14.1]]) p.ell(x, y + .3, .17, .32, .1, .5);
  p.rect(2.1, 14.1, 1.8, 1.4, .05, .3); p.path(c => { c.moveTo(1.9, 15.5); c.bezierCurveTo(1.9, 17.2, 4.1, 17.2, 4.1, 15.5); c.closePath(); }, .25, .6, .8, .05, [1.9, 15.5, 4.1, 17]); p.line([[3, 16.8], [3, 18.6]], .85, .09).line([[2.65, 18], [3.35, 18]], .85, .09); return p.rim(.1);
}
export function vineyard() {                   // Weinterrassen am Douro
  const p = new Pen(50, 14, 40, 16);
  const hill = (x0, x1, h, d) => { const w = x1 - x0, f = u => h * Math.sin(u * Math.PI) ** .8; p.path(c => { c.moveTo(x0, 0); for (let i = 0; i <= 40; i++) c.lineTo(x0 + w * i / 40, f(i / 40)); c.closePath(); }, d, d + .26, .75, .07, [x0, 0, x1, h]); for (let y = .7; y < h - .4; y += .72) { const u0 = Math.asin((y / h) ** 1.25) / Math.PI, a = x0 + w * u0 + .25, b = x1 - w * u0 - .25; p.curve(c => { c.moveTo(a, y); c.quadraticCurveTo((a + b) / 2, y - .5, b, y); }, .55, .05); for (let x = a + .3; x < b - .2; x += .42) { const k = (x - a) / (b - a); p.ell(x, y + .14 - 1 * k * (1 - k), .13, .1, .7, null, null); } } };
  hill(16, 42, 12.5, .08); hill(-6, 24, 10, .14); hill(30, 57, 9, .16);
  for (const [x, y, s] of [[12, 9.4, .8], [13, 9.5, 1], [31, 12, .9], [44, 8.6, 1], [45.2, 8.4, .8]]) p.cypress(x, y, s);
  p.rect(27, 12, 3, 1.1, .02, .2).poly([[26.8, 13.1], [30.2, 13.1], [29.7, 13.7], [27.3, 13.7]], .5, .7); return p.rim(.12);
}
export function rabelo() {
  const p = new Pen(6.4, 5.6, 110, 17);
  p.line([[3, 1], [3, 5.4]], .85, .13); p.path(c => { c.moveTo(1.2, 5.1); c.lineTo(4.9, 5.1); c.quadraticCurveTo(5.6, 3.6, 4.8, 2.3); c.quadraticCurveTo(3, 2.8, 1.3, 2.3); c.quadraticCurveTo(2, 3.7, 1.2, 5.1); }, .02, .26, .85, .06, [1.2, 2.3, 5.4, 5]); for (const x of [2.2, 3, 3.9]) p.curve(c => { c.moveTo(x, 5); c.quadraticCurveTo(x + .4, 3.8, x, 2.6); }, .4, .04); p.ell(3.3, 3.75, .55, .55, yel(.9), null, .7, .05).ell(3.3, 3.75, .3, .3, 0, null, .7, .04);
  p.path(c => { c.moveTo(0.1, 2.2); c.quadraticCurveTo(.8, 1.2, 1.5, 1.05); c.lineTo(5, 1.05); c.quadraticCurveTo(5.9, 1.2, 6.3, 2); c.bezierCurveTo(6, .6, 5.4, .15, 4.6, .1); c.lineTo(1.8, .1); c.bezierCurveTo(.9, .2, .3, 1.1, .1, 2.2); }, .5, .85, .9, .06);
  p.curve(c => { c.moveTo(.6, 1.2); c.quadraticCurveTo(3.2, .35, 5.8, 1.15); }, yel(1), .1); p.rect(.7, .95, 5, .13, .12, .3); return p.rim(.06);
}
export function barrel() {
  const p = new Pen(1.6, 1.6, 150, 3); p.ell(.8, .8, .66, .66, .5, .8, .95, .07).ell(.8, .8, .5, .5, 0, .3, .9, .06); for (const x of [.55, .8, 1.05]) p.line([[x, .36], [x, 1.24]], .8, .035); p.ell(.8, .8, .1, .1, .85); return p.rim(.075, FOE);
}

/* ---------- Cabo da Roca ---------- */
export function cliffs(seed = 1) {
  const p = new Pen(40, 13, 46, seed), t = [[0, 0], [0, 5]]; let y = 6; for (let x = 1.5; x < 38; x += 1.6) { y = Math.max(5, Math.min(11, y + p.j(1.3) + .12)); t.push([x, y]); } t.push([39, 3], [40, 0]);
  p.poly(t, .1, .42, .82, .08); for (let i = 0; i < 90; i++) { const x = 1 + p.r() * 37, h = 1 + p.r() * 3, b = p.r() * 5; p.line([[x, b + h], [x + p.j(.4), b + h * .4], [x + p.j(.5), b]], .35 + p.r() * .4, .04 + p.r() * .06); if (i % 3 === 0) p.poly([[x, b + h], [x + .8, b + h * .8], [x + .6, b], [x + .1, b + .3]], .35, .6, null); }
  for (let i = 2; i < t.length - 2; i++) for (let k = 0; k < 5; k++) p.curve(c => c.arc(t[i][0] + k * .32, t[i][1] + .02, .15, 0, Math.PI), .7, .05); return p.rim(.12);
}
export function mill() {
  const p = new Pen(6, 7.4, 80, 18); p.poly([[1, 0], [5, 0], [4.5, 5], [1.5, 5]], .02, .28, .85, .07).rect(1, 0, 4, .55, .55, .8); p.poly([[1.2, 5], [4.8, 5], [3, 7.2]], .5, .8, .88, .07); p.arch(2.5, 0, 1, 1.9, .6, .85).rect(2.65, 3, .7, .8, .7, .9).line([[3, 3], [3, 3.8]], 0, .06); return p.rim(.09);
}
export function sails() {
  const p = new Pen(8, 8, 74, 19); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .3, q = (r, o) => [4 + r * Math.cos(a) - o * Math.sin(a), 4 + r * Math.sin(a) + o * Math.cos(a)]; p.line([[4, 4], q(3.7, 0)], .85, .12).poly([q(.9, 0), q(3.6, 0), q(3.1, 1.5)], 0, .22, .85, .055).line([q(2, .02), q(1.9, .7)], .4, .04); } p.ell(4, 4, .3, .3, yel(1), null, .85, .06); return p.rim(.08);
}
export function lighthouse() {
  const p = new Pen(12, 18, 80, 20);
  p.rect(.6, 0, 10.8, 3.2, .02, .16, .85, .07); p.poly([[.3, 3.2], [11.7, 3.2], [11, 4.3], [1, 4.3]], .45, .7, .88, .06); for (let x = .8; x < 11.4; x += .34) p.line([[x, 3.25], [x + (6 - x) * .06, 4.25]], .8, .035);
  for (const x of [1.4, 3, 8.2, 9.8]) p.rect(x, 1, .8, 1.2, .7, .9).line([[x + .4, 1], [x + .4, 2.2]], 0, .06);
  p.poly([[4.4, 0], [7.6, 0], [7.1, 13], [4.9, 13]], .02, .25, .88, .07); for (let k = 0; k < 3; k++) { const y = 3.6 + k * 3.3, w = 1.52 - y * .038; p.poly([[6 - w, y], [6 + w, y], [6 + w - .06, y + 1.6], [6 - w + .06, y + 1.6]], .5, .85, .88, .05); } for (const y of [2.2, 5.7, 9, 12]) p.rect(5.75, y, .5, .75, .75, .9);
  p.arch(5.4, 0, 1.2, 1.8, .6, .85); p.rect(4.2, 13, 3.6, .35, .3, .6); for (let x = 4.25; x < 7.8; x += .3) p.line([[x, 13.3], [x, 14]], .85, .05); p.line([[4.2, 14], [7.8, 14]], .85, .08);
  p.rect(5, 13.35, 2, 2, yel(.6, 0), yel(1), .88, .08); p.line([[5.66, 13.4], [5.66, 15.3]], .85, .06).line([[6.33, 13.4], [6.33, 15.3]], .85, .06); p.path(c => { c.moveTo(4.7, 15.35); c.bezierCurveTo(4.9, 17, 7.1, 17, 7.3, 15.35); c.closePath(); }, .5, .85, .88, .07, [4.7, 15.3, 7.3, 16.6]); p.line([[6, 16.5], [6, 17.7]], .88, .1); return p.rim(.1);
}
export function bigWave() {                    // Nazaré
  const p = new Pen(24, 14, 50, 22);
  p.path(c => { c.moveTo(0, 0); c.bezierCurveTo(5, 1, 8, 5, 10, 9); c.bezierCurveTo(12, 13.4, 18, 14, 20.6, 10.4); c.bezierCurveTo(21.6, 8.6, 20.4, 7.4, 19.4, 8.2); c.bezierCurveTo(17, 10, 14.6, 8, 15, 5.2); c.bezierCurveTo(15.4, 2.6, 19, 1, 24, 0); c.closePath(); }, .18, .6, .85, .09);
  for (let i = 1; i < 10; i++) p.curve(c => { const k = i / 10; c.moveTo(2 + i * 1.1, 0); c.bezierCurveTo(6 + i * .8, 1.5, 9 + i * .55, 5, 10.4 + i * .43, 8.6 - i * .3); c.quadraticCurveTo(12 + k * 2.6, 12 - k * 2.6, 15 + k, 11.9 - k * 2.2); }, i % 2 ? .7 : .05, i % 2 ? .09 : .16);
  for (let i = 0; i < 44; i++) { const u = i / 43, a = 2.5 - u * 3.1, x = 16.6 + 4.1 * Math.cos(a) + p.j(.35), y = 9.7 + 3 * Math.sin(a) + p.j(.35), r = .28 + p.r() * .4; p.ell(x, y, r, r, 0, .06, .72, .05); p.curve(c => c.arc(x, y, r * .5, 0, 4), .5, .05); }
  for (let i = 0; i < 30; i++) p.ell(18.5 + p.j(3.2), 5.5 + p.j(3), .1 + p.r() * .13, .12, 0, null, .6, .03); return p.rim(.12);
}

/* ---------- Himmel, Meer, Rahmen ---------- */
export function cloud(seed) {
  const p = new Pen(9, 4, 56, seed), b = []; for (let i = 0; i < 9; i++) b.push([1.5 + i * .75 + p.j(.2), 1.1 + Math.sin(i / 8 * Math.PI) * (.8 + p.r()), .6 + p.r() * .55]);
  for (const [x, y, r] of b) p.ell(x, y, r, r * .85, 0, .16, .5, .06); for (const [x, y, r] of b) p.ell(x, y - .1, r * .93, r * .75, 0, .12, null); for (const [x, y, r] of b) p.curve(c => { c.arc(x, y, r * .5, .4, 3.6); }, .32, .05); p.ell(4.5, 1.35, 2.6, .8, .02, .14, null).ell(4.5, .8, 3.8, .42, .05, .22, .4, .05); return p.rim(.1);
}
export function sun() {
  const p = new Pen(12, 12, 50, 1); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, w = .2, l = i % 2 ? 4.4 : 5.6, q = (r, o) => [6 + r * Math.cos(a + o), 6 + r * Math.sin(a + o)]; if (i % 2) p.path(c => { c.moveTo(...q(2.5, -w)); c.quadraticCurveTo(...q(3.5, .22), ...q(l, 0)); c.quadraticCurveTo(...q(3.4, .3), ...q(2.5, w)); }, yel(.8), null, .6, .06); else p.poly([q(2.5, -w), q(l, 0), q(2.5, w)], yel(1, .03), yel(1, .2), .65, .06); }
  p.ell(6, 6, 2.6, 2.6, yel(.55, 0), yel(.95, .08), .7, .08); for (const x of [5.1, 6.9]) { p.curve(c => c.arc(x, 6.4, .42, .3, 2.8), .8, .08); p.ell(x, 6.42, .15, .17, .85, null, null); p.curve(c => c.arc(x, 6.75, .45, .5, 2.6), .7, .07); } p.line([[6, 6.4], [5.8, 5.7], [6.1, 5.6]], .7, .07).curve(c => c.arc(6, 5.45, .75, 3.6, 5.8), .8, .09); for (const x of [4.5, 7.5]) p.ell(x, 5.5, .35, .26, yel(1, .18), null, null); return p.rim(.12);
}
export function waves(seed, d = .3) {          // nahtlos wiederholbar, 8 breit
  const p = new Pen(8, 8, 90, seed), c = p.c; c.fillStyle = g(d + .25); c.fillRect(0, 0, 8, 6.8);
  for (let row = 0; row < 9; row++) for (let k = -1; k < 5; k++) {
    const x = k * 2 + (row % 2), y = 7 - row * .85, D = Math.min(.9, d + row * .055);
    p.path(q => { q.moveTo(x, y - 1.6); q.bezierCurveTo(x + .3, y - .5, x + .7, y + .7, x + 1.45, y + .62); q.bezierCurveTo(x + 1.95, y + .55, x + 1.95, y, x + 1.55, y + .02); q.bezierCurveTo(x + 1.3, y + .04, x + 1.3, y + .3, x + 1.5, y + .32); q.bezierCurveTo(x + 1.1, y + .3, x + 1.15, y - .5, x + 2, y - .6); q.lineTo(x + 2, y - 1.6); q.closePath(); }, D * .6, D + .12, .85, .055, [x, y - 1.2, x + 2, y + .6]);
    for (let i = 1; i < 4; i++) p.curve(q => { q.moveTo(x + .3 * i, y - 1.1); q.quadraticCurveTo(x + .35 + .27 * i, y - .1, x + .85 + .2 * i, y + .5 - i * .14); }, i === 1 ? 0 : D + .2, i === 1 ? .12 : .05);
    for (const [a, b] of [[1.75, .72], [1.95, .4], [1.3, .85]]) p.ell(x + a, y + b, .07, .07, 0, null, .6, .025);
  }
  return p;
}
export function roofs(seed) {                  // nahtlos genug, 16 breit
  const p = new Pen(16, 8, 60, seed), c = p.c; c.fillStyle = g(.5); c.fillRect(0, 0, 16, 5.4); for (let y = 5; y > -1; y -= 1.1) for (let x = -.6 + (y * 7 % 1); x < 15.4; x += 2) { const w = 1.95, d = .03 + p.r() * .1; p.rect(x, y - 1.2, w, 1.4, d, d + .2, .75, .045).poly([[x - .1, y + .2], [x + w + .1, y + .2], [x + w - .3, y + .85], [x + .3, y + .85]], .42, .64, .82, .045); for (let q = x + .1; q < x + w; q += .24) p.line([[q, y + .22], [q + (x + w / 2 - q) * .2, y + .82]], .74, .03); for (const q of [.35, 1.2]) p.rect(x + q, y - .45, .38, .45, p.r() < .15 ? yel(1) : .75, null, .8, .03); } return p;
}
const scroll = (p, x, y, s, f, d = .75, lw = .1) => p.curve(c => { c.moveTo(x, y); c.bezierCurveTo(x + 1.1 * s * f, y + .1 * s, x + 1.3 * s * f, y + 1.3 * s, x + .5 * s * f, y + 1.25 * s); c.bezierCurveTo(x, y + 1.2 * s, x + .1 * s * f, y + .6 * s, x + .5 * s * f, y + .75 * s); }, d, lw);
export function portal() {                     // barocker Bilderrahmen, trennt die Painéis
  const p = new Pen(11, 13, 80, 30);
  for (const x of [.8, 8.2]) { p.rect(x - .25, 0, 2.5, .8, .1, .35).rect(x, .8, 2, 7.4, .04, .24, .85, .07).rect(x - .25, 8.2, 2.5, .55, .1, .35); p.rect(x + .3, 1.2, 1.4, 6.6, 0, .1, .6, .05); for (let i = 0; i < 4; i++) { const y = 1.5 + i * 1.6, f = i % 2 ? 1 : -1; scroll(p, x + 1 - .5 * f, y, .95, f, .7, .12); p.ell(x + 1, y + .1, .17, .17, yel(1), null, .7, .04); for (let k = 0; k < 4; k++) p.ell(x + 1 + f * .5 * Math.cos(k), y + .65 + .4 * Math.sin(k * 1.4), .16, .08, .45, .7, null, 0, k); } p.ell(x + 1, 9.2, .5, .5, .1, .4).ell(x + 1, 9.95, .24, .32, .1, .5); }
  p.path(c => { c.moveTo(.6, 8.75); c.bezierCurveTo(1.6, 11.2, 3.6, 11.2, 5.5, 12.2); c.bezierCurveTo(7.4, 11.2, 9.4, 11.2, 10.4, 8.75); c.lineTo(8.4, 8.75); c.arc(5.5, 7.6, 3.1, .37, Math.PI - .37); c.closePath(); }, .04, .26, .85, .08); for (const f of [1, -1]) { scroll(p, 5.5 + f * 1, 10.7, .7, f, .75, .13); scroll(p, 5.5 + f * 2.5, 10, .75, f, .75, .13); for (let k = 0; k < 5; k++) p.ell(5.5 + f * (1.4 + k * .52), 10.75 - k * .2 + .3, .2, .09, .5, .7, null, 0, f * -.5); }
  p.path(c => { c.moveTo(4.6, 12.3); c.bezierCurveTo(4.3, 10.8, 5, 10.1, 5.5, 9.9); c.bezierCurveTo(6, 10.1, 6.7, 10.8, 6.4, 12.3); c.closePath(); }, 0, .1, .85, .08); for (const [a, b] of [[5.5, 11.6], [5.5, 11.05], [5.5, 10.5], [5.1, 11.05], [5.9, 11.05]]) p.ell(a, b, .13, .16, .75, null, null); return p.rim(.1);
}
export function convite() {                    // figura de convite: einladender Lakai
  const p = new Pen(3.6, 5.6, 110, 31);
  p.path(c => { c.moveTo(1.5, 2.9); c.lineTo(1, 1.5); c.lineTo(2.7, 1.5); c.lineTo(2.2, 2.9); }, .3, .6, .9, .05, [1, 1.5, 2.7, 2.9]);
  for (const x of [1.35, 1.95]) { p.rect(x, .35, .32, 1.25, .02, .3, .85, .045).poly([[x - .08, 0], [x + .55, 0], [x + .5, .22], [x + .3, .4], [x - .04, .38]], .8).rect(x + .05, .26, .2, .14, yel(1), null, .8, .03); }
  p.path(c => { c.moveTo(1.4, 4); c.bezierCurveTo(1, 3.2, .95, 2.2, .7, 1.4); c.quadraticCurveTo(1.2, 1.2, 1.45, 1.45); c.lineTo(1.72, 2.8); c.lineTo(2.1, 1.45); c.quadraticCurveTo(2.7, 1.2, 3, 1.45); c.bezierCurveTo(2.6, 2.3, 2.6, 3.2, 2.3, 4); c.closePath(); }, .4, .75, .9, .055, [.7, 1.4, 3, 4]); p.poly([[1.6, 4], [2.1, 4], [1.98, 2.5], [1.72, 2.5]], .02, .15, .8, .04); for (let y = 2.6; y < 3.8; y += .28) p.ell(1.85, y, .05, .05, yel(1), null, .8, .02);
  p.curve(c => { c.moveTo(2.3, 3.75); c.quadraticCurveTo(2.9, 3.5, 3.25, 3.05); }, .85, .42).curve(c => { c.moveTo(2.3, 3.75); c.quadraticCurveTo(2.9, 3.5, 3.25, 3.05); }, .55, .3).ell(3.32, 2.98, .15, .13, .02, null, .85, .04); p.curve(c => { c.moveTo(1.4, 3.75); c.quadraticCurveTo(.7, 3.6, .55, 4.2); }, .85, .42).curve(c => { c.moveTo(1.4, 3.75); c.quadraticCurveTo(.7, 3.6, .55, 4.2); }, .55, .3); p.line([[.5, 1.6], [.5, 5.2]], .85, .08).poly([[.5, 5.1], [.3, 4.75], [.5, 4.6], [.7, 4.75]], yel(1), null, .85, .04).ell(.52, 4.3, .14, .14, .02, null, .85, .04);
  for (const [x, y] of [[1.45, 4.35], [1.42, 4.6], [2.3, 4.35], [2.33, 4.6], [1.5, 4.85], [2.25, 4.85]]) p.ell(x, y, .22, .19, 0, .2, .6, .04); p.ell(1.87, 4.6, .34, .42, .02, .14, .75, .045); p.ell(1.78, 4.66, .035, .045, .9, null, null).ell(2.02, 4.66, .035, .045, .9, null, null).curve(c => c.arc(1.92, 4.45, .12, 3.5, 5.9), .8, .04); p.poly([[1.25, 4.98], [2.5, 4.98], [2.3, 5.35], [1.88, 5.5], [1.45, 5.35]], .6, .85).ell(1.88, 5.2, .1, .1, yel(1), null, .8, .02); return p.rim(.07);
}
export function pine() { const p = new Pen(5, 5.4, 80, 33); p.tree(2.5, 0, 1.4); return p.rim(.08); }
export function albarrada() {                  // Blumenvase mit Vögeln
  const p = new Pen(3.6, 4.2, 100, 34); for (let i = 0; i < 9; i++) { const a = .5 + i * .27, l = 1.3 + (i % 3) * .3, x = 1.8 + l * Math.cos(a) * .95, y = 1.5 + l * Math.sin(a) * 1.15; p.curve(c => { c.moveTo(1.8, 1.4); c.quadraticCurveTo(1.8 + .3 * Math.cos(a), 2.2, x, y); }, .7, .05); for (let k = 0; k < 6; k++) p.ell(x + .16 * Math.cos(k), y + .16 * Math.sin(k), .13, .1, i % 2 ? .06 : .45, null, .75, .03, k); p.ell(x, y, .09, .09, yel(1), null, .8, .02); }
  p.path(c => { c.moveTo(1.4, 1.6); c.bezierCurveTo(1.5, 1.3, .9, 1.1, 1, .7); c.bezierCurveTo(1.1, .3, 1.4, .3, 1.4, 0); c.lineTo(2.2, 0); c.bezierCurveTo(2.2, .3, 2.5, .3, 2.6, .7); c.bezierCurveTo(2.7, 1.1, 2.1, 1.3, 2.2, 1.6); c.closePath(); }, .03, .3, .85, .05, [1, 0, 2.6, 1.6]); p.line([[1.05, .85], [2.55, .85]], .65, .08).ell(1.8, .6, .14, .1, yel(1), null, .8, .03); return p.rim(.06);
}

/* ---------- Gegner und Fundstücke ---------- */
// Gelb wird bei Gegnern im Shader zu Rot: Vorsicht!
export function gullBody() { const p = new Pen(2, 1.2, 150, 1); p.path(c => { c.moveTo(.15, .65); c.quadraticCurveTo(.7, 1, 1.3, .85); c.quadraticCurveTo(1.5, 1.12, 1.72, .92); c.quadraticCurveTo(1.78, .7, 1.5, .55); c.quadraticCurveTo(1, .18, .15, .65); }, 0, .3, .95, .06, [.2, .2, 1.7, 1]); p.poly([[1.7, .9], [1.97, .74], [1.7, .74]], yel(1), null, .9, .04).ell(1.55, .86, .05, .05, .95, null, null).line([[1.44, 1], [1.62, .95]], .95, .05).poly([[.15, .65], [.02, .8], [.02, .5]], .8); return p.rim(.075, FOE); }
export function gullWing() { const p = new Pen(1, 1.5, 150, 1); p.path(c => { c.moveTo(.2, .08); c.quadraticCurveTo(.05, .9, .1, 1.4); c.quadraticCurveTo(.75, .95, .85, .08); c.closePath(); }, .45, .8, .95, .06); p.line([[.35, .2], [.2, 1]], 0, .05).line([[.55, .2], [.35, .95]], 0, .05); return p.rim(.075, FOE); }
export function sardine() { const p = new Pen(1, 2, 140, 1); p.path(c => { c.moveTo(.5, 1.9); c.bezierCurveTo(.95, 1.4, .8, .8, .55, .45); c.lineTo(.85, .1); c.lineTo(.5, .22); c.lineTo(.15, .1); c.lineTo(.45, .45); c.bezierCurveTo(.2, .8, .05, 1.4, .5, 1.9); }, .06, .7, .95, .06); p.ell(.5, 1.6, .08, .08, yel(1), null, .95, .04).ell(.5, 1.6, .03, .03, .95, null, null); for (const y of [1.3, 1.1, .9, .72]) p.curve(c => c.arc(.5, y, .17, .3, 2.8), .85, .04); return p.rim(.075, FOE); }

/* ---------- Musterkacheln: 2 x 2 Stück, nahtlos ---------- */
export function pattern(kind) {
  const p = new Pen(2, 2, 256, kind + 40), c = p.c; c.fillStyle = '#fff'; c.fillRect(0, 0, 2, 2);
  const four = fn => { for (let i = 0; i < 4; i++) { c.save(); c.translate(1, 1); c.rotate(i * Math.PI / 2); fn(); c.restore(); } };
  const each = fn => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { c.save(); c.translate(a + .5, b + .5); fn(a, b); c.restore(); } };
  if (kind === 0) {                            // Lissabon: Stern und Viertelkreise
    each(() => { for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); p.path(q => { q.moveTo(.5, .5); q.arc(.5, .5, .3, Math.PI, 1.5 * Math.PI); q.closePath(); }, .55, .75, .85, .025).path(q => { q.moveTo(.5, .5); q.arc(.5, .5, .17, Math.PI, 1.5 * Math.PI); q.closePath(); }, yel(.95, .04), null, .8, .02); p.path(q => { q.moveTo(0, 0); q.quadraticCurveTo(.12, .14, 0, .43); q.quadraticCurveTo(-.12, .14, 0, 0); }, .35, .7, .82, .022); c.rotate(Math.PI / 4); p.path(q => { q.moveTo(0, 0); q.quadraticCurveTo(.09, .1, 0, .26); q.quadraticCurveTo(-.09, .1, 0, 0); }, .7, null, .85, .02); c.restore(); } p.ell(0, 0, .085, .085, yel(1), null, .85, .025); });
  } else if (kind === 1) {                     // Belém: Teppichmuster aus dem 17. Jahrhundert, 2 x 2
    four(() => { p.path(q => { q.moveTo(0, .12); q.bezierCurveTo(.3, .2, .34, .5, 0, .74); q.bezierCurveTo(-.34, .5, -.3, .2, 0, .12); }, .5, .8, .88, .03).path(q => { q.moveTo(0, .22); q.bezierCurveTo(.14, .3, .15, .46, 0, .58); q.bezierCurveTo(-.15, .46, -.14, .3, 0, .22); }, yel(.9), null, .8, .02); p.path(q => { q.moveTo(1, 1); q.lineTo(1, .52); q.bezierCurveTo(.75, .55, .55, .75, .52, 1); q.closePath(); }, .55, .75, .88, .03).path(q => { q.moveTo(1, 1); q.lineTo(1, .74); q.quadraticCurveTo(.76, .76, .74, 1); q.closePath(); }, yel(.9), null, .8, .02); p.curve(q => { q.moveTo(.2, .2); q.bezierCurveTo(.5, .25, .62, .4, .46, .5); q.bezierCurveTo(.36, .54, .34, .42, .42, .4); }, .7, .05); p.ell(.62, .3, .1, .05, .4, null, .8, .02, .6).ell(.3, .62, .1, .05, .4, null, .8, .02, 1); }); p.ell(1, 1, .13, .13, 0, .1, .85, .03).ell(1, 1, .06, .06, yel(1), null, .8, .02);
  } else if (kind === 2) {                     // Porto: Schachbrett, enxaquetado
    for (const [x, y] of [[0, 0], [2, 0], [0, 2], [2, 2], [1, 1]]) p.poly([[x - 1, y], [x, y - 1], [x + 1, y], [x, y + 1]], 0, .05, .7, .02).poly([[x - .72, y], [x, y - .72], [x + .72, y], [x, y + .72]], .6, .82, .88, .025).poly([[x - .4, y], [x, y - .4], [x + .4, y], [x, y + .4]], 0, null, .8, .02).poly([[x - .2, y], [x, y - .2], [x + .2, y], [x, y + .2]], yel(.95), null, .8, .02); for (const [x, y] of [[1, 0], [1, 2], [0, 1], [2, 1]]) { p.poly([[x - .3, y], [x, y - .3], [x + .3, y], [x, y + .3]], .35, null, .8, .02); p.ell(x, y, .09, .09, 0, null, null); }
  } else if (kind === 3) {                     // Cabo da Roca: Einzelfiguren mit Eckblüten
    each((a, b) => { for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); for (const q of [-.35, 0, .35]) p.ell(.42 - Math.abs(q) * .12, .42 - Math.abs(q) * .12, .1, .03, .7, null, null, 0, Math.PI * 1.25 + q * 2.2); c.restore(); } const k = a * 2 + b; c.translate(-.5, -.5);
      if (k === 0) { p.path(q => { q.moveTo(.18, .42); q.quadraticCurveTo(.5, .26, .82, .42); q.quadraticCurveTo(.72, .2, .5, .2); q.quadraticCurveTo(.28, .2, .18, .42); }, .5, .8, .88, .022).line([[.5, .4], [.5, .8]], .85, .025).poly([[.53, .78], [.53, .44], [.76, .46]], .05, .3, .85, .02).poly([[.47, .72], [.47, .44], [.28, .46]], .05, .3, .85, .02); }
      if (k === 1) { p.path(q => { q.moveTo(.16, .5); q.quadraticCurveTo(.45, .74, .7, .52); q.lineTo(.84, .64); q.lineTo(.82, .38); q.lineTo(.7, .48); q.quadraticCurveTo(.45, .28, .16, .5); }, .2, .7, .88, .025).ell(.3, .53, .025, .025, .9, null, null); for (const x of [.42, .52, .62]) p.curve(q => q.arc(x, .5, .09, -1, 1), .8, .018); }
      if (k === 2) { p.curve(q => { q.moveTo(.5, .16); q.quadraticCurveTo(.46, .35, .5, .55); }, .75, .03); for (let i = 0; i < 7; i++) p.ell(.5 + .13 * Math.cos(i * .9), .62 + .13 * Math.sin(i * .9), .085, .06, .45, .7, .85, .018, i * .9); p.ell(.5, .62, .065, .065, yel(1), null, .8, .02).ell(.38, .32, .1, .035, .55, null, .8, .018, .6).ell(.61, .28, .1, .035, .55, null, .8, .018, -.6); }
      if (k === 3) { p.path(q => { q.moveTo(.2, .4); q.quadraticCurveTo(.4, .26, .62, .4); q.quadraticCurveTo(.66, .58, .76, .6); q.quadraticCurveTo(.7, .72, .58, .66); q.quadraticCurveTo(.5, .52, .2, .4); }, .2, .6, .88, .022).path(q => { q.moveTo(.34, .46); q.quadraticCurveTo(.3, .7, .2, .76); q.quadraticCurveTo(.48, .74, .52, .5); }, .5, .8, .88, .02).ell(.66, .63, .018, .018, .95, null, null).line([[.45, .34], [.44, .22]], .85, .022).line([[.38, .22], [.52, .22]], .8, .022); } });
  } else {                                     // Bordüre
    c.fillStyle = g(.72); c.fillRect(0, 0, 2, 2); for (const y of [0, 1]) { c.fillStyle = yel(.95, .04); c.fillRect(0, y + .84, 2, .1); c.fillRect(0, y + .06, 2, .1); p.line([[0, y + .83], [2, y + .83]], .95, .03).line([[0, y + .17], [2, y + .17]], .95, .03); for (let k = 0; k < 4; k++) { const x = k * .5 + .25; p.path(q => { q.moveTo(x - .25, y + .5); q.bezierCurveTo(x - .1, y + .85, x + .1, y + .85, x + .25, y + .5); q.bezierCurveTo(x + .1, y + .15, x - .1, y + .15, x - .25, y + .5); }, 0, null, .9, .02).ell(x, y + .5, .1, .14, .6, null, .85, .02).ell(x, y + .5, .04, .05, yel(1), null, null); } }
  }
  return p;
}

/* ---------- Farbige Figuren ---------- */
export function nata() {
  const c = Object.assign(document.createElement('canvas'), { width: 160, height: 160 }).getContext('2d'); c.translate(80, 80); c.lineJoin = 'round';
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 4, 74, 62, 0, 0, TAU); c.fill();
  c.fillStyle = '#c9812c'; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = i % 2 ? 1 : .93; c.lineTo(68 * r * Math.cos(a), 6 + 55 * r * Math.sin(a)); } c.fill(); c.strokeStyle = '#8a4c12'; c.lineWidth = 3; c.stroke();
  const q = c.createRadialGradient(-14, -14, 6, 0, 0, 56); q.addColorStop(0, '#ffe98c'); q.addColorStop(.7, '#ffc833'); q.addColorStop(1, '#f0a21c'); c.fillStyle = q; c.beginPath(); c.ellipse(0, -1, 53, 40, 0, 0, TAU); c.fill(); c.strokeStyle = '#a65f16'; c.stroke();
  c.fillStyle = '#7a3c10'; for (const [x, y, a, b] of [[-20, -10, 13, 7], [14, 4, 15, 8], [-6, 16, 9, 5], [24, -14, 7, 5], [-34, 6, 6, 4]]) { c.globalAlpha = .85; c.beginPath(); c.ellipse(x, y, a, b, x, 0, TAU); c.fill(); } c.globalAlpha = .75; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-20, -24, 13, 4, -.4, 0, TAU); c.fill(); return c.canvas;
}
const TINT = { lisboa: ['#fbf6e4', '#12338f', '#f6c12c', '#1f7a4d', '#c8281e'], porto: ['#fbf3df', '#17573f', '#e0a236', '#7d1d33', '#c4622e'], alentejo: ['#fff6da', '#c25a28', '#f4bd2f', '#2a58b8', '#5d7a2f'], algarve: ['#fffdf5', '#10618c', '#ffd23f', '#f0713f', '#1fb0b4'], sintra: ['#f8f2dc', '#1a5548', '#ffd04a', '#cf4030', '#2f5fae'], milfontes: ['#fdfbf7', '#5f3382', '#ffd75e', '#5fa3b4', '#cf5f6a'], caldas: ['#fff6ec', '#356b30', '#ffdb70', '#d9543c', '#6b9e3f'], barcelos: ['#fffdf5', '#22408f', '#ffd23f', '#d93a34', '#7ba13c'] };
export function relic(i, id = 'lisboa') {
  const [paper, deep, gold, leafA, leafB] = TINT[id];                     // Meisterkachel: vier Viertel ergeben ein Bild
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }).getContext('2d'); c.save(); c.translate(i % 2 ? 0 : 256, i > 1 ? 0 : 256); c.rotate([Math.PI, -Math.PI / 2, Math.PI / 2, 0][i]);
  c.fillStyle = paper; c.fillRect(0, 0, 256, 256); const ring = (r, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, 0, Math.PI / 2); c.fill(); }; ring(236, deep); ring(214, gold); ring(196, paper); for (let k = 0; k < 5; k++) { const a = (k + .5) * Math.PI / 10; c.save(); c.rotate(a); c.fillStyle = k % 2 ? leafA : leafB; c.beginPath(); c.moveTo(70, 0); c.quadraticCurveTo(130, 26, 190, 0); c.quadraticCurveTo(130, -26, 70, 0); c.fill(); c.restore(); } ring(86, deep); ring(64, leafB); ring(34, gold); c.fillStyle = deep; c.beginPath(); c.moveTo(256, 256); c.lineTo(256, 186); c.quadraticCurveTo(206, 206, 186, 256); c.fill(); c.restore(); c.strokeStyle = '#e8c65a'; c.lineWidth = 12; c.strokeRect(6, 6, 244, 244); return c.canvas;
}

// Der Galo de Barcelos, in jedem Bild frisch gemalt (320 x 320 Pixel, 3 x 3 Einheiten)
const body = Object.assign(document.createElement('canvas'), { width: 320, height: 320 }), bc = body.getContext('2d');
export function galo(c, a) {
  const S = 320 / 3; bc.setTransform(1, 0, 0, 1, 0, 0); bc.clearRect(0, 0, 320, 320); bc.setTransform(S, 0, 0, -S, 160, 320 - .3 * S); bc.lineCap = bc.lineJoin = 'round';
  bc.rotate(-a.lean); bc.scale(1 / a.squash, a.squash); const q = bc, el = (x, y, rx, ry, f, r = 0) => { q.fillStyle = f; q.beginPath(); q.ellipse(x, y, rx, ry, r, 0, TAU); q.fill(); };
  const bob = a.run * Math.abs(Math.sin(a.phase)) * .07;
  // Beine
  for (const k of [0, 1]) { const u = a.phase + k * Math.PI, fx = a.air ? (k ? .22 : -.22) : Math.sin(u) * .34 * a.run + (k ? .13 : -.13) * (1 - a.run), fy = a.air ? .1 + .08 * k : Math.max(0, Math.cos(u)) * .24 * a.run; q.strokeStyle = k ? '#f4b41a' : '#d8930c'; q.lineWidth = .085; q.beginPath(); q.moveTo(k ? .12 : -.1, .55 + bob); q.lineTo(fx * .5 + (k ? .06 : -.12), .28 + fy * .7); q.lineTo(fx, fy + .05); q.lineTo(fx + .2, fy + .04); q.moveTo(fx, fy + .05); q.lineTo(fx - .09, fy + .04); q.stroke(); }
  q.translate(0, bob);
  // Schwanz
  const cols = ['#101426', '#c8281e', '#f6c12c', '#1d56c4', '#fff', '#c8281e', '#101426']; cols.forEach((f, i) => { const s = i / 6, w = a.tail + Math.sin(a.t * 3 + i) * .02; q.strokeStyle = f; q.lineWidth = .17; q.beginPath(); q.moveTo(-.3, .92); q.quadraticCurveTo(-.62 - .1 * s, 1.55 - .55 * s + w, -.98 + .32 * (1 - s) - .05 * s, 1.68 - 1.02 * s + w * 1.7); q.stroke(); });
  // Körper
  q.fillStyle = '#12162a'; q.beginPath(); q.moveTo(.44, 1.5); q.bezierCurveTo(.62, 1.15, .72, .85, .44, .6); q.bezierCurveTo(.2, .4, -.25, .42, -.45, .66); q.bezierCurveTo(-.62, .9, -.45, 1.12, -.3, 1.06); q.bezierCurveTo(-.05, .98, .05, 1.2, .08, 1.5); q.closePath(); q.fill();
  for (let i = 0; i < 6; i++) { el(.14 + i * .075, 1.24 - i * .012, .032, .05, i % 2 ? '#fff' : '#f6c12c'); el(.12 + i * .09, 1.12 - i * .01, .032, .05, i % 2 ? '#c8281e' : '#fff'); }
  // Herz auf der Brust
  q.fillStyle = '#d92b20'; q.strokeStyle = '#ffd23f'; q.lineWidth = .035; q.beginPath(); q.moveTo(.4, .64); q.bezierCurveTo(.16, .84, .24, 1, .4, .9); q.bezierCurveTo(.56, 1, .66, .84, .4, .64); q.fill(); q.stroke();
  // Flügel
  q.save(); q.translate(.06, .98); q.rotate(a.wing); q.fillStyle = '#1d56c4'; q.strokeStyle = '#fff'; q.lineWidth = .04; q.beginPath(); q.moveTo(.1, .05); q.bezierCurveTo(.12, -.32, -.32, -.36, -.62, -.12); q.bezierCurveTo(-.4, .02, -.2, .16, .1, .05); q.fill(); q.stroke(); for (let i = 0; i < 4; i++) el(-.42 + i * .13, -.13 + (i % 2) * .05, .035, .035, i % 2 ? '#fff' : '#f6c12c'); q.restore();
  // Kopf
  el(.12, 1.78, .11, .12, '#d92b20'); el(.27, 1.86, .12, .14, '#d92b20'); el(.42, 1.8, .1, .12, '#d92b20'); el(.27, 1.56, .23, .23, '#12162a'); q.fillStyle = '#f6b21a'; q.beginPath(); q.moveTo(.45, 1.66); q.lineTo(.78, 1.54 + a.beak); q.lineTo(.46, 1.53); q.lineTo(.7, 1.46 - a.beak); q.lineTo(.44, 1.42); q.closePath(); q.fill(); el(.5, 1.33, .08, .13, '#d92b20'); el(.34, 1.61, .085, a.blink ? .015 : .09, '#fff'); if (!a.blink) el(.365, 1.61, .042, .055, '#0a0d1c');
  c.clearRect(0, 0, 320, 320); c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 12; i++) c.drawImage(body, 6 * Math.cos(i / 12 * TAU), 6 * Math.sin(i / 12 * TAU)); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, 320, 320); c.globalCompositeOperation = 'source-over'; c.drawImage(body, 0, 0);
}

// Dichtebild in fertige Farben umrechnen (für den Rahmen der Tafel)
export function colorize(cv, size, hex = ['#f6f8f3', '#b2ccec', '#4573c9', '#13338f', '#08134a'], au = '#f6be2c') {
  const o = Object.assign(document.createElement('canvas'), { width: size, height: size }), c = o.getContext('2d'); c.drawImage(cv, 0, 0, size, size);
  const im = c.getImageData(0, 0, size, size), d = im.data, num = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)), stops = hex.map(num), gold = num(au);
  for (let i = 0; i < d.length; i += 4) { const k = 1 - d[i] / 255, y = (d[i] - d[i + 2]) / Math.max(60, d[i]), q = Math.min(3.999, k * 4), a = q | 0, f = q - a; for (let j = 0; j < 3; j++) { const v = stops[a][j] * (1 - f) + stops[a + 1][j] * f; d[i + j] = v + (gold[j] * (1 - k * .4) - v) * Math.min(1, y * 1.3); } }
  c.putImageData(im, 0, 0); return o;
}
export function frame(edge, corner, hex, au) {                      // Kachelrahmen als 9-Felder-Bild
  const T = 96, b = colorize(edge.cv, T * 2, hex, au), s = colorize(corner.cv, T * 2, hex, au), o = Object.assign(document.createElement('canvas'), { width: T * 3, height: T * 3 }), c = o.getContext('2d');
  for (let i = 0; i < 4; i++) { c.save(); c.translate(T * 1.5, T * 1.5); c.rotate(i * Math.PI / 2); c.drawImage(b, 0, 0, T, T, -T / 2, -T * 1.5, T, T); c.drawImage(s, 0, 0, T, T, -T * 1.5, -T * 1.5, T, T); c.restore(); }
  c.strokeStyle = '#8d97ab'; c.lineWidth = 2; for (const q of [T, T * 2]) { c.beginPath(); c.moveTo(q, 0); c.lineTo(q, T * 3); c.moveTo(0, q); c.lineTo(T * 3, q); c.stroke(); } return o.toDataURL();
}

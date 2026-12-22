// Spielphysik, völlig ohne Grafik. Dadurch lässt sich das Level auch automatisch testen.
import { LEVELS } from './level.js';

export const HW = .42, H = 1.4;               // halbe Breite und Höhe des Galo
const G = 58, RUN = 8.6, JUMP = 19.2, FLAP = 15.5, SPRING = 27, GLIDE = -4.6;
export const DT = 1 / 120;
const TAU = Math.PI * 2;

export const newState = (lv = 0, panel = 0, L = LEVELS[lv]) => ({
  t: 0, lv, panel, x: panel ? L.panels[panel].x + 3 : 2, y: L.panels[panel].y + .01, vx: 0, vy: 0, face: 1,
  ground: false, on: -1, coyote: 0, buffer: 0, held: false, flaps: 1, gliding: false,
  inv: 0, stun: 0, hearts: 3, safe: [panel ? L.panels[panel].x + 3 : 2, L.panels[panel].y], done: false, over: false,
  natas: L.treats.map(() => 0), relics: L.relics.map(() => 0),
  dead: L.foes.map(() => -1), loose: L.platforms.map(() => -1), spring: L.platforms.map(() => -9),
});

export function moverPos(L, i, t) {
  const m = L.movers[i], a = TAU * t / m.period;
  if (m.r) { const b = a + TAU * m.phase; return { x: m.x + m.r * Math.cos(b) - m.w / 2, y: m.y + m.r * Math.sin(b) }; }
  return { x: m.x + m.range * (.5 - .5 * Math.cos(a)), y: m.y + (m.dy || 0) * (.5 - .5 * Math.cos(a)) + (m.bob || 0) * Math.sin(a * 1.3 + i) };
}
const cycle = (f, t) => (t * f.speed + (f.offset || 0)) / (f.range + 2);
export function foePos(L, i, t) {
  const f = L.foes[i];
  if (f.kind === 'pig' || f.kind === 'crab') {              // läuft hin und her
    const a = TAU * t / f.period + i;
    return { x: f.x + f.range * Math.sin(a), y: f.y, dir: Math.cos(a) > 0 ? 1 : -1, live: true };
  }
  if (f.kind === 'gull' || f.kind === 'stork') {
    const a = TAU * t / f.period + i;
    return { x: f.x + f.range * Math.sin(a), y: f.y + f.amp * Math.sin(a * 2), dir: Math.cos(a) > 0 ? 1 : -1, live: true };
  }
  if (f.kind === 'barrel') {
    const u = (cycle(f, t) % 1) * (f.range + 2);
    return { x: f.x - u, y: f.y, dir: -1, live: u < f.range, fade: Math.min(1, u * 2, Math.max(0, (f.range - u) * 2)) };
  }
  const u = (t / f.period + i * .37) % 1, v = u * 2 - 1;
  return { x: f.x, y: f.y + f.amp * (1 - v * v), dir: v, live: true };
}
export const foeAlive = (s, i) => {
  if (s.dead[i] < 0) return true;
  const f = LEVELS[s.lv].foes[i];              // Fässer rollen nach, alle anderen bleiben besiegt
  return f.kind === 'barrel' && Math.floor(cycle(f, s.t)) > Math.floor(cycle(f, s.dead[i]));
};
export const looseY = (s, i) => {
  if (s.loose[i] < 0) return 0;
  const u = s.t - s.loose[i] - .55;
  return u <= 0 ? 0 : -20 * u * u;
};

function hurt(s, dir, ev) {
  if (s.inv > 0) return;
  s.hearts--; s.inv = 1.6; s.stun = .28; s.vx = dir * 7; s.vy = 10; s.ground = false;
  ev.push(['hurt', s.x, s.y]);
  if (s.hearts <= 0) { s.over = true; ev.push(['over']); }
}

// input: { left, right, jump }
export function step(s, input, ev = []) {
  if (s.over) return ev;
  const L = LEVELS[s.lv];
  const t0 = s.t; s.t += DT;
  if (s.inv > 0) s.inv -= DT;
  if (s.stun > 0) s.stun -= DT;

  // Lose Kacheln kehren nach einer Weile zurück
  for (let i = 0; i < s.loose.length; i++) if (s.loose[i] >= 0 && s.t - s.loose[i] > 3.4) s.loose[i] = -1;

  // Mitfahren
  if (s.ground && s.on >= 0) {
    const a = moverPos(L, s.on, t0), b = moverPos(L, s.on, s.t);
    s.x += b.x - a.x; s.y += b.y - a.y;
  }

  // Laufen
  const dir = s.stun > 0 || s.done ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir) s.face = dir;
  const acc = s.stun > 0 ? 6 : dir ? (s.ground ? 62 : 44) : (s.ground ? 70 : 18);
  const want = dir * RUN;
  s.vx += Math.max(-acc * DT, Math.min(acc * DT, want - s.vx));

  // Springen, Flattern, Gleiten
  const jump = input.jump && !s.done;
  if (jump && !s.held) s.buffer = .12;
  s.coyote = s.ground ? .1 : s.coyote - DT;
  if (s.buffer > 0) {
    if (s.coyote > 0) {
      s.vy = JUMP; s.ground = false; s.coyote = 0; s.buffer = 0; s.flaps = 1; ev.push(['jump', s.x, s.y]);
    } else if (s.flaps > 0) {
      s.vy = FLAP; s.flaps--; s.buffer = 0; ev.push(['flap', s.x, s.y]);
    }
  }
  s.buffer -= DT;
  if (!jump && s.held && s.vy > 8 && s.vy < JUMP) s.vy *= .5;
  s.held = jump;
  s.vy -= G * DT * (Math.abs(s.vy) < 3 && jump ? .6 : 1);
  s.gliding = jump && s.flaps === 0 && s.vy < GLIDE;
  if (s.gliding) s.vy = GLIDE;
  if (s.vy < -26) s.vy = -26;

  // Waagerecht
  const feet0 = s.y;
  s.x += s.vx * DT;
  if (s.x < -8) { s.x = -8; s.vx = 0; }
  for (const [x0, x1, top] of L.blocks) {
    if (s.y < top - .02 && s.x + HW > x0 && s.x - HW < x1) {
      if (s.vx >= 0 && s.x < (x0 + x1) / 2) s.x = x0 - HW; else s.x = x1 + HW;
      s.vx = 0;
    }
  }

  // Senkrecht
  s.y += s.vy * DT;
  const was = s.ground, fall = s.vy;
  s.ground = false; s.on = -1;
  let solid = false;
  const land = (top, mover = -1) => {
    s.y = top; s.vy = 0; s.ground = true; s.on = mover; s.flaps = 1;
  };
  for (const [x0, x1, top] of L.blocks)
    if (s.vy <= 0 && s.y <= top && feet0 >= top - .05 && s.x + HW > x0 && s.x - HW < x1) {
      land(top); solid = s.x > x0 + .6 && s.x < x1 - .6;
    }
  if (s.vy <= 0 && !s.ground) {
    for (let i = 0; i < L.platforms.length; i++) {
      const [x, y, w, kind] = L.platforms[i], top = y + looseY(s, i);
      if (top < y - .5) continue;
      if (s.y <= top && feet0 >= top - .06 && s.x + HW * .8 > x && s.x - HW * .8 < x + w) {
        if (kind === 'line') {
          s.y = top; s.vy = SPRING; s.flaps = 1; s.held = true; s.spring[i] = s.t; ev.push(['spring', s.x, top]);
        } else {
          land(top);
          if (kind === 'loose' && s.loose[i] < 0) { s.loose[i] = s.t; ev.push(['crack', s.x, top]); }
        }
        break;
      }
    }
    for (let i = 0; i < L.movers.length && !s.ground && s.vy <= 0; i++) {
      const m = L.movers[i], p = moverPos(L, i, s.t), top = p.y + (m.h || 0);
      if (s.y <= top + .02 && feet0 >= top - .14 && s.x + HW > p.x && s.x - HW < p.x + m.w) land(top, i);
    }
  }
  if (s.ground && !was && fall < -6) ev.push(['land', s.x, s.y]);
  if (solid) s.safe = [s.x, s.y];

  // Abgrund
  const wet = s.x > L.wet;
  if (s.y < (wet ? -2.4 : -7)) {
    ev.push([wet ? 'splash' : 'fall', s.x, s.y]);
    s.hearts--;
    if (s.hearts <= 0) { s.over = true; ev.push(['over']); return ev; }
    [s.x, s.y] = s.safe; s.y += 1.2; s.vx = s.vy = 0; s.inv = 1.6; s.stun = .15;
    ev.push(['back', s.x, s.y]);
  }

  // Gegner
  const cy = s.y + H / 2;
  for (let i = 0; i < L.foes.length; i++) {
    if (Math.abs(L.foes[i].x - s.x) > 24 || !foeAlive(s, i)) continue;
    const p = foePos(L, i, s.t);
    if (!p.live || Math.abs(p.x - s.x) > .92 || Math.abs(p.y - cy) > 1.12) continue;
    if (s.vy < 0 && s.y > p.y - .12) {
      s.dead[i] = s.t; s.vy = input.jump ? 19 : 13; s.flaps = 1; ev.push(['stomp', p.x, p.y, L.foes[i].kind]);
    } else hurt(s, s.x < p.x ? -1 : 1, ev);
  }

  // Einsammeln
  for (let i = 0; i < L.treats.length; i++) {
    const n = L.treats[i];
    if (!s.natas[i] && Math.abs(n[0] - s.x) < .85 && Math.abs(n[1] - cy) < 1.1) { s.natas[i] = 1; ev.push(['nata', n[0], n[1], i]); }
  }
  for (let i = 0; i < L.relics.length; i++) {
    const n = L.relics[i];
    if (!s.relics[i] && Math.abs(n[0] - s.x) < 1 && Math.abs(n[1] - cy) < 1.2) {
      s.relics[i] = 1; s.hearts = Math.min(3, s.hearts + 1); ev.push(['relic', n[0], n[1], i]);
    }
  }

  // Neues Bild erreicht
  const next = s.panel + 1;
  if (next < L.panels.length && s.x > L.panels[next].x) { s.panel = next; s.hearts = 3; ev.push(['panel', next]); }
  if (!s.done && s.x > L.goal && s.ground) { s.done = true; ev.push(['goal']); }
  return ev;
}

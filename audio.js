// Klang ohne Audiodateien: gezupfte Saiten nach Karplus-Strong, angelehnt an die portugiesische Gitarre.
let ac, master, music, sfx, timer, muted = false;
const cache = new Map();
const hz = m => 440 * 2 ** ((m - 69) / 12);

function pluck(midi, dur = 1.6, bright = .5) {
  const key = midi + '|' + dur + '|' + bright; if (cache.has(key)) return cache.get(key);
  const sr = ac.sampleRate, buf = ac.createBuffer(1, sr * dur | 0, sr), out = buf.getChannelData(0), n = Math.max(2, Math.round(sr / hz(midi))), ring = new Float32Array(n);
  let last = 0; for (let i = 0; i < n; i++) { last = last * (1 - bright) + (Math.random() * 2 - 1) * bright; ring[i] = last; }
  for (let i = 0, p = 0; i < out.length; i++) { const q = (p + 1) % n, v = (ring[p] * .52 + ring[q] * .48) * .9965; out[i] = ring[p] * Math.min(1, (out.length - i) / 3000); ring[p] = v; p = q; }
  cache.set(key, buf); return buf;
}
function play(midi, at, vol, bus, dur, bright, bend = 1) {
  if (bus === music) midi = tune(midi);
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = pluck(midi, dur, bright); s.playbackRate.value = bend; g.gain.value = vol; s.connect(g).connect(bus); s.start(at);
}
// Eigene kleine Melodie in a-Moll, 16 Takte im 2/4
const CH = { Am: [45, 57, 60, 64], Dm: [50, 57, 62, 65], E: [40, 56, 59, 64], G: [43, 55, 59, 62], C: [48, 55, 60, 64], F: [41, 57, 60, 65] };
const PROG = ['Am', 'Am', 'Dm', 'E', 'Am', 'G', 'C', 'E', 'F', 'G', 'C', 'Am', 'Dm', 'Am', 'E', 'Am'];
const MEL = '76 . 77 76 74 72 . . | 72 74 76 . 81 . . . | 81 . 79 77 76 77 . . | 76 . 74 71 68 . . . | 69 71 72 . 76 . 74 72 | 74 . 71 . 67 . . . | 72 74 76 79 . 77 76 . | 76 . . 75 76 . . . | 77 . 81 . 79 77 . . | 79 . 83 . 81 79 . . | 79 76 . 79 84 . . . | 81 . . 83 81 79 76 . | 77 . 76 74 77 . . . | 76 . 74 72 76 . . . | 71 72 74 71 68 . 71 . | 69 . . . 57 . . .'.split('|').map(b => b.trim().split(' '));
let step = .19, key = 0, major = 0, pos = 0, next = 0;
// Jede Region bekommt Tempo, Tonart und Tongeschlecht (Dur: c, f und g einen Halbton höher)
export function theme(t) { step = t.tempo; key = t.key; major = t.major || 0; pos = t.key < 0 ? 64 : 0; if (ac) next = Math.max(next, ac.currentTime + .1); }
const tune = m => m + key + (major && [0, 5, 7].includes(m % 12) ? 1 : 0);
function schedule() {
  while (next < ac.currentTime + .4) {
    const bar = (pos >> 3) % 16, k = pos % 8, c = CH[PROG[bar]], round = Math.floor(pos / 128) % 2;
    if (k === 0) play(c[0], next, .55, music, 2.2, .25); if (k === 4) play(c[0] + 7, next, .34, music, 1.6, .25);
    if (k % 2) play(c[1 + (k >> 1) % 3], next, .17, music, 1.2, .35); if (k === 2 || k === 6) for (let i = 1; i < 4; i++) play(c[i], next + i * .012, .14, music, 1, .4);
    const m = MEL[bar][k]; if (m !== '.') { const n = +m, v = .36; play(n, next, v, music, 2, .75); play(n, next + .006, v * .6, music, 2, .75, 1.004); if (round && MEL[bar][k + 1] === '.') for (const q of [.095, .19]) play(n, next + q, v * .5, music, 1.2, .75); }
    next += step; pos++;
  }
}
export function start() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); music = ac.createGain(); sfx = ac.createGain(); music.gain.value = .5; sfx.gain.value = .55; master.gain.value = muted ? 0 : .8;
      const d = ac.createDelay(1), f = ac.createGain(), l = ac.createBiquadFilter(); d.delayTime.value = .17; f.gain.value = .3; l.frequency.value = 2400; music.connect(master); music.connect(d); d.connect(l).connect(f); f.connect(d); f.connect(master); sfx.connect(master); master.connect(ac.destination); next = ac.currentTime + .15;
    }
    ac.resume(); clearInterval(timer); next = Math.max(next, ac.currentTime + .1); timer = setInterval(schedule, 100);
  } catch { ac = null; }
}
export function stop() { clearInterval(timer); if (ac) ac.suspend(); }
export function mute(m) { muted = m; if (ac) master.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .03); }
function tone(f0, f1, dur, vol, type = 'sine') { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(sfx); o.start(t); o.stop(t + dur); }
function noise(dur, vol, freq) { const b = ac.createBuffer(1, ac.sampleRate * dur | 0, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .7; g.gain.value = vol; s.buffer = b; s.connect(f).connect(g).connect(sfx); s.start(); }
let run = 0, lastNata = 0;
export function fx(kind) {
  if (!ac || ac.state !== 'running') return; const t = ac.currentTime, seq = (a, d = .08, v = .5) => a.forEach((m, i) => play(m, t + i * d, v, sfx, 1.2, .9));
  if (kind === 'jump') tone(300, 620, .14, .22, 'triangle'); if (kind === 'flap') { noise(.13, .5, 900); tone(420, 760, .12, .14, 'triangle'); }
  if (kind === 'nata') { run = t - lastNata < .7 ? Math.min(run + 1, 9) : 0; lastNata = t; play([76, 79, 81, 84, 86, 88, 91, 93, 96, 98][run], t, .55, sfx, 1, .95); }
  if (kind === 'relic') seq([69, 72, 76, 81, 84, 88], .07, .6); if (kind === 'panel') seq([57, 64, 69, 72, 76], .09); if (kind === 'goal') seq([69, 73, 76, 81, 85, 88, 93], .12, .6);
  if (kind === 'stomp') { noise(.2, 1.2, 2600); tone(900, 300, .12, .2, 'triangle'); } if (kind === 'spring') tone(180, 900, .25, .3, 'triangle'); if (kind === 'crack') noise(.12, .8, 3400);
  if (kind === 'hurt') { tone(620, 160, .3, .3, 'sawtooth'); noise(.15, .7, 1500); } if (kind === 'splash') noise(.6, 1.5, 700); if (kind === 'fall') tone(500, 90, .5, .3, 'triangle'); if (kind === 'land') noise(.05, .3, 400); if (kind === 'over') seq([64, 60, 57, 52], .16);
}

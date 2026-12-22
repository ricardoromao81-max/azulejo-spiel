// Leveldaten: vier Regionen, jede eine eigene lange Fliesenwand.
// Einheiten: 1 = eine Kachel. Blöcke: [x0, x1, Oberkante]. Plattformen: [x, y, Breite, Art]
//  tile = Sims, line = federnd (Wäscheleine, Markise, Strohballen, Sonnenschirm), loose = fällt nach dem Betreten,
//  bridge = Brückendeck, rail = Gleis, tree = Korkeichenast, rock = Felsbogen

const row = (N, x, y, n, dx = 1.2, arc = 0) => { for (let i = 0; i < n; i++) N.push([x + i * dx, y + arc * Math.sin(Math.PI * i / Math.max(1, n - 1))]); };
const treats = list => { const N = []; for (const a of list) row(N, ...a); return N; };
// Vier Flügel einer Windmühle als kreisende Plattformen
const wheel = (cx, cy, r, period, n = 4) => Array.from({ length: n }, (_, i) => ({ kind: 'blade', x: cx, y: cy, w: 2.8, r, period, phase: i / n, range: 0 }));

/* ---------- 1. Lissabon ---------- */
const lisboa = {
  id: 'lisboa', name: 'Lisboa', style: 'Barock in Kobaltblau, um 1720', wet: 91, goal: 227, end: 250, treat: 'Natas',
  panels: [
    { x: 0, y: 0, name: 'Alfama', sub: 'Durch die Gassen von Lissabon' },
    { x: 76, y: .5, name: 'Belém', sub: 'Wo die Karavellen ablegten' },
    { x: 152, y: 2, name: 'Cabo da Roca', sub: 'Wo das Land endet' },
  ],
  blocks: [[-26, 22, 0], [22, 28, 1.5], [28, 34, 3], [38, 50, 1], [62, 92, .5], [96, 104, .5], [120, 132, 1], [124, 128, 3], [136, 148, 0], [148, 164, 2], [170, 178, 3.5], [184, 189, 5], [205, 250, 2]],
  platforms: [
    [9, 2.6, 4, 'tile'], [15.2, 2.3, 4, 'line'], [20, 7.2, 5, 'tile'], [40, 3.6, 3, 'tile'], [44.4, 5.6, 4, 'tile'], [66, 3, 3.4, 'tile'], [70.4, 2.7, 4, 'line'], [73, 7.8, 5, 'tile'],
    [84, 3, 4, 'tile'], [97.5, 3.2, 4, 'tile'], [139, 2.8, 4, 'tile'], [144.4, 5.2, 4, 'tile'], [155, 4.8, 4, 'tile'],
    [165.4, 2.8, 2.8, 'loose'], [179.6, 4.6, 2.8, 'loose'], [191, 5, 2.6, 'loose'], [194.8, 5, 2.6, 'loose'], [198.6, 4.2, 2.6, 'loose'], [202, 3.2, 2.4, 'loose'],
    [210, 4.8, 4, 'line'], [215.4, 9, 4, 'tile'], [50, 1, 12, 'rail'],
  ],
  movers: [
    { kind: 'tram', x: 50.6, w: 5.4, y: 1, h: 3.1, range: 5.8, period: 7 },
    { kind: 'boat', x: 105.4, w: 3.6, y: .2, bob: .22, range: 0, period: 3.4 }, { kind: 'boat', x: 110.4, w: 3.6, y: .3, bob: .3, range: 0, period: 3 }, { kind: 'boat', x: 115.2, w: 3.6, y: .4, bob: .22, range: 0, period: 3.8 },
  ],
  foes: [
    { kind: 'gull', x: 30, y: 5.1, range: 3, amp: .5, period: 5 }, { kind: 'gull', x: 43, y: 2.6, range: 4, amp: .3, period: 6 }, { kind: 'gull', x: 80, y: 1.7, range: 4, amp: .35, period: 5 },
    { kind: 'sardine', x: 94, y: -3, amp: 7, period: 2.6 }, { kind: 'gull', x: 99, y: 1.7, range: 2.6, amp: .3, period: 4.4 }, { kind: 'sardine', x: 109.7, y: -3, amp: 6.6, period: 2.8 }, { kind: 'sardine', x: 114.5, y: -3, amp: 6.6, period: 3.2 },
    { kind: 'sardine', x: 134, y: -3, amp: 7.4, period: 2.4 }, { kind: 'barrel', x: 162, y: 2.62, range: 13, speed: 3.6 }, { kind: 'gull', x: 174, y: 5, range: 2.6, amp: .3, period: 4 }, { kind: 'sardine', x: 181, y: -3, amp: 9.4, period: 3 },
    { kind: 'sardine', x: 197.6, y: -3, amp: 10, period: 3 }, { kind: 'gull', x: 215, y: 3.4, range: 4, amp: .4, period: 5 },
  ],
  treats: treats([[5, 1, 3], [9.6, 3.7, 3], [16, 5.4, 3, 1.2, .8], [23.5, 2.6, 3], [33.4, 4.4, 5, 1.1, 1.2], [45, 6.7, 3], [52, 5.6, 7, 1.4], [66.5, 4.1, 3], [78, 1.6, 3], [85, 4.1, 3], [92, 2.4, 5, 1, 1.4], [98.3, 4.3, 3], [106.4, 2, 2], [111.4, 2.1, 2], [116.2, 2.2, 2], [125, 4.2, 3], [132, 2.8, 5, 1, 1.4], [140, 3.9, 3], [145.2, 6.3, 3], [155.8, 5.9, 3], [166, 4.2, 2], [172, 4.8, 4], [185, 6.2, 3], [191.6, 6.3, 2], [195.4, 6.3, 2], [199, 5.5, 2], [211, 7.6, 3, 1, .8], [218, 3.2, 4, 1.4]]),
  relics: [[22.5, 8.6], [75.5, 9.2], [146.4, 8.9], [217.4, 10.5]],
};

/* ---------- 2. Porto ---------- */
const porto = {
  id: 'porto', name: 'Porto', style: 'Relieffliesen des 19. Jahrhunderts', wet: 38, goal: 206, end: 230, treat: 'Trauben',
  panels: [
    { x: 0, y: 0, name: 'Ribeira', sub: 'Porto, treppauf am Ufer des Douro' },
    { x: 92, y: .5, name: 'Vila Nova de Gaia', sub: 'Über die Brücke zu den Portweinkellern' },
  ],
  blocks: [[-26, 16, 0], [16, 21, 1.5], [21, 26, 3], [26, 40, 4.5], [66, 80, 4.5], [80, 86, 2.5], [86, 104, .5], [130, 150, .5], [150, 155, 2], [155, 170, 3.5], [186, 230, 2]],
  platforms: [
    [5, 2.6, 3.6, 'tile'], [10.4, 2.5, 4, 'line'], [15, 7.6, 4, 'tile'], [30, 7, 4, 'line'], [35, 11, 4, 'tile'], [70, 7.2, 4, 'tile'], [90, 3, 3.4, 'tile'], [95, 5.2, 3.4, 'tile'], [99.6, 7.2, 27, 'bridge'],
    [134, 3.2, 4, 'tile'], [139.6, 5.6, 4, 'tile'], [145, 3.6, 4, 'line'], [148.6, 9.4, 4, 'tile'], [160, 6.2, 4, 'tile'], [171.6, 3.8, 2.6, 'loose'], [175.6, 4.6, 2.6, 'loose'], [179.4, 4, 2.6, 'loose'], [183, 3, 2.2, 'loose'], [192, 4.8, 4, 'line'], [197, 9, 4, 'tile'],
  ],
  movers: [
    { kind: 'balloon', x: 41, w: 3.6, y: 4.8, range: 3.6, dy: 1.2, period: 6 }, { kind: 'balloon', x: 49.6, w: 3.6, y: 6, range: 3.4, dy: .6, period: 6 }, { kind: 'balloon', x: 58, w: 3.6, y: 6.4, range: 4, dy: -1.6, period: 6 },
    { kind: 'rabelo', x: 105, w: 5, y: 0, bob: .16, range: 2.6, period: 6 }, { kind: 'rabelo', x: 114, w: 5, y: 0, bob: .16, range: -2.2, period: 6 }, { kind: 'rabelo', x: 122.4, w: 5, y: 0, bob: .16, range: 2.4, period: 6 },
  ],
  foes: [
    { kind: 'barrel', x: 39, y: 5.12, range: 12, speed: 3.2 }, { kind: 'gull', x: 54, y: 9.4, range: 5, amp: .5, period: 6 }, { kind: 'gull', x: 73, y: 5.8, range: 4, amp: .3, period: 5 }, { kind: 'barrel', x: 103, y: 1.12, range: 15, speed: 3.4 },
    { kind: 'gull', x: 108, y: 8.7, range: 4, amp: .4, period: 5 }, { kind: 'gull', x: 119, y: 8.7, range: 4, amp: .4, period: 4.4 }, { kind: 'sardine', x: 112.4, y: -3, amp: 6.4, period: 3 },
    { kind: 'barrel', x: 149, y: 1.12, range: 17, speed: 3.6 }, { kind: 'barrel', x: 149, y: 1.12, range: 17, speed: 3.6, offset: 9 }, { kind: 'barrel', x: 169, y: 4.12, range: 13, speed: 3.6 }, { kind: 'sardine', x: 175, y: -3, amp: 9.6, period: 2.8 }, { kind: 'gull', x: 198, y: 3.4, range: 4, amp: .4, period: 5 },
  ],
  treats: treats([[5.6, 3.7, 3], [11.2, 5.6, 3, 1.2, .8], [17, 2.6, 3], [27.5, 5.6, 4], [31, 10, 3, 1, .8], [42.6, 7.6, 3], [51, 8.4, 3], [60, 7.4, 3], [71, 8.3, 3], [81.5, 3.6, 3], [90.6, 4.1, 2], [95.6, 6.3, 2], [102, 8.4, 5, 1.3], [113, 8.4, 6, 1.3], [106.4, 1.4, 3], [123.4, 1.4, 3], [126.6, 5, 4, 1.2, 1], [135, 4.3, 3], [140.4, 6.7, 3], [146, 6.6, 3, 1, .8], [161, 7.3, 3], [172.2, 5.1, 2], [176.2, 5.9, 2], [180, 5.3, 2], [193, 7.8, 3, 1, .8], [200, 3.2, 3, 1.4]]),
  relics: [[17, 9], [37, 12.4], [150.6, 10.9], [199, 10.5]],
};

/* ---------- 3. Alentejo ---------- */
const alentejo = {
  id: 'alentejo', name: 'Alentejo', style: 'Bunte Teppichmuster des 17. Jahrhunderts', wet: 9999, goal: 208, end: 232, treat: 'Oliven',
  panels: [
    { x: 0, y: 0, name: 'Planície', sub: 'Alentejo, die weite goldene Ebene' },
    { x: 94, y: 1, name: 'Évora e Monsaraz', sub: 'Vom Römertempel hinauf zur Burg' },
  ],
  blocks: [[-26, 20, 0], [20, 30, 1], [44, 62, 1], [66, 74, 2.5], [92, 112, 1], [112, 114, 2.8], [117, 119, 4], [122, 124, 5.2], [127, 129, 4], [132, 152, 1], [168, 176, 3], [176, 182, 4.5], [182, 232, 6]],
  platforms: [
    [6, 2.6, 3.6, 'tile'], [12, 1.5, 3, 'line'], [16, 6.6, 4, 'tree'], [23, 3.8, 4, 'tile'], [48, 3.6, 4, 'tree'], [53, 5.8, 4.4, 'tree'], [58.4, 2.5, 3, 'line'], [62.6, 8.4, 4, 'tree'], [75.6, 4, 4, 'tree'], [81.4, 5.6, 4, 'tree'], [87, 4, 3.6, 'tree'],
    [97, 3.4, 4, 'tile'], [135, 2.5, 3, 'line'], [139, 7.6, 4, 'tree'], [144.4, 4, 4, 'tile'], [186, 8.8, 4, 'tile'], [191.4, 7.5, 3, 'line'], [195.4, 13, 4, 'tile'],
  ],
  movers: [...wheel(37, 3.6, 4.2, 10), ...wheel(160, 4.4, 4.8, 11)],
  foes: [
    { kind: 'pig', x: 25, y: 1.55, range: 3.6, period: 6 }, { kind: 'pig', x: 51, y: 1.55, range: 5, period: 7 }, { kind: 'stork', x: 70, y: 5, range: 4, amp: .5, period: 6 }, { kind: 'stork', x: 83, y: 8, range: 5, amp: .5, period: 6 },
    { kind: 'pig', x: 102, y: 1.55, range: 6, period: 8 }, { kind: 'pig', x: 107, y: 1.55, range: 4, period: 5.4 }, { kind: 'stork', x: 120.5, y: 7.6, range: 6, amp: .6, period: 7 }, { kind: 'pig', x: 142, y: 1.55, range: 7, period: 8 }, { kind: 'pig', x: 146, y: 1.55, range: 4.6, period: 6 },
    { kind: 'stork', x: 160, y: 10.6, range: 6, amp: .6, period: 7 }, { kind: 'pig', x: 192, y: 6.55, range: 7, period: 8 },
  ],
  treats: treats([[6.6, 3.7, 3], [12.4, 4.6, 3, 1, .8], [17, 7.7, 3], [23.8, 4.9, 3], [35.6, 4, 3], [48.8, 4.7, 3], [54, 6.9, 3], [59, 5.6, 3, 1, .8], [67.4, 3.7, 5], [76.4, 5.1, 3], [82.2, 6.7, 3], [87.6, 5.1, 3], [97.8, 4.5, 3], [113, 4.2, 1], [118, 5.4, 1], [123, 6.6, 1], [128, 5.4, 1], [135.4, 5.6, 3, 1, .8], [145.2, 5.1, 3], [158.6, 5, 3], [170, 4.2, 4], [177.4, 5.7, 3], [186.8, 9.9, 3], [192, 10.6, 3, 1, .8], [199, 7.2, 4, 1.4]]),
  relics: [[37, 10.4], [64.6, 9.9], [141, 9.1], [197.4, 14.5]],
};

/* ---------- 4. Algarve ---------- */
const algarve = {
  id: 'algarve', name: 'Algarve', style: 'Geometrische Moderne, 1950er Jahre', wet: 15, goal: 209, end: 234, treat: 'Orangen',
  panels: [
    { x: 0, y: 0, name: 'Praia', sub: 'Algarve, Sand zwischen den Krallen' },
    { x: 92, y: 2, name: 'Ponta da Piedade', sub: 'Durch Felsentore zum Kap São Vicente' },
  ],
  blocks: [[-26, 16, 0], [20, 30, .5], [46, 58, 1], [61, 64, 2.5], [67, 70, 4], [73, 76, 5.5], [92, 110, 2], [126, 141, 1], [158, 163, 3], [166.6, 171, 4.5], [186, 234, 2]],
  platforms: [
    [5, 2.6, 3.4, 'tile'], [9.6, 2.7, 3.4, 'line'], [12.6, 7.4, 4, 'tile'], [23, 3.2, 4, 'tile'], [48, 3.6, 4, 'tile'], [53.4, 3.7, 3.4, 'line'], [56, 9, 4, 'tile'], [78.4, 6.4, 11, 'rock'], [96, 4.6, 4, 'tile'], [101.6, 4.7, 3.4, 'line'], [104.6, 10, 4, 'tile'],
    [111.4, 3, 2.6, 'loose'], [115.2, 4, 2.6, 'loose'], [119, 4.4, 2.6, 'loose'], [122.8, 3, 2.4, 'loose'], [131, 3.6, 4, 'tile'], [172.6, 5.6, 2.6, 'loose'], [176.4, 6, 7, 'rock'], [184.2, 4, 2, 'loose'], [193, 4.7, 3.4, 'line'], [196.4, 10, 4, 'tile'],
  ],
  movers: [
    { kind: 'fisher', x: 31, w: 3.8, y: .3, bob: .25, range: 0, period: 3.2 }, { kind: 'fisher', x: 36.4, w: 3.8, y: .3, bob: .3, range: 0, period: 2.8 }, { kind: 'fisher', x: 41.6, w: 3.8, y: .4, bob: .25, range: 0, period: 3.6 },
    { kind: 'fisher', x: 142, w: 3.8, y: .5, bob: .16, range: 4.4, period: 6 }, { kind: 'fisher', x: 153.4, w: 3.8, y: .6, bob: .16, range: -2, dy: .6, period: 6 },
  ],
  foes: [
    { kind: 'crab', x: 25, y: .95, range: 3.4, period: 5 }, { kind: 'octopus', x: 18, y: -3, amp: 7, period: 2.8 }, { kind: 'sardine', x: 35.6, y: -3, amp: 6.6, period: 2.8 }, { kind: 'sardine', x: 40.8, y: -3, amp: 6.8, period: 3.2 }, { kind: 'crab', x: 52, y: 1.45, range: 4, period: 5 },
    { kind: 'octopus', x: 65.5, y: -3, amp: 9, period: 3 }, { kind: 'octopus', x: 71.5, y: -3, amp: 10.6, period: 3.2 }, { kind: 'gull', x: 84, y: 7.9, range: 4, amp: .4, period: 5 }, { kind: 'crab', x: 100, y: 2.45, range: 6, period: 7 }, { kind: 'crab', x: 105, y: 2.45, range: 4, period: 5 },
    { kind: 'sardine', x: 114.6, y: -3, amp: 9, period: 2.8 }, { kind: 'octopus', x: 122.2, y: -3, amp: 9, period: 3 }, { kind: 'crab', x: 134, y: 1.45, range: 5, period: 6 }, { kind: 'sardine', x: 151.6, y: -3, amp: 7.4, period: 2.8 }, { kind: 'octopus', x: 164.8, y: -3, amp: 10, period: 3 }, { kind: 'gull', x: 180, y: 7.4, range: 3, amp: .3, period: 5 }, { kind: 'crab', x: 196, y: 2.45, range: 6, period: 7 },
  ],
  treats: treats([[5.6, 3.7, 3, 1], [10.2, 5.8, 3, 1, .8], [16.4, 2.6, 4, 1, 1.4], [23.8, 4.3, 3], [32, 2, 2], [37.4, 2, 2], [42.6, 2.1, 2], [48.8, 4.7, 3], [54, 6.8, 3, 1, .8], [62.5, 3.9, 1], [68.5, 5.4, 1], [74.5, 6.9, 1], [79.6, 7.7, 7, 1.4], [96.8, 5.7, 3], [102.2, 7.8, 3, 1, .8], [112.2, 4.3, 2], [116, 5.3, 2], [119.8, 5.7, 2], [131.8, 4.7, 3], [144, 2.2, 5, 1.4], [159.4, 4.4, 3], [167.6, 5.9, 3], [177.4, 7.4, 4, 1.4], [193.6, 7.8, 3, 1, .8], [200.5, 3.2, 4, 1.4]]),
  relics: [[14.6, 8.8], [58, 10.4], [106.6, 11.4], [198.4, 11.4]],
};

export const LEVELS = [lisboa, porto, alentejo, algarve];

// Leveldaten: vier Regionen, jede eine eigene lange Fliesenwand.
// Einheiten: 1 = eine Kachel. Blöcke: [x0, x1, Oberkante]. Plattformen: [x, y, Breite, Art]
//  tile = Sims, line = federnd (Wäscheleine, Markise, Strohballen, Sonnenschirm), loose = fällt nach dem Betreten,
//  bridge = Brückendeck, rail = Gleis, tree = Korkeichenast, rock = Felsbogen

const row = (N, x, y, n, dx = 1.2, arc = 0) => { for (let i = 0; i < n; i++) N.push([x + i * dx, y + arc * Math.sin(Math.PI * i / Math.max(1, n - 1))]); };
const treats = list => { const N = []; for (const a of list) row(N, ...a); return N; };
// Wie sich Gegner bewegen
export const MOTION = { gull: 'fly', stork: 'fly', owl: 'fly', wasp: 'fly', magpie: 'fly', pig: 'walk', crab: 'walk', lizard: 'walk', snail: 'walk', monkey: 'walk', sardine: 'leap', octopus: 'leap', frog: 'leap', barrel: 'roll', drum: 'roll' };
// Kreisende Plattformen: Windmühle, Armillarsphäre, Riesenrad
const wheel = (cx, cy, r, period, n = 4, kind = 'blade') => Array.from({ length: n }, (_, i) => ({ kind, x: cx, y: cy, w: 2.8, r, period, phase: i / n, range: 0 }));

/* ---------- 1. Lissabon ---------- */
const lisboa = {
  id: 'lisboa', name: 'Lisboa', style: 'Barock in Kobaltblau, um 1720', wet: 91, goal: 227, end: 250, treat: 'Natas',
  panels: [
    { x: 0, y: 0, name: 'Alfama', sub: 'Durch die Gassen von Lissabon', say: 'Willkommen! Figuren wie mich stellte man im 18. Jahrhundert lebensgroß an Palasttüren, um Gäste zu begrüßen.' },
    { x: 76, y: .5, name: 'Belém', sub: 'Wo die Karavellen ablegten', say: 'Um 1700 malte jemand ganz Lissabon auf ein fast 23 Meter langes Fliesenband. Du läufst gerade durch so ein Bild.' },
    { x: 152, y: 2, name: 'Cabo da Roca', sub: 'Wo das Land endet', say: 'Nach dem Erdbeben von 1755 brauchte die Stadt schnell günstige Fliesen. So kamen sie an die Hauswände.' },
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
    { x: 0, y: 0, name: 'Ribeira', sub: 'Porto, treppauf am Ufer des Douro', say: 'Im 19. Jahrhundert presste man Fliesen mit Relief, für ganze Hausfassaden.' },
    { x: 92, y: .5, name: 'Vila Nova de Gaia', sub: 'Über die Brücke zu den Portweinkellern', say: 'Im Bahnhof São Bento malte Jorge Colaço rund 20.000 Fliesen voll: Ritter, Schlachten und Landleben.' },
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
    { x: 0, y: 0, name: 'Planície', sub: 'Alentejo, die weite goldene Ebene', say: 'Im 17. Jahrhundert legte man Fliesen wie Teppiche: blau, gelb und grün, Muster an Muster.' },
    { x: 94, y: 1, name: 'Évora e Monsaraz', sub: 'Vom Römertempel hinauf zur Burg', say: 'In Évora bedecken blaue Bilder die Lóios-Kirche vom Boden bis zur Decke.' },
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
    { x: 0, y: 0, name: 'Praia', sub: 'Algarve, Sand zwischen den Krallen', say: 'Ab 1957 machte Maria Keil die Lissabonner Metro mit abstrakten Fliesen bunt. Daher die vielen Dreiecke hier!' },
    { x: 92, y: 2, name: 'Ponta da Piedade', sub: 'Durch Felsentore zum Kap São Vicente', say: 'In Almancil ist eine ganze Kirche innen blau gekachelt. Der Maler hat sogar unterschrieben: Policarpo, 1730.' },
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

/* ---------- 5. Sintra ---------- */
const sintra = {
  id: 'sintra', name: 'Sintra', style: 'Maurische Fliesen aus Sevilla, um 1510', wet: 9999, goal: 204, end: 228, treat: 'Queijadas',
  panels: [
    { x: 0, y: 0, name: 'Palácio da Vila', sub: 'Sintra, zwischen Kissen und Kaminen', say: 'König Manuel I. ließ für diesen Palast Fliesen eigens in Sevilla fertigen. So begann die Mode in Portugal.' },
    { x: 90, y: 1, name: 'Palácio da Pena', sub: 'Durch den Nebelwald hinauf zum Schloss', say: 'Schau auf die schwarzen Linien: Bei der Corda seca halten sie die flüssigen Glasuren auseinander.' },
  ],
  blocks: [[-26, 18, 0], [18, 24, 1.5], [24, 34, 3], [34, 38, 4.5], [55, 70, 3.5], [88, 104, 1], [104, 108, 2.5], [112, 115, 4], [119, 122, 5.5], [126, 146, 3], [160, 172, 4], [172, 178, 5.5], [178, 228, 7]],
  platforms: [
    [5, 2.6, 3.6, 'tile'], [11, 1.5, 3, 'line'], [14.4, 6.8, 4, 'tile'], [27, 6, 4, 'tile'], [58, 5, 3, 'line'], [61.6, 10, 4, 'tile'], [77.4, 5.2, 3, 'tile'], [94, 3.6, 4, 'tree'], [99, 5.8, 4, 'tree'], [130, 4.5, 3, 'line'], [133.6, 9.6, 4, 'tree'], [139, 6, 4, 'tile'],
    [147.4, 3.6, 2.6, 'loose'], [151.4, 4.6, 2.6, 'loose'], [155.6, 4.4, 2.6, 'loose'], [186, 8.5, 3, 'line'], [189.6, 13.6, 4, 'tile'],
  ],
  movers: [...wheel(46.4, 5.4, 4.6, 10, 4, 'sphere'), { kind: 'lantern', x: 72, w: 3, y: 3.2, range: 0, dy: 3.2, period: 5 }, { kind: 'lantern', x: 82.6, w: 3, y: 1.4, range: 0, dy: 4, period: 5.6 }],
  foes: [
    { kind: 'lizard', x: 29, y: 3.55, range: 4, period: 6 }, { kind: 'owl', x: 21, y: 4.4, range: 4, amp: .5, period: 6 }, { kind: 'lizard', x: 63, y: 4.05, range: 5, period: 7 }, { kind: 'owl', x: 79, y: 8.6, range: 5, amp: .6, period: 6 },
    { kind: 'lizard', x: 97, y: 1.55, range: 5, period: 6 }, { kind: 'owl', x: 113.5, y: 8, range: 5, amp: .6, period: 6.6 }, { kind: 'lizard', x: 135, y: 3.55, range: 6, period: 7 }, { kind: 'lizard', x: 141, y: 3.55, range: 4, period: 5.4 }, { kind: 'owl', x: 153, y: 7.6, range: 5, amp: .5, period: 6 }, { kind: 'lizard', x: 166, y: 4.55, range: 4.4, period: 6 }, { kind: 'lizard', x: 192, y: 7.55, range: 6, period: 7 },
  ],
  treats: treats([[5.6, 3.7, 3], [11.4, 4.6, 3, 1, .8], [19.4, 2.7, 3], [27.8, 7.1, 3], [45.2, 5.8, 3], [58.4, 8, 3, 1, .8], [72.4, 7.8, 2], [77.8, 6.3, 3, 1], [83, 6.8, 2], [94.8, 4.7, 3], [99.8, 6.9, 3], [113.4, 5.4, 1], [120.4, 6.9, 1], [130.4, 7.6, 3, 1, .8], [139.8, 7.1, 3], [148, 4.9, 2], [152, 5.9, 2], [156.2, 5.7, 2], [162, 5.2, 4], [186.4, 11.6, 3, 1, .8], [195, 8.2, 4, 1.4]]),
  relics: [[16.4, 8.3], [63.6, 11.5], [135.6, 11.1], [191.6, 15.1]],
};

/* ---------- 6. Vila Nova de Milfontes ---------- */
const milfontes = {
  id: 'milfontes', name: 'Vila Nova de Milfontes', short: 'Milfontes', style: 'Einzelfiguren in Manganviolett, 18. Jahrhundert', wet: 25, goal: 208, end: 232, treat: 'Muscheln',
  panels: [
    { x: 0, y: 0, name: 'Vila Nova de Milfontes', sub: 'Weiße Häuser an der Mündung des Mira', say: 'Eine Fliese, ein Bild: Solche Figuras avulsas malten oft die Lehrlinge. Darum ist mancher Fisch etwas schief.' },
    { x: 104, y: 2, name: 'Costa Vicentina', sub: 'Klippen, Störche und ein altes Flugzeug', say: '1590 zerstörten Piraten den Ort. Danach baute man das Fort São Clemente, fertig war es 1602.' },
  ],
  blocks: [[-26, 20, 0], [20, 26, 1.5], [44, 60, .5], [63, 66, 2.5], [69.5, 72.5, 4.5], [104, 122, 2], [122, 128, 3.5], [150, 166, 1], [186, 232, 2]],
  platforms: [
    [5, 2.6, 3.6, 'tile'], [10.6, 2.5, 4, 'line'], [15.4, 7.6, 4, 'tile'], [47, 3.2, 4, 'tile'], [52.4, 3, 4, 'line'], [56.8, 8.4, 4, 'tile'], [75, 6, 11, 'rock'], [108, 4.6, 4, 'tile'], [113.4, 4.5, 4, 'line'], [117.6, 10, 4, 'tile'],
    [153, 3.6, 4, 'tile'], [158, 5.8, 4, 'tile'], [167.4, 2.6, 2.6, 'loose'], [171.4, 3.8, 2.6, 'loose'], [175.4, 4.6, 2.6, 'loose'], [179.4, 4, 2.6, 'loose'], [183, 3, 2.2, 'loose'], [192, 4.5, 4, 'line'], [196.4, 10, 4, 'tile'],
  ],
  movers: [
    { kind: 'fisher', x: 27.2, w: 3.8, y: .4, bob: .25, range: 0, period: 3.2 }, { kind: 'surf', x: 32.4, w: 3.4, y: .5, bob: .4, range: 3.4, period: 5 }, { kind: 'fisher', x: 39.6, w: 3.8, y: .3, bob: .25, range: 0, period: 3.6 },
    { kind: 'plane', x: 87.4, w: 5, y: 5.6, range: 10.6, dy: -1.6, period: 9 },
    { kind: 'surf', x: 129.4, w: 3.4, y: 1, bob: .4, range: 4, period: 5 }, { kind: 'surf', x: 137.6, w: 3.4, y: .6, bob: .4, range: 3, period: 4.4 }, { kind: 'surf', x: 145.8, w: 3.4, y: .6, bob: .4, range: -1.6, period: 5 },
  ],
  foes: [
    { kind: 'gull', x: 23, y: 4.4, range: 4, amp: .4, period: 5 }, { kind: 'sardine', x: 31.6, y: -3, amp: 6.6, period: 2.8 }, { kind: 'sardine', x: 39.2, y: -3, amp: 6.6, period: 3 }, { kind: 'crab', x: 52, y: .95, range: 6, period: 7 }, { kind: 'octopus', x: 67.8, y: -3, amp: 9.4, period: 3 },
    { kind: 'stork', x: 80, y: 8, range: 5, amp: .5, period: 6 }, { kind: 'stork', x: 96, y: 9.4, range: 6, amp: .6, period: 7 }, { kind: 'crab', x: 112, y: 2.45, range: 6, period: 7 }, { kind: 'crab', x: 118, y: 2.45, range: 3, period: 5 }, { kind: 'sardine', x: 136.6, y: -3, amp: 7.4, period: 2.8 }, { kind: 'octopus', x: 144.6, y: -3, amp: 7.6, period: 3.2 },
    { kind: 'crab', x: 158, y: 1.45, range: 6, period: 7 }, { kind: 'sardine', x: 174.6, y: -3, amp: 9.8, period: 2.8 }, { kind: 'gull', x: 181, y: 7, range: 4, amp: .4, period: 5 }, { kind: 'crab', x: 196, y: 2.45, range: 6, period: 7 },
  ],
  treats: treats([[5.6, 3.7, 3], [11.4, 5.6, 3, 1.2, .8], [21, 2.7, 3], [28, 2.2, 2], [34, 2.6, 3], [40.4, 2.1, 2], [47.8, 4.3, 3], [53.2, 6, 3, 1.2, .8], [64.5, 3.9, 1], [71, 5.9, 1], [76.6, 7.3, 7, 1.3], [90, 7.4, 5, 2.2], [108.8, 5.7, 3], [114.2, 7.8, 3, 1.2, .8], [124, 4.8, 3], [131, 3, 3], [139, 2.8, 3], [153.8, 4.7, 3], [158.8, 6.9, 3], [168, 3.9, 2], [172, 5.1, 2], [176, 5.9, 2], [180, 5.3, 2], [192.8, 7.6, 3, 1.2, .8], [200, 3.2, 4, 1.4]]),
  relics: [[17.4, 9.1], [58.8, 9.9], [119.6, 11.5], [198.4, 11.5]],
};

/* ---------- 7. Caldas da Rainha ---------- */
const caldas = {
  id: 'caldas', name: 'Caldas da Rainha', short: 'Caldas', style: 'Jugendstil von Bordalo Pinheiro, um 1900', wet: 21, goal: 206, end: 230, treat: 'Ginjas',
  panels: [
    { x: 0, y: 0, host: 3, name: 'Der Kohlgarten', sub: 'Caldas da Rainha, alles aus Keramik', say: 'Ich bin Zé Povinho! Rafael Bordalo Pinheiro hat mich 1875 gezeichnet. Ich stehe für das einfache Volk.' },
    { x: 92, y: 1, host: 107.2, name: 'Die Fayencefabrik', sub: 'Zwischen Brennöfen und Riesenfröschen', say: '1885 gründete er hier seine Fabrik. Dort wuchsen riesige Tiere aus Ton, und Fliesen im Jugendstil.' },
  ],
  blocks: [[-26, 16, 0], [16, 22, 1], [40, 58, .5], [58, 62, 2], [62, 74, 3.5], [92, 110, 1], [113, 116, 3], [120, 123, 4.6], [127, 130, 6], [134, 152, 2], [170, 180, 3], [180, 230, 2]],
  platforms: [
    [5, 2.6, 3.6, 'cabbage'], [10.4, 2.4, 3, 'line'], [13.4, 7.2, 4, 'cabbage'], [43, 3.2, 4, 'cabbage'], [48.4, 2.9, 3, 'line'], [51.6, 7.8, 4, 'cabbage'], [66, 6.4, 4, 'cabbage'], [76, 4.4, 3.4, 'cabbage'], [81.4, 5.6, 3.4, 'cabbage'], [86.6, 4, 3.4, 'cabbage'],
    [96, 3.6, 4, 'cabbage'], [101, 3.4, 3, 'line'], [104.4, 8.6, 4, 'cabbage'], [138, 4.6, 4, 'cabbage'], [143.4, 4.4, 3, 'line'], [146.8, 9.4, 4, 'cabbage'], [173, 5.6, 4, 'cabbage'], [188, 4.4, 3, 'line'], [191.4, 9.4, 4, 'cabbage'],
  ],
  movers: [
    { kind: 'lily', x: 23.2, w: 3.4, y: .4, bob: .2, range: 0, period: 3.2 }, { kind: 'lily', x: 28, w: 3.4, y: .4, bob: .2, range: 3, period: 5 }, { kind: 'lily', x: 35.6, w: 3.4, y: .4, bob: .2, range: 0, period: 3.6 },
    { kind: 'lily', x: 153, w: 3.4, y: 1, bob: .2, range: 2, period: 5 }, { kind: 'lily', x: 159.4, w: 3.4, y: 1, bob: .2, range: 0, dy: 1.6, period: 5 }, { kind: 'lily', x: 165, w: 3.4, y: 1.4, bob: .2, range: 1, period: 5 },
  ],
  foes: [
    { kind: 'snail', x: 11, y: .55, range: 3.4, period: 9 }, { kind: 'frog', x: 27.2, y: -3, amp: 6.8, period: 2.8 }, { kind: 'frog', x: 35, y: -3, amp: 6.8, period: 3.2 }, { kind: 'snail', x: 49, y: 1.05, range: 6, period: 11 }, { kind: 'wasp', x: 54, y: 4.4, range: 5, amp: .6, period: 5 }, { kind: 'snail', x: 68, y: 4.05, range: 4.4, period: 9 },
    { kind: 'wasp', x: 82, y: 8, range: 6, amp: .7, period: 5.6 }, { kind: 'frog', x: 80.4, y: -3, amp: 9, period: 3 }, { kind: 'snail', x: 100, y: 1.55, range: 6, period: 11 }, { kind: 'wasp', x: 105, y: 4.6, range: 4, amp: .5, period: 5 }, { kind: 'frog', x: 118, y: -3, amp: 9.6, period: 3 }, { kind: 'frog', x: 125, y: -3, amp: 11, period: 3.2 },
    { kind: 'snail', x: 143, y: 2.55, range: 6.4, period: 11 }, { kind: 'wasp', x: 145, y: 6.8, range: 5, amp: .6, period: 5.4 }, { kind: 'frog', x: 158, y: -3, amp: 7.6, period: 2.8 }, { kind: 'frog', x: 164, y: -3, amp: 8, period: 3.2 }, { kind: 'wasp', x: 175, y: 7.8, range: 4, amp: .4, period: 5 }, { kind: 'snail', x: 193, y: 2.55, range: 7, period: 12 },
  ],
  treats: treats([[5.6, 3.7, 3], [10.8, 5.4, 3, 1, .8], [17.6, 2.2, 3], [24, 1.9, 2], [30, 2, 3], [36.4, 1.9, 2], [43.8, 4.3, 3], [48.8, 5.8, 3, 1, .8], [66.8, 7.5, 3], [77, 5.6, 2], [82.4, 6.8, 2], [87.6, 5.2, 2], [96.8, 4.7, 3], [101.4, 6.4, 3, 1, .8], [114.5, 4.4, 1], [121.5, 6, 1], [128.5, 7.4, 1], [138.8, 5.7, 3], [143.8, 7.4, 3, 1, .8], [154.6, 2.7, 3], [160.4, 4.2, 2], [166.4, 3.1, 2], [173.8, 6.7, 3], [188.4, 7.4, 3, 1, .8], [198, 3.2, 4, 1.4]]),
  relics: [[15.4, 8.7], [53.6, 9.3], [148.8, 10.9], [193.4, 10.9]],
};

/* ---------- 8. Barcelos ---------- */
const barcelos = {
  id: 'barcelos', name: 'Barcelos', style: 'Affentheater des 17. Jahrhunderts', wet: 41, goal: 216, end: 240, treat: 'Filigranherzen',
  panels: [
    { x: 0, y: 0, name: 'Minho', sub: 'Barcelos ist in Festlaune', say: 'Es heißt, hier krähte einst ein gebratener Hahn, um einen unschuldigen Pilger zu retten. Dein Großvater?' },
    { x: 92, y: 1, name: 'Die Hühnerhochzeit', sub: 'Über den Cávado zur Kirche', say: 'Um 1665 malte jemand eine Henne in einer Kutsche, und Affen spielen dazu Musik. Heute bist du der Bräutigam!' },
  ],
  blocks: [[-26, 22, 0], [22, 28, 1.5], [28, 42, 3], [59, 74, 3], [90, 108, 1], [111, 115, 2.8], [119, 123, 4.2], [128, 145, .5], [148, 164, 3], [180, 187, 4], [187, 240, 5.5]],
  platforms: [
    [5, 2.6, 3.6, 'tile'], [10.6, 1.6, 3, 'line'], [14, 6.8, 4, 'tile'], [31, 5.8, 4, 'tile'], [36, 4.6, 3, 'line'], [37.4, 11, 4, 'tile'], [63, 5.8, 4, 'tile'], [94, 3.6, 4, 'tile'], [99.4, 2.6, 3, 'line'], [102.4, 7.8, 4, 'tile'], [123.6, 5.8, 23, 'bridge'], [151, 5.6, 4, 'tile'], [156, 4.6, 3, 'line'], [159, 9.8, 4, 'tile'],
    [165.4, 4, 2.6, 'loose'], [169.4, 5, 2.6, 'loose'], [173.4, 5.4, 2.6, 'loose'], [177, 4.6, 2.4, 'loose'], [195, 7.1, 3, 'line'], [198.4, 12.4, 4, 'tile'],
  ],
  movers: [...wheel(50.6, 6.2, 4.8, 12, 5, 'cabin'), { kind: 'cart', x: 74.6, w: 4, y: 3, range: 3.4, dy: -.6, period: 5.6 }, { kind: 'cart', x: 82, w: 4, y: 2.4, range: 3.4, dy: -.6, period: 5.6 }],
  foes: [
    { kind: 'monkey', x: 16, y: .55, range: 4, period: 6 }, { kind: 'magpie', x: 26, y: 5.4, range: 4, amp: .5, period: 5 }, { kind: 'drum', x: 41, y: 3.62, range: 11, speed: 3.2 }, { kind: 'monkey', x: 66, y: 3.55, range: 5.4, period: 7 }, { kind: 'magpie', x: 80, y: 6.6, range: 5, amp: .5, period: 6 }, { kind: 'monkey', x: 98, y: 1.55, range: 6, period: 7 }, { kind: 'monkey', x: 104, y: 1.55, range: 3.4, period: 5 },
    { kind: 'magpie', x: 117, y: 7.4, range: 5, amp: .5, period: 6 }, { kind: 'magpie', x: 135, y: 7.5, range: 5, amp: .4, period: 5 }, { kind: 'drum', x: 144, y: 1.12, range: 14, speed: 3.6 }, { kind: 'drum', x: 163, y: 3.62, range: 13, speed: 3.6 }, { kind: 'monkey', x: 157, y: 3.55, range: 4, period: 6 }, { kind: 'magpie', x: 172, y: 8.2, range: 5, amp: .5, period: 6 }, { kind: 'monkey', x: 196, y: 6.05, range: 6, period: 7 }, { kind: 'monkey', x: 203, y: 6.05, range: 4, period: 5.4 },
  ],
  treats: treats([[5.6, 3.7, 3], [11, 4.7, 3, 1, .8], [23, 2.7, 3], [31.8, 6.9, 3], [36.4, 7.6, 3, 1, .8], [49.4, 6.6, 3], [63.8, 6.9, 3], [76.4, 5, 3], [84, 4.4, 3], [94.8, 4.7, 3], [99.8, 5.6, 3, 1, .8], [113, 4.2, 1], [121, 5.6, 1], [126, 7, 8, 1.5], [131, 1.6, 5, 1.4], [151.8, 6.7, 3], [156.4, 7.6, 3, 1, .8], [166, 5.3, 2], [170, 6.3, 2], [174, 6.7, 2], [195.4, 10.2, 3, 1, .8], [206, 6.7, 4, 1.4]]),
  relics: [[16, 8.3], [39.4, 12.5], [161, 11.3], [200.4, 13.9]],
};

// Reihenfolge der Reise. at = Ort auf der Portugalkarte (siehe map.js), story = Geschichte im Album
const at = (l, x, y, story) => Object.assign(l, { at: [x, y], story });
export const LEVELS = [
  at(lisboa, -7.4, -5.6, ['Die Stadt auf 23 Metern', 'Um 1700 entstand das Große Panorama von Lissabon, ein fast 23 Meter langes Fliesenbild mit 14 Kilometern Küste. Es wird dem Maler Gabriel del Barco zugeschrieben und zeigt die Stadt vor dem Erdbeben von 1755. Beim Wiederaufbau wurden schlichte, günstige Musterfliesen gebraucht. Sie heißen bis heute pombalinisch, nach dem Marquês de Pombal.', [['Google Arts & Culture', 'https://artsandculture.google.com/exhibit/grande-panorama-de-lisboa/KgKiceMYFOAfIA'], ['World History Encyclopedia', 'https://www.worldhistory.org/article/1452/azulejos-the-visual-art-of-portugal']]]),
  at(sintra, -9.3, -2.9, ['Der König und die Elstern', 'Manuel I. holte bunte Fliesen aus Sevilla in den Palast von Sintra. Ein anderer Saal dort hat eine Decke voller Elstern. Der Legende nach wurde König João I. beim Küssen einer Hofdame erwischt. Gegen den Klatsch ließ er so viele Elstern malen, wie es Hofdamen gab. In ihren Schnäbeln steht „por bem“, in guter Absicht.', [['Wikipedia: Sintra Palace', 'https://en.wikipedia.org/wiki/Sintra_Palace']]]),
  at(milfontes, -5.9, -12.4, ['Piraten, ein Fort und ein Flugzeug', 'Milfontes wurde oft von Piraten überfallen und 1590 zerstört. Von 1599 bis 1602 entstand deshalb das Fort São Clemente über der Mündung des Mira. Am 7. April 1924 starteten bei Milfontes Flieger in der „Pátria“ zur ersten Luftreise von Portugal nach Macau. Das Violett dieses Levels kommt von Mangan, der wohl häufigsten Fliesenfarbe nach Blau.', [['Wikipedia: Fort São Clemente', 'https://en.wikipedia.org/wiki/Fort_S%C3%A3o_Clemente'], ['Wikipedia: Milfontes', 'https://en.wikipedia.org/wiki/Vila_Nova_de_Milfontes'], ['Conservar Património', 'https://conservarpatrimonio.pt/article/download/27252/22029']]]),
  at(algarve, -2.6, -17.4, ['Policarpo hat unterschrieben', 'Die Kirche São Lourenço in Almancil ist innen fast vollständig mit blauen Fliesen bedeckt. Sie erzählen das Leben des heiligen Laurentius. Der Maler hat sein Werk signiert: Policarpo de Oliveira Bernardes, 1730. Gut 200 Jahre später spielte Maria Keil in der Lissabonner Metro vor allem mit Formen.', [['Wikipedia: São Lourenço, Almancil', 'https://en.wikipedia.org/wiki/Church_of_S%C3%A3o_Louren%C3%A7o_(Almancil)']]]),
  at(alentejo, .6, -8, ['Teppiche für die Wand', 'Im 17. Jahrhundert bedeckten Muster in Blau, Gelb und Grün ganze Kirchenwände. Man nennt sie Tapete, also Teppich. Sie setzen sich aus Modulen von 2 mal 2 bis 12 mal 12 Fliesen zusammen. In Évora folgte Anfang des 18. Jahrhunderts die Lóios-Kirche mit blauen Bildern von António de Oliveira Bernardes, vom Boden bis zur Decke.', [['Sacred Destinations: Évora', 'https://www.sacred-destinations.com/portugal/evora-sao-joao-evangelista'], ['Wikipedia: Azulejo', 'https://en.wikipedia.org/wiki/Azulejo']]]),
  at(caldas, -7.4, 1, ['Der Mann mit den Riesentieren', 'Rafael Bordalo Pinheiro war Karikaturist. 1875 erfand er Zé Povinho, den einfachen Mann, der zur Figur für ganz Portugal wurde. 1885 gründete er in Caldas da Rainha seine Keramikfabrik, die es bis heute gibt. Neben riesigen Tieren entstanden dort Fliesen im Jugendstil, geformt und bunt glasiert.', [['Wikipedia: Rafael Bordalo Pinheiro', 'https://en.wikipedia.org/wiki/Rafael_Bordalo_Pinheiro']]]),
  at(porto, -4.4, 10.6, ['Ein Bahnhof voller Ritter', 'Jorge Colaço malte von 1905 bis 1916 rund 20.000 Fliesen für den Bahnhof São Bento. Zu sehen sind die Schlacht von Valdevez, die Eroberung von Ceuta und das Leben auf dem Land. Auch die berühmten blauen Kirchenwände Portos sind jünger, als sie aussehen: Sie stammen aus dem frühen 20. Jahrhundert.', [['Wikipedia: São Bento', 'https://en.wikipedia.org/wiki/S%C3%A3o_Bento_railway_station']]]),
  at(barcelos, -3.4, 15, ['Die Hühnerhochzeit', 'Zwischen 1660 und 1667 entstand für ein Landgut bei Torres Vedras ein frecher Fliesenspaß: Eine Henne fährt in der Kutsche, ein Affe lenkt, andere Affen machen Musik. Vermutlich war es Spott im Krieg gegen Spanien. Heute hängt das Bild im Fliesenmuseum. Und der Hahn? Der krähte in Barcelos der Legende nach gebraten vom Teller und rettete einen Pilger vor dem Galgen.', [['Google Arts & Culture', 'https://artsandculture.google.com/asset/singerie-the-chicken’s-wedding/UQF1uGpkd0IyJQ'], ['Wikipedia: Rooster of Barcelos', 'https://en.wikipedia.org/wiki/Rooster_of_Barcelos']]]),
];

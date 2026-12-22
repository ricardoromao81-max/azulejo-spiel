// Farbwelten: jede Region hat eigene Farbleitern (hell → dunkel), Kachelform, Fugen und Abendstimmung.
const cobalt = ['#f5f7f3', '#b2ccec', '#4573c9', '#13338f', '#08134a'];
export const THEMES = {
  lisboa: { mode: 0, sky: cobalt, base: cobalt, ramps: {}, gold: ['#ffd65c', '#ed9e1f'], grout: '#99a1a8', dusk: [100, 214, 0, 1], tint: '#b2c7fa', stars: 1, paving: 0, ui: ['#0d2269', '#1b3f9c'], tempo: .19, key: 0 },
  // Relief, glasiert in Grün, Weinrot und Ocker
  porto: { mode: 1, sky: ['#f8ecd4', '#efcf9f', '#cf7f5c', '#7c2c40', '#2a0f2b'], base: ['#f6efd9', '#b9d0a6', '#3f8a62', '#175039', '#0a2620'],
    ramps: { wine: ['#f8ecd9', '#e2b79f', '#ab3b43', '#6d1629', '#2a0811'], ochre: ['#fbf0d2', '#ecc77c', '#c98524', '#7a4413', '#33190a'], iron: ['#e9efe6', '#a9c2bb', '#55857f', '#224c50', '#0c2329'], river: ['#e8f0dc', '#a6cdb7', '#4b9a8b', '#1b5a5c', '#0a2b35'] },
    gold: ['#f9cf62', '#c9791c'], grout: '#8d8674', dusk: [20, 190, .12, .82], tint: '#d9b3c4', stars: 1, paving: 1, ui: ['#4b1020', '#17573f'], tempo: .205, key: -2 },
  // Mehrfarbige Majolika: Blau, Gelb, Grün und Eisenbraun
  alentejo: { mode: 2, sky: ['#fff6d8', '#fbdf86', '#f3ae3d', '#dd6a2c', '#8c2b2c'], base: ['#fffaf0', '#f0ddb5', '#cf6f3a', '#8f3a22', '#1f2f6b'],
    ramps: { wheat: ['#fdf0b9', '#f2c850', '#d8952b', '#95601d', '#40280f'], olive: ['#e9eab4', '#b4bb5a', '#73863a', '#3f5626', '#1c2a16'], cobalt, stone: ['#fbf4e2', '#e2d2b0', '#b59a72', '#75593c', '#2f2430'] },
    gold: ['#ffd65c', '#d5812a'], blue: ['#5f92e0', '#2a58b8'], grout: '#b9a888', dusk: [120, 215, 0, .42], tint: '#ffd0a6', stars: 0, paving: 2, ui: ['#1f2f6b', '#b2532a'], tempo: .245, key: 0, major: 1 },
  // Moderne: harte Flächen, Dreiecke, keine Pinselspur
  algarve: { mode: 3, sky: ['#f2fbf3', '#a9e7dc', '#48c0cb', '#1683ae', '#0d3f78'], base: ['#fffdf5', '#a9e7dc', '#1f9fb4', '#10618c', '#0d2f5c'],
    ramps: { cliff: ['#fff0cf', '#fcc56f', '#f08b48', '#cc4d33', '#6e1c33'], green: ['#eaf5c8', '#a8cf72', '#3f9c62', '#1c6652', '#0c3340'], wine: ['#fbe6e6', '#e6a7c0', '#a94d8c', '#5f2a6e', '#2a1240'] },
    gold: ['#ffd85a', '#f39a2b'], grout: '#dfe6dd', dusk: [120, 215, 0, .34], tint: '#ffe0cf', stars: 0, paving: 3, ui: ['#0d2f5c', '#0f7c9c'], tempo: .15, key: 3, major: 1 },
  // Corda seca: satte Glasuren, getrennt durch dunkle Linien, maurische Achtsterne
  sintra: { mode: 4, sky: ['#e6eccd', '#a9c79a', '#4f8f76', '#1d5a50', '#07282a'], base: ['#f8f2dc', '#9cc79a', '#2f8a62', '#1a5548', '#16231f'],
    ramps: { pena: ['#fbe9d4', '#f0a07a', '#cf4030', '#8c1f26', '#26130f'], forest: ['#dfe8b8', '#92b56c', '#3f7f4b', '#1f5038', '#0a2420'], cobalt: ['#f8f2dc', '#9db9dc', '#2f5fae', '#1b3674', '#141a2c'], stone: ['#f3eed9', '#cfccae', '#8f967c', '#4f5f50', '#1b2a26'] },
    gold: ['#ffd04a', '#e08a1c'], grout: '#2b3a33', dusk: [110, 210, .1, .5], tint: '#b9d6d8', stars: 1, paving: 4, ui: ['#16332c', '#1d6b50'], tempo: .22, key: 5 },
  // Figura avulsa: jede Fliese ein kleines Bild, Manganviolett auf Weiß
  milfontes: { mode: 5, sky: ['#fdfbf7', '#e9dfee', '#b59ac6', '#7a5196', '#3b2154'], base: ['#fdfbf7', '#d8c3e2', '#9361ac', '#5f3382', '#2d1545'],
    ramps: { sea: ['#f4faf8', '#bcdcdc', '#5fa3b4', '#2d6284', '#1d2c57'], cliff: ['#fbf1e6', '#e5c3ae', '#b8798a', '#74426f', '#2d1545'], green: ['#f0f3dc', '#c1cf9a', '#7d9a68', '#46654f', '#26304a'], wine: ['#fdf4ee', '#f0b9a6', '#cf5f6a', '#8a2c5a', '#2d1545'] },
    gold: ['#ffd75e', '#ec9b2c'], grout: '#b7adbd', dusk: [120, 214, 0, .5], tint: '#d3b8e6', stars: 1, paving: 0, ui: ['#3b1d5a', '#74419a'], tempo: .175, key: 2, major: 1 },
  // Jugendstil: geschwungene Reliefs, Blattgrün, Rosé und Hummerrot
  caldas: { mode: 6, sky: ['#fff6ec', '#fbdcc8', '#eeaca2', '#bd6d7d', '#5b2f4a'], base: ['#f3f4d2', '#bcd07a', '#6b9e3f', '#356b30', '#12301d'],
    ramps: { lobster: ['#fff1e2', '#f6b192', '#d9543c', '#99261f', '#3c0d14'], aqua: ['#eef8ee', '#b2ddd0', '#5aaea6', '#2a6f78', '#123543'], clay: ['#fff3df', '#edcb9c', '#bf7f4e', '#7d4530', '#331a18'], iris: ['#fbf4fb', '#d9c0e6', '#9a72bd', '#5c3b85', '#281a45'] },
    gold: ['#ffdb70', '#e89a2e'], grout: '#9aa07c', dusk: [120, 212, 0, .36], tint: '#ffc9b4', stars: 0, paving: 5, ui: ['#1f3f22', '#3f7a35'], tempo: .185, key: -3, major: 1 },
  // Oktogon und Punkt: Frühlingsgrün, Rot und Kobalt, Fest im Minho
  barcelos: { mode: 7, sky: ['#fffdf2', '#f2efbd', '#d3da7c', '#93ac45', '#40591f'], base: ['#fffdf5', '#c4d2ea', '#4a6cc0', '#22408f', '#101c4a'],
    ramps: { red: ['#fff6e8', '#f7b9a2', '#d93a34', '#96181f', '#350a12'], green: ['#f6f5cf', '#c3d274', '#7ba13c', '#3f6b2c', '#17301b'], stone: ['#fbf8ea', '#dfd9bd', '#a8a284', '#646350', '#272a2c'], wood: ['#fdf0d0', '#e2b677', '#a86c3a', '#6a3a20', '#2a1610'] },
    gold: ['#ffd23f', '#ec951f'], grout: '#a9ab86', dusk: [130, 216, 0, .4], tint: '#ffd9a8', stars: 1, paving: 1, ui: ['#1a2b66', '#c22a28'], tempo: .15, key: 7, major: 1 },
};

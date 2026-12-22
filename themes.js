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
};

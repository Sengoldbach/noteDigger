// Chord data format:
// positions: [E, A, D, G, B, e] - null=muted, 0=open, number=fret
// fingers: [E, A, D, G, B, e] - 0=no finger, 1-4=finger number
// barre: { fret, from, to } - string indices (0=E, 5=e)

const CHORDS = [
  // ─── Major ───────────────────────────────────────────────
  { name: "C",     category: "Major",
    positions: [null, 3, 2, 0, 1, 0],
    fingers:   [0,    3, 2, 0, 1, 0] },

  { name: "D",     category: "Major",
    positions: [null, null, 0, 2, 3, 2],
    fingers:   [0,    0,    0, 1, 3, 2] },

  { name: "E",     category: "Major",
    positions: [0, 2, 2, 1, 0, 0],
    fingers:   [0, 2, 3, 1, 0, 0] },

  { name: "F",     category: "Major",
    positions: [1, 3, 3, 2, 1, 1],
    fingers:   [1, 3, 4, 2, 1, 1],
    barre:     { fret: 1, from: 0, to: 5 } },

  { name: "G",     category: "Major",
    positions: [3, 2, 0, 0, 0, 3],
    fingers:   [2, 1, 0, 0, 0, 3] },

  { name: "A",     category: "Major",
    positions: [null, 0, 2, 2, 2, 0],
    fingers:   [0,    0, 1, 2, 3, 0] },

  { name: "B",     category: "Major",
    positions: [null, 2, 4, 4, 4, 2],
    fingers:   [0,    1, 2, 3, 4, 1],
    barre:     { fret: 2, from: 1, to: 5 } },

  // ─── Minor ───────────────────────────────────────────────
  { name: "Am",    category: "Minor",
    positions: [null, 0, 2, 2, 1, 0],
    fingers:   [0,    0, 2, 3, 1, 0] },

  { name: "Bm",    category: "Minor",
    positions: [null, 2, 4, 4, 3, 2],
    fingers:   [0,    1, 3, 4, 2, 1],
    barre:     { fret: 2, from: 1, to: 5 } },

  { name: "Cm",    category: "Minor",
    positions: [null, 3, 5, 5, 4, 3],
    fingers:   [0,    1, 3, 4, 2, 1],
    barre:     { fret: 3, from: 1, to: 5 } },

  { name: "Dm",    category: "Minor",
    positions: [null, null, 0, 2, 3, 1],
    fingers:   [0,    0,    0, 2, 3, 1] },

  { name: "Em",    category: "Minor",
    positions: [0, 2, 2, 0, 0, 0],
    fingers:   [0, 2, 3, 0, 0, 0] },

  { name: "Fm",    category: "Minor",
    positions: [1, 3, 3, 1, 1, 1],
    fingers:   [1, 3, 4, 1, 1, 1],
    barre:     { fret: 1, from: 0, to: 5 } },

  { name: "Gm",    category: "Minor",
    positions: [3, 5, 5, 3, 3, 3],
    fingers:   [1, 3, 4, 1, 1, 1],
    barre:     { fret: 3, from: 0, to: 5 } },

  // ─── Dominant 7th ────────────────────────────────────────
  { name: "A7",    category: "7th",
    positions: [null, 0, 2, 0, 2, 0],
    fingers:   [0,    0, 2, 0, 3, 0] },

  { name: "B7",    category: "7th",
    positions: [null, 2, 1, 2, 0, 2],
    fingers:   [0,    2, 1, 3, 0, 4] },

  { name: "C7",    category: "7th",
    positions: [null, 3, 2, 3, 1, 0],
    fingers:   [0,    3, 2, 4, 1, 0] },

  { name: "D7",    category: "7th",
    positions: [null, null, 0, 2, 1, 2],
    fingers:   [0,    0,    0, 3, 1, 2] },

  { name: "E7",    category: "7th",
    positions: [0, 2, 0, 1, 0, 0],
    fingers:   [0, 2, 0, 1, 0, 0] },

  { name: "F7",    category: "7th",
    positions: [1, 3, 1, 2, 1, 1],
    fingers:   [1, 3, 1, 2, 1, 1],
    barre:     { fret: 1, from: 0, to: 5 } },

  { name: "G7",    category: "7th",
    positions: [3, 2, 0, 0, 0, 1],
    fingers:   [3, 2, 0, 0, 0, 1] },

  // ─── Minor 7th ───────────────────────────────────────────
  { name: "Am7",   category: "Minor 7th",
    positions: [null, 0, 2, 0, 1, 0],
    fingers:   [0,    0, 2, 0, 1, 0] },

  { name: "Dm7",   category: "Minor 7th",
    positions: [null, null, 0, 2, 1, 1],
    fingers:   [0,    0,    0, 3, 1, 1] },

  { name: "Em7",   category: "Minor 7th",
    positions: [0, 2, 2, 0, 3, 0],
    fingers:   [0, 1, 2, 0, 3, 0] },

  // ─── Major 7th ───────────────────────────────────────────
  { name: "Cmaj7", category: "Major 7th",
    positions: [null, 3, 2, 0, 0, 0],
    fingers:   [0,    3, 2, 0, 0, 0] },

  { name: "Dmaj7", category: "Major 7th",
    positions: [null, null, 0, 2, 2, 2],
    fingers:   [0,    0,    0, 1, 2, 3] },

  { name: "Fmaj7", category: "Major 7th",
    positions: [null, null, 3, 2, 1, 0],
    fingers:   [0,    0,    3, 2, 1, 0] },

  { name: "Gmaj7", category: "Major 7th",
    positions: [3, 2, 0, 0, 0, 2],
    fingers:   [3, 2, 0, 0, 0, 1] },

  { name: "Amaj7", category: "Major 7th",
    positions: [null, 0, 2, 1, 2, 0],
    fingers:   [0,    0, 2, 1, 3, 0] },

  // ─── Sus ─────────────────────────────────────────────────
  { name: "Asus2", category: "Sus",
    positions: [null, 0, 2, 2, 0, 0],
    fingers:   [0,    0, 1, 2, 0, 0] },

  { name: "Dsus2", category: "Sus",
    positions: [null, null, 0, 2, 3, 0],
    fingers:   [0,    0,    0, 1, 2, 0] },

  { name: "Asus4", category: "Sus",
    positions: [null, 0, 2, 2, 3, 0],
    fingers:   [0,    0, 1, 2, 3, 0] },

  { name: "Dsus4", category: "Sus",
    positions: [null, null, 0, 2, 3, 3],
    fingers:   [0,    0,    0, 1, 2, 3] },

  { name: "Esus4", category: "Sus",
    positions: [0, 2, 2, 2, 0, 0],
    fingers:   [0, 1, 2, 3, 0, 0] },

  { name: "Gsus4", category: "Sus",
    positions: [3, 3, 0, 0, 1, 3],
    fingers:   [2, 3, 0, 0, 1, 4] },
];

const CATEGORIES = [...new Set(CHORDS.map(c => c.category))];

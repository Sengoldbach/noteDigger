// ── Chromatic scale & chord type definitions ────────────────────────────────

const CHROMATIC = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

const CHORD_TYPES = [
  // ── Triads ───────────────────────────────────────────────────────────────
  { id:'maj',     label:'Major',    suffix:'',      intervals:[0,4,7] },
  { id:'min',     label:'Minor',    suffix:'m',     intervals:[0,3,7] },
  { id:'dim',     label:'Dim',      suffix:'°',     intervals:[0,3,6] },
  { id:'aug',     label:'Aug',      suffix:'+',     intervals:[0,4,8] },
  // ── Add chords (triad + extension, no 7th) ───────────────────────────────
  { id:'add9',    label:'add9',     suffix:'add9',  intervals:[0,4,7,2] },
  { id:'madd9',   label:'madd9',    suffix:'madd9', intervals:[0,3,7,2] },
  // ── 6th chords ───────────────────────────────────────────────────────────
  { id:'6',       label:'6th',      suffix:'6',     intervals:[0,4,7,9] },
  { id:'min6',    label:'Min 6',    suffix:'m6',    intervals:[0,3,7,9] },
  { id:'69',      label:'6/9',      suffix:'6/9',   intervals:[0,4,7,9,2] },
  // ── 7th chords ───────────────────────────────────────────────────────────
  { id:'7',       label:'Dom 7',    suffix:'7',     intervals:[0,4,7,10] },
  { id:'maj7',    label:'Maj 7',    suffix:'maj7',  intervals:[0,4,7,11] },
  { id:'min7',    label:'Min 7',    suffix:'m7',    intervals:[0,3,7,10] },
  { id:'minmaj7', label:'mMaj7',    suffix:'mM7',   intervals:[0,3,7,11] },
  { id:'dim7',    label:'Dim 7',    suffix:'°7',    intervals:[0,3,6,9] },
  { id:'hdim',    label:'Half Dim', suffix:'ø7',    intervals:[0,3,6,10] },
  // ── Sus chords ───────────────────────────────────────────────────────────
  { id:'sus2',    label:'Sus 2',    suffix:'sus2',  intervals:[0,2,7] },
  { id:'sus4',    label:'Sus 4',    suffix:'sus4',  intervals:[0,5,7] },
  { id:'7sus4',   label:'7sus4',    suffix:'7sus4', intervals:[0,5,7,10] },
  // ── 9th chords ───────────────────────────────────────────────────────────
  { id:'9',       label:'9th',      suffix:'9',     intervals:[0,4,7,10,2] },
  { id:'maj9',    label:'Maj 9',    suffix:'maj9',  intervals:[0,4,7,11,2] },
  { id:'min9',    label:'Min 9',    suffix:'m9',    intervals:[0,3,7,10,2] },
  // ── Altered dominants ────────────────────────────────────────────────────
  { id:'7b9',     label:'7b9',      suffix:'7b9',   intervals:[0,4,7,10,1] },
  { id:'7s9',     label:'7#9',      suffix:'7#9',   intervals:[0,4,7,10,3] },
  { id:'7s11',    label:'7#11',     suffix:'7#11',  intervals:[0,4,7,10,6] },
  { id:'7b13',    label:'7b13',     suffix:'7b13',  intervals:[0,4,7,10,8] },
  { id:'7alt',    label:'7alt',     suffix:'7alt',  intervals:[0,4,10,1,8] },
];

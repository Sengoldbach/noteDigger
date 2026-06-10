// ── Chromatic scale & chord type definitions ────────────────────────────────

const CHROMATIC = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

const CHORD_TYPES = [
  { id:'maj',   label:'Major',    suffix:'',     intervals:[0,4,7] },
  { id:'min',   label:'Minor',    suffix:'m',    intervals:[0,3,7] },
  { id:'7',     label:'Dom 7',    suffix:'7',    intervals:[0,4,7,10] },
  { id:'maj7',  label:'Maj 7',    suffix:'maj7', intervals:[0,4,7,11] },
  { id:'min7',  label:'Min 7',    suffix:'m7',   intervals:[0,3,7,10] },
  { id:'sus2',  label:'Sus 2',    suffix:'sus2', intervals:[0,2,7] },
  { id:'sus4',  label:'Sus 4',    suffix:'sus4', intervals:[0,5,7] },
  { id:'dim',   label:'Dim',      suffix:'°',    intervals:[0,3,6] },
  { id:'aug',   label:'Aug',      suffix:'+',    intervals:[0,4,8] },
  { id:'dim7',  label:'Dim 7',    suffix:'°7',   intervals:[0,3,6,9] },
  { id:'hdim',  label:'Half Dim', suffix:'ø7',   intervals:[0,3,6,10] },
  { id:'6',     label:'6th',      suffix:'6',    intervals:[0,4,7,9] },
  { id:'min6',  label:'Min 6',    suffix:'m6',   intervals:[0,3,7,9] },
  { id:'9',     label:'9th',      suffix:'9',    intervals:[0,4,7,10,2] },
];

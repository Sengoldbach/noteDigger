// ── Guitar tunings ──────────────────────────────────────────────────────────
// Open-string note indices mod 12 — string order: low to high

const TUNINGS = {
  'Standard (EADGBE)':       [4,9,2,7,11,4],
  'Drop D (DADGBE)':         [2,9,2,7,11,4],
  'Open G (DGDGBD)':         [2,7,2,7,11,2],
  'Open D (DADF#AD)':        [2,9,2,6,9,2],
  'Open E (EBEG#BE)':        [4,11,4,8,11,4],
  'DADGAD':                  [2,9,2,7,9,2],
  'Half Step Down (Eb...)':  [3,8,1,6,10,3],
};

const TUNING_LABELS = {
  'Standard (EADGBE)':       ['E','A','D','G','B','e'],
  'Drop D (DADGBE)':         ['D','A','D','G','B','e'],
  'Open G (DGDGBD)':         ['D','G','D','G','B','D'],
  'Open D (DADF#AD)':        ['D','A','D','F#','A','D'],
  'Open E (EBEG#BE)':        ['E','B','E','G#','B','E'],
  'DADGAD':                  ['D','A','D','G','A','D'],
  'Half Step Down (Eb...)':  ['Eb','Ab','Db','Gb','Bb','eb'],
};

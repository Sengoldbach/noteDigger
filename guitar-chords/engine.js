// ── Voicing search engine ───────────────────────────────────────────────────
//
// findVoicings(rootNote, intervals, tuning, maxFret, maxSpan, maxResults)
//   rootNote  : 0-11 (C=0)
//   intervals : array of semitone offsets from root (e.g. [0,4,7] for major)
//   tuning    : array of open-string note indices mod 12, low→high
//   maxFret   : highest fret to search (default 12)
//   maxSpan   : max fret spread for fretting hand (default 3)
//   maxResults: how many voicings to return (default 6)
//
// Returns an array of position arrays: each position array has one entry per
// string: null = muted, 0 = open, n = fret number.

// bassNote: required note on the lowest sounding string (null = same as rootNote)
function findVoicings(rootNote, intervals, tuning, bassNote, maxFret, maxSpan, maxResults) {
  if (bassNote   === undefined || bassNote === null) bassNote = rootNote;
  if (maxFret    === undefined) maxFret    = 12;
  if (maxSpan    === undefined) maxSpan    = 3;
  if (maxResults === undefined) maxResults = 6;

  var chordSet   = new Set(intervals.map(function(i){ return (rootNote + i) % 12; }));
  var bassNote12 = ((bassNote % 12) + 12) % 12;
  var candidates = [];
  var seen = new Set();

  // Per string: frets that produce a chord tone OR the required bass note.
  var opts = tuning.map(function(open) {
    var a = [null];
    for (var f = 0; f <= maxFret; f++) {
      var note = (open + f) % 12;
      if (chordSet.has(note) || note === bassNote12) a.push(f);
    }
    return a;
  });

  var combo = new Array(tuning.length).fill(null);

  function dfs(s, lo, hi) {
    if (s === tuning.length) {
      var key = combo.join(',');
      if (seen.has(key)) return;

      // Check all chord tones are present
      var notes = combo.map(function(f, i){ return f === null ? null : (tuning[i]+f)%12; });
      var played = new Set(notes.filter(function(n){ return n !== null; }));
      for (var n of chordSet) { if (!played.has(n)) return; }

      // No interior muted strings
      var first = -1, last = -1;
      for (var i = 0; i < notes.length; i++) {
        if (notes[i] !== null) { if (first < 0) first = i; last = i; }
      }
      for (var j = first; j <= last; j++) {
        if (notes[j] === null) return;
      }

      // Lowest sounding string must play the required bass note
      if (first >= 0 && notes[first] !== bassNote12) return;

      seen.add(key);
      candidates.push(combo.slice());
      return;
    }

    var sopts = opts[s];
    for (var oi = 0; oi < sopts.length; oi++) {
      var f = sopts[oi];
      var nlo = lo, nhi = hi;
      if (f !== null && f > 0) {
        nlo = Math.min(nlo, f);
        nhi = Math.max(nhi, f);
        if (nhi - nlo > maxSpan) continue;
      }
      combo[s] = f;
      dfs(s + 1, nlo, nhi);
    }
  }

  dfs(0, Infinity, -Infinity);

  return candidates
    .map(function(v){ return { v: v, s: scoreVoicing(v, tuning) }; })
    .sort(function(a, b){ return b.s - a.s; })
    .slice(0, maxResults)
    .map(function(x){ return x.v; });
}

function scoreVoicing(pos, tuning) {
  var s = 0;
  // Bass on lowest string is guaranteed — no extra bonus needed
  s += pos.filter(function(f){ return f === 0; }).length * 8;
  s -= pos.filter(function(f){ return f === null; }).length * 12;
  s += pos.filter(function(f){ return f !== null; }).length * 4;
  var fr = pos.filter(function(f){ return f !== null && f > 0; });
  if (fr.length) {
    var maxFr = Math.max.apply(null, fr);
    var minFr = Math.min.apply(null, fr);
    s -= maxFr * 5;        // stronger high-position penalty
    if (minFr <= 3) s += 20; // bonus for open-position region
  }
  return s;
}

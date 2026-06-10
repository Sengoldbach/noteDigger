// ── SVG & ASCII chord diagram renderer ─────────────────────────────────────
//
// buildSVG(positions, tuningLabels, size)
//   positions    : array of null|0|fret for each string (low→high)
//   tuningLabels : array of string name labels (e.g. ['E','A','D','G','B','e'])
//   size         : overall width in px (height is derived)
//
// buildASCII(positions, tuningLabels)
//   Generates a Unicode box-art diagram with N-string borders (not hardcoded 6).

const SVG_NS = "http://www.w3.org/2000/svg";

function el(tag, attrs) {
  attrs = attrs || {};
  var e = document.createElementNS(SVG_NS, tag);
  for (var k in attrs) {
    if (Object.prototype.hasOwnProperty.call(attrs, k)) {
      e.setAttribute(k, attrs[k]);
    }
  }
  return e;
}

// ── Barre detection ──────────────────────────────────────────────────────────
// Returns {fret, from, to} if a barre is present, otherwise null.
function detectBarre(positions) {
  var fr = [];
  for (var i = 0; i < positions.length; i++) {
    var f = positions[i];
    if (f !== null && f > 0) fr.push({ f: f, i: i });
  }
  if (fr.length < 2) return null;

  var min = Infinity;
  for (var j = 0; j < fr.length; j++) {
    if (fr[j].f < min) min = fr[j].f;
  }
  var atMin = fr.filter(function(x){ return x.f === min; });
  if (atMin.length < 2) return null;

  var from = Infinity, to = -Infinity;
  for (var k = 0; k < atMin.length; k++) {
    if (atMin[k].i < from) from = atMin[k].i;
    if (atMin[k].i > to)   to   = atMin[k].i;
  }

  // Verify no interior string is muted or fretted lower than min
  for (var m = from; m <= to; m++) {
    var p = positions[m];
    if (p === null || (p > 0 && p < min)) return null;
  }
  return { fret: min, from: from, to: to };
}

// ── SVG renderer ─────────────────────────────────────────────────────────────
function buildSVG(positions, tuningLabels, size) {
  size = size || 160;
  var STRINGS = positions.length;
  var FRETS   = 4;

  var padTop    = size * 0.18;
  var padBottom = size * 0.08;
  var padSide   = size * 0.10;

  var gridW = size - padSide * 2;
  var cellW = STRINGS > 1 ? gridW / (STRINGS - 1) : gridW;

  var gridH = size * 0.70;
  var cellH = gridH / FRETS;

  var totalH = padTop + gridH + padBottom;

  var svg = el("svg", {
    width:   size,
    height:  totalH,
    viewBox: "0 0 " + size + " " + totalH,
  });

  // Min fret to decide offset
  var fretted = positions.filter(function(p){ return p !== null && p !== 0; });
  var minFret = fretted.length ? Math.min.apply(null, fretted) : 1;
  var fretOffset = minFret > 1 ? minFret - 1 : 0;
  var showNut    = fretOffset === 0;

  // Detect barre on the displayed voicing
  var barre = detectBarre(positions);

  // ── vertical string lines ────────────────────────────────────────────────
  for (var s = 0; s < STRINGS; s++) {
    var x = padSide + s * cellW;
    svg.appendChild(el("line", {
      x1: x, y1: padTop,
      x2: x, y2: padTop + gridH,
      stroke: "var(--string)",
      "stroke-width": 1.2,
    }));
  }

  // ── horizontal fret lines ────────────────────────────────────────────────
  for (var f = 0; f <= FRETS; f++) {
    var y = padTop + f * cellH;
    svg.appendChild(el("line", {
      x1: padSide,         y1: y,
      x2: padSide + gridW, y2: y,
      stroke: "var(--fret)",
      "stroke-width": (f === 0 && showNut) ? 4 : 1.2,
    }));
  }

  // ── fret number label (if not at nut) ────────────────────────────────────
  if (fretOffset > 0) {
    var t = el("text", {
      x: padSide - 6,
      y: padTop + cellH * 0.65,
      "text-anchor": "end",
      "font-size": size * 0.085,
      fill: "var(--text-muted)",
    });
    t.textContent = fretOffset + 1;
    svg.appendChild(t);
  }

  // ── barre rounded rect ───────────────────────────────────────────────────
  if (barre) {
    var yBarre = padTop + (barre.fret - fretOffset - 0.5) * cellH;
    svg.appendChild(el("rect", {
      x:      padSide + barre.from * cellW - cellW * 0.18,
      y:      yBarre - cellH * 0.22,
      width:  (barre.to - barre.from) * cellW + cellW * 0.36,
      height: cellH * 0.44,
      rx:     cellH * 0.22,
      fill:   "var(--dot)",
      opacity: 0.75,
    }));
  }

  // ── open/mute markers + finger dots ─────────────────────────────────────
  for (var si = 0; si < STRINGS; si++) {
    var pos = positions[si];
    var sx  = padSide + si * cellW;

    if (pos === null) {
      // muted ✕
      var hs = size * 0.055;
      var yBase = padTop - hs - size * 0.02;
      svg.appendChild(el("line", {
        x1: sx - hs, y1: yBase,
        x2: sx + hs, y2: yBase + hs * 2,
        stroke: "var(--mute)", "stroke-width": 1.8, "stroke-linecap": "round",
      }));
      svg.appendChild(el("line", {
        x1: sx + hs, y1: yBase,
        x2: sx - hs, y2: yBase + hs * 2,
        stroke: "var(--mute)", "stroke-width": 1.8, "stroke-linecap": "round",
      }));
    } else if (pos === 0) {
      // open ○
      svg.appendChild(el("circle", {
        cx: sx, cy: padTop - size * 0.06,
        r:  size * 0.05,
        fill: "none",
        stroke: "var(--open)",
        "stroke-width": 1.8,
      }));
    } else {
      // finger dot — skip if covered by barre
      var isBarre = barre && pos === barre.fret && si >= barre.from && si <= barre.to;
      var fretLocal = pos - fretOffset;
      if (fretLocal >= 1 && fretLocal <= FRETS && !isBarre) {
        var cy = padTop + (fretLocal - 0.5) * cellH;
        var r  = Math.min(cellW, cellH) * 0.36;
        svg.appendChild(el("circle", { cx: sx, cy: cy, r: r, fill: "var(--dot)" }));
      }
    }
  }

  // ── string labels at bottom ──────────────────────────────────────────────
  var labels = tuningLabels || [];
  for (var li = 0; li < STRINGS; li++) {
    var lbl = labels[li] || '';
    var lt = el("text", {
      x: padSide + li * cellW,
      y: padTop + gridH + padBottom * 0.85,
      "text-anchor": "middle",
      "font-size": size * 0.072,
      fill: "var(--text-muted)",
    });
    lt.textContent = lbl;
    svg.appendChild(lt);
  }

  return svg;
}


// ── ASCII renderer ────────────────────────────────────────────────────────────
// Generates dynamic borders for N strings (not hardcoded to 6).

function buildASCII(positions, tuningLabels) {
  var N      = positions.length;
  var FRETS  = 4;
  var labels = tuningLabels || positions.map(function(){ return ''; });

  var fretted    = positions.filter(function(p){ return p !== null && p !== 0; });
  var minFret    = fretted.length ? Math.min.apply(null, fretted) : 1;
  var fretOffset = minFret > 1 ? minFret - 1 : 0;
  var showNut    = fretOffset === 0;

  // Header row: X / O / space per string
  var header = positions.map(function(p){
    return p === null ? '✕' : p === 0 ? '○' : ' ';
  }).join(' ');

  // Box-drawing helpers for N strings
  // Each string column is 3 chars wide, separated by ┼/╪ etc.
  function makeTop(nut) {
    var inner = Array(N).join(nut ? '═══╤' : '───┬') + (nut ? '═══' : '───');
    return nut
      ? '╔' + inner.slice(0,-1).replace(/╤$/, '') + '╤' + '═══╗'
      : '┌' + inner + '┐';
  }

  function makeTop2() {
    // Build it piece by piece for clarity
    if (showNut) {
      var mid = '';
      for (var i = 0; i < N; i++) {
        mid += '═══';
        if (i < N - 1) mid += '╤';
      }
      return '╔' + mid + '╗';
    } else {
      var mid2 = '';
      for (var i2 = 0; i2 < N; i2++) {
        mid2 += '───';
        if (i2 < N - 1) mid2 += '┬';
      }
      return '┌' + mid2 + '┐';
    }
  }

  function makeMid() {
    if (showNut) {
      var m = '';
      for (var i = 0; i < N; i++) {
        m += '───';
        if (i < N - 1) m += '┼';
      }
      return '╟' + m + '╢';
    } else {
      var m2 = '';
      for (var i2 = 0; i2 < N; i2++) {
        m2 += '───';
        if (i2 < N - 1) m2 += '┼';
      }
      return '├' + m2 + '┤';
    }
  }

  function makeBot() {
    if (showNut) {
      var b = '';
      for (var i = 0; i < N; i++) {
        b += '═══';
        if (i < N - 1) b += '╧';
      }
      return '╚' + b + '╝';
    } else {
      var b2 = '';
      for (var i2 = 0; i2 < N; i2++) {
        b2 += '───';
        if (i2 < N - 1) b2 += '┴';
      }
      return '└' + b2 + '┘';
    }
  }

  var prefix = fretOffset > 0 ? String(fretOffset + 1).padStart(2) : '  ';
  var lines = [];

  lines.push('  ' + header);
  lines.push(prefix + ' ' + makeTop2());

  for (var f = 1; f <= FRETS; f++) {
    var cells = positions.map(function(pos){
      var fretLocal = (pos === null || pos === 0) ? 0 : pos - fretOffset;
      return fretLocal === f ? ' ● ' : '   ';
    });

    var L = showNut ? '║' : '│';
    var R = showNut ? '║' : '│';
    var sep = '|';
    lines.push('  ' + L + cells.join(sep) + R);

    if (f < FRETS) {
      lines.push('  ' + makeMid());
    }
  }

  lines.push('  ' + makeBot());

  var labelRow = labels.map(function(l){
    // Centre label in a 3-char field
    var s = ' ' + l + ' ';
    if (s.length > 3) s = l.slice(0, 3);
    if (s.length < 3) s = s + ' ';
    return s;
  }).join(' ');
  lines.push('  ' + labelRow);

  return lines.join('\n');
}

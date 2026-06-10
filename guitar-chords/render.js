// ── SVG chord diagram renderer ──────────────────────────────────────────────

const SVG_NS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

/**
 * Build an SVG chord diagram.
 *
 * @param {object} chord  - chord data from CHORDS array
 * @param {number} size   - overall width in px (height is derived)
 * @returns {SVGElement}
 */
function buildSVG(chord, size = 160) {
  const STRINGS = 6;
  const FRETS   = 4;      // frets shown in diagram

  const padTop    = size * 0.18;  // room for open/mute markers
  const padBottom = size * 0.08;
  const padSide   = size * 0.10;

  const gridW = size - padSide * 2;
  const cellW = gridW / (STRINGS - 1);

  const gridH = size * 0.70;
  const cellH = gridH / FRETS;

  const totalH = padTop + gridH + padBottom;

  const svg = el("svg", {
    width: size,
    height: totalH,
    viewBox: `0 0 ${size} ${totalH}`,
  });

  // ── find the min fret (ignore 0 and null) to decide offset ────────────
  const fretted = chord.positions.filter(p => p !== null && p !== 0);
  const minFret = fretted.length ? Math.min(...fretted) : 1;
  // show from fret 1 unless chord starts higher
  const fretOffset = minFret > 1 ? minFret - 1 : 0;
  const showNut    = fretOffset === 0;

  // ── strings (vertical lines) ──────────────────────────────────────────
  for (let s = 0; s < STRINGS; s++) {
    const x = padSide + s * cellW;
    svg.appendChild(el("line", {
      x1: x, y1: padTop,
      x2: x, y2: padTop + gridH,
      stroke: "var(--string)",
      "stroke-width": 1.2,
    }));
  }

  // ── fret lines (horizontal) ───────────────────────────────────────────
  for (let f = 0; f <= FRETS; f++) {
    const y = padTop + f * cellH;
    svg.appendChild(el("line", {
      x1: padSide, y1: y,
      x2: padSide + gridW, y2: y,
      stroke: "var(--fret)",
      "stroke-width": f === 0 && showNut ? 4 : 1.2,
    }));
  }

  // ── fret number label (if not at nut) ────────────────────────────────
  if (fretOffset > 0) {
    const t = el("text", {
      x: padSide - 6,
      y: padTop + cellH * 0.65,
      "text-anchor": "end",
      "font-size": size * 0.085,
      fill: "var(--text-muted)",
    });
    t.textContent = fretOffset + 1;
    svg.appendChild(t);
  }

  // ── barre line ────────────────────────────────────────────────────────
  if (chord.barre) {
    const { fret, from, to } = chord.barre;
    const yBarre = padTop + (fret - fretOffset - 0.5) * cellH;
    svg.appendChild(el("rect", {
      x: padSide + from * cellW - cellW * 0.18,
      y: yBarre - cellH * 0.22,
      width: (to - from) * cellW + cellW * 0.36,
      height: cellH * 0.44,
      rx: cellH * 0.22,
      fill: "var(--dot)",
      opacity: 0.7,
    }));
  }

  // ── open / mute markers + finger dots ────────────────────────────────
  // strings are stored [E, A, D, G, B, e], displayed left→right
  chord.positions.forEach((pos, i) => {
    const x = padSide + i * cellW;

    if (pos === null) {
      // muted ✕
      const hs = size * 0.055;
      svg.appendChild(el("line", {
        x1: x - hs, y1: padTop - hs - size*0.02,
        x2: x + hs, y2: padTop - hs - size*0.02 + hs*2,
        stroke: "var(--mute)", "stroke-width": 1.8, "stroke-linecap": "round",
      }));
      svg.appendChild(el("line", {
        x1: x + hs, y1: padTop - hs - size*0.02,
        x2: x - hs, y2: padTop - hs - size*0.02 + hs*2,
        stroke: "var(--mute)", "stroke-width": 1.8, "stroke-linecap": "round",
      }));
    } else if (pos === 0) {
      // open ○
      svg.appendChild(el("circle", {
        cx: x, cy: padTop - size * 0.06,
        r: size * 0.05,
        fill: "none",
        stroke: "var(--open)",
        "stroke-width": 1.8,
      }));
    } else {
      // finger dot
      const fretLocal = pos - fretOffset;
      if (fretLocal >= 1 && fretLocal <= FRETS) {
        const cy = padTop + (fretLocal - 0.5) * cellH;
        const r  = Math.min(cellW, cellH) * 0.36;
        svg.appendChild(el("circle", {
          cx: x, cy,
          r,
          fill: "var(--dot)",
        }));
        // finger number
        const finger = chord.fingers ? chord.fingers[i] : 0;
        if (finger) {
          const t = el("text", {
            x, y: cy + size * 0.027,
            "text-anchor": "middle",
            "font-size": r * 1.1,
            fill: "var(--dot-text)",
            "font-weight": "600",
          });
          t.textContent = finger;
          svg.appendChild(t);
        }
      }
    }
  });

  // ── string labels at bottom ──────────────────────────────────────────
  const labels = ["E", "A", "D", "G", "B", "e"];
  labels.forEach((lbl, i) => {
    const t = el("text", {
      x: padSide + i * cellW,
      y: padTop + gridH + padBottom * 0.85,
      "text-anchor": "middle",
      "font-size": size * 0.072,
      fill: "var(--text-muted)",
    });
    t.textContent = lbl;
    svg.appendChild(t);
  });

  return svg;
}


// ── ASCII diagram renderer ──────────────────────────────────────────────────

function buildASCII(chord) {
  const labels  = ["E", "A", "D", "G", "B", "e"];
  const FRETS   = 4;

  const fretted    = chord.positions.filter(p => p !== null && p !== 0);
  const minFret    = fretted.length ? Math.min(...fretted) : 1;
  const fretOffset = minFret > 1 ? minFret - 1 : 0;
  const showNut    = fretOffset === 0;

  // header row: X / O / space per string
  const header = chord.positions.map(p =>
    p === null ? "✕" : p === 0 ? "○" : " "
  ).join(" ");

  // nut or fret-number label
  const nutLine = showNut
    ? "  ╔═══╤═══╤═══╤═══╤═══╗"
    : `${String(fretOffset + 1).padStart(2)} ┌───┬───┬───┬───┬───┐`;

  const lines = [`  ${header}`, nutLine];

  for (let f = 1; f <= FRETS; f++) {
    let row = "  ║";
    if (!showNut && f === 1) row = "  │";
    else if (!showNut) row = "  │";

    const cells = chord.positions.map(pos => {
      const fretLocal = pos === null || pos === 0 ? 0 : pos - fretOffset;
      return fretLocal === f ? " ● " : "   ";
    });
    row = (showNut ? "  ║" : "  │") + cells.join("|") + (showNut ? "║" : "│");
    lines.push(row);

    if (f < FRETS) {
      lines.push(showNut
        ? "  ╟───┼───┼───┼───┼───╢"
        : "  ├───┼───┼───┼───┼───┤");
    }
  }

  lines.push(showNut
    ? "  ╚═══╧═══╧═══╧═══╧═══╝"
    : "  └───┴───┴───┴───┴───┘");

  lines.push(`  ${labels.map(l => ` ${l} `).join(" ")}`);

  return lines.join("\n");
}

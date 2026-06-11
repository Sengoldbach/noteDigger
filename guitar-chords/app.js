// ── State ─────────────────────────────────────────────────────────────────────
var tuningName  = 'Standard (EADGBE)';
var filterRoot  = 0;    // C=0 by default
var filterType  = null; // null = show all chord types
var filterBass  = null; // null = same as each chord's root
var viewMode    = 'graphic';
var cache       = {};

// Modal voicing navigator state
var modalChordRoot = 0;
var modalChordType = null;
var modalVoicings  = [];
var modalVoicingIdx = 0;

// ── DOM refs ──────────────────────────────────────────────────────────────────
var grid           = document.getElementById('chord-grid');
var modalOverlay   = document.getElementById('modal-overlay');
var modalTitle     = document.getElementById('modal-title');
var modalSub       = document.getElementById('modal-subtitle');
var modalSVGEl     = document.getElementById('modal-svg');
var modalASCIIEl   = document.getElementById('modal-ascii');
var modalClose     = document.getElementById('modal-close');
var prevVoicingBtn = document.getElementById('prev-voicing');
var nextVoicingBtn = document.getElementById('next-voicing');
var voicingInd     = document.getElementById('voicing-indicator');
var tuningSelect   = document.getElementById('tuning-select');
var rootFilterEl   = document.getElementById('root-filter');
var typeFilterEl   = document.getElementById('type-filter');
var bassFilterEl   = document.getElementById('bass-filter');
var modalNotesEl   = document.getElementById('modal-notes');

// ── Voicing cache ─────────────────────────────────────────────────────────────
function getVoicings(root, typeId) {
  var bass = filterBass !== null ? filterBass : root;
  var k = root + ':' + typeId + ':' + tuningName + ':' + bass;
  if (!cache[k]) {
    var t = null;
    for (var i = 0; i < CHORD_TYPES.length; i++) {
      if (CHORD_TYPES[i].id === typeId) { t = CHORD_TYPES[i]; break; }
    }
    if (!t) return [];
    cache[k] = findVoicings(root, t.intervals, TUNINGS[tuningName], bass);
  }
  return cache[k];
}

// ── Build tuning selector ─────────────────────────────────────────────────────
function buildTuningSelect() {
  Object.keys(TUNINGS).forEach(function(name) {
    var opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    if (name === tuningName) opt.selected = true;
    tuningSelect.appendChild(opt);
  });

  tuningSelect.addEventListener('change', function() {
    tuningName = tuningSelect.value;
    cache = {}; // clear cache on tuning change
    render();
  });
}

// ── Build root note filter buttons ────────────────────────────────────────────
function buildRootFilter() {
  // "All" button
  var allBtn = document.createElement('button');
  allBtn.className = 'filter-btn' + (filterRoot === null ? ' active' : '');
  allBtn.textContent = 'All';
  allBtn.addEventListener('click', function() {
    filterRoot = null;
    updateRootButtons();
    render();
  });
  rootFilterEl.appendChild(allBtn);

  // One button per chromatic note
  CHROMATIC.forEach(function(note, idx) {
    var btn = document.createElement('button');
    btn.className = 'filter-btn' + (filterRoot === idx ? ' active' : '');
    btn.textContent = note;
    btn.dataset.root = idx;
    btn.addEventListener('click', function() {
      filterRoot = idx;
      updateRootButtons();
      render();
    });
    rootFilterEl.appendChild(btn);
  });
}

function updateRootButtons() {
  var btns = rootFilterEl.querySelectorAll('.filter-btn');
  btns.forEach(function(btn, i) {
    if (i === 0) {
      btn.classList.toggle('active', filterRoot === null);
    } else {
      btn.classList.toggle('active', filterRoot === (i - 1));
    }
  });
}

// ── Build chord type filter buttons ───────────────────────────────────────────
// ── Build bass note filter buttons ────────────────────────────────────────────
function buildBassFilter() {
  // "= Root" button (default)
  var rootBtn = document.createElement('button');
  rootBtn.className = 'filter-btn' + (filterBass === null ? ' active' : '');
  rootBtn.textContent = '= Root';
  rootBtn.addEventListener('click', function() {
    filterBass = null;
    updateBassButtons();
    render();
  });
  bassFilterEl.appendChild(rootBtn);

  CHROMATIC.forEach(function(note, idx) {
    var btn = document.createElement('button');
    btn.className = 'filter-btn' + (filterBass === idx ? ' active' : '');
    btn.textContent = note;
    btn.dataset.bass = idx;
    btn.addEventListener('click', function() {
      filterBass = idx;
      updateBassButtons();
      render();
    });
    bassFilterEl.appendChild(btn);
  });
}

function updateBassButtons() {
  var btns = bassFilterEl.querySelectorAll('.filter-btn');
  btns.forEach(function(btn, i) {
    if (i === 0) {
      btn.classList.toggle('active', filterBass === null);
    } else {
      btn.classList.toggle('active', filterBass === (i - 1));
    }
  });
}

function buildTypeFilter() {
  // "All" button
  var allBtn = document.createElement('button');
  allBtn.className = 'filter-btn' + (filterType === null ? ' active' : '');
  allBtn.textContent = 'All';
  allBtn.addEventListener('click', function() {
    filterType = null;
    updateTypeButtons();
    render();
  });
  typeFilterEl.appendChild(allBtn);

  // One button per chord type
  CHORD_TYPES.forEach(function(ct) {
    var btn = document.createElement('button');
    btn.className = 'filter-btn' + (filterType === ct.id ? ' active' : '');
    btn.textContent = ct.label;
    btn.dataset.typeId = ct.id;
    btn.addEventListener('click', function() {
      filterType = ct.id;
      updateTypeButtons();
      render();
    });
    typeFilterEl.appendChild(btn);
  });
}

function updateTypeButtons() {
  var btns = typeFilterEl.querySelectorAll('.filter-btn');
  btns.forEach(function(btn, i) {
    if (i === 0) {
      btn.classList.toggle('active', filterType === null);
    } else {
      btn.classList.toggle('active', filterType === CHORD_TYPES[i - 1].id);
    }
  });
}

// ── View-mode toggle ──────────────────────────────────────────────────────────
document.querySelectorAll('.view-btn').forEach(function(btn) {
  btn.addEventListener('click', function() {
    viewMode = btn.dataset.mode;
    document.querySelectorAll('.view-btn').forEach(function(b) {
      b.classList.remove('active');
    });
    btn.classList.add('active');
    render();
  });
});

// ── Actual sounding notes from a voicing ─────────────────────────────────────
function voicingNoteNames(positions, tuning) {
  return positions
    .map(function(f, i) {
      if (f === null) return null;
      return CHROMATIC[(tuning[i] + f) % 12];
    })
    .filter(function(n) { return n !== null; });
}

// ── Chord display name helper ─────────────────────────────────────────────────
function chordName(rootIdx, chordType) {
  var name = CHROMATIC[rootIdx] + chordType.suffix;
  var bass = filterBass !== null ? filterBass : rootIdx;
  if (bass !== rootIdx) name += '/' + CHROMATIC[bass];
  return name;
}

// ── Build a single chord card ─────────────────────────────────────────────────
function buildCard(rootIdx, chordType) {
  var voicings = getVoicings(rootIdx, chordType.id);
  if (!voicings.length) return null;

  var positions = voicings[0];
  var labels    = TUNING_LABELS[tuningName];
  var name      = chordName(rootIdx, chordType);

  var card = document.createElement('div');
  card.className = 'chord-card';

  var nameEl = document.createElement('div');
  nameEl.className = 'chord-name';
  nameEl.textContent = name;

  var typeEl = document.createElement('div');
  typeEl.className = 'chord-category';
  typeEl.textContent = chordType.label;

  card.appendChild(nameEl);
  card.appendChild(typeEl);

  if (viewMode === 'graphic' || viewMode === 'both') {
    card.appendChild(buildSVG(positions, labels, 168));
  }

  if (viewMode === 'ascii' || viewMode === 'both') {
    var pre = document.createElement('pre');
    pre.className = 'ascii-box';
    pre.textContent = buildASCII(positions, labels);
    card.appendChild(pre);
  }

  // ── Notes toggle ──────────────────────────────────────────────────────────
  var notesRow = document.createElement('div');
  notesRow.className = 'notes-row';

  voicingNoteNames(positions, TUNINGS[tuningName]).forEach(function(note) {
    var pill = document.createElement('span');
    pill.className = 'note-pill';
    pill.textContent = note;
    notesRow.appendChild(pill);
  });

  var notesBtn = document.createElement('button');
  notesBtn.className = 'notes-toggle';
  notesBtn.textContent = '构成音';
  notesBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    var shown = notesRow.classList.toggle('visible');
    notesBtn.classList.toggle('active', shown);
  });

  card.appendChild(notesBtn);
  card.appendChild(notesRow);

  card.addEventListener('click', function() {
    openModal(rootIdx, chordType);
  });

  return card;
}

// ── Main render ───────────────────────────────────────────────────────────────
function render() {
  grid.innerHTML = '';

  // Determine what to show based on filters
  var rootsToShow  = [];
  var typesToShow  = [];

  if (filterRoot !== null) {
    rootsToShow = [filterRoot];
  } else {
    for (var ri = 0; ri < CHROMATIC.length; ri++) rootsToShow.push(ri);
  }

  if (filterType !== null) {
    for (var ti = 0; ti < CHORD_TYPES.length; ti++) {
      if (CHORD_TYPES[ti].id === filterType) {
        typesToShow = [CHORD_TYPES[ti]];
        break;
      }
    }
  } else {
    typesToShow = CHORD_TYPES.slice();
  }

  // Guard: if both null prompt user to narrow down (168 cards is a lot)
  if (filterRoot === null && filterType === null) {
    var msg = document.createElement('p');
    msg.className = 'no-results';
    msg.textContent = 'Select a root note or chord type above to display chords.';
    grid.appendChild(msg);
    return;
  }

  var count = 0;
  rootsToShow.forEach(function(ri) {
    typesToShow.forEach(function(ct) {
      var card = buildCard(ri, ct);
      if (card) {
        grid.appendChild(card);
        count++;
      }
    });
  });

  if (!count) {
    var noMsg = document.createElement('p');
    noMsg.className = 'no-results';
    noMsg.textContent = 'No voicings found for this combination.';
    grid.appendChild(noMsg);
  }
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function openModal(rootIdx, chordType) {
  modalChordRoot  = rootIdx;
  modalChordType  = chordType;
  modalVoicings   = getVoicings(rootIdx, chordType.id);
  modalVoicingIdx = 0;

  modalTitle.textContent = chordName(rootIdx, chordType);
  modalSub.textContent   = chordType.label + ' — ' + tuningName;

  renderModalVoicing();
  modalOverlay.classList.add('open');
}

function renderModalVoicing() {
  if (!modalVoicings.length) return;

  var positions = modalVoicings[modalVoicingIdx];
  var labels    = TUNING_LABELS[tuningName];
  var tuning    = TUNINGS[tuningName];

  modalSVGEl.innerHTML = '';
  modalSVGEl.appendChild(buildSVG(positions, labels, 240));

  modalASCIIEl.textContent = buildASCII(positions, labels);

  modalNotesEl.innerHTML = '';
  voicingNoteNames(positions, tuning).forEach(function(note) {
    var pill = document.createElement('span');
    pill.className = 'note-pill';
    pill.textContent = note;
    modalNotesEl.appendChild(pill);
  });

  // Update navigator
  voicingInd.textContent = (modalVoicingIdx + 1) + ' / ' + modalVoicings.length;
  prevVoicingBtn.disabled = modalVoicingIdx === 0;
  nextVoicingBtn.disabled = modalVoicingIdx === modalVoicings.length - 1;
}

prevVoicingBtn.addEventListener('click', function() {
  if (modalVoicingIdx > 0) {
    modalVoicingIdx--;
    renderModalVoicing();
  }
});

nextVoicingBtn.addEventListener('click', function() {
  if (modalVoicingIdx < modalVoicings.length - 1) {
    modalVoicingIdx++;
    renderModalVoicing();
  }
});

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', function(e) {
  if (e.target === modalOverlay) closeModal();
});
document.addEventListener('keydown', function(e) {
  if (!modalOverlay.classList.contains('open')) return;
  if (e.key === 'Escape') { closeModal(); return; }
  if (e.key === 'ArrowLeft')  { prevVoicingBtn.click(); return; }
  if (e.key === 'ArrowRight') { nextVoicingBtn.click(); return; }
});

function closeModal() {
  modalOverlay.classList.remove('open');
}

// ── Init ──────────────────────────────────────────────────────────────────────
buildTuningSelect();
buildRootFilter();
buildTypeFilter();
buildBassFilter();
render();

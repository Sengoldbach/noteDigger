/* ── state ─────────────────────────────────────────────────── */
let activeCategory = "All";
let searchQuery    = "";
let viewMode       = "graphic"; // "graphic" | "ascii" | "both"

/* ── DOM refs ──────────────────────────────────────────────── */
const grid         = document.getElementById("chord-grid");
const searchInput  = document.getElementById("search");
const filterGroup  = document.getElementById("filter-group");
const modalOverlay = document.getElementById("modal-overlay");
const modalTitle   = document.getElementById("modal-title");
const modalSub     = document.getElementById("modal-subtitle");
const modalSVG     = document.getElementById("modal-svg");
const modalASCII   = document.getElementById("modal-ascii");

/* ── build category filters ────────────────────────────────── */
function buildFilters() {
  const cats = ["All", ...CATEGORIES];
  cats.forEach(cat => {
    const btn = document.createElement("button");
    btn.className = "filter-btn" + (cat === "All" ? " active" : "");
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      activeCategory = cat;
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      render();
    });
    filterGroup.appendChild(btn);
  });
}

/* ── view-mode toggle ──────────────────────────────────────── */
document.querySelectorAll(".view-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    viewMode = btn.dataset.mode;
    document.querySelectorAll(".view-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    render();
  });
});

/* ── search ────────────────────────────────────────────────── */
searchInput.addEventListener("input", e => {
  searchQuery = e.target.value.trim().toLowerCase();
  render();
});

/* ── main render ───────────────────────────────────────────── */
function render() {
  const filtered = CHORDS.filter(c => {
    const catOk  = activeCategory === "All" || c.category === activeCategory;
    const nameOk = c.name.toLowerCase().includes(searchQuery);
    return catOk && nameOk;
  });

  grid.innerHTML = "";

  if (!filtered.length) {
    grid.innerHTML = '<p class="no-results">没有找到匹配的和弦</p>';
    return;
  }

  filtered.forEach(chord => {
    const card = document.createElement("div");
    card.className = "chord-card";

    const name = document.createElement("div");
    name.className = "chord-name";
    name.textContent = chord.name;

    const cat = document.createElement("div");
    cat.className = "chord-category";
    cat.textContent = chord.category;

    card.appendChild(name);
    card.appendChild(cat);

    if (viewMode === "graphic" || viewMode === "both") {
      card.appendChild(buildSVG(chord, 168));
    }

    if (viewMode === "ascii" || viewMode === "both") {
      const pre = document.createElement("pre");
      pre.className = "ascii-box";
      pre.textContent = buildASCII(chord);
      card.appendChild(pre);
    }

    card.addEventListener("click", () => openModal(chord));
    grid.appendChild(card);
  });
}

/* ── modal ─────────────────────────────────────────────────── */
function openModal(chord) {
  modalTitle.textContent  = chord.name;
  modalSub.textContent    = chord.category;

  modalSVG.innerHTML = "";
  modalSVG.appendChild(buildSVG(chord, 240));

  modalASCII.textContent = buildASCII(chord);

  modalOverlay.classList.add("open");
}

document.getElementById("modal-close").addEventListener("click", closeModal);
modalOverlay.addEventListener("click", e => {
  if (e.target === modalOverlay) closeModal();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
});

function closeModal() {
  modalOverlay.classList.remove("open");
}

/* ── init ──────────────────────────────────────────────────── */
buildFilters();
render();

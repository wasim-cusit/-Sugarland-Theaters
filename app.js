// Sugarland Theaters – Responsive Seat Booking Prototype
// This is a self-contained UI prototype with a sector-based seating layout.
// - Desktop/Tablet: full seat map with all sectors visible
// - Mobile: sector drill-in overlay to view and select seats within a sector

const layoutConfig = {
  // 3x3 sectors approximating the provided image
  sectors: [
    // Row 1
    { id: 'A1', rows: 6, cols: 6 },
    { id: 'A2', rows: 8, cols: 12 },
    { id: 'A3', rows: 6, cols: 6 },
    // Row 2
    { id: 'B1', rows: 6, cols: 6 },
    { id: 'B2', rows: 6, cols: 12 },
    { id: 'B3', rows: 6, cols: 6 },
    // Row 3
    { id: 'C1', rows: 10, cols: 6 },
    { id: 'C2', rows: 10, cols: 12 },
    { id: 'C3', rows: 10, cols: 6 }
  ]
};

// Generate a few occupied seats for demo purposes
function generateOccupied(seed = 42){
  const rng = mulberry32(seed);
  const occupied = new Set();
  for(const sector of layoutConfig.sectors){
    const total = sector.rows * sector.cols;
    const count = Math.floor(total * 0.12); // 12% occupied
    const picked = new Set();
    while(picked.size < count){
      const r = Math.floor(rng() * sector.rows);
      const c = Math.floor(rng() * sector.cols);
      picked.add(`${sector.id}-${r}-${c}`);
    }
    for(const key of picked) occupied.add(key);
  }
  return occupied;
}

function mulberry32(a) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

const state = {
  selected: new Set(),
  occupied: generateOccupied(),
};

// Elements
const seatMapEl = document.getElementById('seatMap');
const mobileSectorsEl = document.getElementById('mobileSectors');
const summaryListEl = document.getElementById('summaryList');
const mobileSelectedCountEl = document.getElementById('mobileSelectedCount');

// Overlay elements
const overlay = document.getElementById('sectorOverlay');
const overlayClose = document.getElementById('overlayClose');
const overlayGrid = document.getElementById('overlaySeatGrid');
const overlayTitle = document.getElementById('overlayTitle');

// Buttons
const btnReset = document.getElementById('btnReset');
const btnProceed = document.getElementById('btnProceed');
const btnMobileReset = document.getElementById('btnMobileReset');
const btnMobileProceed = document.getElementById('btnMobileProceed');
const btnResetTablet = document.getElementById('btnResetTablet');

// Utilities
function seatKey(sectorId, r, c){ return `${sectorId}-${r}-${c}`; }
function seatLabel(sectorId, r, c){ return `${sectorId} ${String.fromCharCode(65 + r)}${c+1}`; }

function updateSummary(){
  const items = Array.from(state.selected).sort();
  if(items.length === 0){
    summaryListEl.textContent = 'No seats selected yet';
  }else{
    summaryListEl.innerHTML = items.map(k => `<div>${k}</div>`).join('');
  }
  mobileSelectedCountEl.textContent = items.length;
}

function toggleSeat(sectorId, r, c){
  const key = seatKey(sectorId, r, c);
  if(state.occupied.has(key)) return;
  if(state.selected.has(key)) state.selected.delete(key); else state.selected.add(key);
  updateSummary();
}

function renderDesktopTablet(){
  seatMapEl.innerHTML = '';
  const sectorsWrap = document.createElement('div');
  sectorsWrap.className = 'sectors';

  for(const s of layoutConfig.sectors){
    const sectorEl = document.createElement('div');
    sectorEl.className = 'sector';

    const title = document.createElement('h4');
    title.className = 'sector-title';
    title.textContent = `Sector ${s.id}`;
    sectorEl.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'seats';
    grid.style.gridTemplateColumns = `repeat(${s.cols}, minmax(0, 1fr))`;
    grid.setAttribute('role', 'rowgroup');

    for(let r=0;r<s.rows;r++){
      for(let c=0;c<s.cols;c++){
        const key = seatKey(s.id, r, c);
        const seat = document.createElement('button');
        seat.className = 'seat' + (state.occupied.has(key) ? ' occupied' : '') + (state.selected.has(key) ? ' selected' : '');
        seat.type = 'button';
        seat.title = seatLabel(s.id, r, c);
        seat.setAttribute('aria-label', seatLabel(s.id, r, c));
        seat.setAttribute('aria-pressed', state.selected.has(key));
        seat.addEventListener('click', () => {
          toggleSeat(s.id, r, c);
          seat.classList.toggle('selected');
          seat.setAttribute('aria-pressed', seat.classList.contains('selected'));
        });
        grid.appendChild(seat);
      }
    }

    sectorEl.appendChild(grid);
    sectorsWrap.appendChild(sectorEl);
  }

  seatMapEl.appendChild(sectorsWrap);
  // Update ARIA counts
  const maxRows = Math.max(...layoutConfig.sectors.map(s => s.rows));
  const maxCols = Math.max(...layoutConfig.sectors.map(s => s.cols));
  seatMapEl.setAttribute('aria-rowcount', String(maxRows));
  seatMapEl.setAttribute('aria-colcount', String(maxCols));
}

function renderMobileSectors(){
  mobileSectorsEl.innerHTML = '';
  mobileSectorsEl.classList.add('mobile-sectors');
  mobileSectorsEl.style.gridTemplateColumns = '1fr';

  for(const s of layoutConfig.sectors){
    const occupiedCount = Array.from(state.occupied).filter(k => k.startsWith(`${s.id}-`)).length;
    const total = s.rows * s.cols;

    const card = document.createElement('button');
    card.className = 'mobile-card';
    card.type = 'button';
    card.innerHTML = `<div><h4>Sector ${s.id}</h4><div class="meta">${total-occupiedCount} of ${total} available</div></div><div>›</div>`;
    card.addEventListener('click', () => openSectorOverlay(s));
    mobileSectorsEl.appendChild(card);
  }
}

function openSectorOverlay(sector){
  overlayTitle.textContent = `Sector ${sector.id}`;
  overlayGrid.innerHTML = '';
  overlayGrid.style.gridTemplateColumns = `repeat(${sector.cols}, minmax(0, 1fr))`;

  for(let r=0;r<sector.rows;r++){
    for(let c=0;c<sector.cols;c++){
      const key = seatKey(sector.id, r, c);
      const seat = document.createElement('button');
      seat.className = 'seat' + (state.occupied.has(key) ? ' occupied' : '') + (state.selected.has(key) ? ' selected' : '');
      seat.type = 'button';
      seat.title = seatLabel(sector.id, r, c);
      seat.addEventListener('click', () => {
        toggleSeat(sector.id, r, c);
        seat.classList.toggle('selected');
      });
      overlayGrid.appendChild(seat);
    }
  }

  overlay.hidden = false;
}

overlayClose?.addEventListener('click', () => overlay.hidden = true);
overlay.addEventListener('click', (e) => {
  if(e.target === overlay) overlay.hidden = true;
});

// Controls
function clearSelection(){
  state.selected.clear();
  updateSummary();
  // re-render to clear classes in desktop view
  if(window.matchMedia('(min-width: 600px)').matches){
    renderDesktopTablet();
  } else if(!overlay.hidden){
    // if overlay open, re-open to refresh
    const id = overlayTitle.textContent?.split(' ').pop();
    const s = layoutConfig.sectors.find(x => x.id === id);
    if(s) openSectorOverlay(s);
  }
}

btnReset?.addEventListener('click', clearSelection);
btnMobileReset?.addEventListener('click', clearSelection);
btnResetTablet?.addEventListener('click', clearSelection);

btnProceed?.addEventListener('click', () => {
  alert(`Proceed with: \n${Array.from(state.selected).sort().join(', ') || 'No seats selected'}`);
});
btnMobileProceed?.addEventListener('click', () => {
  alert(`Proceed with: \n${Array.from(state.selected).sort().join(', ') || 'No seats selected'}`);
});

// Initial render
function handleRender(){
  if(window.matchMedia('(max-width: 599px)').matches){
    // Mobile
    renderMobileSectors();
  }else{
    // Desktop/Tablet
    renderDesktopTablet();
  }
  updateSummary();
}

handleRender();
window.addEventListener('resize', debounce(handleRender, 200));

// Helpers
function debounce(fn, wait){
  let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

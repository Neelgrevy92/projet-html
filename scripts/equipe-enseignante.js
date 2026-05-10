// ── ÉQUIPE ENSEIGNANTE ──
// Recherche temps réel + filtres catégories + toggle grille/carousel

const TEACHERS = [
  { id:1, nom:'Dr. Françoise Dumont',      initiales:'FD', couleur:'#0d1b6e', matiere:'Informatique Théorique & Algorithmique', cat:'chercheur',      email:'f.dumont@efrei.fr',       bureau:'Bât. A — B201' },
  { id:2, nom:'Mme. Riham Badra',           initiales:'RB', couleur:'#e8370e', matiere:'Programmation Web',                       cat:'intervenant',    email:'r.badra@efrei.fr',        bureau:'Bât. B — B105' },
  { id:3, nom:'Mme. Assia Outamazirt',      initiales:'AO', couleur:'#7c3aed', matiere:'Modélisation mathématique',                cat:'chercheur',      email:'a.outamazirt@efrei.fr',   bureau:'Bât. A — B305' },
  { id:4, nom:'Mme. Iman Ragheb',           initiales:'IR', couleur:'#0891b2', matiere:'Responsable Pôle Physique',               cat:'administration', email:'i.ragheb@efrei.fr',       bureau:'Bât. C — C112' },
  { id:5, nom:'M. Kamel Chabchoub',         initiales:'KC', couleur:'#c2410c', matiere:'Programmation Java',                       cat:'intervenant',    email:'k.chabchoub@efrei.fr',    bureau:'Bât. B — B210' },
  { id:6, nom:'Dr. Antoine Bernard',        initiales:'AB', couleur:'#15803d', matiere:'Cybersécurité & Cryptographie',            cat:'chercheur',      email:'a.bernard@efrei.fr',      bureau:'Bât. A — B401' },
  { id:7, nom:'M. Lucas Martin',            initiales:'LM', couleur:'#b45309', matiere:'DevOps, Cloud & Infrastructure',           cat:'intervenant',    email:'l.martin@efrei.fr',       bureau:'Bât. C — C205' },
  { id:8, nom:'Mme. Isabelle Dupont',       initiales:'ID', couleur:'#6b7280', matiere:'Scolarité & Vie étudiante',                cat:'administration', email:'i.dupont@efrei.fr',       bureau:'Bât. Accueil — R01' },
];

const CAT_LABELS = { chercheur:'Enseignant-Chercheur', intervenant:'Intervenant', administration:'Administration' };
const CAT_BADGES = { chercheur:'badge-blue', intervenant:'badge-orange', administration:'badge-green' };

// ── BUILD CARD ──
function buildCard(t) {
  const card = document.createElement('div');
  card.className = 'teacher-card fade-in';
  card.dataset.cat = t.cat;
  card.dataset.name = t.nom.toLowerCase();
  card.innerHTML = `
    <div class="tc-avatar" style="background:${t.couleur}">${t.initiales}</div>
    <div class="tc-name">${t.nom}</div>
    <div class="tc-matiere">${t.matiere}</div>
    <span class="badge ${CAT_BADGES[t.cat]} tc-badge">${CAT_LABELS[t.cat]}</span>
    <button class="btn btn-sm btn-ghost tc-btn" data-id="${t.id}">
      <i class="fas fa-user"></i> Voir le profil
    </button>`;
  return card;
}

// ── INIT GRIDS ──
const gridView     = document.getElementById('gridView');
const carTrack     = document.getElementById('carTrack');
const noResult     = document.getElementById('noResult');
const countAll     = document.getElementById('countAll');
countAll.textContent = TEACHERS.length;

TEACHERS.forEach(t => {
  gridView.appendChild(buildCard(t));
  carTrack.appendChild(buildCard(t));
});

// trigger global fade-in observer for newly added cards
setTimeout(() => {
  document.querySelectorAll('.fade-in').forEach(el => {
    if (!el.classList.contains('visible')) el.classList.add('visible');
  });
}, 50);

// ── FILTER + SEARCH ──
let currentCat = 'all';
let searchVal  = '';

function applyFilters() {
  const cards = gridView.querySelectorAll('.teacher-card');
  let visible = 0;
  cards.forEach(card => {
    const matchCat  = currentCat === 'all' || card.dataset.cat === currentCat;
    const matchName = card.dataset.name.includes(searchVal.toLowerCase());
    const show = matchCat && matchName;
    card.classList.toggle('hidden', !show);
    if (show) visible++;
  });
  noResult.style.display = visible === 0 ? 'flex' : 'none';
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCat = btn.dataset.cat;
    applyFilters();
  });
});

// Search
const searchInput = document.getElementById('searchInput');
const clearSearch = document.getElementById('clearSearch');
searchInput.addEventListener('input', () => {
  searchVal = searchInput.value;
  clearSearch.style.display = searchVal ? 'block' : 'none';
  applyFilters();
});
clearSearch.addEventListener('click', () => {
  searchInput.value = '';
  searchVal = '';
  clearSearch.style.display = 'none';
  applyFilters();
});

// ── VIEW TOGGLE ──
const btnGrid     = document.getElementById('btnGrid');
const btnCarousel = document.getElementById('btnCarousel');
const carouselView = document.getElementById('carouselView');

btnGrid.addEventListener('click', () => {
  gridView.style.display = 'grid';
  carouselView.style.display = 'none';
  btnGrid.classList.add('active');
  btnCarousel.classList.remove('active');
});
btnCarousel.addEventListener('click', () => {
  gridView.style.display = 'none';
  carouselView.style.display = 'flex';
  btnCarousel.classList.add('active');
  btnGrid.classList.remove('active');
  carIdx = 0; updateCarousel();
});

// ── CAROUSEL LOGIC ──
let carIdx = 0;
const carPrev = document.getElementById('carPrev');
const carNext = document.getElementById('carNext');
const VISIBLE = 3;

function updateCarousel() {
  const cards  = carTrack.querySelectorAll('.teacher-card');
  const max    = Math.max(0, cards.length - VISIBLE);
  carIdx = Math.max(0, Math.min(carIdx, max));
  const card   = cards[0];
  const w      = card ? card.offsetWidth + 24 : 284;
  carTrack.style.transform = `translateX(-${carIdx * w}px)`;
  carPrev.disabled = carIdx === 0;
  carNext.disabled = carIdx >= max;
}
carPrev.addEventListener('click', () => { carIdx--; updateCarousel(); });
carNext.addEventListener('click', () => { carIdx++; updateCarousel(); });
window.addEventListener('resize', () => { if (carouselView.style.display !== 'none') updateCarousel(); });

// ── PROFILE MODAL ──
const modal     = document.getElementById('profileModal');
const modalName = document.getElementById('modalName');
const modalBody = document.getElementById('modalBody');
const modalClose = document.getElementById('modalClose');

document.addEventListener('click', e => {
  const btn = e.target.closest('[data-id]');
  if (!btn) return;
  const t = TEACHERS.find(x => x.id === +btn.dataset.id);
  if (!t) return;
  modalName.textContent = t.nom;
  modalBody.innerHTML = `
    <div class="modal-prof">
      <div class="tc-avatar" style="background:${t.couleur}">${t.initiales}</div>
      <div class="modal-prof-info">
        <h4>${t.nom}</h4>
        <p>${t.matiere}</p>
        <span class="badge ${CAT_BADGES[t.cat]}">${CAT_LABELS[t.cat]}</span>
        <ul style="margin-top:.85rem">
          <li><i class="fas fa-envelope"></i>${t.email}</li>
          <li><i class="fas fa-door-open"></i>Bureau : ${t.bureau}</li>
        </ul>
      </div>
    </div>`;
  modal.classList.add('open');
});

modalClose.addEventListener('click', () => modal.classList.remove('open'));
modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });

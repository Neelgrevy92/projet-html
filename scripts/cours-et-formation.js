// ── COURS & FORMATIONS ──
// Accordéon + calculateur ECTS

// ── ACCORDÉON ──
document.querySelectorAll('.acc-header').forEach(header => {
  header.addEventListener('click', () => {
    const item   = header.closest('.acc-item');
    const isOpen = item.classList.contains('open');

    // Fermer tous les autres
    document.querySelectorAll('.acc-item.open').forEach(el => el.classList.remove('open'));

    // Toggle cet item
    if (!isOpen) item.classList.add('open');
  });
});

// Ouvrir le premier par défaut
const first = document.querySelector('.acc-item');
if (first) first.classList.add('open');

// ── CALCULATEUR ECTS ──
const MAX_ECTS = 45;
const ectsCount = document.getElementById('ectsCount');
const ectsFill  = document.getElementById('ectsFill');

document.querySelectorAll('#ectsModules input[type="checkbox"]').forEach(cb => {
  cb.addEventListener('change', () => {
    cb.closest('.ects-check').classList.toggle('checked', cb.checked);
    recalc();
  });
});

function recalc() {
  let total = 0;
  document.querySelectorAll('#ectsModules input:checked').forEach(cb => { total += +cb.value; });
  ectsCount.textContent = total;
  const pct = Math.min(100, (total / MAX_ECTS) * 100);
  ectsFill.style.width = pct + '%';

  // Couleur selon progression
  if (pct >= 80)      ectsFill.style.background = '#15803d';
  else if (pct >= 50) ectsFill.style.background = '#b45309';
  else                ectsFill.style.background = 'var(--accent)';
}

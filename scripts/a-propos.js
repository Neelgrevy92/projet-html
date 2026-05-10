// ── À PROPOS ──
// Injection JSON team + bento grid + modals + validation form + scroll fade-in

async function loadTeam() {
  try {
    const res  = await fetch('data/team.json');
    const team = await res.json();
    renderBento(team);
  } catch {
    // fallback si fetch échoue (file:// protocol)
    renderBento(FALLBACK_TEAM);
  }
}

// Fallback si pas de serveur
const FALLBACK_TEAM = [
  { id:1, nom:"Alexandre Martin", role:"Chef de projet", initiales:"AM", couleur:"#0d1b6e",
    description:"Responsable de l'architecture du site et de la coordination. A géré la conception des maquettes, l'intégration HTML/CSS et la logique JavaScript des pages principales.",
    contributions:["Architecture HTML/CSS","Pages index & équipe","Intégration responsive","Coordination générale"] },
  { id:2, nom:"Julie Nguyen", role:"Développeuse Full-Stack", initiales:"JN", couleur:"#e8370e",
    description:"En charge du JavaScript avancé : terminal interactif de la page contact, animations et intégration des données dynamiques.",
    contributions:["Terminal cyber","Animations JS","Espace enseignant","Page projets étudiants"] }
];

function renderBento(team) {
  const grid = document.getElementById('bentoGrid');
  if (!grid) return;

  team.forEach((m, idx) => {
    if (idx === 0) {
      // Carte principale — chef de projet
      const div = document.createElement('div');
      div.className = 'bento-main fade-in';
      div.innerHTML = `
        <div class="bav" style="background:${m.couleur}">${m.initiales}</div>
        <div class="binfo">
          <h3>${m.nom}</h3>
          <div class="role"><i class="fas fa-star"></i> ${m.role}</div>
          <p>${m.description.substring(0, 120)}…</p>
          <button class="btn btn-sm btn-bio" data-id="${m.id}">
            <i class="fas fa-user-circle"></i> Voir la biographie
          </button>
        </div>`;
      grid.appendChild(div);
    } else {
      // Cartes secondaires
      const div = document.createElement('div');
      div.className = 'bento-card fade-in';
      const tags = m.contributions.map(c => `<span class="contrib-tag">${c}</span>`).join('');
      div.innerHTML = `
        <div class="bav" style="background:${m.couleur}">${m.initiales}</div>
        <h3>${m.nom}</h3>
        <div class="role">${m.role}</div>
        <p>${m.description.substring(0, 100)}…</p>
        <div class="contrib-tags">${tags}</div>
        <button class="btn btn-sm btn-ghost" style="margin-top:1rem" data-id="${m.id}">
          <i class="fas fa-user-circle"></i> Biographie
        </button>`;
      grid.appendChild(div);
    }
  });

  // Re-trigger fade-in
  setTimeout(() => {
    document.querySelectorAll('.fade-in:not(.visible)').forEach(el => el.classList.add('visible'));
  }, 60);

  // Store team for modal
  window._team = team;
}

// ── MODAL BIOGRAPHIE ──
const modal     = document.getElementById('memberModal');
const mModalName = document.getElementById('mModalName');
const mModalBody = document.getElementById('mModalBody');
const mModalClose = document.getElementById('mModalClose');

document.addEventListener('click', e => {
  const btn = e.target.closest('[data-id]');
  if (!btn) return;
  const m = (window._team || FALLBACK_TEAM).find(x => x.id === +btn.dataset.id);
  if (!m) return;

  mModalName.textContent = m.nom;
  const tags = m.contributions.map(c => `<li>${c}</li>`).join('');
  mModalBody.innerHTML = `
    <div class="modal-bio-header">
      <div class="bav" style="background:${m.couleur}">${m.initiales}</div>
      <div>
        <h4>${m.nom}</h4>
        <p>${m.role}</p>
      </div>
    </div>
    <div class="modal-bio-body">
      <p>${m.description}</p>
      <p><strong>Contributions au projet :</strong></p>
      <ul>${tags}</ul>
    </div>`;
  modal.classList.add('open');
});

mModalClose.addEventListener('click', () => modal.classList.remove('open'));
modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });

// ── VALIDATION FORMULAIRE ──
const aboutForm = document.getElementById('aboutForm');
if (aboutForm) {
  aboutForm.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    const nom   = document.getElementById('aNom');
    const email = document.getElementById('aEmail');
    const msg   = document.getElementById('aMsg');

    ['aeNom','aeEmail','aeMsg'].forEach(id => document.getElementById(id).textContent = '');
    [nom, email, msg].forEach(f => f.classList.remove('field-err'));

    if (!nom.value.trim()) {
      document.getElementById('aeNom').textContent = 'Champ requis.';
      nom.classList.add('field-err'); valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      document.getElementById('aeEmail').textContent = 'Email invalide.';
      email.classList.add('field-err'); valid = false;
    }
    if (msg.value.trim().length < 10) {
      document.getElementById('aeMsg').textContent = 'Message trop court (10 car. min).';
      msg.classList.add('field-err'); valid = false;
    }

    if (valid) {
      document.getElementById('aboutSuccess').style.display = 'flex';
      aboutForm.reset();
      setTimeout(() => { document.getElementById('aboutSuccess').style.display = 'none'; }, 4000);
    }
  });
}

loadTeam();

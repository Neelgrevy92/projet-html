// ── ESPACE ENSEIGNANT ──
// Simulation login + highlight timetable + toggle créneaux passés

const CREDENTIALS = { user: 'prof@efrei.fr', pw: 'efrei2026' };

const loginSection = document.getElementById('loginSection');
const dashSection  = document.getElementById('dashSection');
const loginForm    = document.getElementById('loginForm');
const loginErr     = document.getElementById('loginErr');
const logoutBtn    = document.getElementById('logoutBtn');
const dashName     = document.getElementById('dashName');
const dashDate     = document.getElementById('dashDate');

// ── TOGGLE MOT DE PASSE ──
document.getElementById('pwToggle').addEventListener('click', function () {
  const pw = document.getElementById('loginPw');
  const isText = pw.type === 'text';
  pw.type = isText ? 'password' : 'text';
  this.querySelector('i').className = isText ? 'fas fa-eye' : 'fas fa-eye-slash';
});

// ── LOGIN ──
loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const user = document.getElementById('loginUser').value.trim();
  const pw   = document.getElementById('loginPw').value;

  if (user === CREDENTIALS.user && pw === CREDENTIALS.pw) {
    loginErr.style.display = 'none';
    loginSection.style.display = 'none';
    dashSection.style.display  = 'block';
    const name = user.split('@')[0].replace('.', ' ');
    dashName.textContent = name.replace(/\b\w/g, c => c.toUpperCase());
    const now = new Date();
    dashDate.textContent = now.toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
    highlightCurrentRow();
    markPastRows();
    // trigger fade-in
    setTimeout(() => { document.querySelectorAll('#dashSection .fade-in').forEach(el => el.classList.add('visible')); }, 60);
  } else {
    loginErr.style.display = 'flex';
    document.getElementById('loginPw').value = '';
    document.getElementById('loginPw').focus();
  }
});

// ── LOGOUT ──
logoutBtn.addEventListener('click', () => {
  dashSection.style.display  = 'none';
  loginSection.style.display = 'block';
  loginForm.reset();
  loginErr.style.display = 'none';
});

// ── TIMETABLE HIGHLIGHT ──
function highlightCurrentRow() {
  const now    = new Date();
  const todayN = now.getDay(); // 1=Mon … 5=Fri
  const hour   = now.getHours();

  document.querySelectorAll('#timetable tbody tr').forEach(row => {
    const rDay  = +row.dataset.day;
    const rHour = +row.dataset.hour;
    if (rDay === todayN && hour >= rHour && hour < rHour + 2) {
      row.classList.add('current-row');
      // Update status badge
      const badge = row.querySelector('.status-badge');
      if (badge) { badge.className = 'status-badge ongoing'; badge.textContent = 'En cours'; }
    }
  });
}

// ── MARK PAST ROWS ──
function markPastRows() {
  const now    = new Date();
  const todayN = now.getDay();
  const hour   = now.getHours();

  document.querySelectorAll('#timetable tbody tr').forEach(row => {
    const rDay  = +row.dataset.day;
    const rHour = +row.dataset.hour;
    const isPast = rDay < todayN || (rDay === todayN && rHour + 2 <= hour);
    if (isPast) row.classList.add('past-row');
  });
}

// ── TOGGLE PASSÉS ──
let pastHidden = false;
document.getElementById('togglePast').addEventListener('click', function () {
  pastHidden = !pastHidden;
  document.querySelectorAll('.past-row').forEach(r => r.classList.toggle('hidden-past', pastHidden));
  const icon = this.querySelector('i');
  icon.className = pastHidden ? 'fas fa-eye' : 'fas fa-eye-slash';
  this.childNodes[this.childNodes.length - 1].textContent = pastHidden
    ? ' Afficher les créneaux passés'
    : ' Masquer les créneaux passés';
});

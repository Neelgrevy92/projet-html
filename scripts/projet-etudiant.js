// ── PROJETS ÉTUDIANTS ──
// Carousel + filtre techno + lightbox + compteur de likes (sessionStorage)

const track   = document.getElementById('pcarTrack');
const btnPrev = document.getElementById('pcarPrev');
const btnNext = document.getElementById('pcarNext');
const VISIBLE = 3;
let carIdx = 0;

function allCards() { return [...track.querySelectorAll('.proj-card:not(.hidden)')]; }

function updateCarousel() {
  const cards = allCards();
  const max   = Math.max(0, cards.length - VISIBLE);
  carIdx = Math.max(0, Math.min(carIdx, max));
  const w = cards[0] ? cards[0].offsetWidth + 24 : 324;
  track.style.transform = `translateX(-${carIdx * w}px)`;
  btnPrev.disabled = carIdx === 0;
  btnNext.disabled = carIdx >= max;
}

btnPrev.addEventListener('click', () => { carIdx--; updateCarousel(); });
btnNext.addEventListener('click', () => { carIdx++; updateCarousel(); });
window.addEventListener('resize', updateCarousel);
setTimeout(updateCarousel, 60);

// ── FILTRE TECHNOS ──
document.querySelectorAll('.pf-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.pf-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const tech = btn.dataset.tech;
    track.querySelectorAll('.proj-card').forEach(card => {
      const techs = card.dataset.tech.split(' ');
    const match = tech === 'all' || techs.includes(tech);
      card.classList.toggle('hidden', !match);
    });
    carIdx = 0;
    setTimeout(updateCarousel, 30);
  });
});

// ── LIGHTBOX ──
const lightbox = document.getElementById('lightbox');
const lbTitle  = document.getElementById('lbTitle');
const lbDesc   = document.getElementById('lbDesc');
const lbImg    = document.getElementById('lbImg');
const lbClose  = document.getElementById('lbClose');

const THUMB_CLASSES = { 'pt-blue':'pt-blue','pt-green':'pt-green','pt-red':'pt-red','pt-purple':'pt-purple','pt-teal':'pt-teal' };

document.addEventListener('click', e => {
  const btn = e.target.closest('.lb-btn');
  if (!btn) return;
  const thumb = btn.closest('.proj-thumb');
  const icon  = thumb.querySelector('i').cloneNode(true);

  // copy bg class
  lbImg.className = 'lb-img';
  Object.keys(THUMB_CLASSES).forEach(cls => { if (thumb.classList.contains(cls)) lbImg.classList.add(cls); });
  lbImg.innerHTML = '';
  lbImg.appendChild(icon);

  lbTitle.textContent = btn.dataset.title || '';
  lbDesc.textContent  = btn.dataset.desc  || '';
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
});

lbClose.addEventListener('click', closeLB);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLB(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLB(); });
function closeLB() { lightbox.classList.remove('open'); document.body.style.overflow = ''; }

// ── LIKES (sessionStorage) ──
function getLikes() {
  try { return JSON.parse(sessionStorage.getItem('efrei_likes') || '{}'); } catch { return {}; }
}
function saveLikes(obj) { sessionStorage.setItem('efrei_likes', JSON.stringify(obj)); }

// Restore likes from session
const storedLikes = getLikes();
document.querySelectorAll('.like-btn').forEach(btn => {
  const id    = btn.dataset.id;
  const span  = btn.querySelector('.like-count');
  const base  = +span.textContent;
  if (storedLikes[id]) {
    span.textContent = base + 1;
    btn.classList.add('liked');
  }
});

document.addEventListener('click', e => {
  const btn = e.target.closest('.like-btn');
  if (!btn) return;
  const id   = btn.dataset.id;
  const span = btn.querySelector('.like-count');
  const likes = getLikes();

  if (likes[id]) {
    // Unlike
    delete likes[id];
    span.textContent = +span.textContent - 1;
    btn.classList.remove('liked');
  } else {
    // Like
    likes[id] = true;
    span.textContent = +span.textContent + 1;
    btn.classList.add('liked');
    // bounce animation
    btn.querySelector('i').style.transform = 'scale(1.5)';
    setTimeout(() => { btn.querySelector('i').style.transform = ''; }, 200);
  }
  saveLikes(likes);
});

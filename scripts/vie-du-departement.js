// ── VIE DU DÉPARTEMENT ── Filtre par catégorie

document.querySelectorAll('.nf-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nf-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    document.querySelectorAll('.vd-card').forEach(card => {
      const match = filter === 'all' || card.dataset.cat === filter;
      card.classList.toggle('hidden', !match);
    });
  });
});

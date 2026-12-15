// Project pages (work/<id>/). The static build already wrote the page; this re-renders it from data.js and wires the picture viewer.
(() => {
  const D = window.DATA, { page, reveal } = window.TA;
  const k = document.body.dataset.k;
  let i = D.projects.findIndex((p) => p.id === k); if (i < 0) i = 0;
  document.getElementById('page').innerHTML = page(D, i);
  reveal();

  // Full-screen viewer for the pictures
  const lb = document.getElementById('lightbox'), lbImg = lb.querySelector('img'), lbCount = lb.querySelector('.lb-count');
  const zooms = [...document.querySelectorAll('.zoom')]; let at = 0;
  const showAt = (n) => { at = (n + zooms.length) % zooms.length; lbImg.src = zooms[at].dataset.src; lbImg.alt = zooms[at].querySelector('img').alt; lbCount.textContent = `${at + 1} / ${zooms.length}`; lb.classList.toggle('single', zooms.length < 2); };
  zooms.forEach((z, n) => z.addEventListener('click', () => { showAt(n); lb.showModal(); }));
  lb.querySelector('.lb-prev').addEventListener('click', () => showAt(at - 1));
  lb.querySelector('.lb-next').addEventListener('click', () => showAt(at + 1));
  lb.querySelector('.lb-close').addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb-stage')) lb.close(); });
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') showAt(at - 1); if (e.key === 'ArrowRight') showAt(at + 1); });
})();

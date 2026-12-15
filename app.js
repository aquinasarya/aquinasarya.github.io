(() => {
  const D = window.DATA, { esc, reduce, cover, player, reveal } = window.TA, $ = (s, r = document) => r.querySelector(s);

  // ── Loader: dots gather into "Thomas Arya" (Arya heavier), a striped bar fills, then the dots burst.
  const loader = $('#loader');
  let seen = false; try { seen = sessionStorage.getItem('ta-seen') === '1'; } catch (e) {}
  const endLoader = () => { loader.classList.add('out'); document.body.classList.remove('is-loading'); setTimeout(() => loader.remove(), 900); try { sessionStorage.setItem('ta-seen', '1'); } catch (e) {} };
  if (reduce || (seen && !/[?&]intro/.test(location.search))) { loader.remove(); document.body.classList.remove('is-loading'); }
  else (async () => {
    const cv = $('#loaderCanvas'), W = 900, H = 240, dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    const safety = setTimeout(endLoader, 5000);
    try { await Promise.race([Promise.all([document.fonts.load('400 150px Inter'), document.fonts.load('800 150px Inter')]), new Promise((r) => setTimeout(r, 500))]); } catch (e) {}
    const o = document.createElement('canvas'); o.width = W; o.height = H;
    const g = o.getContext('2d', { willReadFrequently: true }); g.textBaseline = 'middle'; g.fillStyle = '#fff';
    let fs = 150; const fam = 'Inter, system-ui, sans-serif';
    const measure = () => { g.font = `400 ${fs}px ${fam}`; const a = g.measureText('Thomas ').width; g.font = `800 ${fs}px ${fam}`; return [a, g.measureText('Arya').width]; };
    let [a, b] = measure(); fs = Math.floor(fs * Math.min(1, 860 / (a + b))); [a, b] = measure();
    const x0 = (W - a - b) / 2;
    g.font = `400 ${fs}px ${fam}`; g.fillText('Thomas', x0, H / 2 + 6);
    g.font = `800 ${fs}px ${fam}`; g.fillText('Arya', x0 + a, H / 2 + 6);
    // The swarm starts inside the canvas, so it is visible from the first frame, and gathers fast.
    const px = g.getImageData(0, 0, W, H).data, sets = [[], []], step = 5;
    for (let y = 2; y < H; y += step) for (let x = 2; x < W; x += step) if (px[(y * W + x) * 4 + 3] > 110)
      sets[x >= x0 + a - 2 ? 1 : 0].push({ hx: x, hy: y, x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0 });
    const all = sets[0].concat(sets[1]), c = cv.getContext('2d'), cols = ['#8FA0D0', '#FFFFFF'];
    loader.classList.add('go');
    let raf = 0, free = false, prev = 0, formedAt = 0, ended = false;
    const finish = () => {
      if (ended) return; ended = true; clearTimeout(safety); free = true;
      for (const p of all) { const dx = p.x - W / 2, dy = p.y - H / 2, dd = Math.hypot(dx, dy) || 1, f = 8 + Math.random() * 16; p.vx = (dx / dd) * f; p.vy = (dy / dd) * f * 0.7; }
      setTimeout(() => { endLoader(); setTimeout(() => cancelAnimationFrame(raf), 900); }, 240);
    };
    const tick = (t) => {
      const dt = prev ? Math.min(3, (t - prev) / 16.67) : 1; prev = t;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      let far = 0;
      for (let k = 0; k < 2; k++) {
        c.fillStyle = cols[k]; c.beginPath();
        for (const p of sets[k]) {
          if (!free) { p.vx = (p.vx + (p.hx - p.x) * 0.11 * dt) * Math.pow(0.78, dt); p.vy = (p.vy + (p.hy - p.y) * 0.11 * dt) * Math.pow(0.78, dt); if (Math.abs(p.hx - p.x) + Math.abs(p.hy - p.y) > 3) far++; }
          p.x += p.vx * dt; p.y += p.vy * dt;
          c.moveTo(p.x + 1.9, p.y); c.arc(p.x, p.y, 1.9, 0, 6.283);
        }
        c.fill();
      }
      // Leave only after the name has formed and been readable for a moment.
      if (!free && far < all.length * 0.02) { if (!formedAt) formedAt = t; else if (t - formedAt > 650) finish(); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  })();

  // ── Marquee
  const names = D.partners.map((p) => `<img src="img/logos/${p[1]}.png" alt="${esc(p[0])}" style="height:${p[2] || 48}px">`).join('');
  $('#marquee').innerHTML = names + names;

  // ── Work cards: each opens its own page
  $('#workGrid').innerHTML = D.projects.filter((p) => !p.more).map((p, i) => `
    <a class="wcard reveal" href="work.html?k=${p.id}">
      ${cover(p)}<span class="wtag">${esc(p.type)}</span>
      <span class="wcap"><span><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></span><i aria-hidden="true">↗</i></span>
      <span class="wnum">${String(i + 1).padStart(2, '0')}</span>
    </a>`).join('');

  // ── Services, experience
  $('#services-rows').innerHTML = D.services.map((s, i) => `<div class="reveal"><small>0${i + 1}</small><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p><div class="pills">${s[2].map((x) => `<span>${esc(x)}</span>`).join('')}</div></div>`).join('');
  const xpRows = (rows) => rows.map((x, i) => `<li class="reveal"><span class="n">${i + 1})</span><div><small>${esc(x[0])}</small><h3>${esc(x[1])} <i>at</i> <b>${esc(x[2])}</b></h3><p>${esc(x[3])}</p></div></li>`).join('');
  $('#xp').innerHTML = xpRows(D.xp);
  $('#xp-short').innerHTML = xpRows(D.xpShort);
  $('#talkPlayer').innerHTML = player('8dJPfvxFz30', 7075, 'Starts at 1:57:55');

  // ── More work: first 7 rows, the rest behind "See more"; rows with a preview open a modal
  const SHOW = 7, chev = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3 6 5 5 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  $('#more-lists').innerHTML = D.more.map((g, gi) => {
    const rows = g[1].map((r, i) => {
      const inner = `<b>${esc(r[0])}</b><small>${esc(r[1])}</small>`;
      const el = r[3] ? `<button type="button" data-g="${gi}" data-i="${i}" aria-haspopup="dialog">${inner}</button>` : r[2] ? `<a href="${esc(r[2])}" target="_blank" rel="noopener">${inner}</a>` : `<div>${inner}</div>`;
      return `<li${i >= SHOW ? ' class="extra"' : ''}>${el}</li>`;
    }).join('');
    const more = g[1].length > SHOW ? `<button class="seemore" type="button" aria-expanded="false"><span>See ${g[1].length - SHOW} more</span>${chev}</button>` : '';
    return `<div class="reveal"><h3>${esc(g[0])}</h3><ul>${rows}</ul>${more}</div>`;
  }).join('');

  // ── Modal: event snippet, deck preview, CV preview
  const dlg = $('#modal'), body = $('#modalBody');
  const show = (html, wide) => { body.innerHTML = html; dlg.classList.toggle('wide', !!wide); dlg.showModal(); dlg.scrollTop = 0; };
  const frame = (title, src, note) => `<div class="frame-wrap"><h3 id="modalTitle">${esc(title)}</h3><iframe src="${esc(src)}" title="${esc(title)}" loading="lazy" allowfullscreen></iframe></div><p class="frame-note">${note}</p>`;
  $('#more-lists').addEventListener('click', (e) => {
    const sm = e.target.closest('.seemore');
    if (sm) { const col = sm.parentElement, open = col.classList.toggle('open'); sm.setAttribute('aria-expanded', open); sm.firstElementChild.textContent = open ? 'See less' : `See ${col.querySelectorAll('.extra').length} more`; return; }
    const b = e.target.closest('button[data-g]'); if (!b) return;
    const r = D.more[+b.dataset.g][1][+b.dataset.i], m = r[3];
    if (m.deck) return show(frame(r[0], m.deck, 'Preview mode. If it asks you to sign in, the deck is private: <a href="mailto:aquinasarya@gmail.com?subject=' + encodeURIComponent('Deck request: ' + r[0]) + '">ask me for access</a>.'), true);
    show(`<div class="snip">
      <div class="snip-media">${m.vid ? `<video src="media/${m.vid}.mp4" poster="media/${m.vid}.jpg" autoplay muted loop playsinline aria-label="${esc(r[0])} video"></video>` : m.img ? `<img src="img/${m.img}.jpg" alt="${esc(r[0])}">` : `${window.TA.FX}<div class="ph">${esc(m.ph || r[0])}</div>`}</div>
      <div class="snip-body"><p class="kick" style="margin:0">${esc(r[1])}</p><h3 id="modalTitle">${esc(r[0])}</h3><p>${esc(m.text)}</p>
        <ul class="facts">${m.facts.map((f) => `<li><span>${esc(f[0])}</span><b>${esc(f[1])}</b></li>`).join('')}</ul>
        ${m.link ? `<a class="btn btn-ink" href="${esc(m.link[1])}"><span>${esc(m.link[0])}</span><i aria-hidden="true">→</i></a>` : ''}</div></div>
      ${m.more || m.vids ? `<div class="snip-more">${(m.vids || []).map((v) => `<video src="media/${v}.mp4" poster="media/${v}.jpg" controls muted loop playsinline preload="none"></video>`).join('')}${(m.more || []).map((n) => `<img src="img/${n}.jpg" alt="${esc(r[0])}" loading="lazy">`).join('')}</div>` : ''}`);
  });
  $('#cvPreview').addEventListener('click', () => show(frame('Thomas Arya · CV', 'media/Thomas-Arya-Product-Designer-CV.pdf#view=FitH', 'Cannot see the preview? <a href="media/Thomas-Arya-Product-Designer-CV.pdf" target="_blank" rel="noopener">Open the PDF in a new tab</a>.'), true));
  $('.modal-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { body.innerHTML = ''; });

  reveal();

  // ── Hero role line drawn as dots that move away from the pointer and spring back
  const role = $('.hero-role');
  if (role && !reduce) (async () => {
    const text = role.textContent.trim(), heroEl = $('.hero');
    try { await Promise.race([document.fonts.load('800 100px Inter'), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
    role.setAttribute('aria-label', text); role.textContent = ''; role.appendChild(cv); role.classList.add('dots');
    const c = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), fam = 'Inter, system-ui, sans-serif';
    let W = 0, H = 0, R = 2, dots = [], hand = null, raf = 0, first = true;
    const build = () => {
      const w = Math.round(Math.min(1400, heroEl.clientWidth > 700 ? heroEl.clientWidth * 0.84 : heroEl.clientWidth - 24)); if (w === W || w < 100) return;
      W = w;
      const o = document.createElement('canvas'), g = o.getContext('2d', { willReadFrequently: true });
      const font = (fs) => { g.font = `800 ${fs}px ${fam}`; if ('letterSpacing' in g) g.letterSpacing = `${-0.055 * fs}px`; };
      font(100); const fs = Math.floor(100 * (W * 0.97) / g.measureText(text).width);
      H = Math.ceil(fs * 1.0); o.width = W; o.height = H;
      font(fs); g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
      g.fillText(text, (W - g.measureText(text).width) / 2, H * 0.86);
      const px = g.getImageData(0, 0, W, H).data, step = W > 1100 ? 5 : 4, next = [];
      for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) if (px[((y | 0) * W + (x | 0)) * 4 + 3] > 110) next.push([x, y]);
      R = step * 0.43;
      dots = next.map(([x, y], i) => { const old = dots[i]; return old ? { ...old, hx: x, hy: y } : { hx: x, hy: y, x: first ? Math.random() * W : x, y: first ? H * (Math.random() * 3 - 1) : y, vx: 0, vy: 0 }; });
      first = false;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      run();
    };
    const draw = () => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.fillStyle = '#fff'; c.beginPath();
      for (const d of dots) {
        const sp = Math.hypot(d.vx, d.vy);
        if (sp < 0.3) { c.moveTo(d.x + R, d.y); c.arc(d.x, d.y, R, 0, 6.283); }
        else { const s = Math.min(2.4, 1 + sp * 0.1), rot = Math.atan2(d.vy, d.vx); c.moveTo(d.x + Math.cos(rot) * R * s, d.y + Math.sin(rot) * R * s); c.ellipse(d.x, d.y, R * s, R / Math.sqrt(s), rot, 0, 6.283); }
      }
      c.fill();
    };
    function run() {
      if (raf) return;
      let prev = 0;
      const tick = (t) => {
        const dt = prev ? Math.min(2.5, (t - prev) / 16.67) : 1; prev = t;
        const reach = Math.max(70, W * 0.075), push = 7; let busy = !!hand;
        for (const d of dots) {
          if (hand) { const dx = d.x - hand.x, dy = d.y - hand.y, dd = Math.hypot(dx, dy); if (dd < reach && dd > 0.01) { const f = Math.pow(1 - dd / reach, 2) * push; d.vx += (dx / dd) * f * dt; d.vy += (dy / dd) * f * dt; } }
          d.vx = (d.vx + (d.hx - d.x) * 0.05 * dt) * Math.pow(0.84, dt);
          d.vy = (d.vy + (d.hy - d.y) * 0.05 * dt) * Math.pow(0.84, dt);
          d.x += d.vx * dt; d.y += d.vy * dt;
          if (Math.abs(d.hx - d.x) < 0.05 && Math.abs(d.hy - d.y) < 0.05 && Math.abs(d.vx) < 0.02 && Math.abs(d.vy) < 0.02) { d.x = d.hx; d.y = d.hy; d.vx = d.vy = 0; } else busy = true;
        }
        draw(); raf = busy ? requestAnimationFrame(tick) : 0;
      };
      raf = requestAnimationFrame(tick);
    }
    const where = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    heroEl.addEventListener('pointermove', (e) => { hand = where(e); run(); });
    heroEl.addEventListener('pointerleave', () => { hand = null; run(); });
    heroEl.addEventListener('pointerdown', (e) => { const p = where(e); for (const d of dots) { const dx = d.x - p.x, dy = d.y - p.y, dd = Math.hypot(dx, dy); if (dd < 240 && dd > 0.01) { const f = (1 - dd / 240) * 26; d.vx += (dx / dd) * f; d.vy += (dy / dd) * f; } } run(); });
    let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });
    build();
  })();

  // ── Dock appears after the hero
  const dock = $('#dock'), hero = $('.hero');
  const onScroll = () => dock.classList.toggle('show', scrollY > hero.offsetHeight * 0.6);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ── Draggable photo card that springs back
  const card = $('#idcard');
  if (card && !reduce) {
    let sx = 0, sy = 0, on = false;
    card.addEventListener('pointerdown', (e) => { on = true; sx = e.clientX; sy = e.clientY; card.classList.add('drag'); card.setPointerCapture(e.pointerId); });
    card.addEventListener('pointermove', (e) => { if (!on) return; const dx = e.clientX - sx, dy = e.clientY - sy; card.style.transform = `translate(${dx}px, ${dy}px) rotate(${-8 + dx / 18}deg) scale(1.05)`; });
    const end = () => { if (!on) return; on = false; card.classList.remove('drag'); card.style.transform = ''; };
    card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
  }
})();

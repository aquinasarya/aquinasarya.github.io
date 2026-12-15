// Shared by index.html, the project pages and tools/build-static.js: covers, video player, reveal, texture markup.
window.TA = (() => {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = (n, alt) => `<img src="img/${n}.webp" alt="${esc(alt || '')}" loading="lazy">`;
  const FX = '<div class="fx" aria-hidden="true"><i></i><i></i><i></i></div>';

  // One cover per project, each with its own composition.
  const covers = {
    influence: (p) => `${img('influence-1', p.name + ' earnings screen')}<span class="chip">Rates with a source</span>`,
    simako: (p) => `${img('simako-3', p.name + ' screen, staging data')}${img('simako-4', p.name + ' screen, staging data')}${img('simako-2', p.name + ' dashboard')}<span class="chip glass">14 museums, one record</span>`,
    avp: (p) => `${img('avp-4', 'DIANA household analytics, redrawn with sample data')}${img('avp-5', 'ENOM ticket handling, redrawn with sample data')}${img('avp-2', p.name + ' redrawn coverage map, sample data')}<span class="w">18%</span><span class="chip glass lock">Redrawn · sample data</span>`,
    jalana: (p) => `<span class="w">Jalana</span>${img('jal-2', p.name + ' app screen')}${img('jal-5', p.name + ' app screen')}${img('jal-3', p.name + ' app screen')}${img('jal-1', p.name + ' app home screen')}<span class="chip glass">Stamps, cards and badges</span>`,
    abhitek: (p) => `${img('abhitek-1', p.name + ' web console')}${img('abhitek-3', p.name + ' phone app')}<span class="chip">Office console + field app</span>`,
    muaraapp: (p) => `${[92, 72, 52].map((s) => `<i class="ring" style="width:${s}cqw;height:${s}cqw"></i>`).join('')}${img('muaraapp-d1', p.name + ' Stegodon in AR on iPad')}${img('muaraapp-d4', p.name + ' hunting module screen')}`,
    repatriasi: (p) => `${img('sunting-1', 'Pameran Sunting at Museum Nasional')}${img('nyala-1', 'Pameran NYALA at Galeri Nasional')}${img('repatriasi-1', p.name + ' kiosks and games')}<span class="w">Repatriasi</span>`,
    vinfast: (p) => `<span class="w">VF3<br>in AR</span><img src="media/vinfast-hero.webp" alt="VinFast VF3 launch, video still" loading="lazy">${img('vinfast-4', p.name + ' configurator screen')}<div class="sw">${['#F2C230', '#E94B3C', '#2F6BFF', '#1FA97A', '#F4F4F4', '#111'].map((c) => `<i style="background:${c}"></i>`).join('')}</div>`,
    albarsha: (p) => `<div class="flow"><span class="chip glass">Work</span><span class="chip glass">Capabilities</span><span class="chip glass">Network</span></div>${img('albarsha-2', p.name + ' site page')}${img('albarsha-1', p.name + ' home page')}`,
    taker: (p) => `${img('taker-1', p.name + ' product page with the 3D bag')}${img('taker-6', p.name + ' product page on a phone')}<span class="chip">One bag, a fabric per print</span>`,
    casay: (p) => `${img('casay-1', p.name + ' 3D rebar section')}${img('casay-5', p.name + ' home on a phone')}<span class="chip">A frame that builds as you scroll</span>`,
    tiffani: (p) => `${img('tiff-1', p.name + ' hero with the window scene')}${img('tiff-6', p.name + ' hero on a phone')}<span class="chip">English and Indonesian</span>`,
    cribl: (p) => `<img src="media/cribl-hero.webp" alt="Cribl booth game, video still" loading="lazy">${img('cribl-1', p.name + ' game screen')}<span class="chip">5 letters · 10 tries · 2 minutes</span>`
  };
  const cover = (p) => `<div class="cov c-${p.id}">${covers[p.id](p)}</div>`;

  const ytFrame = (id, start) => `<iframe src="https://www.youtube-nocookie.com/embed/${id}?start=${start || 0}&autoplay=1&rel=0" title="Video player" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  const player = (id, start, label, poster) => `<div class="player" data-id="${esc(id)}" data-start="${start || 0}"><button type="button" aria-label="Play video"><img src="${poster ? `img/${poster}.webp` : `https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg`}" alt="${esc(label ? 'Video still. ' + label : 'Video still')}" loading="lazy"><span class="play" aria-hidden="true"></span>${label ? `<span class="stamp">${esc(label)}</span>` : ''}</button></div>`;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.player button'); if (!b) return;
    const pl = b.parentElement; pl.innerHTML = ytFrame(pl.dataset.id, pl.dataset.start);
  });

  const reveal = () => {
    const els = [...document.querySelectorAll('.reveal:not(.in)')];
    if (reduce || !('IntersectionObserver' in window)) return els.forEach((el) => el.classList.add('in'));
    const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
  };
  // ── Markup shared by the browser (app.js, work.js) and the static build (tools/build-static.js).
  const href = (p) => `work/${p.id}/`;
  const MAIL = 'aquinasarya@gmail.com', WA = 'https://wa.me/628999878682';

  // Home: the work grid and the "More work" lists
  const cards = (D) => D.projects.filter((p) => !p.more).map((p, i) => `
    <a class="wcard reveal" href="${href(p)}">
      ${cover(p)}<span class="wtag">${esc(p.type)}</span>
      <span class="wcap"><span><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></span><i aria-hidden="true">↗</i></span>
      <span class="wnum">${String(i + 1).padStart(2, '0')}</span>
    </a>`).join('');
  const SHOW = 7, chev = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3 6 5 5 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const moreLists = (D) => D.more.map((g, gi) => {
    const rows = g[1].map((r, i) => {
      const inner = `<b>${esc(r[0])}</b><small>${esc(r[1])}</small>`;
      const el = r[3] ? `<button type="button" data-g="${gi}" data-i="${i}" aria-haspopup="dialog">${inner}</button>` : r[2] ? `<a href="${esc(r[2])}" target="_blank" rel="noopener">${inner}</a>` : `<div>${inner}</div>`;
      return `<li${i >= SHOW ? ' class="extra"' : ''}>${el}</li>`;
    }).join('');
    const more = g[1].length > SHOW ? `<button class="seemore" type="button" aria-expanded="false"><span>See ${g[1].length - SHOW} more</span>${chev}</button>` : '';
    return `<div class="reveal"><h3>${esc(g[0])}</h3><ul>${rows}</ul>${more}</div>`;
  }).join('');

  // Project page body. Links are relative to the site root (project pages set <base>).
  const page = (D, i) => {
    const p = D.projects[i], n = D.projects[(i + 1) % D.projects.length];
    const mail = `mailto:${MAIL}?subject=${encodeURIComponent('Case study request: ' + p.name)}`;
    const ask = `mailto:${MAIL}?subject=${encodeURIComponent('Project enquiry')}`;
    // A shot is a file name, or [file, title, caption]
    const fig = (x, alt, n) => { const src = Array.isArray(x) ? x[0] : x, t = Array.isArray(x) ? x[1] : '', c = Array.isArray(x) ? x[2] : ''; return `<figure class="pfig reveal"><button type="button" class="zoom" data-src="img/${src}.webp" aria-label="View ${esc(t || alt)} full screen"><img src="img/${src}.webp" alt="${esc(t ? p.name + ': ' + t : alt)}" loading="lazy"></button>${t ? `<figcaption><span>${String(n).padStart(2, '0')}</span><b>${esc(t)}</b>${esc(c)}</figcaption>` : ''}</figure>`; };
    const figs = (list, from, cols) => list.length ? `<div class="pfigs n${cols || Math.min(list.length, 3)}">${list.map((x, j) => fig(x, `${p.name} screen ${from + j + 1}`, from + j + 1)).join('')}</div>` : '';
    const im = p.shots || p.imgs, ph = p.phone, lead = im.slice(0, ph ? 3 : 1), mid = im.slice(ph ? 3 : 1, ph ? 5 : 3), rest = im.slice(ph ? 5 : 3);
    const locked = `<div class="locked reveal"><p class="kick" style="margin:0">Under confidentiality</p><h3>Screens, flows and the design system are shared in a private walkthrough.</h3><p>This is client work. I can show the real modules, the information architecture before and after, and the component library on a call.</p><a class="btn btn-ink" href="${mail}"><span>Request a walkthrough</span><i aria-hidden="true">→</i></a></div>`;
    return `
  <article class="pw${p.phone ? ' phone' : ''}">
    <a class="pback" href="index.html#work"><span aria-hidden="true">←</span> Back to all work</a>
    <div class="pcover reveal">${cover(p)}</div>
    <header class="phead">
      <h1>${esc(p.name)}</h1>
      <p class="sub">${esc(p.sub)}</p>
      <div class="ptags"><span>My role: <b>${esc(p.role)}</b></span><span>${esc(p.type)}</span><span>${esc(p.field)}</span><span>${esc(p.time)}</span></div>
    </header>
    <section class="pblock">
      <h2>What it is</h2>
      ${p.hook ? `<p class="phook">${esc(p.hook)}</p>` : ''}
      <p>${esc(p.about)}</p>
      ${p.shotsNote ? `<p class="pnote">${esc(p.shotsNote)}</p>` : ''}
      ${im.length ? figs(lead, 0) : locked}
    </section>
    <section class="pblock">
      <h2>What I did</h2>
      <blockquote>${esc(p.statement)}</blockquote>
      <ol class="steps">${p.steps.map((s, j) => `<li><span>0${j + 1}</span>${esc(s)}</li>`).join('')}</ol>
      ${figs(mid, lead.length)}
    </section>
    <section class="pblock">
      <h2>What changed</h2>
      <div class="impact">${p.impacts.map((x) => `<article class="reveal"><b>${esc(x[0])}</b><p>${esc(x[1])}</p></article>`).join('')}</div>
    </section>
    ${p.yt ? `<section class="pblock"><h2>See it in use</h2><div class="reveal">${player(p.yt, p.ytStart, '', p.ytPoster)}</div></section>` : ''}
    ${p.vids ? `<section class="pblock"><h2>See it in use</h2><div class="vids">${p.vids.map((v, j) => `<figure class="reveal${j === 0 ? ' big' : ''}"><video src="media/${v[0]}.mp4" poster="media/${v[0]}.webp" ${j === 0 ? 'autoplay' : 'controls preload="none"'} muted loop playsinline aria-label="${esc(v[1])}"></video><figcaption>${esc(v[1])}</figcaption></figure>`).join('')}</div></section>` : ''}
    ${rest.length || p.stills ? `<section class="pblock"><h2>${p.shots ? 'Screen by screen' : 'More screens'}</h2>${figs(rest, lead.length + mid.length, ph ? 3 : p.shots ? 2 : 0)}${p.stills ? `<div class="pfigs n2">${p.stills.map((x) => fig(x, p.name + ' video still', 0)).join('')}</div><p class="pnote">Stills from the video.</p>` : ''}</section>` : ''}
    <div class="pcta">
      ${p.url ? `<a class="btn btn-ink" href="${esc(p.url)}" target="_blank" rel="noopener"><span>${esc(p.cta)}</span><i aria-hidden="true">↗</i></a>` : ''}
      <a class="btn btn-ink" href="${mail}"><span>Ask for the full case study</span><i aria-hidden="true">→</i></a>
    </div>
    <p class="pnextstep">Do you have a product like this to make? <a href="${ask}">Send me an email</a> or <a href="${WA}" target="_blank" rel="noopener">a WhatsApp message</a>.</p>
  </article>
  <section class="section dark pnext-band" style="overflow:hidden;isolation:isolate">${FX}
    <div class="pnext">
      <div><p class="kick">Next project</p><h2>${esc(n.name)}</h2><p class="section-sub" style="margin:0 0 28px">${esc(n.sub)}</p>
        <a class="btn" href="${href(n)}"><span>Open project</span><i aria-hidden="true">→</i></a></div>
      <a href="${href(n)}" aria-label="${esc(n.name)}">${cover(n)}</a>
    </div>
  </section>`;
  };

  return { esc, reduce, cover, player, reveal, FX, href, cards, moreLists, page };
})();

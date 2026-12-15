#!/usr/bin/env node
// Static build for crawlers and link previews. No dependencies.
// Run from anywhere: node tools/build-static.js
// Writes: work/<id>/index.html per project, work.html (redirect for old ?k= links),
// the head + work grid + archive inside index.html, sitemap.xml and robots.txt.
// The pages still load data.js, shared.js and work.js/app.js, which re-render the same markup.
const fs = require('fs'), path = require('path'), vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://aquinasarya.github.io';
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };

// Run the site's own scripts in a small sandbox.
const ctx = { document: { addEventListener() {} }, console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['data.js', 'data2.js', 'shared.js']) vm.runInContext(read(f), ctx, { filename: f });
const D = ctx.DATA, TA = ctx.TA, esc = TA.esc;

// Description: whole sentences, at most 160 characters.
const describe = (p) => {
  // The subtitle, then sentences from about, then the whole statement or hook, while they fit.
  const sent = (t) => (t || '').split(/(?<=\.)\s+/).filter(Boolean);
  const parts = [p.sub.replace(/[.\s]+$/, '') + '.', ...sent(p.about), p.statement, p.hook, `My role: ${p.role}.`].filter(Boolean);
  let out = '';
  for (const s of parts) { const next = out ? out + ' ' + s : s; if (next.length <= 160) out = next; }
  return out;
};
const title = (p) => { const t = `${p.name} · Thomas Arya, Product Designer`; return t.length <= 60 ? t : `${p.name} · Thomas Arya`; };
// og:image = the main picture of the project cover
const OG = { influence: 'img/influence-1.jpg', simako: 'img/simako-2.jpg', avp: 'img/avp-2.jpg', jalana: 'img/jal-1.jpg', abhitek: 'img/abhitek-1.jpg', muaraapp: 'img/muaraapp-d1.jpg', repatriasi: 'img/repatriasi-1.jpg', vinfast: 'img/vinfast-4.jpg', albarsha: 'img/albarsha-1.jpg', cribl: 'img/cribl-1.jpg', taker: 'img/taker-1.jpg', casay: 'img/casay-1.jpg', tiffani: 'img/tiff-1.jpg' };
const ogImage = (p) => {
  const f = OG[p.id] || (TA.cover(p).match(/<img src="([^"]+)"/) || [])[1];
  if (!f || !fs.existsSync(path.join(ROOT, f))) throw new Error(`No cover image for ${p.id}`);
  return `${SITE}/${f}`;
};
const meta = ({ t, d, url, img, imgAlt, type }) => `<title>${esc(t)}</title>
<meta name="description" content="${esc(d)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Thomas Arya">
<meta property="og:title" content="${esc(t)}">
<meta property="og:description" content="${esc(d)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:alt" content="${esc(imgAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t)}">
<meta name="twitter:description" content="${esc(d)}">
<meta name="twitter:image" content="${img}">`;
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const PERSON = { '@type': 'Person', '@id': `${SITE}/#person`, name: 'Thomas Arya', url: `${SITE}/` };
const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&family=Unbounded:wght@700&display=swap" rel="stylesheet">`;
const NOSCRIPT = '<noscript><style>.reveal{opacity:1;transform:none}</style></noscript>';

// ── Project pages
const pages = D.projects.map((p, i) => {
  const url = `${SITE}/work/${p.id}/`, d = describe(p), t = title(p), img = ogImage(p);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="../../">
${meta({ t, d, url, img, imgAlt: `${p.name}: ${p.sub}`, type: 'article' })}
<meta name="theme-color" content="#0A1230">
${ld({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'CreativeWork', '@id': `${url}#work`, name: p.name, headline: `${p.name}: ${p.sub}`, description: d, url, image: img, genre: p.field, dateCreated: p.year, inLanguage: 'en', creator: PERSON, ...(p.url ? { sameAs: p.url } : {}) },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Thomas Arya', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Selected work', item: `${SITE}/#work` },
      { '@type': 'ListItem', position: 3, name: p.name, item: url }] }] })}
${FONTS}
<link rel="stylesheet" href="style.css">
${NOSCRIPT}
</head>
<body data-k="${p.id}">
<header class="pbar">
  <a href="index.html#work"><span aria-hidden="true">←</span> All work</a>
  <a href="index.html"><b>thomasarya</b>™</a>
  <a href="index.html#contact">Contact</a>
</header>
<main id="page">${TA.page(D, i)}
</main>
<footer class="footer">
  <span><b>thomasarya</b>™ · Selected Works 2026</span>
  <span>Jakarta, Indonesia</span>
  <a href="work/${p.id}/#page">Back to top ↑</a>
</footer>
<dialog class="lightbox" id="lightbox" aria-label="Picture viewer">
  <div class="lb-stage"><img src="data:," alt="Full-screen picture"></div>
  <button class="lb-close" type="button" aria-label="Close">×</button>
  <button class="lb-prev" type="button" aria-label="Previous picture">←</button>
  <button class="lb-next" type="button" aria-label="Next picture">→</button>
  <span class="lb-count"></span>
</dialog>
<script src="data.js"></script>
<script src="data2.js"></script>
<script src="shared.js"></script>
<script src="work.js"></script>
</body>
</html>
`;
  write(`work/${p.id}/index.html`, html);
  return { p, url, t, d };
});

// ── work.html: old links (work.html?k=<id>) move to work/<id>/
const ids = D.projects.map((p) => p.id);
write('work.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Selected work · Thomas Arya</title>
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="${SITE}/#work">
<script>(function () { var ids = ${JSON.stringify(ids)}, k = new URLSearchParams(location.search).get('k'); location.replace('work/' + (ids.indexOf(k) < 0 ? ids[0] : k) + '/' + location.hash); })();</script>
</head>
<body>
<p>This page moved. Open a project:</p>
<ul>
${pages.map((x) => `  <li><a href="work/${x.p.id}/">${esc(x.p.name)}</a></li>`).join('\n')}
</ul>
</body>
</html>
`);

// ── index.html: head, work grid and archive in the HTML before JavaScript runs
const HOME = {
  t: 'Thomas Arya · Product Designer in Jakarta',
  d: 'Thomas Arya is a product designer in Jakarta. He designs and builds websites, web apps and mobile apps, from telco dashboards to museum systems and AR.',
};
let home = read('index.html');
const fill = (src, key, html) => {
  const re = new RegExp(`<!-- static:${key} -->[\\s\\S]*?<!-- /static:${key} -->`);
  if (!re.test(src)) throw new Error(`index.html: marker static:${key} not found`);
  return src.replace(re, () => `<!-- static:${key} -->${html}<!-- /static:${key} -->`);
};
home = fill(home, 'head', `
${meta({ t: HOME.t, d: HOME.d, url: `${SITE}/`, img: `${SITE}/img/thomas.jpg`, imgAlt: 'Thomas Arya speaking at a sharing session', type: 'profile' })}
${ld({ '@context': 'https://schema.org', ...PERSON, jobTitle: 'Product Designer', image: `${SITE}/img/thomas.jpg`, email: 'mailto:aquinasarya@gmail.com',
    address: { '@type': 'PostalAddress', addressLocality: 'Jakarta', addressCountry: 'ID' },
    worksFor: { '@type': 'Organization', name: 'Muara Studio', url: 'https://muarastudio.com' },
    sameAs: ['https://behance.net/thomasarya'] })}
`);
home = fill(home, 'work', TA.cards(D));
home = fill(home, 'more', TA.moreLists(D));
write('index.html', home);

// ── sitemap.xml and robots.txt
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc><lastmod>${today}</lastmod></url>
${pages.map((x) => `  <url><loc>${x.url}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);

for (const x of pages) console.log(`${x.p.id.padEnd(11)} title ${String(x.t.length).padStart(2)}  desc ${String(x.d.length).padStart(3)}  ${x.d}`);
console.log(`home        title ${HOME.t.length}  desc ${HOME.d.length}`);

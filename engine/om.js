/* SR Commercial Realty web OM engine (v6).
   A fixed, paged board of art-directed 1600 x 900 spreads, built from listings/<slug>/listing.json (+ map.json, region.json,
   demographics.json). Next/previous slides the new spread in from its board position (right, up, down or left);
   every spread is made of depth layers that travel at their own speed, and the outgoing spread drifts back and dims.
   Needs GSAP (loaded by index.html). Gotham only: arrows and the close cross are drawn as SVG, every ± is set in Medium.
   Older engines kept for reference only: om.v4.js (v4 board), om.v3.js (v3 scroll). */
(() => {
  const BRAND = document.currentScript.src.replace(/engine\/om\.js.*$/, 'brand/');
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nw = s => esc(s).replace(/(I-\d+|US \d+|\$\d+\/SF\/year|July \d{4})/gi, '<span class="nw">$1</span>');
  const int = n => Math.round(n).toLocaleString('en-US');
  const tel = s => 'tel:+1' + String(s).replace(/\D/g, '');
  const img = (id, alt = '', sm = false) => `<img src="img/${id}${sm ? '-sm' : ''}.webp" alt="${esc(alt)}" decoding="async" draggable="false">`;
  const letters = (t, cls = 'ch') => [...t].map(c => c === ' ' ? '<span class="sp-gap">&nbsp;</span>' : `<span class="${cls}">${esc(c)}</span>`).join('');
  const MAPPH = 500, W = 1600, H = 900, MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // phones and narrow tablets get a normal responsive page that scrolls down (no paged board); decided once per load
  const isPhone = () => innerWidth < 900 || innerHeight < 500, PHONE = isPhone();
  const ARROW = '<svg viewBox="0 0 22 14" aria-hidden="true"><path d="M0 7h20M14 1l6 6-6 6"/></svg>';
  const CHECK = '<svg viewBox="0 0 16 13" aria-hidden="true"><path d="M1.5 7l4.5 4L14.5 1.5"/></svg>';
  // depth layer: z < 1 lags behind on page moves and leans less with the mouse
  const ly = (z, inner) => `<div class="ly" data-z="${z}"><div class="mv">${inner}</div></div>`;
  // entrance: how an element arrives and when (seconds after the spread starts to enter)
  const A = (k, t) => `data-in="${k}" data-t="${t}"`;
  const rise = (t, at) => `<span class="ln"><span ${A('rise', at)}>${t}</span></span>`;
  const head = (lines, at, cls = '') => `<h2 class="hd ${cls}">${lines.map((l, i) => rise(l, at + i * .08)).join('')}</h2>`;

  let L, MAP, REG, DEM;
  const S = {};   // spread builders

  /* ------------------------------------------------------------------ cover */
  S.cover = () => { const a = L.address, p = L.price, h = L.hero.layered || L.hero;
    return { title: 'Cover', theme: 'dark', logo: 'white', html: `
      <div class="world">
        ${ly(.25, `<div class="ph bgph">${img(h.photo, `Aerial view of the plaza at ${a.street}`)}</div><div class="sky"></div>`)}
        ${ly(.55, `<div class="word" aria-hidden="true">${letters(L.status.toUpperCase())}</div>`)}
        ${h.cutout ? ly(.9, `<div class="ph bgph"><img src="${esc(h.cutout)}" alt="" decoding="async" draggable="false"></div>`) : ''}
      </div>
      ${ly(1, `<div class="floor"></div>
        <div class="addr"><div class="kind" ${A('up', .5)}>Offering Memorandum<i></i>${esc(L.type)}</div>
          <h1 ${A('up', .58)}>${esc(a.street)}</h1><div class="city" ${A('up', .66)}>${esc(a.city)}, ${esc(a.stateName || a.state)} ${esc(a.zip)}</div></div>
        <div class="suites" ${A('up', .9)}>${L.space.suites.map(s => `<span><b>${esc(s.name)}</b>${s.size ? esc(s.size) + ', ' : ''}available ${esc(s.available === 'Now' ? 'now' : s.available)}</span>`).join('')}</div>
        <div class="rate"><div class="big" ${A('right', .6)}><span class="num">${esc(p.rate)}</span><span class="unit">${esc(p.unit)}<em>${esc(p.basis)}</em></span></div>
          <div class="was" ${A('right', .78)}>Reduced from <span class="strike">${esc(p.was)}<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path ${A('draw', 1.3)} pathLength="1" d="M1 12.5 C 30 10, 62 12, 99 9"/></svg></span></div></div>`)}`,
      enter(el, tl) { tl.fromTo($$('.word .ch', el), { yPercent: 118 }, { yPercent: 0, duration: 1.25, ease: 'expo.out', stagger: { each: .045, from: 'center' } }, .15); },
      idle(el) { return gsap.fromTo($('.world', el), { scale: 1 }, { scale: 1.045, duration: 22, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 42%' }); } }; };

  /* ------------------------------------------------------- executive summary */
  S.summary = () => { const [pa, pb] = L.pages.summary.photos;
    return { title: 'Executive summary', theme: 'light', logo: 'white', html: `
      ${ly(.3, `<div class="ph pa" ${A('zoom', 0)}>${img(pa, 'The plaza storefronts and parking')}</div><div class="scrim"></div>`)}
      ${ly(.6, `<div class="blk" ${A('wipeup', .35)}></div>`)}
      ${ly(.85, `<div class="ph pb" ${A('up', .5)}>${img(pb, 'The plaza from the parking lot')}</div>`)}
      ${ly(1, `<div class="txt">${head(['Executive', '<em>summary</em>'], .25)}
        <p class="lede" ${A('up', .5)}>${nw(L.summary[0])}</p>
        <div class="cols" ${A('up', .62)}><p class="body">${nw(L.summary[1])}</p><p class="body">${nw(L.summary[2])}</p></div></div>`)}`,
      idle(el) { return gsap.fromTo($('.pa img', el), { scale: 1 }, { scale: 1.06, duration: 18, ease: 'sine.inOut', yoyo: true, repeat: -1 }); } }; };

  /* ------------------------------------------------------------- highlights */
  S.highlights = () => ({ title: 'Highlights', theme: 'dark', logo: 'white', html: `
      ${ly(.3, `<div class="ph pa" ${A('zoom', 0)}>${img(L.pages.highlights.photo, 'Aerial view of the plaza and Providence Pike')}</div><div class="fade"></div>`)}
      ${ly(1, `${head(['Highlights'], .2)}
        <ul>${L.highlights.map(([t, s], i) => `<li ${A('left', .4 + i * .08)}><b>${esc(t)}</b><span>${nw(s)}</span></li>`).join('')}</ul>`)}`,
      idle(el) { return gsap.fromTo($('.pa img', el), { scale: 1.08, xPercent: -2 }, { scale: 1.02, xPercent: 2, duration: 20, ease: 'sine.inOut', yoyo: true, repeat: -1 }); } });

  /* ------------------------------------------------- building configuration */
  S.suites = () => { const su = L.space.suites, [d, i] = su, letter = s => s.name.split(' ').pop();
    const card = (s, cls, at) => `<div class="card ${cls}" ${A('up', at)}><h3>${esc(s.name)}</h3>
      <p>Availability: <b>${esc(s.available)}</b><br>Lease Rate: <b>${esc(s.rate)}</b><br>Size: <b>${s.size ? esc(s.size) : 'ask the broker'}</b></p></div>`;
    return { title: 'Building configuration', theme: 'light', logo: 'red', html: `
      ${ly(.45, `<div class="let d" aria-hidden="true">${rise(esc(letter(d)), .15)}</div><div class="let i" aria-hidden="true">${rise(esc(letter(i)), .27)}</div>`)}
      ${ly(1, `${card(d, 'd', .55)}${card(i, 'i', .65)}
        <div class="txt">${head(['Building', 'configuration'], .25)}
          <p class="lede" ${A('up', .5)}>${nw(L.space.intro)}</p>
          <div class="ruler" ${A('fade', .7)}>${ruler()}</div>
          <p class="src note" ${A('fade', 1)}>${esc(L.space.note)}</p></div>`)}` }; };

  // month ruler from this month to the last availability date (drawn, never animated as a count)
  function ruler() {
    const su = L.space.suites, when = s => { if (s.available === 'Now') return null; const [m, y] = s.available.split(' '); return MONTHS.includes(m) ? new Date(+y, MONTHS.indexOf(m), 1) : null; };
    const now = new Date(), start = new Date(now.getFullYear(), now.getMonth(), 1), ends = su.map(when).filter(Boolean);
    if (!ends.length) return '';
    const end = new Date(Math.max(...ends)), n = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
    if (n < 1) return '';
    const RW = PHONE ? 380 : 636, x = k => 10 + k / n * (RW - 20), every = Math.ceil(n / (PHONE ? 4 : 8)); let ticks = '';
    for (let k = 0; k <= n; k++) { const dt = new Date(start.getFullYear(), start.getMonth() + k, 1);
      ticks += `<line class="tk" x1="${x(k)}" y1="${k % every ? 76 : 70}" x2="${x(k)}" y2="88"/>`;
      if (k && k < n && k % every === 0) ticks += `<text class="${dt.getMonth() === 0 ? 'yr' : 'mo'}" x="${x(k)}" y="112">${MONTHS[dt.getMonth()].slice(0, 3)}${dt.getMonth() === 0 ? ' ' + dt.getFullYear() : ''}</text>`; }
    const marks = su.map(s => { const w = when(s), k = w ? (w.getFullYear() - start.getFullYear()) * 12 + w.getMonth() - start.getMonth() : 0, X = x(Math.max(0, k)), right = k > n / 2;
      return `<g class="mk ${w ? 'later' : 'now'}"><circle cx="${X}" cy="88" r="9"/><text x="${right ? X + 9 : X - 9}" y="34" text-anchor="${right ? 'end' : 'start'}">${esc(s.name)}</text>
        <text class="wh" x="${right ? X + 9 : X - 9}" y="56" text-anchor="${right ? 'end' : 'start'}">${w ? 'Available ' + esc(s.available) : 'Available now'}</text></g>`; }).join('');
    return `<svg viewBox="0 0 ${RW} 150" role="img" aria-label="Timeline from today to ${esc(su.map(s => s.available).filter(v => v !== 'Now').join(', '))}">
      <line class="base" x1="10" y1="88" x2="${RW - 10}" y2="88"/><line class="run" ${A('draw', .9)} pathLength="1" x1="10" y1="88" x2="${RW - 10}" y2="88"/>${ticks}${marks}</svg>`;
  }

  /* ------------------------------------------------------- property details */
  S.details = () => ({ title: 'Property details', theme: 'dark', logo: 'white', html: `
      ${ly(.3, `<div class="ph pa" ${A('zoom', 0)}>${img(L.pages.details.photo, 'Aerial view looking down on the plaza')}</div><div class="scrim"></div>`)}
      ${ly(1, `${head(['Property details'], .2)}
        <dl>${L.facts.map(([k, v], i) => `<div ${A('left', .35 + i * .035)}><dt>${esc(k)}</dt><dd>${nw(v)}</dd></div>`).join('')}</dl>
        <div class="col"><h3 class="sub" ${A('up', .45)}>Suite D space overview</h3><p class="body" ${A('up', .52)}>${nw(L.spaceOverview)}</p>
          <h3 class="sub two" ${A('up', .62)}>Suite D key features</h3>
          <ul class="feat">${L.features.map((f, i) => `<li ${A('right', .7 + i * .06)}>${CHECK}<span>${nw(f)}</span></li>`).join('')}</ul></div>
        <p class="src" ${A('fade', 1.1)}>${esc(L.pages.details.source)}</p>`)}`,
      idle(el) { return gsap.fromTo($('.pa img', el), { scale: 1 }, { scale: 1.07, duration: 20, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 45%' }); } });

  /* ------------------------------------------------------- exterior photos */
  S.exterior = () => { const P = L.pages.exterior, hl = Object.fromEntries(L.highlights);
    const tiles = P.tiles.map(([id, x, y, w, h, from], i) => `<button type="button" class="ph t hit" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" data-photo="${id}" aria-label="Open exterior photo" ${A(from, .1 + i * .09)}>${img(id, 'Exterior of the plaza')}</button>`).join('');
    return { title: 'Storefront presence', theme: 'dark', logo: 'white', html: `
      ${ly(.6, tiles + '<div class="scrim"></div>')}
      ${ly(1, `<div class="panel" ${A('wipeup', .45)}>${head(['Storefront presence'], .6)}
        <p ${A('up', .8)}>${nw(hl['Storefront presence'])}</p><p ${A('up', .9)}><b>${esc(P.second)}:</b> ${nw(hl[P.second])}</p></div>`)}` }; };

  /* ------------------------------------------------------- interior photos */
  S.interior = () => { const P = L.pages.interior, C = L.captions || {};
    const tiles = P.tiles.map(([id, x, y, w, h, from], i) => `<button type="button" class="ph t hit" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" data-photo="${id}" aria-label="Open interior photo${C[id] ? ': ' + esc(C[id]) : ''}" ${A(from, .1 + i * .06)}>${img(id, C[id] || 'Interior photo')}${C[id] ? `<span class="cap">${esc(C[id])}</span>` : ''}</button>`).join('');
    return { title: 'Property photos', theme: 'light', logo: 'white', html: `
      ${ly(.6, tiles + '<div class="scrim"></div>')}
      ${ly(1, `<div class="txt">${head(['Property', 'photos'], .3)}<p class="body" ${A('up', .55)}>${esc(P.note)}</p></div>`)}` }; };

  /* ------------------------------------------------------------- location */
  S.location = () => { const lo = L.location;
    return { title: 'Location overview', theme: 'burg', logo: 'white', html: `
      ${ly(.5, `<div class="map" ${A('fade', .1)}>${plazaMap()}</div>`)}
      ${ly(1, `<div class="txt">${head(['Location', 'overview'], .2)}
        <p class="lede" ${A('up', .45)}>${nw(lo.text)}</p><p class="body" ${A('up', .55)}>${nw(lo.neighborsText)}</p>
        <div class="acc">${lo.interstate.map((x, i) => `<div ${A('up', .7 + i * .1)}><b>${esc(x.big)}</b><strong>${esc(x.sub)}</strong><span>${esc(x.text)}</span></div>`).join('')}</div>
        <p class="src mapnote" ${A('fade', 1.3)}>${esc(lo.mapNote)}</p></div>`)}` }; };

  function plazaMap() {
    const M = MAP; if (!M) return '';
    const lo = L.location, [s, w, n, e] = lo.map.bbox, merc = l => Math.log(Math.tan(Math.PI / 4 + l * Math.PI / 360));
    const Pj = ([lat, lon]) => [(lon - w) / (e - w) * M.w, (merc(n) - merc(lat)) / (merc(n) - merc(s)) * M.h];
    const site = Pj(lo.center), acc = Pj(lo.access.at), nbs = lo.neighbors.map(o => ({ n: o.name, xy: Pj(o.at) }));
    // frame: everything SR names, plus the I-395 ramp, with room for the labels
    const xs = [site[0], acc[0], ...nbs.map(o => o.xy[0])], ys = [site[1], acc[1], ...nbs.map(o => o.xy[1])];
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2 + 30, cy = (Math.min(...ys) + Math.max(...ys)) / 2, side = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 190;
    let V = [cx - side / 2, cy - side / 2, side, side];
    // phone: labels stay readable on a small screen, so the map shows the plaza, Providence Pike and the I-395 exit only
    // (the neighbours are named in the text above it); the frame grows until those labels fit
    if (PHONE) for (let it = 0; it < 8; it++) { const q = MAPPH / V[2];
      const L0 = Math.min(acc[0] - 140 / q, site[0] - 310 / q), R0 = Math.max(site[0], acc[0]) + 60 / q, T0 = Math.min(site[1] - 165 / q, acc[1] - 70 / q), B0 = Math.max(site[1], acc[1]) + 70 / q, sd = Math.max(R0 - L0, B0 - T0);
      V = [(L0 + R0) / 2 - sd / 2, (T0 + B0) / 2 - sd / 2, sd, sd]; }
    const k = (PHONE ? MAPPH : 900) / V[2];   // map units -> spread px
    const u = px => (px / k).toFixed(2);
    const paths = (arr, cls) => (arr || []).map(p => `<path class="${cls}" d="${p}"/>`).join('');
    const R = M.roads;
    // neighbour labels in a column to the right of the plaza, leader lines to each point
    const sorted = [...nbs].sort((a, b) => a.xy[1] - b.xy[1]), colX = Math.max(site[0], ...nbs.map(o => o.xy[0])) + u(70) * 1; let last = -1e9;
    const nb = PHONE ? '' : sorted.map((o, i) => { const y = Math.max(o.xy[1], last + +u(34)); last = y;
      return `<g ${A('fade', .9 + i * .08)}><line class="ld" x1="${o.xy[0]}" y1="${o.xy[1]}" x2="${colX - u(8)}" y2="${y}"/><circle class="nbp" cx="${o.xy[0]}" cy="${o.xy[1]}" r="${u(5)}"/><text class="nbt" x="${colX}" y="${y + +u(6)}">${esc(o.n)}</text></g>`; }).join('');
    const lab = (lo.map.labels || []).filter(l => !l.shield).map(l => `<text class="rl" transform="translate(${l.x} ${l.y}) rotate(${l.angle || 0})">${esc(l.text)}</text>`).join('');
    const sh = (lo.map.labels || []).filter(l => l.shield).map(l => `<g class="shd" transform="translate(${l.x} ${l.y})"><rect x="${-u(34)}" y="${-u(16)}" width="${u(68)}" height="${u(32)}"/><text y="${u(6)}">${esc(l.text)}</text></g>`).join('');
    const exit = lo.access.exit ? `<g ${A('fade', 1.1)}><circle class="ex" cx="${acc[0]}" cy="${acc[1]}" r="${u(22)}"/><g class="shd" transform="translate(${acc[0] - +u(70)} ${acc[1] - +u(40)})"><rect x="${-u(46)}" y="${-u(16)}" width="${u(92)}" height="${u(32)}"/><text y="${u(6)}">${esc(lo.access.exit.toUpperCase())}</text></g></g>` : '';
    const tag = esc(L.address.street.toUpperCase()), tw = tag.length * 12.6 + 28, tx = site[0] - +u(170), ty = site[1] - +u(120);
    return `<svg viewBox="${V.map(v => v.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid slice" aria-label="Street map of the Providence Pike corridor around the property (approximate)">
      <defs><style>
        .location .r-svc{fill:none;stroke:#F8F2F0;stroke-width:${u(1.2)};stroke-linecap:round}
        .location .r-min{fill:none;stroke:#FFFFFF;stroke-width:${u(3)};stroke-linecap:round;stroke-linejoin:round}
        .location .r-maj{fill:none;stroke:#FFFFFF;stroke-width:${u(6)};stroke-linecap:round;stroke-linejoin:round}
        .location .r-hw{fill:none;stroke:#BF1E2E;stroke-width:${u(9)};stroke-linecap:round;stroke-linejoin:round}
        .location .r-rmp{fill:none;stroke:#BF1E2E;stroke-width:${u(4)};stroke-linecap:round;stroke-linejoin:round}
        .location .bld{fill:#4D010B}
        .location .wat{fill:#4D010B;stroke:#F8F2F0;stroke-width:${u(1)}}
        .location .route{fill:none;stroke:#FFFFFF;stroke-width:${u(5)};stroke-linecap:round}
        .location .ld{stroke:#FFFFFF;stroke-width:${u(1.2)}}
        .location .nbp{fill:#FFFFFF}
        .location .nbt{font:700 ${u(17)}px Gotham;fill:#FFFFFF;paint-order:stroke;stroke:#2A080C;stroke-width:${u(5)}px}
        .location .rl{font:900 ${u(14)}px Gotham;fill:#FFFFFF;letter-spacing:.14em;text-anchor:middle;paint-order:stroke;stroke:#2A080C;stroke-width:${u(5)}px}
        .location .shd rect{fill:#FFFFFF}.location .shd text{font:900 ${u(15)}px Gotham;fill:#BF1E2E;text-anchor:middle}
        .location .ex{fill:none;stroke:#FFFFFF;stroke-width:${u(3)}}
        .location .pin circle.o{fill:#BF1E2E;stroke:#FFFFFF;stroke-width:${u(4)}}
        .location .pin rect{fill:#BF1E2E}.location .pin line{stroke:#BF1E2E;stroke-width:${u(3)}}
        .location .pin text{font:900 ${u(18)}px Gotham;fill:#FFFFFF;text-anchor:middle;letter-spacing:.04em}
      </style></defs>
      <rect x="${V[0] - 50}" y="${V[1] - 50}" width="${V[2] + 100}" height="${V[3] + 100}" fill="#2A080C"/>
      ${paths(M.water, 'wat')}${paths(M.buildings, 'bld')}${paths(R.service, 'r-svc')}${paths(R.minor, 'r-min')}${paths(R.major, 'r-maj')}${paths(R.ramp, 'r-rmp')}${paths(R.hw, 'r-hw')}
      ${M.route ? `<path class="route" ${A('draw', .7)} pathLength="1" d="${M.route}"/>` : ''}
      ${lab}${sh}${exit}${nb}
      <g class="pin" ${A('fade', .6)}><line x1="${site[0]}" y1="${site[1]}" x2="${tx}" y2="${ty}"/><rect x="${tx - u(tw) / 2}" y="${ty - +u(19)}" width="${u(tw)}" height="${u(38)}"/><text x="${tx}" y="${ty + +u(6.5)}">${tag}</text><circle class="o" cx="${site[0]}" cy="${site[1]}" r="${u(11)}"/></g>
    </svg>`;
  }

  /* ------------------------------------------------------------ drive times */
  S.region = () => { const G = REG, about5 = m => Math.max(5, Math.round(m / 5) * 5);
    return { title: 'Drive times', theme: 'dark', logo: 'white', html: `
      ${ly(.5, `<div class="map" ${A('fade', .1)}>${regionMap()}</div>`)}
      ${ly(1, `<div class="txt">${head(['Drive times'], .2)}
        <div class="rows">${(G ? G.routes : []).map((r, i) => `<div ${A('right', .4 + i * .1)}><b>${esc(r.name)}</b><span>${Math.round(r.miles)} miles, about ${about5(r.minutes)} minutes by car</span></div>`).join('')}</div>
        <p class="src" ${A('fade', 1.1)}>${esc(L.location.driveNote)}</p></div>`)}` }; };

  function regionMap() {
    const G = REG; if (!G) return '';
    const [sx, sy] = G.site, V = L.location.region.frame || L.location.region.view || [0, 0, G.w, G.h], k = Math.min(1000 / V[2], 900 / V[3]) * (PHONE ? MAPPH / 1000 : 1), u = px => (px / k).toFixed(2);
    const cities = G.routes.map((r, i) => { const [x, y] = r.end, pl = ((L.location.region.cities || [])[i] || {}).place || '';
      const left = pl.includes('l') || x > V[0] + V[2] * .8, below = pl.includes('b') || y < sy - 140, ax = left ? x - +u(14) : x + +u(14), y1 = below ? y + +u(30) : y - +u(18);
      return `<g ${A('fade', 1 + i * .15)}><circle class="cd" cx="${x}" cy="${y}" r="${u(7)}"/><text class="cn" x="${ax}" y="${y1}" text-anchor="${left ? 'end' : 'start'}">${esc(r.name.toUpperCase())}</text></g>`; }).join('');
    return `<svg viewBox="${V.join(' ')}" preserveAspectRatio="xMidYMid meet" aria-label="Regional map with drive routes from Putnam to ${esc(G.routes.map(r => r.name).join(', '))}">
      <defs><style>
        .region .stf{fill:#231F20;stroke:#FFFFFF;stroke-width:${u(1.4)};stroke-linejoin:round}
        .region .stl{font:900 ${u(PHONE ? 11 : 15)}px Gotham;fill:#BF1E2E;letter-spacing:${PHONE ? .2 : .4}em;text-anchor:middle}
        .region .rt{fill:none;stroke:#BF1E2E;stroke-width:${u(4)};stroke-linecap:round;stroke-linejoin:round}
        .region .cd{fill:#FFFFFF}.region .cn{font:900 ${u(17)}px Gotham;fill:#FFFFFF;letter-spacing:.06em;paint-order:stroke;stroke:#231F20;stroke-width:${u(5)}px}
        .region .home circle{fill:#BF1E2E;stroke:#FFFFFF;stroke-width:${u(4)}}.region .home text{font:900 ${u(17)}px Gotham;fill:#FFFFFF;letter-spacing:.06em;paint-order:stroke;stroke:#231F20;stroke-width:${u(5)}px}
      </style></defs>
      <rect x="${V[0] - 400}" y="${V[1] - 400}" width="${V[2] + 800}" height="${V[3] + 800}" fill="#2A080C"/>
      ${G.states.map(s => `<path class="stf" d="${s.d}"/>`).join('')}
      ${G.labels.map(l => `<text class="stl" x="${l.xy[0]}" y="${l.xy[1]}">${esc(l.text)}</text>`).join('')}
      ${G.routes.map((r, i) => `<path class="rt" ${A('draw', .5 + i * .18)} pathLength="1" d="${r.d}"/>`).join('')}${cities}
      <g class="home" ${A('fade', .4)}><circle cx="${sx}" cy="${sy}" r="${u(10)}"/><text x="${sx + +u(16)}" y="${sy + +u(30)}">${esc(L.address.city.toUpperCase())}</text></g>
    </svg>`;
  }

  /* ---------------------------------------------------------- demographics */
  // a plain, readable table of the Census figures beside a real aerial: no rings, dots or giant hero numbers
  S.demographics = () => { if (!DEM) return null;
    const R = DEM.rings, town = DEM.town, rows = [['Population', r => int(r.population)], ['Households', r => int(r.households)], ['Average household income', r => '$' + int(r.avgHouseholdIncome)]];
    return { title: 'Area demographics', theme: 'light', logo: 'white', html: `
      ${ly(.3, `<div class="ph pa" ${A('zoom', 0)}>${img(L.pages.demographics.photo, 'Aerial view of the area around the plaza')}</div><div class="scrim"></div>`)}
      ${ly(1, `<div class="txt">${head(['Area', 'demographics'], .2)}
          <p class="lede" ${A('up', .45)}>Census survey estimates for the tracts within ${R.map(r => r.miles).join(', ').replace(/, (\d+)$/, ' and $1')} miles of ${esc(L.address.street)}.</p>
          <table ${A('up', .58)}><thead><tr><th></th>${R.map(r => `<th>${r.miles} miles</th>`).join('')}</tr></thead>
            <tbody>${rows.map(([k, f]) => `<tr><th>${k}</th>${R.map(r => `<td>${f(r)}</td>`).join('')}</tr>`).join('')}</tbody></table>
          <p class="body town" ${A('up', .7)}>In the town of ${esc(town.name.replace(/, CT$/, ''))}, the median household income is <b>$${int(town.medianHouseholdIncome)}</b> and the median age is <b>${town.medianAge}</b>.</p>
          <p class="src" ${A('fade', 1)}>${esc(DEM.source)} ${esc(DEM.method)}</p></div>`)}`,
      idle(el) { return gsap.fromTo($('.pa img', el), { scale: 1 }, { scale: 1.06, duration: 20, ease: 'sine.inOut', yoyo: true, repeat: -1 }); } }; };

  /* -------------------------------------------------------- listing broker */
  S.agent = () => { const b = L.broker, first = b.name.split(' ')[0];
    return { title: 'Listing broker', theme: 'dark', logo: 'white', html: `
      ${ly(.4, `<div class="name" aria-hidden="true">${letters(first.toUpperCase())}</div>`)}
      ${ly(.85, `<div class="who"><img src="${BRAND}${esc(b.photo)}" alt="${esc(b.name)}" decoding="async" draggable="false"></div><div class="fade"></div>`)}
      ${ly(1, `<div class="info">
          <h2 ${A('right', .5)}>${esc(b.name)}</h2>
          <p class="t" ${A('right', .57)}>${esc(b.title)}<i></i><b>${esc(b.role)}</b></p>
          <a class="tel" href="${tel(b.phone)}" ${A('right', .64)}>${esc(b.phone)}</a>
          <div class="row" ${A('right', .71)}><a class="cta" href="${esc(mailto())}">Schedule a tour ${ARROW}</a><a class="mail" href="mailto:${esc(b.email)}">${esc(b.email)}</a></div>
        </div>
        `)}`,
      enter(el, tl) {
        tl.fromTo($$('.name .ch', el), { yPercent: -120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: .05 }, .1)
          .fromTo($('.who', el), { y: 260 }, { y: 0, duration: 1.4, ease: 'expo.out' }, .2);
      } }; };

  /* ---------------------------------------------- thank you + disclaimer */
  S.back = () => { const b = L.broker, o = L.office, j = L.about.people.find(p => p.name !== b.name);
    return { title: 'Thank you', theme: 'red', logo: 'white', html: `
      ${ly(.35, `<div class="ph duo" ${A('fade', 0)}>${img(L.pages.back.photo, '')}</div>`)}
      ${ly(.7, `<h2 class="ty">${L.thanks.title.split(' ').map((w, i) => rise(esc(w), .2 + i * .12)).join('')}</h2>`)}
      ${ly(1, `<div class="thx"><p class="lede" ${A('up', .5)}>${esc(L.thanks.text)}</p>
          <p class="who" ${A('up', .62)}><b>${esc(b.name)}</b><a href="${tel(b.phone)}">${esc(b.phone)}</a><br><a href="mailto:${esc(b.email)}">${esc(b.email)}</a></p>
          <p class="office" ${A('up', .7)}><b>${esc(o.name)}</b>${j ? `${esc(j.name)}, ${esc(j.title)}<br>` : ''}<a href="${tel(o.phone)}">${esc(o.phone)}</a> · <a href="https://${esc(o.web)}" target="_blank" rel="noopener">${esc(o.web)}</a></p></div>
        <div class="disc"><h3 class="sub" ${A('up', .4)}>Disclaimer</h3>${L.disclaimer.map((t, i) => `<p ${A('up', .5 + i * .08)}>${esc(t)}</p>`).join('')}
          <p class="short" ${A('up', .7)}>${esc(L.shortDisclaimer)}</p>
          <h3 class="sub about" ${A('up', .8)}>About SR Commercial Realty</h3><p ${A('up', .86)}>${esc(L.about.text.join(' '))}</p></div>`)}` }; };

  const mailto = () => `mailto:${L.broker.email}?subject=${encodeURIComponent(`Tour request: ${L.address.street}, ${L.address.city}, ${L.address.state}`)}`;

  /* ================================================================ engine */
  let pages = [], cur = -1, target = -1, busy = false, queued = null, idleTw = null;
  const stage = () => $('#stage');
  let scale = 1;
  function fit() {
    if (PHONE) return;
    scale = Math.min(innerWidth / W, innerHeight / H);
    const ox = (innerWidth - W * scale) / 2, oy = (innerHeight - H * scale) / 2, ch = $('#chrome');
    stage().style.transform = `translate(${ox}px, ${oy}px) scale(${scale})`;
    Object.assign(ch.style, { left: ox + 'px', top: oy + 'px', width: W * scale + 'px', height: H * scale + 'px' });
    document.documentElement.style.setProperty('--k', Math.min(1.5, Math.max(.72, scale)).toFixed(3));
  }

  // every spread's entrance is built once, paused, and restarted on each visit (so a half-played entrance can never stick)
  const FROM = { up: { y: 70, opacity: 0 }, down: { y: -70, opacity: 0 }, left: { x: -90, opacity: 0 }, right: { x: 90, opacity: 0 },
    fade: { opacity: 0 }, rise: { yPercent: 110 }, zoom: { scale: 1.14 }, pop: { scale: .7, opacity: 0 },
    wipe: { clipPath: 'inset(0% 100% 0% 0%)' }, wipeup: { clipPath: 'inset(100% 0% 0% 0%)' }, draw: { strokeDashoffset: 1 } };
  const TO = { up: { y: 0, opacity: 1 }, down: { y: 0, opacity: 1 }, left: { x: 0, opacity: 1 }, right: { x: 0, opacity: 1 },
    fade: { opacity: 1 }, rise: { yPercent: 0 }, zoom: { scale: 1 }, pop: { scale: 1, opacity: 1 },
    wipe: { clipPath: 'inset(0% 0% 0% 0%)' }, wipeup: { clipPath: 'inset(0% 0% 0% 0%)' }, draw: { strokeDashoffset: 0 } };
  const DUR = { rise: 1, draw: 1.2, wipe: 1, wipeup: 1, fade: .8, zoom: 2.2 }, EASE = { draw: 'power2.inOut', wipe: 'power3.inOut', wipeup: 'power3.inOut', fade: 'power1.out', zoom: 'power2.out' };
  function build(p) {
    const tl = gsap.timeline({ paused: true });
    $$('[data-in]', p.el).forEach(el => { let k = el.dataset.in;
      if (el instanceof SVGElement && k !== 'draw') k = 'fade';   // SVG parts only fade or draw (transforms on SVG groups land off position)
      if (k === 'draw') el.style.strokeDasharray = '1 1';
      tl.fromTo(el, { ...FROM[k] }, { ...TO[k], duration: DUR[k] || 1, ease: EASE[k] || 'expo.out', immediateRender: true }, +el.dataset.t || 0); });
    if (p.enter) p.enter(p.el, tl);
    tl.progress(1).progress(0);   // record every end state, then park at the start
    return tl;
  }
  function play(i) {
    const p = pages[i];
    if (idleTw) { idleTw.kill(); idleTw = null; }
    if (REDUCED) { p.tl.progress(1); return; }
    p.tl.restart(); idleTw = p.idle ? p.idle(p.el) : null;
  }
  function chrome(i) {
    const p = pages[i];
    document.body.dataset.theme = p.theme; document.body.dataset.logo = p.logo;
    document.documentElement.style.background = document.body.style.background = getComputedStyle(p.el).backgroundColor;
    $('#prev').disabled = i === 0; $('#next').disabled = i === pages.length - 1;
    $('.prog i').style.transform = `scaleX(${(i + 1) / pages.length})`;
    pages.forEach((q, k) => { q.el.setAttribute('aria-hidden', String(k !== i)); q.el.inert = k !== i; });
    history.replaceState(null, '', '#' + p.id);
    document.title = `${p.title} · ${L.address.street}, ${L.address.city}, ${L.address.state} · ${L.status} · SR Commercial Realty`;
  }
  function go(i) {
    if (i < 0 || i >= pages.length) return;
    if (busy) { if (i !== target) queued = i; return; }
    if (i === cur) return;
    const from = pages[cur], to = pages[i];
    target = i; chrome(i);
    if (!from || REDUCED) {
      if (from) { from.el.classList.remove('on'); }
      to.el.classList.add('on'); cur = i; play(i); return;
    }
    busy = true;
    const ux = Math.sign(to.at[0] - from.at[0]), uy = Math.sign(to.at[1] - from.at[1]);
    to.el.classList.add('on'); to.el.style.zIndex = 2; from.el.style.zIndex = 1;
    pages.forEach(q => { if (q !== to && q !== from) q.el.classList.remove('on'); });
    const tl = gsap.timeline({ defaults: { duration: 1.25, ease: 'expo.inOut' }, onComplete() {
      from.el.classList.remove('on'); gsap.set(from.el, { clearProps: 'transform' }); gsap.set($('.dim', from.el), { opacity: 0 });
      $$('.ly', from.el).forEach(n => gsap.set(n, { x: 0, y: 0 }));
      busy = false; if (queued !== null) { const q = queued; queued = null; go(q); }
    } });
    // outgoing: drifts back the way we travel, deeper layers faster, and dims
    tl.to(from.el, { x: -ux * W * .32, y: -uy * H * .32, scale: .94 }, 0).to($('.dim', from.el), { opacity: .75 }, 0);
    $$('.ly', from.el).forEach(n => { const z = +n.dataset.z; tl.to(n, { x: -ux * W * z * .18, y: -uy * H * z * .18 }, 0); });
    // incoming: slides over; each depth layer arrives at its own speed (background counter-moves, foreground overshoots in)
    tl.fromTo(to.el, { x: ux * W, y: uy * H, scale: 1 }, { x: 0, y: 0 }, 0);
    $$('.ly', to.el).forEach(n => { const z = +n.dataset.z; tl.fromTo(n, { x: ux * W * (z - .55) * .55, y: uy * H * (z - .55) * .55 }, { x: 0, y: 0, duration: 1.45 }, 0); });
    to.tl.pause(0);
    tl.add(() => { cur = i; play(i); }, .62);
  }
  const step = d => go((queued ?? target) + d);

  // mouse depth: every layer of the current spread leans by its depth
  let mx = 0, my = 0, ex = 0, ey = 0;
  function tick() {
    if (REDUCED) return;
    ex += (mx - ex) * .06; ey += (my - ey) * .06;
    const p = pages[cur]; if (!p) return;
    $$('.mv', p.el).forEach(n => { const z = +n.parentNode.dataset.z; gsap.set(n, { x: -ex * 22 * z, y: -ey * 12 * z }); });
  }

  // photo viewer
  function viewer() {
    const lb = $('.lb'), im = $('img', lb), cap = $('.cap', lb), G = [...new Set($$('[data-photo]').map(b => b.dataset.photo))], C = L.captions || {};
    let i = 0, last = null;
    const show = k => { i = (k + G.length) % G.length; im.src = `img/${G[i]}.webp`; im.alt = C[G[i]] || `Property photo ${i + 1} of ${G.length}`; cap.textContent = C[G[i]] || ''; };
    const open = (id, btn) => { last = btn; show(Math.max(0, G.indexOf(id))); lb.classList.add('open'); $('.x', lb).focus(); };
    const close = () => { lb.classList.remove('open'); if (last) last.focus({ preventScroll: true }); };
    document.addEventListener('click', e => { const b = e.target.closest('[data-photo]'); if (b) open(b.dataset.photo, b); });
    $('.x', lb).onclick = close; $('.pv', lb).onclick = () => show(i - 1); $('.nx', lb).onclick = () => show(i + 1);
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    let sx = null; lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 45) show(i + (dx < 0 ? 1 : -1)); });
    return { isOpen: () => lb.classList.contains('open'),
      key(e) { if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(i - 1); else if (e.key === 'ArrowRight') show(i + 1); else if (e.key === 'Tab') { e.preventDefault(); const f = $$('button', lb), k = f.indexOf(document.activeElement); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } } };
  }

  // phone: every spread stacked in one scrolling page; each one plays its entrance the first time it scrolls into view
  function phone(LB) {
    pages.forEach(p => p.el.classList.add('on'));
    const of = el => pages.find(q => q.el === el);
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const p = of(e.target); io.unobserve(e.target);
      if (REDUCED) p.tl.progress(1); else p.tl.restart(); }), { rootMargin: '0px 0px -15% 0px' });
    const at = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const p = of(e.target);
      history.replaceState(null, '', '#' + p.id);
      document.title = `${p.title} · ${L.address.street}, ${L.address.city}, ${L.address.state} · ${L.status} · SR Commercial Realty`; }), { rootMargin: '-50% 0px -50% 0px' });
    pages.forEach(p => { io.observe(p.el); at.observe(p.el); });
    const jump = () => { const p = pages.find(q => '#' + q.id === location.hash); if (p) p.el.scrollIntoView(); };
    addEventListener('hashchange', jump); if (location.hash) jump();
    $('.logo').onclick = e => { e.preventDefault(); scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); };
    addEventListener('keydown', e => { if (LB.isOpen()) LB.key(e); });
  }

  // board order and positions: the path turns right, up, right, down, down, left, left, down, right, right, down
  const BOARD = [['cover', 0, 1], ['summary', 1, 1], ['highlights', 1, 0], ['suites', 2, 0], ['details', 2, 1], ['exterior', 2, 2],
    ['interior', 1, 2], ['location', 0, 2], ['region', 0, 3], ['demographics', 1, 3], ['agent', 2, 3], ['back', 2, 4]];

  async function boot() {
    const get = async (u, need) => { try { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok) return r.json(); } catch (e) {} if (need) throw new Error(u); return null; };
    L = await get('listing.json', true);
    [MAP, REG, DEM] = await Promise.all([get('map.json'), get('region.json'), get('demographics.json')]);
    pages = BOARD.map(([id, c, r]) => { const s = S[id] && S[id](); return s ? { ...s, id, at: [c, r] } : null; }).filter(Boolean);
    stage().innerHTML = pages.map(p => `<section class="sp ${p.id} ${p.theme}" id="sp-${p.id}" aria-label="${esc(p.title)}">${p.html}<div class="dim"></div></section>`).join('');
    pages.forEach(p => { p.el = $('#sp-' + p.id); });
    // Gotham Bold and Black draw the plus-minus sign as a "3" (±1,700 would read 31,700): set every ± in Medium
    const tw = document.createTreeWalker(stage(), NodeFilter.SHOW_TEXT), hits = [];
    while (tw.nextNode()) if (tw.currentNode.nodeValue.includes('±') && !(tw.currentNode.parentNode instanceof SVGElement)) hits.push(tw.currentNode);
    hits.forEach(n => { const f = document.createDocumentFragment();
      n.nodeValue.split('±').forEach((t, k) => { if (k) { const s = document.createElement('span'); s.className = 'pm'; s.textContent = '±'; f.append(s); } f.append(t); });
      n.replaceWith(f); });
    $('#tourTop').href = mailto();
    if (PHONE) document.documentElement.classList.add('phone');
    fit(); addEventListener('resize', () => { if (isPhone() !== PHONE) location.reload(); else fit(); });
    await document.fonts.ready;
    pages.forEach(p => { p.tl = build(p); });
    const LB = viewer();
    if (PHONE) return phone(LB);
    $('#next').onclick = () => step(1); $('#prev').onclick = () => step(-1);
    $('.logo').onclick = e => { e.preventDefault(); go(0); };
    addEventListener('keydown', e => {
      if (LB.isOpen()) return LB.key(e);
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.target.closest('a, button'))) { e.preventDefault(); step(1); }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); } else if (e.key === 'End') { e.preventDefault(); go(pages.length - 1); } });
    // one wheel gesture = one page, however long the trackpad keeps scrolling
    let lock = 0; addEventListener('wheel', e => { if (LB.isOpen()) return; const now = performance.now(), d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (now < lock) { lock = Math.max(lock, now + 180); return; } if (Math.abs(d) < 10) return; lock = now + 800; step(d > 0 ? 1 : -1); }, { passive: true });
    let t0 = null; addEventListener('touchstart', e => { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    addEventListener('touchend', e => { if (!t0 || LB.isOpen()) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 45) step((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1); });
    addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
    addEventListener('hashchange', () => { const k = pages.findIndex(p => '#' + p.id === location.hash); if (k >= 0) go(k); });
    addEventListener('beforeprint', () => pages.forEach(p => p.tl.progress(1)));
    addEventListener('afterprint', () => pages.forEach((p, k) => { if (k !== cur) p.tl.pause(0); }));
    go(Math.max(0, pages.findIndex(p => '#' + p.id === location.hash)));
    gsap.ticker.add(tick);
  }
  addEventListener('DOMContentLoaded', () => boot().catch(e => { console.error(e);
    document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;left:24px;top:96px;font:500 16px Gotham,sans-serif;color:#fff">This offering could not load. Please refresh the page.</p>'); }));
})();

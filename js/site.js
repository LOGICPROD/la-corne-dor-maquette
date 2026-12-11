/* La Corne d’Or : script commun à toutes les pages (généré par _build/build_site.py) */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  try { window.__lcFirst = !sessionStorage.getItem('lcdo-seen'); sessionStorage.setItem('lcdo-seen', '1'); } catch (e) { window.__lcFirst = false; }

  /* ---- Menu mobile ---- */
  const burger = $('#burger');
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  $$('#mnav a').forEach(a => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); }));

  /* ---- En-tête : blanc au défilement, masqué en descendant ---- */
  const hdr = $('#hdr'); let lastY = 0;
  const onScroll = y => {
    hdr.classList.toggle('is-scrolled', y > 40);
    lastY = y;
  };
  addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  onScroll(scrollY);

  /* ---- Visionneuse d’images ---- */
  const lbLinks = $$('a[data-lb]');
  if (lbLinks.length) {
    const lb = document.createElement('div');
    lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image agrandie');
    lb.innerHTML = '<button aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><img alt="">';
    document.body.appendChild(lb);
    const img = $('img', lb), btn = $('button', lb); let back = null;
    const close = () => { lb.classList.remove('is-open'); window.__lenis && window.__lenis.start(); back && back.focus(); };
    lbLinks.forEach(a => a.addEventListener('click', e => {
      e.preventDefault(); back = a;
      img.src = a.href; img.alt = ($('img', a) || {}).alt || '';
      lb.classList.add('is-open'); window.__lenis && window.__lenis.stop(); btn.focus();
    }));
    lb.addEventListener('click', e => { if (e.target !== img) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('is-open')) close(); });
  }

  /* ---- Nappe à dessiner : traits de crayon de cire ---- */
  (() => {
    const cv = $('#nappe'), ctx = cv.getContext('2d');
    let W = 0, H = 0, color = '#F07A1A', drawing = false, last = null, touched = false;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const dot = (x, y, c, r) => {
      ctx.fillStyle = c;
      for (let i = 0; i < 7; i++) {
        ctx.globalAlpha = rnd(.18, .62);
        const a = Math.random() * 6.283, d = Math.random() * r;
        ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, rnd(.8, 1.8), rnd(.8, 1.8));
      }
      ctx.globalAlpha = 1;
    };
    const line = (x0, y0, x1, y1, c, r = 3.2) => {
      const n = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
      for (let i = 0; i <= n; i += .8) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, r);
    };
    const scribble = (cx, cy, rx, ry, c, loops) => {
      let px = null, py = null;
      for (let t = 0; t < loops * 6.283; t += .06) {
        const x = cx + Math.cos(t) * rx * (0.75 + 0.25 * Math.sin(t * .37)) + Math.sin(t * 2.3) * 6;
        const y = cy + Math.sin(t) * ry * (0.75 + 0.25 * Math.cos(t * .29)) + Math.cos(t * 1.7) * 4;
        if (px !== null) line(px, py, x, y, c, 1.6);
        px = x; py = y;
      }
    };
    const crayonText = (txt, x, y, size, c, rot) => {
      const off = document.createElement('canvas'), o = off.getContext('2d');
      off.width = W; off.height = H;
      o.translate(x, y); o.rotate(rot);
      o.font = `600 ${size}px "Cabin", sans-serif`;
      o.lineWidth = size * .07; o.strokeStyle = '#000'; o.lineJoin = 'round';
      if (o.letterSpacing !== undefined) o.letterSpacing = size * .12 + 'px';
      o.strokeText(txt, 0, 0);
      const d = o.getImageData(0, 0, W, H).data;
      ctx.fillStyle = c;
      for (let yy = 0; yy < H; yy += 1) for (let xx = 0; xx < W; xx += 1) {
        if (d[(yy * W + xx) * 4 + 3] > 120 && Math.random() < .5) {
          ctx.globalAlpha = rnd(.35, .9); ctx.fillRect(xx + rnd(-.6, .6), yy + rnd(-.6, .6), 1.3, 1.3);
        }
      }
      ctx.globalAlpha = 1;
    };
    const base = () => {
      ctx.clearRect(0, 0, W, H);
      const s = Math.min(1, W / 1100);
      const k = Math.max(.6, s);
      const sy = W < 600 ? H * .32 : H * .62;
      scribble(Math.max(110 * k, W * .1), sy, 90 * k, 40 * k, '#3E9B5B', 6);
      scribble(Math.max(120 * k, W * .11), sy + H * .02, 105 * k, 46 * k, '#C8414F', 4);
      const ts = Math.max(26, 46 * s); ctx.font = `600 ${ts}px "Cabin", sans-serif`; const tw = ctx.measureText('LA CORNE D’OR').width + ts * .12 * 13;
      crayonText('LA CORNE D’OR', W - tw - Math.max(18, W * .03), H * .74, ts, '#F07A1A', -.04);
      [[.05, .34, '#3A5BC7']].filter(() => W > 700).forEach(([fx, fy, c]) => {
        const x = W * fx, y = H * fy, r = 26 * s;
        for (let k = 0; k < 2; k++) { let px = null, py = null;
          for (let t = 0; t <= 6.4; t += .08) { const xx = x + Math.cos(t) * (r + k * 3), yy = y + Math.sin(t) * (r * .92 + k * 3);
            if (px !== null) line(px, py, xx, yy, c, 1.8); px = xx; py = yy; } }
      });
    };
    const size = () => {
      const r = cv.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
      if (w === W && h === H) return;
      W = w; H = h; cv.width = W; cv.height = H; base();
    };
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    /* la nappe s'agrandit quand on s'apprête à dessiner (survol prolongé, clic, choix d'un crayon) */
    const box = cv.closest('.nappe'); let big = false, drawn = false, ht;
    const grow = () => { clearTimeout(ht); if (!big) { big = true; box.classList.add('is-big'); } };
    const shrink = () => { clearTimeout(ht); if (big && !drawn) { big = false; box.classList.remove('is-big'); } };
    box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(ht); ht = setTimeout(grow, 220); } });
    box.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { clearTimeout(ht); ht = setTimeout(shrink, 700); } });
    $$('.crayon').forEach(b => b.addEventListener('click', grow));
    cv.addEventListener('pointerdown', e => { if (!big) { grow(); return; } drawn = true; drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); dot(...last, color, 3.2);
      if (!touched) { touched = true; $('#hint').style.opacity = 0; $('#pen').style.opacity = 0; } });
    cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pos(e); line(...last, ...p, color); last = p; });
    const stop = () => { drawing = false; last = null; };
    cv.addEventListener('pointerup', stop); cv.addEventListener('pointercancel', stop);
    $$('.crayon').forEach(b => b.addEventListener('click', () => {
      $$('.crayon').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
      color = b.dataset.c;
    }));
    $('#clear').addEventListener('click', () => { W = 0; size(); drawn = false; shrink(); });

    /* Démonstration : un crayon dessine un cœur au milieu de la nappe, puis invite à dessiner */
    const pen = $('#pen'), hint = $('#hint');
    const demo = () => {
      if (touched) return;
      const cx = W * .5, cy = H * .49, k = Math.min(W, H * 2.2) / 900 * 5.3;
      const pt = t => [cx + 16 * Math.pow(Math.sin(t), 3) * k, cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k];
      const place = ([x, y]) => { pen.style.transform = `translate(${x}px, ${y - 13}px) rotate(-38deg)`; };
      let t = 0, prev = pt(0); place(prev); pen.style.opacity = 1;
      const step = () => {
        if (touched) return;
        for (let i = 0; i < 4 && t < 6.3; i++) { t += .03; const p = pt(t); line(...prev, ...p, '#E2456B', 2.6); prev = p; }
        place(prev);
        if (t < 6.3) requestAnimationFrame(step);
        else setTimeout(() => {
          pen.style.opacity = 0;
          const hx = Math.min(cx + 19 * k, W - hint.offsetWidth - 16), hy = cy - 15 * k - (hx < cx + 19 * k ? 30 : 0);
          hint.style.transform = `translate(${hx}px, ${hy}px) rotate(-6deg)`; hint.style.opacity = 1;
        }, 250);
      };
      setTimeout(step, 450);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { hint.style.transform = `translate(${W * .5 - 60}px, ${H * .4}px)`; hint.style.opacity = 1; }
    else new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(demo, 300); } }, { threshold: .55 }).observe(box);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(size);
    size();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 200); });
  })();


  /* ---- Sélecteur de couleur : quatre crayons ---- */
    /* trois crayons, trois couleurs pour tout le site */
    const P = {
      vert:      { n: 'Vert percheron',          deep: '#10372B', deep2: '#1A4A3B', ink: '#10241C', mist: '#EEF3EF', muted: '#4D5F57', accent: '#F07A1A' },
      orange:    { n: 'Potiron doré',            deep: '#C4520A', deep2: '#D9661A', ink: '#3A1A06', mist: '#FFF1E4', muted: '#7A5A44', expo: '#3A1A06', band: '#C4520A', don: '#3A1A06', accent: '#E2456B' },
      framboise: { n: 'Framboise écrabouillée',  deep: '#B0284F', deep2: '#C63A62', ink: '#3E0D1C', mist: '#FCEDF2', muted: '#7A4B59', expo: '#B0284F', don: '#3E0D1C', accent: '#F07A1A' },
      violet:    { n: 'Encre de cartable',       deep: '#44207A', deep2: '#572F93', ink: '#220F40', mist: '#F2EEFA', muted: '#5E5276', accent: '#F07A1A' },
    };
    const root = document.documentElement, pens = [...document.querySelectorAll('.pick__pen')], name = document.getElementById('pickName');
    const set = id => {
      const t = P[id] || P.vert;
      const v = { '--deep': t.deep, '--deep-2': t.deep2, '--ink': t.ink, '--mist': t.mist, '--muted': t.muted, '--accent': t.accent, '--expo-bg': t.expo, '--band-bg': t.band, '--don-bg': t.don };
      for (const [k, val] of Object.entries(v)) val ? root.style.setProperty(k, val) : root.style.removeProperty(k);
      pens.forEach(b => b.setAttribute('aria-checked', b.dataset.id === id));
      name.textContent = t.n;
      try { localStorage.setItem('lcdo-crayon', id); } catch (e) {}
    };
    pens.forEach((b, i) => {
      b.addEventListener('click', () => set(b.dataset.id));
      b.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return; e.preventDefault(); const nb = pens[(i + d + pens.length) % pens.length]; nb.focus(); set(nb.dataset.id);
      });
    });
    let saved = null; try { saved = localStorage.getItem('lcdo-crayon'); } catch (e) {}
    set(P[saved] ? saved : 'vert');
    /* petit coucou des crayons une fois le chargement terminé */
    const pick = document.getElementById('pick');
    const hello = document.getElementById('intro') ? 4200 : (window.__lcFirst ? 1500 : 0);
    if (hello) setTimeout(() => pick.classList.add('is-hello'), hello);
    /* sur écran tactile, le message s'ouvre au toucher puis se replie */
    /* sur téléphone, les crayons restent rangés dans un petit onglet ; on le touche pour les sortir */
    const small = matchMedia('(max-width: 760px)');
    const tab = document.createElement('button');
    tab.className = 'pick__tab'; tab.type = 'button';
    tab.setAttribute('aria-label', 'Choisir la couleur du site'); tab.setAttribute('aria-expanded', 'false');
    pick.prepend(tab);
    const drawTab = () => {
      const on = pens.find(b => b.getAttribute('aria-checked') === 'true') || pens[0];
      const c = on.querySelector('rect').getAttribute('fill');
      tab.innerHTML = '<svg viewBox="0 0 64 20" aria-hidden="true"><rect x="0" y="2" width="44" height="16" rx="1" fill="' + c + '"/><rect x="0" y="2" width="44" height="4" fill="#fff" opacity=".25"/><path d="M44 2 L60 10 L44 18 Z" fill="#E9C99A"/><path d="M55 7.5 L60 10 L55 12.5 Z" fill="' + c + '"/></svg>';
    };
    const fold = () => { pick.classList.remove('is-out', 'is-open'); tab.setAttribute('aria-expanded', 'false'); };
    let ft;
    tab.addEventListener('click', () => { pick.classList.add('is-out'); tab.setAttribute('aria-expanded', 'true'); (pens.find(b => b.getAttribute('aria-checked') === 'true') || pens[0]).focus({ preventScroll: true }); });
    pens.forEach(b => b.addEventListener('click', () => { drawTab(); if (small.matches) { clearTimeout(ft); ft = setTimeout(fold, 1300); } }));
    document.addEventListener('pointerdown', e => { if (pick.classList.contains('is-out') && !pick.contains(e.target)) fold(); });
    pick.addEventListener('keydown', e => { if (e.key === 'Escape' && pick.classList.contains('is-out')) { fold(); tab.focus(); } });
    drawTab();
    let t; pick.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; pick.classList.add('is-open'); clearTimeout(t); t = setTimeout(() => { pick.classList.remove('is-open'); document.activeElement && pick.contains(document.activeElement) && document.activeElement.blur(); }, 2600); });

  /* ---- Plan des lieux : carte interactive (Leaflet, chargée à l'approche) ---- */
  const mapEl = $('#lcmap');
  if (mapEl) {
    const carte = $('#carte'), card = $('#carteCard');
    const GEO = {"accueil": [[48.646129, 0.676053], [48.646036, 0.676205], [48.645917, 0.676077], [48.64602, 0.675925]], "foyer": [[48.646211, 0.676112], [48.646296, 0.67623], [48.646284, 0.676276], [48.64601, 0.676702], [48.645893, 0.676538], [48.645976, 0.676391], [48.645883, 0.676323], [48.64587, 0.676343], [48.645748, 0.67622], [48.645769, 0.676084], [48.645826, 0.676038], [48.645879, 0.676067], [48.645986, 0.676231], [48.646066, 0.67634]], "culturel": [[48.645098, 0.675405], [48.645226, 0.675809], [48.645192, 0.675884], [48.645164, 0.67587], [48.645061, 0.675571], [48.64498, 0.675613], [48.645059, 0.675922], [48.645028, 0.675983], [48.644985, 0.675958], [48.644874, 0.675559], [48.644889, 0.675499]], "parcelle": [[48.646201, 0.675741], [48.646566, 0.676571], [48.646221, 0.677179], [48.645284, 0.676479], [48.645113, 0.676282], [48.64488, 0.675925], [48.644789, 0.675726], [48.644801, 0.675461], [48.645247, 0.675267], [48.645425, 0.6757], [48.645808, 0.675498], [48.6459, 0.675771]], "atelier": [[48.645078, 0.676498], [48.645117, 0.676597], [48.644878, 0.676787], [48.644839, 0.676678]], "nature": [[48.645339, 0.676709], [48.645607, 0.676914], [48.645911, 0.677159], [48.646214, 0.677404], [48.646518, 0.677649], [48.646856, 0.677894], [48.647061, 0.678015], [48.647079, 0.67809], [48.64701, 0.678242], [48.646782, 0.678547], [48.646486, 0.678853], [48.64619, 0.679159], [48.645828, 0.679516], [48.645428, 0.679824], [48.645092, 0.680005], [48.64482, 0.680085], [48.64468, 0.680038], [48.64462, 0.679838], [48.644481, 0.67944], [48.644343, 0.679042], [48.644216, 0.678743], [48.644186, 0.678618], [48.644233, 0.678517], [48.644398, 0.678364], [48.644667, 0.678209], [48.6449, 0.678029], [48.645011, 0.677827], [48.645036, 0.677626], [48.644993, 0.677426], [48.644896, 0.677178], [48.644798, 0.676929], [48.644755, 0.676729], [48.644803, 0.676653], [48.645076, 0.676598]], "points": {"parking1": [48.646615, 0.675593], "parking2": [48.645572, 0.676138]}}, PL = [{"id": "foyer", "name": "Foyer de vie et accueil de jour", "short": "Foyer de vie · Accueil de jour", "tag": "35 + 20 adultes accueillis", "c": "#FFB81C", "side": "r", "text": "Le bâtiment central d’hébergement, sur deux étages reliés par une salle commune : chambres individuelles avec salle de bain, salle à manger et salles d’activités.", "img": "https://lacornedor61.fr/wp-content/uploads/2021/03/foyer-de-vie-autre-vue.png?w=700", "alt": "Le bâtiment du foyer de vie"}, {"id": "accueil", "name": "Accueil et secrétariat", "short": "Accueil · Secrétariat", "tag": "02 33 85 00 91", "c": "#F07A1A", "side": "l", "text": "Pour toute question d’ordre général, le secrétariat vous accueille et vous répond au 02 33 85 00 91.", "img": "", "alt": ""}, {"id": "culturel", "name": "Espace culturel", "short": "Espace culturel", "tag": "600 m², depuis 2007", "c": "#E2456B", "side": "r", "text": "Inauguré le 29 septembre 2007 : une salle d’exposition et de spectacles, des salles de médiation et de création artistique.", "img": "https://lacornedor61.fr/wp-content/uploads/2021/03/88273880_1818212574980489_5186719355529854976_o.jpg?w=700", "alt": "La salle d’exposition de l’Espace culturel"}, {"id": "nature", "name": "Espace nature", "short": "Espace nature", "tag": "6 hectares", "c": "#A6DB7E", "side": "c", "text": "Un terrain de 6 hectares, acheté par l’association : d’abord une ferme pédagogique, aujourd’hui un espace nature.", "img": "https://lacornedor61.fr/wp-content/uploads/2021/04/img_5287.jpg?w=700", "alt": "Les espaces extérieurs de La Corne d’Or"}];
    const touch = matchMedia('(pointer: coarse)').matches;
    carte.classList.toggle('is-touch', touch);
    /* le fond « Dessin » prend les couleurs du crayon choisi */
    const duo = () => {
      const cs = getComputedStyle(document.documentElement);
      const rgb = v => { const h = cs.getPropertyValue(v).trim().replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); };
      const b = rgb('--deep'), c = rgb('--mist');
      ['R', 'G', 'B'].forEach((k, i) => document.getElementById('duo' + k).setAttribute('tableValues', [b[i], b[i] + (c[i] - b[i]) * .5, b[i] + (c[i] - b[i]) * .82, c[i], 1].map(x => x.toFixed(3)).join(' ')));
    };
    duo(); new MutationObserver(duo).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });

    const load = (src, css) => new Promise((ok, ko) => {
      const e = document.createElement(css ? 'link' : 'script');
      if (css) { e.rel = 'stylesheet'; e.href = src; } else e.src = src;
      e.onload = ok; e.onerror = ko; document.head.appendChild(e);
    });
    const build = () => {
      const fb = $('.carte__fallback', mapEl); if (fb) fb.remove();
      const map = L.map(mapEl, { zoomControl: false, scrollWheelZoom: false, dragging: !touch, tap: false, zoomSnap: .25, zoomDelta: .5, minZoom: 13, maxZoom: 19 });
      map.attributionControl.setPrefix('');
      mapEl.parentElement.appendChild(map.attributionControl.getContainer());
      const tiles = {
        sat: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 19, attribution: 'Imagerie © Esri' }),
        plan: L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { subdomains: 'abcd', maxZoom: 19, attribution: '© OpenStreetMap, © CARTO' })
      };
      let base = tiles.sat.addTo(map);
      carte.classList.add('is-dessin');
      const deepC = () => getComputedStyle(document.documentElement).getPropertyValue('--deep').trim();
      const parcel = L.polygon(GEO.parcelle, { color: deepC(), weight: 1.5, opacity: .85, dashArray: '3 7', fill: false, interactive: false }).addTo(map);
      const shapes = {}, labels = {}, all = L.featureGroup([parcel]);
      PL.forEach(p => {
        const rings = p.id === 'nature' ? [GEO.nature, GEO.atelier] : [GEO[p.id]];
        const g = L.featureGroup(rings.map(r => L.polygon(r, { color: p.c, weight: 3, fillColor: p.c, fillOpacity: 0, lineJoin: 'round', className: 'cm-draw' })));
        g.addTo(map).on('click', () => select(p.id));
        shapes[p.id] = g; all.addLayer(g);
        const bb = g.getBounds(), mid = bb.getCenter();
        const at = p.side === 'l' ? [mid.lat, bb.getWest()] : p.side === 'r' ? [mid.lat, bb.getEast()] : [mid.lat, mid.lng];
        labels[p.id] = L.marker(at, { keyboard: false, riseOnHover: true, icon: L.divIcon({ className: 'cm-label ' + p.side, iconSize: null, html: `<span style="--c:${p.c}">${p.short}</span>` }) }).addTo(map).on('click', () => select(p.id));
      });
      Object.values(GEO.points).forEach(pt => L.marker(pt, { keyboard: false, interactive: false, icon: L.divIcon({ className: 'cm-park', iconSize: null, html: '<span>P</span>' }) }).addTo(map));
      const home = all.getBounds();
      const wide = () => mapEl.clientWidth > 640;
      const narrow = () => carte.classList.toggle('is-narrow', !wide()); narrow(); addEventListener('resize', narrow);
      const homeView = o => map.flyToBounds(home, Object.assign({ paddingTopLeft: [24, wide() ? 90 : 70], paddingBottomRight: [24, 70] }, o));

      const draw = () => {
        if (carte.classList.contains('is-drawn')) return;
        carte.classList.add('is-drawn');
        $$('.cm-draw', mapEl).forEach((el, i) => {
          if (reduce) return;
          const len = el.getTotalLength();
          el.style.transition = 'none'; el.style.strokeDasharray = len; el.style.strokeDashoffset = len;
          el.getBoundingClientRect();
          el.style.transition = `stroke-dashoffset ${1.5 + (i % 3) * .25}s cubic-bezier(.65,0,.35,1) ${i * .14}s`;
          el.style.strokeDashoffset = 0;
          setTimeout(() => { el.style.strokeDasharray = ''; el.style.strokeDashoffset = ''; el.style.transition = ''; }, 2400 + i * 140);
        });
        setTimeout(() => { if (!cur) Object.values(shapes).forEach(g => g.setStyle({ fillOpacity: .16 })); }, reduce ? 0 : 1200);
      };

      let cur = null;
      const select = id => {
        cur = id;
        PL.forEach(p => {
          const on = p.id === id;
          shapes[p.id].setStyle({ weight: on ? 5 : 3, fillOpacity: on ? .38 : id ? .07 : .16 });
          labels[p.id].getElement().classList.toggle('is-on', on);
          $(`.carte__place[data-place="${p.id}"]`).setAttribute('aria-pressed', on);
        });
        draw();
        if (!id) { card.hidden = true; homeView({ duration: reduce ? 0 : 1.2 }); return; }
        const p = PL.find(x => x.id === id), img = $('img', card), tag = $('.carte__tag', card);
        img.hidden = !p.img; if (p.img) { img.src = p.img; img.alt = p.alt; }
        tag.textContent = p.tag; tag.style.setProperty('--c', p.c);
        $('h3', card).textContent = p.name; $('p', card).textContent = p.text;
        card.hidden = false; card.style.animation = 'none'; card.offsetWidth; card.style.animation = '';
        map.flyToBounds(shapes[id].getBounds(), {
          paddingTopLeft: wide() ? [380, 90] : [24, 70], paddingBottomRight: wide() ? [p.side === 'r' ? 230 : 70, 70] : [24, p.img ? 340 : 240],
          maxZoom: id === 'nature' ? 17.75 : 18.75, duration: reduce ? 0 : 1.3
        });
      };
      $$('.carte__place').forEach(b => b.addEventListener('click', () => select(b.dataset.place === cur ? null : b.dataset.place)));
      $('.carte__all').addEventListener('click', () => select(null));
      $('.carte__close', card).addEventListener('click', () => select(null));
      $$('.carte__zoom button').forEach(b => b.addEventListener('click', () => map.setZoom(map.getZoom() + +b.dataset.z)));
      $$('.carte__modes button').forEach(b => b.addEventListener('click', () => {
        const m = b.dataset.mode, next = m === 'plan' ? tiles.plan : tiles.sat;
        if (next !== base) { map.removeLayer(base); base = next.addTo(map); }
        carte.classList.toggle('is-dessin', m === 'dessin');
        parcel.setStyle({ color: m === 'satellite' ? '#fff' : deepC() });
        $$('.carte__modes button').forEach(x => x.setAttribute('aria-checked', x === b));
      }));
      /* la molette et le glisser au doigt ne s'activent qu'après un premier contact, pour ne pas bloquer le défilement */
      mapEl.addEventListener('pointerdown', () => { carte.classList.add('is-live'); map.scrollWheelZoom.enable(); map.dragging.enable(); mapEl.setAttribute('data-lenis-prevent', ''); });
      mapEl.addEventListener('mouseleave', () => { map.scrollWheelZoom.disable(); mapEl.removeAttribute('data-lenis-prevent'); });
      document.addEventListener('pointerdown', e => { if (touch && !mapEl.contains(e.target)) { carte.classList.remove('is-live'); map.dragging.disable(); } });

      map.setView(home.getCenter(), reduce ? 17 : 14.5);
      const intro = () => { if (reduce) { map.fitBounds(home, { paddingTopLeft: [24, 90], paddingBottomRight: [24, 70] }); draw(); return; } homeView({ duration: 2.4 }); map.once('moveend', draw); };
      new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(intro, 200); } }, { threshold: .45 }).observe(mapEl);
    };
    new IntersectionObserver((es, io) => {
      if (!es[0].isIntersecting) return; io.disconnect();
      Promise.all([load('https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css', true), load('https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js')]).then(build).catch(() => {});
    }, { rootMargin: '700px 0px' }).observe(mapEl);
  }

  if (!window.gsap || reduce) return;
  gsap.registerPlugin(ScrollTrigger);

  /* ---- Défilement fluide ---- */
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: .09 }); window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const t = a.getAttribute('href'); if (t.length > 1 && $(t)) { e.preventDefault(); lenis.scrollTo(t, { offset: -20, duration: 1.6 }); }
    }));
  }

  /* ---- Pages intérieures : ouverture de l’en-tête de page ---- */
  if ($('.phero')) {
    const sw = $$('.phero .sw');
    sw.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    gsap.set('.phero h1 .ln > span', { yPercent: 108 });
    gsap.set('.phero [data-fade], .phero .crumb', { y: 22, opacity: 0 });
    gsap.set('.phero__media', { clipPath: 'circle(0% at 50% 100%)' });
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: .35 });
    tl.to(sw, { strokeDashoffset: 0, duration: 2.2, stagger: .2, ease: 'power3.inOut' }, 0)
      .to('.phero .crumb', { y: 0, opacity: 1, duration: .9 }, .05)
      .to('.phero h1 .ln > span', { yPercent: 0, duration: 1.2, stagger: .09 }, .1)
      .to('.phero__media', { clipPath: 'circle(150% at 50% 100%)', duration: 1.6, ease: 'expo.inOut', onComplete: () => gsap.set('.phero__media', { clearProps: 'clipPath' }) }, .15)
      .to('.phero [data-fade]', { y: 0, opacity: 1, duration: 1, stagger: .1 }, .55);
    gsap.to('.phero .swirl', { yPercent: 16, ease: 'none', scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.phero__media img', { yPercent: 8, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---- Apparitions au défilement ---- */
  $$('[data-rv]').forEach(el => gsap.from(el, { y: 50, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
  $$('[data-rv-group]').forEach(g => gsap.from(g.children, { y: 46, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .06, clearProps: 'transform,opacity', scrollTrigger: { trigger: g, start: 'top 88%', once: true } }));
  $$('.today [data-count]').forEach(el => {
    const end = +el.dataset.count, o = { v: 0 }; el.textContent = '0';
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', onUpdate: () => el.textContent = Math.round(o.v), scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  const bar = $('.tl__bar');
  if (bar) gsap.fromTo(bar, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#tl', start: 'top 70%', end: 'bottom 70%', scrub: .5 } });
  /* ---- Citation : les mots s'allument, la bulle se remplit ---- */
  const cite = $('.cite');
  if (cite) {
    const ws = $$('.w', cite), marks = $$('mark', cite);
    gsap.set(ws, { opacity: .13 }); gsap.set(marks, { backgroundSize: '0% 100%' });
    const tl = gsap.timeline({ scrollTrigger: { trigger: cite, start: 'top 68%', end: 'bottom 80%', scrub: .6 } });
    tl.fromTo('.cite__fill', { yPercent: 100 }, { yPercent: 4, ease: 'none', duration: 1 }, 0)
      .to(ws, { opacity: 1, ease: 'none', duration: .06, stagger: .88 / ws.length }, 0);
    marks.forEach(m => tl.to(m, { backgroundSize: '100% 100%', ease: 'none', duration: .07 }, ws.indexOf($('.w', m)) / ws.length * .88 + .05));
    gsap.from('.cite__q', { scale: .2, rotate: -30, opacity: 0, duration: 1.3, ease: 'back.out(1.7)', stagger: .25, scrollTrigger: { trigger: cite, start: 'top 72%', once: true } });
  }

  /* ---- Chiffres : les ronds apparaissent, les nombres défilent ---- */
  $$('.chif').forEach((c, k) => {
    const st = { trigger: c, start: 'top 84%', once: true };
    gsap.from(c, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', delay: k * .08, scrollTrigger: st });
    gsap.from($$('.chif__dots i', c), { scale: 0, duration: .55, ease: 'back.out(3)', stagger: .035, delay: .3, scrollTrigger: st });
    $$('[data-to]', c).forEach(el => {
      const end = +el.dataset.to, o = { v: 0 }; el.textContent = '0';
      gsap.to(o, { v: end, duration: 2.2, ease: 'power3.out', delay: .3, scrollTrigger: st, onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('fr-FR'); } });
    });
  });

  gsap.from('.next b, .next__arrow', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.next', start: 'top 92%', once: true } });
})();

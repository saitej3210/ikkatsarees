/* Hero v2 behaviour: video/poster, floating product card, colour + occasion rails. Reads window.KR_DATA / KR_CONFIG. */
(() => {
  const D = window.KR_DATA, C = window.KR_CONFIG || {}; if (!D) return;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const money = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lite = reduce || (navigator.connection && navigator.connection.saveData);
  const P = (D.products || []).filter(p => p.published !== false);
  const hero = $('#hero');

  /* 1. real video / poster (falls back to the ikat weave when nothing is set) */
  if (hero) {
    if (C.heroPoster) { $('.hx-poster').style.backgroundImage = `url("${C.heroPoster}")`; hero.classList.add('has-poster'); }
    const src = innerWidth < 700 && C.heroVideoMobile ? C.heroVideoMobile : C.heroVideo;
    const v = $('.hx-video');
    if (src && v && !lite) {
      v.muted = true; v.loop = true; v.playsInline = true; v.src = src;
      v.addEventListener('canplay', () => { hero.classList.remove('has-poster'); hero.classList.add('has-video'); v.play().catch(() => {}); }, { once: true });
      v.addEventListener('error', () => { hero.classList.remove('has-video'); if (C.heroPoster) hero.classList.add('has-poster'); }, { once: true });
      new IntersectionObserver(e => { e[0].isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(hero);
    }
  }

  /* 2. floating product card */
  const card = $('#heroCard');
  if (card) {
    let list = (C.heroProducts || []).map(s => P.find(p => p.slug === s)).filter(Boolean);
    if (!list.length) list = P.filter(p => p.category === 'sarees' && p.featured && p.images && p.images[0]);
    if (!list.length) list = P.filter(p => p.featured && p.images && p.images[0]);
    list = list.slice(0, 4); let i = 0, timer;
    const catName = p => ((D.categories || []).find(c => c.slug === p.category) || {}).name || '';
    const draw = () => {
      const p = list[i]; if (!p) return;
      const off = p.compare_at_price > p.price ? Math.round((1 - p.price / p.compare_at_price) * 100) : 0;
      card.innerHTML = `<a class="hx-card-img" href="product/${esc(p.slug)}" tabindex="-1" aria-hidden="true"><img src="${esc((p.images || [])[0] || '')}" alt="" width="400" height="500"></a>
<div class="hx-card-body"><p class="hx-eyebrow">Featured · ${esc(catName(p))}</p><h3>${esc(p.name)}</h3>
<p class="hx-price">${money(p.price)}${off ? ` <s>${money(p.compare_at_price)}</s><b>${off}% off</b>` : ''}</p>
<a class="hx-card-btn" href="product/${esc(p.slug)}">Shop this piece →</a>
${list.length > 1 ? `<div class="hx-dots">${list.map((_, n) => `<button type="button" data-n="${n}" class="${n === i ? 'on' : ''}" aria-label="Show piece ${n + 1}"></button>`).join('')}</div>` : ''}</div>`;
    };
    const go = n => { i = n; card.classList.add('swap'); setTimeout(() => { draw(); card.classList.remove('swap'); }, 350); };
    const start = () => { clearInterval(timer); if (!lite && list.length > 1) timer = setInterval(() => go((i + 1) % list.length), 6000); };
    if (list.length) {
      draw(); start();
      card.addEventListener('click', e => { const b = e.target.closest('.hx-dots button'); if (b) { go(+b.dataset.n); start(); } });
      card.addEventListener('mouseenter', () => clearInterval(timer)); card.addEventListener('mouseleave', start);
    }
  }

  /* 3. shop by colour (only colours that have products) */
  const COLOURS = [['madder-red', 'Madder Red', '#9b2a2a'], ['indigo', 'Indigo', '#273a6b'], ['teal', 'Teal', '#1f6f6b'], ['magenta', 'Magenta', '#b0236b'], ['mustard-gold', 'Mustard Gold', '#c9962a'], ['bottle-green', 'Bottle Green', '#1f4d36'], ['rust', 'Rust', '#a4491f'], ['plum', 'Plum', '#5b2a4e'], ['charcoal', 'Charcoal', '#3a3a3a'], ['ivory', 'Ivory', '#e9dfc8']];
  const rail = $('#colourRail');
  if (rail) rail.innerHTML = COLOURS.map(([k, n, h]) => [k, n, h, P.filter(p => String(p.colour || '').toLowerCase().includes(n.toLowerCase())).length]).filter(c => c[3])
    .map(([k, n, h, c]) => `<a class="sw" href="shop?colour=${k}"><i style="--c:${h}"></i><span>${n}</span><small>${c} ${c === 1 ? 'piece' : 'pieces'}</small></a>`).join('');

  /* 4. shop by occasion (cover image = first matching product, sarees preferred) */
  const OCC = [['wedding', 'Wedding', 'Bridal & reception'], ['festive', 'Festive', 'Pooja & celebrations'], ['everyday', 'Everyday', 'Light, breathable weaves'], ['work', 'Work & Office', 'Quiet, elegant drapes']];
  const grid = $('#occGrid');
  if (grid) grid.innerHTML = OCC.map(([k, n, sub]) => {
    const m = P.filter(p => (p.tags || []).includes(k)); if (!m.length) return '';
    const cover = m.find(p => p.category === 'sarees' && p.images && p.images[0]) || m.find(p => p.images && p.images[0]);
    return `<a class="occ" href="shop?occasion=${k}">${cover ? `<img src="${esc(cover.images[0])}" alt="" loading="lazy">` : ''}<div><h3>${n}</h3><p>${m.length} pieces · ${sub}</p></div></a>`;
  }).join('');
})();

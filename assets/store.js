/* Krishika Apparels storefront — runs entirely in the browser. Data: /data/products.js, settings: /assets/config.js */
(() => {
  'use strict';
  const D = window.KR_DATA || { categories: [], products: [] };
  const C = window.KR_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked: site still works for this visit */ } }
  };
  const byId = id => D.products.find(p => p.id === Number(id));
  const bySlug = s => D.products.find(p => p.slug === s);
  const catOf = slug => D.categories.find(c => c.slug === slug);
  const badge = p => p.bestseller ? ['Bestseller', ''] : p.trending ? ['Trending', ' trend-badge'] : p.new_arrival ? ['New arrival', ''] : p.featured ? ['Featured', ' trend-badge'] : null;
  const page = document.body.dataset.page;
  const BASE = new URL(document.body.dataset.root || './', document.baseURI);
  const go = path => { location.href = new URL(path, BASE).href; };
  const ROOTP = document.body.dataset.root || '';
  if (ROOTP) { /* pages in sub-folders (product/, category/): make relative links in generated markup point at the site root */
    const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    const fx = h => h.replace(/(href|src)="\.\/"/g, '$1="' + ROOTP + '"').replace(/(href|src)="(?!https?:|\/|#|mailto:|tel:|\.\.\/|data:)/g, '$1="' + ROOTP);
    Object.defineProperty(Element.prototype, 'innerHTML', { ...d, set(v) { d.set.call(this, typeof v === 'string' ? fx(v) : v); } });
  }
  const relPath = () => decodeURIComponent(location.pathname.slice(BASE.pathname.length)).replace(/\/+$/, '').replace(/\.html$/, '');
  const img0 = p => (p.images && p.images[0]) || '';

  /* ---------- state ---------- */
  const cart = { get: () => LS.get('kr_cart', []), set: v => { LS.set('kr_cart', v); counts(); } };
  const wish = { get: () => LS.get('kr_wish', []), set: v => { LS.set('kr_wish', v); counts(); } };
  function cartRows() {
    const rows = []; let subtotal = 0;
    cart.get().forEach(it => {
      const p = byId(it.id); if (!p || p.stock < 1) return;
      const qty = Math.max(1, Math.min(Number(it.qty) || 1, p.stock, 20));
      const line = p.price * qty; subtotal += line;
      rows.push({ p, qty, variant: it.variant || '', line });
    });
    return { rows, subtotal };
  }
  function counts() {
    const n = cartRows().rows.reduce((a, r) => a + r.qty, 0);
    $$('[data-bag-count]').forEach(e => e.textContent = n);
    const w = wish.get().filter(id => byId(id)).length;
    $$('[data-wish-count]').forEach(e => e.textContent = w ? ' (' + w + ')' : '');
    $$('[data-wish-id]').forEach(b => { const on = wish.get().includes(Number(b.dataset.wishId)); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); b.textContent = b.dataset.label ? (on ? '♥ Saved to wishlist' : '♡ Save to wishlist') : (on ? '♥' : '♡'); });
  }
  function toast(msg, type) {
    let box = $('#krToasts'); if (!box) { box = document.createElement('div'); box.id = 'krToasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'kr-toast ' + (type || ''); t.textContent = msg; box.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 3200);
  }
  function addToCart(id, qty, variant) {
    const p = byId(id); if (!p) return;
    if (p.stock < 1) return toast('This item is currently out of stock.', 'error');
    const c = cart.get(); const ex = c.find(i => i.id === p.id && (i.variant || '') === (variant || ''));
    const have = ex ? ex.qty : 0; const want = Math.min(p.stock, have + (qty || 1), 20);
    if (ex) ex.qty = want; else c.push({ id: p.id, qty: want, variant: variant || '' });
    cart.set(c); toast(p.name + ' added to your bag.', 'ok');
  }
  function toggleWish(id) {
    const w = wish.get(); const i = w.indexOf(Number(id));
    if (i >= 0) { w.splice(i, 1); toast('Removed from your wishlist.'); } else { w.push(Number(id)); toast('Added to your wishlist.', 'ok'); }
    wish.set(w); if (page === 'wishlist') renderWishlist();
  }

  /* ---------- shared markup ---------- */
  const placeholder = '<div class="image-placeholder"><span>KRISHIKA</span><small>IKKAT · HANDLOOM</small></div>';
  function card(p) {
    const b = badge(p), img = img0(p);
    const needsVariant = p.variants && p.variants.length;
    return `<article class="product-card"><a class="product-image" href="product/${esc(p.slug)}">${img ? `<img src="${esc(img)}" alt="${esc(p.image_alt || p.name)}" loading="lazy" width="800" height="1000">` : placeholder}${b ? `<span class="product-badge${b[1]}">${b[0]}</span>` : ''}</a><div class="product-meta"><p class="product-category">${esc((catOf(p.category) || {}).name || '')}</p><h3><a href="product/${esc(p.slug)}">${esc(p.name)}</a></h3><p class="price">${money(p.price)} ${p.compare_at_price ? `<del>${money(p.compare_at_price)}</del>` : ''}</p><div class="card-actions">${p.stock ? (needsVariant ? `<a class="btn primary" href="product/${esc(p.slug)}">Choose size</a>` : `<button class="btn primary" type="button" data-add="${p.id}">Add to bag</button>`) : `<button class="btn primary" type="button" disabled>Sold out</button>`}<button class="btn icon-btn" type="button" data-wish-id="${p.id}" aria-label="Save ${esc(p.name)} to wishlist" aria-pressed="false">♡</button></div></div></article>`;
  }
  const homeProd = (p, label) => { const img = img0(p); return `<a class="prod" href="product/${esc(p.slug)}"><div class="img rvi">${img ? `<img src="${esc(img)}" alt="${esc(p.image_alt || p.name)}" loading="lazy">` : '<div class="ph" data-k="p1"></div>'}${label ? `<span class="product-badge">${label}</span>` : ''}</div><h4>${esc(p.name)}</h4><p>${money(p.price)}</p></a>`; };
  const empty = (h, t, btn) => `<div class="empty-state"><h2>${h}</h2><p>${t}</p>${btn || '<a class="btn primary" href="shop">Explore the collection</a>'}</div>`;
  const nl2br = s => esc(s).replace(/\n/g, '<br>');
  const setMeta = (title, desc) => { document.title = title; const m = $('meta[name=description]'); if (m && desc) m.content = desc; };

  /* ---------- forms (Netlify Forms via fetch) ---------- */
  const onNetlify = () => !/\.github\.io$/.test(location.hostname) && !C.formEndpoint;
  async function submitForm(name, fields) {
    if (C.formEndpoint) {
      const body = { form_name: name, ...fields }; if (C.formAccessKey) { body.access_key = C.formAccessKey; body.subject = 'Krishika Apparels — ' + name; }
      const r = await fetch(C.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error('Form failed: ' + r.status); return;
    }
    if (!onNetlify()) throw new Error('no-form-backend');
    const body = new URLSearchParams({ 'form-name': name, ...fields });
    const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() });
    if (!r.ok) throw new Error('Form failed: ' + r.status);
  }
  function wireForm(form, onDone) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (form.querySelector('[name=bot-field]')?.value) return;
      const btn = form.querySelector('button[type=submit],button:not([type])'); const old = btn && btn.textContent;
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      try {
        const fd = Object.fromEntries(new FormData(form).entries()); delete fd['bot-field'];
        await submitForm(form.dataset.krForm, fd); onDone(form, fd);
      } catch (err) { toast('Sorry, that did not go through. Please try again or contact us.', 'error'); }
      if (btn) { btn.disabled = false; btn.textContent = old; }
    });
  }

  /* ---------- pages ---------- */
  function fillHome() {
    const set = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };
    set('#track', D.categories.map(c => `<a class="cat" href="category/${esc(c.slug)}"><div class="img rvi">${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy">` : '<div class="ph" data-k="cat1"></div>'}</div><h3>${esc(c.name)}</h3></a>`).join(''));
    const P = D.products;
    const best = P.filter(p => p.bestseller); const bl = (best.length ? best : P.filter(p => p.featured)).slice(0, 8);
    set('[data-fill=best]', bl.map(p => homeProd(p)).join('') || '<div class="empty-home"><p>Our curated collection is being prepared.</p><a href="shop">Explore the shop →</a></div>');
    const nw = P.filter(p => p.new_arrival).slice(0, 8); set('[data-fill=new]', (nw.length ? nw : P.slice(-8)).map(p => homeProd(p, 'Newly added')).join(''));
    const tr = P.filter(p => p.trending).slice(0, 8); set('[data-fill=trending]', (tr.length ? tr : P.filter(p => p.featured)).slice(0, 8).map(p => homeProd(p, 'Trending')).join(''));
    const pref = LS.get('kr_prefcats', []); let fy = pref.length ? P.filter(p => pref.includes(p.category) && !p.new_arrival).slice(0, 8) : [];
    if (!fy.length) fy = P.filter(p => p.featured).slice(0, 8);
    set('[data-fill=foryou]', fy.map(p => homeProd(p)).join(''));
  }

  function renderShop() {
    const parts = relPath().split('/'); const q = new URLSearchParams(location.search);
    const pathCat = parts[0] === 'category' ? (parts[1] || '') : '';
    const term = (q.get('q') || '').trim(), cat = pathCat || q.get('category') || '', sort = q.get('sort') || 'featured', avail = q.get('availability') || '';
    const minS = q.get('min') || '', maxS = q.get('max') || '';
    const colour = (q.get('colour') || '').trim().toLowerCase(), occasion = (q.get('occasion') || '').trim().toLowerCase();
    const cobj = catOf(cat);
    const head = $('#shopHead'); const nice = s => esc(s.replace(/-/g, ' ')); const filterHead = !cobj && (colour || occasion) ? `<p class="eyebrow">${colour ? 'SHOP BY COLOUR' : 'SHOP BY OCCASION'}</p><h1 style="text-transform:capitalize">${nice(colour || occasion)}</h1><p><a href="shop">← All products</a></p>` : ''; if (head) head.innerHTML = filterHead ? filterHead : cobj ? `<p class="eyebrow">COLLECTION</p><h1>${esc(cobj.name)}</h1><p>${esc(cobj.description || '')}</p>` : '<p class="eyebrow">THE COLLECTION</p><h1>Discover your <em>heirloom.</em></h1><p>Handpicked Indian ethnic wear, rooted in craft and made for the way you live.</p>';
    setMeta((cobj ? cobj.name : 'Shop All') + ' — Krishika Apparels', cobj ? cobj.description : 'Shop Pochampally ikat sarees, kurtis, dress materials and more from Krishika Apparels.');
    const f = $('#shopFilters');
    f.innerHTML = `<input name="q" value="${esc(term)}" placeholder="Search sarees, kurtis, SKU…" aria-label="Search"><select name="category" aria-label="Category"><option value="">All categories</option>${D.categories.map(c => `<option value="${esc(c.slug)}" ${c.slug === cat ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select><input type="number" name="min" min="0" step="100" value="${esc(minS)}" placeholder="Min ₹" aria-label="Minimum price"><input type="number" name="max" min="0" step="100" value="${esc(maxS)}" placeholder="Max ₹" aria-label="Maximum price"><select name="availability" aria-label="Availability"><option value="">All stock</option><option value="in-stock" ${avail ? 'selected' : ''}>In stock</option></select><select name="sort" aria-label="Sort">${[['featured', 'Featured'], ['newest', 'Newest'], ['trending', 'Trending'], ['price-low', 'Price: low to high'], ['price-high', 'Price: high to low']].map(o => `<option value="${o[0]}" ${sort === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select><button class="btn primary">Apply</button>`;
    if (colour) f.insertAdjacentHTML('beforeend', `<input type="hidden" name="colour" value="${esc(colour)}">`); if (occasion) f.insertAdjacentHTML('beforeend', `<input type="hidden" name="occasion" value="${esc(occasion)}">`);
    f.addEventListener('submit', e => { e.preventDefault(); const fd = new FormData(f); const u = new URLSearchParams(); for (const [k, v] of fd) if (String(v).trim()) u.set(k, String(v).trim()); const c = u.get('category'); if (c) u.delete('category'); go((c ? 'category/' + encodeURIComponent(c) : 'shop') + (u.toString() ? '?' + u : '')); });
    let list = D.products.filter(p => p.published !== false);
    if (term) { const t = term.toLowerCase(); list = list.filter(p => [p.name, p.description, p.sku, (catOf(p.category) || {}).name].join(' ').toLowerCase().includes(t)); }
    if (cat) list = list.filter(p => p.category === cat);
    if (colour) list = list.filter(p => String(p.colour || '').toLowerCase().includes(colour.replace(/-/g, ' ')));
    if (occasion) list = list.filter(p => (p.tags || []).includes(occasion));
    const mn = parseFloat(minS), mx = parseFloat(maxS); let warn = '';
    if (minS && (isNaN(mn) || mn < 0) || maxS && (isNaN(mx) || mx < 0)) warn = 'Please enter valid non-negative prices for filtering.';
    else { if (!isNaN(mn)) list = list.filter(p => p.price >= mn); if (!isNaN(mx)) list = list.filter(p => p.price <= mx); if (!isNaN(mn) && !isNaN(mx) && mn > mx) warn = 'Minimum price is higher than maximum price; please adjust the range.'; }
    if (avail === 'in-stock') list = list.filter(p => p.stock > 0);
    const fl = p => (p.featured ? 1 : 0);
    if (sort === 'price-low') list.sort((a, b) => a.price - b.price); else if (sort === 'price-high') list.sort((a, b) => b.price - a.price);
    else if (sort === 'newest') list.sort((a, b) => (b.new_arrival ? 1 : 0) - (a.new_arrival ? 1 : 0) || b.id - a.id);
    else if (sort === 'trending') list.sort((a, b) => (b.trending ? 1 : 0) - (a.trending ? 1 : 0) || b.id - a.id);
    else list.sort((a, b) => fl(b) - fl(a) || b.id - a.id);
    $('#shopCount').textContent = (warn ? warn + ' ' : '') + list.length + (list.length === 1 ? ' piece' : ' pieces');
    $('#shopGrid').innerHTML = list.length ? list.map(card).join('') : empty('No pieces found just yet.', 'Try a different search or browse all collections.', '<a class="btn primary" href="shop">View all products</a>');
  }

  function renderProduct() {
    const rp = relPath().split('/'); const slug = rp[0] === 'product' ? (rp[1] || '') : '';
    const p = bySlug(slug); const root = $('#productRoot');
    if (!p) { setMeta('Product not found — Krishika Apparels'); root.innerHTML = empty('We could not find that piece.', 'It may have been removed or sold out.'); return; }
    const pref = LS.get('kr_prefcats', []); if (!pref.includes(p.category)) LS.set('kr_prefcats', [...pref, p.category].slice(-5));
    const cat = catOf(p.category) || { name: '' };
    setMeta(p.name + ' — Krishika Apparels', p.short_description);
    const imgs = (p.images || []).map(src => `<figure><img src="${esc(src)}" alt="${esc(p.image_alt || p.name)}" width="800" height="1000"></figure>`).join('') || `<div class="image-placeholder tall"><span>KRISHIKA</span><small>IKKAT · HANDLOOM</small></div>`;
    const vopts = p.variants && p.variants.length ? `<label>Size <select id="pVariant" required><option value="">Select size</option>${p.variants.map(v => `<option>${esc(v)}</option>`).join('')}</select></label>` : '';
    const stockLine = p.stock ? `<span class="stock-dot"></span> In stock${p.stock <= 5 ? ' · only ' + p.stock + ' left' : ''}` : 'Currently sold out';
    const revs = (p.reviews || []);
    const rhtml = revs.length ? revs.map(r => `<article class="review"><p class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</p><h3>${esc(r.title)}</h3><p>${esc(r.body)}</p><small>${esc(r.name)}${r.date ? ' · ' + esc(r.date) : ''}</small></article>`).join('') : '<p>Be the first to share your thoughts on this piece.</p>';
    const rel = D.products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
    root.innerHTML = `<div class="crumb"><a href="./">Home</a> / <a href="shop">Shop</a> / <a href="category/${esc(p.category)}">${esc(cat.name)}</a> / ${esc(p.name)}</div>
<div class="product-detail product-detail-immersive"><div class="detail-gallery">${imgs}</div><div class="detail-copy"><p class="eyebrow">${esc(cat.name)} · ${esc(p.sku)}</p><h1>${esc(p.name)}</h1><p class="detail-price">${money(p.price)} ${p.compare_at_price ? `<del>${money(p.compare_at_price)}</del>` : ''}</p><p>${esc(p.short_description)}</p><div class="stock-line">${stockLine}</div>
<form class="buy-form" id="buyForm">${vopts}<label>Quantity <input type="number" id="pQty" min="1" max="${Math.max(1, Math.min(p.stock, 20))}" value="1"></label><button class="btn primary wide" ${p.stock ? '' : 'disabled'}>${p.stock ? 'Add to bag' : 'Sold out'}</button></form>
<div class="detail-notes"><details open><summary>Product details</summary><p>${nl2br(p.description || p.short_description)}</p>${p.material ? `<p><b>Material:</b> ${esc(p.material)}</p>` : ''}</details><details><summary>Care instructions</summary><p>${esc(p.care_instructions || 'Please follow the care label supplied with your garment. For delicate handloom pieces, professional gentle cleaning is recommended.')}</p></details><details><summary>Shipping &amp; returns</summary><p>Shipping timelines and return eligibility are confirmed by our team. <a href="policies">Read store policies.</a></p></details></div>
<button class="btn outline" type="button" data-wish-id="${p.id}" data-label="1" aria-pressed="false">♡ Save to wishlist</button></div></div>
<section class="review-section"><h2>Customer notes</h2>${rhtml}<form class="form-card" id="reviewForm" data-kr-form="review"><h3>Write a review</h3><p class="honey" aria-hidden="true"><label>Do not fill <input name="bot-field" tabindex="-1" autocomplete="off"></label></p><input type="hidden" name="product" value="${esc(p.name)} (${esc(p.sku)})"><label>Your name <input name="name" required maxlength="80"></label><label>Rating <select name="rating"><option value="5">5 — Excellent</option><option value="4">4 — Very good</option><option value="3">3 — Good</option><option value="2">2 — Fair</option><option value="1">1 — Poor</option></select></label><label>Title <input name="title" maxlength="140"></label><label>Your review <textarea name="body" required></textarea></label><button class="btn primary" type="submit">Submit review</button><p class="fine-print">Reviews are checked by our team before they appear.</p></form></section>
${rel.length ? `<section class="review-section"><h2>You may also like</h2><div class="product-grid">${rel.map(card).join('')}</div></section>` : ''}`;
    $('#buyForm').addEventListener('submit', e => {
      e.preventDefault(); const v = $('#pVariant'); if (v && !v.value) { v.focus(); return toast('Please choose a size.', 'error'); }
      addToCart(p.id, Math.max(1, parseInt($('#pQty').value, 10) || 1), v ? v.value : ''); go('cart');
    });
    wireForm($('#reviewForm'), f => { f.reset(); toast('Thank you — your review will appear after moderation.', 'ok'); });
    try { $('head').insertAdjacentHTML('beforeend', '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, description: p.short_description, image: (p.images || []).map(i => new URL(i, BASE).href), offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.price, availability: p.stock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: location.href } }).replace(/</g, '\\u003c') + '</script>'); } catch (e) { /* optional */ }
    initLightbox();
  }

  function initLightbox() {
    const lb = $('#imageLightbox'); if (!lb) return; const big = $('img', lb);
    const imgs = $$('.detail-gallery img'); let i = 0;
    const show = n => { i = (n + imgs.length) % imgs.length; big.src = imgs[i].currentSrc || imgs[i].src; big.alt = imgs[i].alt; };
    const open = n => { show(n); lb.hidden = false; document.body.classList.add('lightbox-open'); $('.lightbox-close', lb).focus(); };
    const close = () => { lb.hidden = true; document.body.classList.remove('lightbox-open'); };
    imgs.forEach((im, n) => { im.style.cursor = 'zoom-in'; im.addEventListener('click', () => open(n)); });
    $('.lightbox-close', lb).onclick = close; $('.lightbox-prev', lb).onclick = () => show(i - 1); $('.lightbox-next', lb).onclick = () => show(i + 1);
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  }

  function renderCart() {
    const root = $('#cartRoot'); const { rows, subtotal } = cartRows();
    if (!rows.length) { root.innerHTML = empty('Your bag is waiting for a story.', 'Discover handpicked pieces from our collections.', '<a class="btn primary" href="shop">Explore the collection</a>'); return; }
    root.innerHTML = `<div class="cart-layout"><div class="cart-list">${rows.map((r, i) => `<article class="cart-row"><a class="cart-thumb" href="product/${esc(r.p.slug)}">${img0(r.p) ? `<img src="${esc(img0(r.p))}" alt="${esc(r.p.name)}">` : '<span>K.</span>'}</a><div class="cart-info"><h3><a href="product/${esc(r.p.slug)}">${esc(r.p.name)}</a></h3><p>${esc(r.p.sku)}${r.variant ? ' · Size ' + esc(r.variant) : ''}</p><b>${money(r.p.price)}</b><div class="cart-controls"><label>Qty <input type="number" min="1" max="${Math.min(r.p.stock, 20)}" value="${r.qty}" data-qty="${r.p.id}" data-var="${esc(r.variant)}"></label><button class="text-button" type="button" data-remove="${r.p.id}" data-var="${esc(r.variant)}">Remove</button></div></div><strong>${money(r.line)}</strong></article>`).join('')}</div><aside class="summary-card"><h2>Order summary</h2><div><span>Subtotal</span><b>${money(subtotal)}</b></div><div><span>Shipping</span><span>${C.shippingFlat == null ? 'Confirmed by our team' : money(C.shippingFlat)}</span></div><p class="fine-print">Final shipping charges and delivery timelines will be confirmed before dispatch.</p><div class="summary-total"><span>Total</span><b>${money(subtotal + (C.shippingFlat || 0))}</b></div><a class="btn primary wide" href="checkout">Continue to checkout</a><a class="back-link" href="shop">← Continue shopping</a></aside></div>`;
  }
  document.addEventListener('change', e => {
    const q = e.target.closest('[data-qty]'); if (!q) return;
    const c = cart.get(); const it = c.find(i => i.id === Number(q.dataset.qty) && (i.variant || '') === q.dataset.var);
    if (it) { it.qty = Math.max(1, parseInt(q.value, 10) || 1); cart.set(c); renderCart(); }
  });

  function couponCalc(code, subtotal) {
    if (!code) return null; const c = (C.coupons || []).find(x => x.active !== false && x.code.toLowerCase() === code.trim().toLowerCase());
    if (!c || subtotal < (c.min || 0)) return null;
    const amt = Math.min(subtotal, Math.round((subtotal * (c.percent || 0) / 100 + (c.amount || 0)) * 100) / 100);
    return { code: c.code, discount: amt };
  }
  function renderCheckout() {
    const root = $('#checkoutRoot'); const { rows, subtotal } = cartRows();
    if (!rows.length) { root.innerHTML = empty('Your bag is empty.', 'Add a piece to your bag before checking out.'); return; }
    const cp = couponCalc(LS.get('kr_coupon', ''), subtotal); const disc = cp ? cp.discount : 0; const ship = C.shippingFlat || 0; const total = Math.max(0, subtotal - disc) + ship;
    const a = LS.get('kr_addr', {}); const v = k => esc(a[k] || '');
    root.innerHTML = `<div class="checkout-layout"><form class="form-card checkout-form" id="orderForm" data-kr-form="order"><p class="honey" aria-hidden="true"><label>Do not fill <input name="bot-field" tabindex="-1" autocomplete="off"></label></p><h2>Contact</h2><div class="form-grid"><label>Full name *<input name="full_name" required autocomplete="name" value="${v('full_name')}"></label><label>Email *<input type="email" name="email" required autocomplete="email" value="${v('email')}"></label><label>Phone *<input name="phone" required inputmode="tel" autocomplete="tel" value="${v('phone')}"></label><label>Country *<select name="country">${['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'Other'].map(c => `<option ${a.country === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label><label class="full">Address line 1 *<input name="address_line1" required autocomplete="address-line1" value="${v('address_line1')}"></label><label class="full">Address line 2<input name="address_line2" autocomplete="address-line2" value="${v('address_line2')}"></label><label>City *<input name="city" required autocomplete="address-level2" value="${v('city')}"></label><label>State / Region *<input name="state_region" required autocomplete="address-level1" value="${v('state_region')}"></label><label>Postal code *<input name="postal_code" required autocomplete="postal-code" value="${v('postal_code')}"></label></div><label class="save-address"><input type="checkbox" id="saveAddr" checked> Remember this address on this device</label><h2>Payment method</h2><label class="radio-row"><input type="radio" name="payment_method" value="cod" checked> Cash on delivery <small>Availability depends on serviceable pin code.</small></label><label class="radio-row"><input type="radio" name="payment_method" value="manual"> UPI / bank transfer <small>Our team will contact you with payment details.</small></label><label class="radio-row disabled-option"><input type="radio" disabled> Card / online payment <small>Coming soon.</small></label><label>Order note (optional)<textarea name="customer_note" rows="3"></textarea></label><p class="fine-print">Placing this order sends it to our team. No online payment is taken on this website. We will confirm your order, shipping and payment by phone or email.</p><button class="btn primary wide" type="submit">Place order</button></form>
<aside class="summary-card"><h2>Your bag</h2>${rows.map(r => `<div class="summary-product"><span>${r.qty} × ${esc(r.p.name)}${r.variant ? ' (' + esc(r.variant) + ')' : ''}</span><b>${money(r.line)}</b></div>`).join('')}<form class="coupon-form" id="couponForm"><label>Coupon code<input name="coupon_code" placeholder="Enter code" value="${cp ? esc(cp.code) : ''}"></label><button class="btn outline" type="submit">Apply coupon</button></form><div class="summary-total"><span>Subtotal</span><b>${money(subtotal)}</b></div>${disc ? `<div class="summary-product"><span>Coupon discount</span><b>− ${money(disc)}</b></div>` : ''}${ship ? `<div class="summary-product"><span>Shipping</span><b>${money(ship)}</b></div>` : ''}<div class="summary-total"><span>Total</span><b>${money(total)}</b></div><p class="fine-print">${C.shippingFlat == null ? 'Shipping and any international duties are confirmed separately by our team.' : 'International duties, if any, are confirmed separately.'}</p></aside></div>`;
    $('#couponForm').addEventListener('submit', e => {
      e.preventDefault(); const code = new FormData(e.target).get('coupon_code').trim(); const r = couponCalc(code, subtotal);
      if (r) { LS.set('kr_coupon', r.code); toast('Coupon ' + r.code + ' applied.', 'ok'); } else { LS.set('kr_coupon', ''); toast('That coupon is invalid, expired, or your bag does not meet its minimum.', 'error'); }
      renderCheckout();
    });
    const form = $('#orderForm');
    form.addEventListener('submit', async e => {
      e.preventDefault(); if (form.querySelector('[name=bot-field]').value) return;
      const fd = Object.fromEntries(new FormData(form).entries()); delete fd['bot-field'];
      const req = ['full_name', 'email', 'phone', 'address_line1', 'city', 'state_region', 'postal_code', 'country'];
      if (req.some(k => !String(fd[k] || '').trim())) return toast('Please complete all required delivery fields.', 'error');
      const btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Placing order…';
      const num = 'KR' + Array.from(crypto.getRandomValues(new Uint8Array(8)), b => '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ'[b % 34]).join('');
      const items = rows.map(r => ({ sku: r.p.sku, name: r.p.name, variant: r.variant, qty: r.qty, unit_price: r.p.price, line_total: r.line }));
      const order = { order_number: num, created: new Date().toISOString(), ...fd, items, subtotal, discount: disc, coupon: cp ? cp.code : '', shipping: ship, total, status: 'Received', payment_status: 'Unpaid' };
      try {
        await submitForm('order', { order_number: num, ...fd, coupon: order.coupon, subtotal, discount: disc, shipping: ship, total, items: items.map(i => `${i.qty} x ${i.name}${i.variant ? ' [' + i.variant + ']' : ''} (${i.sku}) @ ${i.unit_price} = ${i.line_total}`).join('\n'), items_json: JSON.stringify(items) });
      } catch (err) {
        if (C.whatsapp) {
          const lines = items.map(i => `${i.qty} x ${i.name}${i.variant ? ' [' + i.variant + ']' : ''} (${i.sku}) = ${money(i.line_total)}`).join('\n');
          const txt = `New order ${num}\n${lines}\nTotal: ${money(total)}${order.coupon ? ' (coupon ' + order.coupon + ')' : ''}\nPayment: ${fd.payment_method}\n${fd.full_name}, ${fd.phone}\n${fd.address_line1} ${fd.address_line2 || ''}, ${fd.city}, ${fd.state_region} ${fd.postal_code}, ${fd.country}\n${fd.email}${fd.customer_note ? '\nNote: ' + fd.customer_note : ''}`;
          window.open('https://wa.me/' + String(C.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(txt), '_blank');
          order.status = 'Sent via WhatsApp — please send the message to confirm'; order.wa_link = 'https://wa.me/' + String(C.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(txt);
        } else { btn.disabled = false; btn.textContent = 'Place order'; return toast('Orders cannot be sent right now. Please contact us directly.', 'error'); }
      }
      const orders = LS.get('kr_orders', []); orders.unshift(order); LS.set('kr_orders', orders.slice(0, 30));
      if ($('#saveAddr').checked) LS.set('kr_addr', Object.fromEntries(req.concat(['address_line2']).map(k => [k, fd[k] || ''])));
      cart.set([]); LS.set('kr_coupon', ''); go('order?id=' + num);
    });
  }

  function renderOrder() {
    const root = $('#orderRoot'); const id = (new URLSearchParams(location.search).get('id') || '').trim().toUpperCase();
    const o = LS.get('kr_orders', []).find(x => x.order_number === id);
    if (!o) {
      setMeta('Find your order — Krishika Apparels');
      root.innerHTML = `<div class="page-heading compact"><p class="eyebrow">ORDER STATUS</p><h1>Find your <em>order.</em></h1><p>${id ? 'We could not find order ' + esc(id) + ' on this device. ' : ''}Orders you place are shown here on the device you used. For anything else, contact customer care with your order number.</p></div><form class="form-card narrow" id="lookupForm"><label>Order number<input name="id" required placeholder="KRXXXXXXXX" value="${esc(id)}"></label><button class="btn primary" type="submit">Find order</button><p><a href="support">Contact customer care</a></p></form>`;
      $('#lookupForm').addEventListener('submit', e => { e.preventDefault(); go('order?id=' + encodeURIComponent(new FormData(e.target).get('id').trim())); });
      return;
    }
    setMeta('Order ' + o.order_number + ' — Krishika Apparels');
    root.innerHTML = `<div class="page-heading"><p class="eyebrow">ORDER RECEIVED</p><h1>Thank you for choosing <em>Krishika.</em></h1><p>Your order reference is <strong>${esc(o.order_number)}</strong>. Save this number for support or return requests.</p></div><div class="order-card"><div class="order-status"><span>Order status</span><b>${esc(o.status)}</b><span>Payment</span><b>${o.payment_method === 'cod' ? 'Cash on delivery' : 'UPI / bank transfer — team will contact you'}</b></div><h2>Items</h2>${o.items.map(i => `<div class="summary-product"><span>${i.qty} × ${esc(i.name)}${i.variant ? ' (' + esc(i.variant) + ')' : ''}</span><b>${money(i.line_total)}</b></div>`).join('')}${o.discount ? `<div class="summary-product"><span>Coupon ${esc(o.coupon)}</span><b>− ${money(o.discount)}</b></div>` : ''}<div class="summary-total"><span>Total</span><b>${money(o.total)}</b></div><h2>Delivery address</h2><p>${esc(o.full_name)}<br>${esc(o.address_line1)} ${esc(o.address_line2 || '')}<br>${esc(o.city)}, ${esc(o.state_region)} ${esc(o.postal_code)}<br>${esc(o.country)}<br>${esc(o.phone)} · ${esc(o.email)}</p><p class="fine-print">Our team will confirm shipping and delivery details with you. Status shown here is the status when you placed the order.</p>${o.wa_link ? `<p><a class="btn primary" href="${esc(o.wa_link)}" target="_blank" rel="noopener">Send order on WhatsApp</a></p>` : ''}<a class="btn outline" href="shop">Continue shopping</a></div>`;
  }

  function renderWishlist() {
    const items = wish.get().map(byId).filter(Boolean);
    $('#wishGrid').innerHTML = items.length ? items.map(p => card(p)).join('') : empty('Your wishlist is a blank canvas.', 'Tap the heart on pieces you love and they will be saved here on this device.', '<a class="btn primary" href="shop">Browse the collection</a>');
    counts();
  }

  function renderAccount() {
    const orders = LS.get('kr_orders', []); const a = LS.get('kr_addr', null);
    $('#accountRoot').innerHTML = `<section class="account-section"><h2>Order history</h2>${orders.length ? orders.map(o => `<a class="account-order" href="order?id=${esc(o.order_number)}"><span><b>${esc(o.order_number)}</b><small>${new Date(o.created).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} · ${esc(o.status)}</small></span><strong>${money(o.total)}</strong></a>`).join('') : '<p>You have no orders yet on this device.</p><a class="btn primary" href="shop">Explore collections</a>'}</section><section class="account-section"><h2>Saved address</h2>${a ? `<p>${esc(a.full_name)}<br>${esc(a.address_line1)} ${esc(a.address_line2 || '')}<br>${esc(a.city)}, ${esc(a.state_region)} ${esc(a.postal_code)}<br>${esc(a.country)} · ${esc(a.phone)}</p><button class="btn outline" type="button" id="forgetAddr">Remove saved address</button>` : '<p>No address saved. You can save one at checkout.</p>'}</section><section class="account-section"><h2>Saved pieces</h2><a class="btn outline" href="wishlist">Open wishlist</a></section><section class="account-section"><h2>About this page</h2><p class="fine-print">No sign-in is needed. Your bag, wishlist, saved address and recent orders are stored only in this browser.</p></section>`;
    const f = $('#forgetAddr'); if (f) f.onclick = () => { LS.set('kr_addr', null); renderAccount(); toast('Saved address removed.'); };
  }

  function wireStaticForms() {
    $$('form[data-kr-form]').forEach(f => {
      if (f.id === 'orderForm' || f.id === 'reviewForm' || f.dataset.wired) return; f.dataset.wired = '1';
      wireForm(f, (form, fd) => {
        const msg = form.dataset.krForm === 'newsletter' ? 'Thank you — you are on the Krishika list.' : form.dataset.krForm === 'returns' ? 'Request submitted. Our team will review it and get back to you.' : 'Message sent. Our team will reply soon.';
        form.reset(); const m = $('#joinMsg'); if (m && form.id === 'joinForm') m.textContent = msg; toast(msg, 'ok');
      });
    });
  }

  /* ---------- global click handling ---------- */
  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add]'); if (add) { e.preventDefault(); addToCart(add.dataset.add, 1); return; }
    const w = e.target.closest('[data-wish-id]'); if (w) { e.preventDefault(); toggleWish(w.dataset.wishId); return; }
    const rm = e.target.closest('[data-remove]'); if (rm) { const c = cart.get().filter(i => !(i.id === Number(rm.dataset.remove) && (i.variant || '') === rm.dataset.var)); cart.set(c); renderCart(); }
  });

  /* ---------- floating WhatsApp ---------- */
  if (C.whatsapp && page !== 'home') { const a = document.createElement('a'); a.className = 'kr-wa'; a.href = 'https://wa.me/' + String(C.whatsapp).replace(/\D/g, ''); a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Chat on WhatsApp'); a.textContent = 'WhatsApp'; document.body.appendChild(a); }

  /* ---------- boot ---------- */
  const R = { home: fillHome, shop: renderShop, product: renderProduct, cart: renderCart, checkout: renderCheckout, order: renderOrder, wishlist: renderWishlist, account: renderAccount };
  try { if (R[page]) R[page](); } catch (err) { console.error(err); }
  counts(); wireStaticForms();
  addEventListener('pageshow', counts);
})();

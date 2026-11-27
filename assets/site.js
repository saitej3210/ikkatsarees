(() => {
  // ---- Optional real photos: put files in /assets and list them here (see assets/README.md). ----
  // Any key left out is painted procedurally, so nothing ever 404s.
  const ASSETS = {
    // hero1: 'assets/hero1.jpg', hero2: 'assets/hero2.jpg', hero3: 'assets/hero3.jpg', hero4: 'assets/hero4.jpg',
    // cat1: 'assets/cat-sarees.jpg', p1: 'assets/p1.jpg', weave: 'assets/weaving.jpg', ig1: 'assets/ig1.jpg'
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');
  let loader = $('#loader'); const nav = $('#nav'), hero = $('#hero');
  // Intro is shown once per browser session (see inline gate in home.html). If hidden, drop it so nothing waits on it.
  if (loader && getComputedStyle(loader).display === 'none') { loader.remove(); loader = null; }
  // Skippable at any time: button, Escape, or tapping the intro. Never blocks scrolling or navigation.
  const skipIntro = () => { if (!loader) return; const l = loader; loader = null; l.classList.add('is-skipping'); setTimeout(() => l.remove(), 380); };
  if (loader) { loader.querySelector('.loader-skip')?.addEventListener('click', e => { e.stopPropagation(); skipIntro(); }); loader.addEventListener('click', skipIntro); addEventListener('keydown', e => { if (e.key === 'Escape') skipIntro(); }); }

  // ---- Navigation ----
  const menuToggle = $('#menuToggle'), mainNav = $('#mainNav'), more = $('.more'), moreBtn = $('#moreBtn');
  const closeMenu = () => { mainNav.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false'); };
  menuToggle.addEventListener('click', () => { const o = !mainNav.classList.contains('open'); mainNav.classList.toggle('open', o); menuToggle.setAttribute('aria-expanded', String(o)); });
  moreBtn.addEventListener('click', () => { const o = !more.classList.contains('open'); more.classList.toggle('open', o); moreBtn.setAttribute('aria-expanded', String(o)); });
  $$('#mainNav a').forEach(a => a.addEventListener('click', closeMenu));
  const track = $('#track');
  $$('[data-go]').forEach(a => a.addEventListener('click', e => {   // Sarees/Kurtis/... jump to that collection card
    e.preventDefault(); $('#collection').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    const card = track.children[+a.dataset.go];
    setTimeout(() => { track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' }); card.classList.add('flash'); setTimeout(() => card.classList.remove('flash'), 1800); }, 700);
  }));
  const setSolid = () => { nav.classList.toggle('solid', scrollY > 40); hero.style.setProperty('--sy', Math.min(1, scrollY / innerHeight).toFixed(3)); };
  addEventListener('scroll', setSolid, { passive: true }); setSolid();
  const arrows = () => { const o = track.scrollWidth > track.clientWidth + 4; $('#prev').hidden = $('#next').hidden = !o; };
  $('#prev').onclick = () => track.scrollBy({ left: -track.clientWidth * .8, behavior: 'smooth' });
  $('#next').onclick = () => track.scrollBy({ left: track.clientWidth * .8, behavior: 'smooth' });
  addEventListener('resize', arrows); arrows();
  // Newsletter form posts to Django on the integrated storefront; no demo interception.
  const joinForm = $('#joinForm'); if (joinForm && joinForm.dataset.demo === 'true') joinForm.addEventListener('submit', e => { e.preventDefault(); });

  // ---- Procedural imagery (stand-ins until real photography is added) ----
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rng = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const PAL = [['#651b2a','#a92f3c','#d6b56f','#ead6a4'],['#183b2b','#2b7050','#c7a55d','#e8d4a1'],['#172c4b','#315f8c','#c7a96d','#e7d4a3'],['#62452d','#9d6d39','#d8b86d','#f0dfad'],['#3e2944','#79476b','#c7a45f','#e9d6a2']];
  function ikkat(seed, w, h) {
    const c = mk(w, h), x = c.getContext('2d'), p = PAL[seed % PAL.length], cell = Math.max(20, Math.round(w / 11));
    x.fillStyle = p[0]; x.fillRect(0, 0, w, h);
    for (let y = -cell; y < h + cell; y += cell) for (let X = -cell; X < w + cell; X += cell) {
      const xx = X + ((Math.floor(y / cell) + seed) % 2) * cell / 2;
      x.globalAlpha = .88; x.fillStyle = p[(Math.floor(X / cell) + Math.floor(y / cell) + seed + 8) % 3 + 1];
      x.beginPath(); x.moveTo(xx + cell / 2, y + 2); x.lineTo(xx + cell - 2, y + cell / 2); x.lineTo(xx + cell / 2, y + cell - 2); x.lineTo(xx + 2, y + cell / 2); x.closePath(); x.fill();
      x.globalAlpha = .5; x.strokeStyle = p[0]; x.lineWidth = Math.max(1, cell * .045); x.stroke();
    }
    x.globalAlpha = 1;
    for (let X = 0; X < w; X += 3) { x.fillStyle = X % 6 ? 'rgba(0,0,0,.08)' : 'rgba(255,238,192,.13)'; x.fillRect(X, 0, 1, h); }
    x.fillStyle = p[2]; x.fillRect(0, 0, w, 9); x.fillRect(0, h - 9, w, 9);
    return c;
  }
  // Painterly stand-ins for photography: a rim-lit figure draped in ikkat, in warm heritage settings.
  const FC = [['#7a1424','#b32a38','#5a0b18','#e0b25a'],['#0f3b2b','#1f7a52','#0a261b','#e0b25a'],['#9a6a12','#d6a028','#6e4708','#8a1c2a'],['#172c4b','#2f6aa8','#0c1a31','#e0b25a'],['#3e2944','#8a4a7a','#25172b','#e0b25a']];
  const patCache = {};
  function figure(w, h, o) {
    const f = mk(w, h), x = f.getContext('2d'), S = h / 900 * (o.s || 1), ci = o.c || 0, c = FC[ci];
    const pat = patCache[ci] ||= ikkat(ci, 700, 500);
    x.translate(o.cx, h + 30 * S); x.scale(S, S); x.lineCap = 'round';
    const lg = (a, b, d, e, st) => { const g = x.createLinearGradient(a, b, d, e); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
    const cloth = (p, g) => { x.fillStyle = g; x.fill(p); x.save(); x.clip(p); x.globalAlpha = .5; x.drawImage(pat, -320, -460, 1300, 520); x.restore(); };
    const skin = lg(-80, -700, 60, -400, ['#cf935f', '#94603a', '#4d2a16']);
    const body = new Path2D('M-90 -400C-270 -330 -340 -120 -260 0L640 0C600 -150 330 -260 130 -415Z');
    cloth(body, lg(-300, -300, 640, 0, [c[0], c[1], c[2]]));
    x.save(); x.clip(body);
    for (let i = 0; i < 16; i++) { x.strokeStyle = i % 2 ? 'rgba(0,0,0,.3)' : 'rgba(255,200,150,.16)'; x.lineWidth = 10 + (i % 4) * 8; x.beginPath(); x.moveTo(-100 + i * 14, -400 + i * 4); x.bezierCurveTo(-200 + i * 40, -250, -260 + i * 70, -120, -240 + i * 58, 0); x.stroke(); }
    x.restore();
    x.fillStyle = skin; x.fill(new Path2D('M-82 -575L100 -580L72 -395L-60 -392Z'));
    x.fillStyle = lg(-80, -580, 90, -480, [c[2], c[0]]); x.fill(new Path2D('M-84 -577L102 -582L96 -490C40 -470 -40 -470 -76 -492Z'));
    x.strokeStyle = c[3]; x.lineWidth = 5; x.beginPath(); x.moveTo(-76, -492); x.quadraticCurveTo(10, -462, 96, -490); x.stroke();
    const pal = new Path2D('M-72 -588C-10 -520 60 -470 170 -440C450 -390 900 -330 1500 -240L1500 -40C900 -140 450 -190 150 -250C20 -290 -50 -380 -108 -470Z');
    cloth(pal, lg(0, -500, 900, -100, [c[1], c[0], c[2]]));
    x.save(); x.clip(pal);
    for (let i = 0; i < 14; i++) { x.strokeStyle = i % 2 ? 'rgba(0,0,0,.26)' : 'rgba(255,205,160,.18)'; x.lineWidth = 8 + (i % 3) * 9; x.beginPath(); x.moveTo(-60 + i * 12, -560 + i * 8); x.bezierCurveTo(300, -460 + i * 12, 800, -380 + i * 16, 1500, -250 + i * 14); x.stroke(); }
    x.restore();
    x.strokeStyle = c[3]; x.lineWidth = 11; x.beginPath(); x.moveTo(150, -250); x.bezierCurveTo(450, -190, 900, -140, 1500, -40); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.moveTo(150, -270); x.bezierCurveTo(450, -210, 900, -160, 1500, -60); x.stroke();
    x.strokeStyle = skin; x.lineWidth = 46; x.beginPath(); x.moveTo(-72, -555); x.bezierCurveTo(-130, -480, -175, -400, -200, -330); x.stroke();
    x.lineWidth = 36; x.beginPath(); x.moveTo(-200, -330); x.bezierCurveTo(-218, -250, -226, -150, -216, -70); x.stroke();
    x.fillStyle = skin; x.beginPath(); x.ellipse(-214, -52, 24, 30, .1, 0, 7); x.fill();
    x.fillStyle = lg(0, -590, 0, -520, [c[0], c[2]]); x.beginPath(); x.ellipse(-78, -560, 36, 44, .3, 0, 7); x.fill();
    x.strokeStyle = '#e8b95a'; x.lineWidth = 5; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(-218, -100 + i * 9, 22, 6, 0, 0, 7); x.stroke(); }
    x.fillStyle = skin; x.fill(new Path2D('M-18 -630L34 -630L40 -570L-30 -575Z'));
    x.fillStyle = '#150a06'; x.fill(new Path2D('M14 -775C75 -778 96 -720 74 -650C64 -618 44 -598 24 -604L28 -700Z')); x.beginPath(); x.arc(84, -712, 36, 0, 7); x.fill();
    x.fillStyle = lg(-70, -740, 40, -620, ['#d9a06c', '#9a643c', '#55301a']);
    x.fill(new Path2D('M12 -775C-35 -772 -58 -744 -58 -716L-70 -692L-58 -686L-61 -672L-53 -662L-48 -640C-30 -612 10 -606 30 -614L44 -700Z'));
    x.fillStyle = '#150a06'; x.fill(new Path2D('M12 -778C-40 -776 -62 -746 -60 -716C-30 -740 0 -748 36 -738Z'));
    x.strokeStyle = '#2a140a'; x.lineWidth = 3; x.beginPath(); x.moveTo(-50, -712); x.quadraticCurveTo(-40, -718, -28, -712); x.stroke(); x.beginPath(); x.moveTo(-54, -726); x.lineTo(-26, -728); x.stroke();
    x.strokeStyle = '#8a1c2a'; x.lineWidth = 4; x.beginPath(); x.moveTo(-60, -671); x.lineTo(-50, -668); x.stroke();
    x.fillStyle = '#b5142c'; x.beginPath(); x.arc(-56, -738, 3.5, 0, 7); x.fill();
    x.fillStyle = '#f4ecd8'; for (let i = 0; i < 11; i++) { const a = -2.2 + i * .38; x.beginPath(); x.arc(84 + Math.cos(a) * 42, -712 + Math.sin(a) * 42, 6.5, 0, 7); x.fill(); }
    x.fillStyle = '#e8b95a'; x.beginPath(); x.arc(-4, -652, 7, 0, 7); x.fill(); x.beginPath(); x.arc(-4, -632, 5, 0, 7); x.fill();
    x.strokeStyle = '#e8b95a'; x.lineWidth = 5; x.beginPath(); x.moveTo(-26, -600); x.quadraticCurveTo(8, -548, 46, -598); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(-30, -592); x.quadraticCurveTo(10, -520, 50, -590); x.stroke();
    x.fillStyle = '#e8b95a'; x.beginPath(); x.arc(10, -528, 8, 0, 7); x.fill();
    // warm key light from the left, falling into shadow on the right
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
    x.fillStyle = lg(o.cx - 260 * S, 0, o.cx + 420 * S, 0, ['rgba(255,196,120,.5)', 'rgba(0,0,0,0)', 'rgba(8,3,1,.5)']); x.fillRect(0, 0, w, h);
    x.fillStyle = lg(0, h * .3, 0, h, ['rgba(0,0,0,0)', 'rgba(0,0,0,.4)']); x.fillRect(0, 0, w, h);
    return f;
  }
  function scene(type, w = 1400, h = 800) {
    const c = mk(w, h), x = c.getContext('2d'), R = rng(type.length * 31 + 7);
    const bg = { temple: ['#1c2417', '#3d2510', '#120a05'], loom: ['#22130a', '#34200d', '#0a0503'], silk: ['#4a1219', '#240b0d', '#0d0505'], dusk: ['#4a2438', '#e58c3c', '#2a130a'] }[type];
    let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, bg[0]); g.addColorStop(.55, bg[1]); g.addColorStop(1, bg[2]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const glow = (cx, cy, r, col) => { const q = x.createRadialGradient(cx, cy, 0, cx, cy, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(cx - r, cy - r, r * 2, r * 2); };
    if (type === 'temple') {
      glow(w * .42, h * .42, h * .95, 'rgba(255,170,80,.5)');
      x.filter = 'blur(5px)';
      for (const [px, pw] of [[.02, .1], [.52, .06], [.9, .08]]) { const gx = x.createLinearGradient(w * px, 0, w * (px + pw), 0); gx.addColorStop(0, '#2a170a'); gx.addColorStop(.4, '#9a6232'); gx.addColorStop(1, '#2a170a'); x.fillStyle = gx; x.fillRect(w * px, 0, w * pw, h); x.fillRect(w * px - 14, h * .05, w * pw + 28, 30); }
      x.filter = 'blur(1.5px)';
      for (const gx0 of [.24, .3, .6]) for (let t = 0; t < 1; t += .018) { const gx = w * gx0 + Math.sin(t * 7 + gx0 * 9) * 9, gy = h * (.04 + t * .6); x.fillStyle = (t * 55 | 0) % 3 ? '#f0a020' : (t * 55 | 0) % 3 === 0 ? '#e0600f' : '#f8d060'; x.beginPath(); x.arc(gx, gy, 10, 0, 7); x.fill(); }
      x.filter = 'none';
      x.drawImage(figure(w, h, { cx: w * .34, s: 1, c: 0 }), 0, 0);
    }
    if (type === 'dusk') {
      glow(w * .72, h * .5, h * .8, 'rgba(255,205,120,.8)');
      x.fillStyle = '#1a0b06'; for (let i = 0; i < 7; i++) { const bw = w * (.26 - i * .03), by = h * (.88 - i * .08); x.fillRect(w * .72 - bw / 2, by - h * .08, bw, h * .08 + 2); } x.fillRect(w * .72 - 6, h * .2, 12, h * .1);
      x.fillRect(0, h * .88, w, h * .12);
      x.drawImage(figure(w, h, { cx: w * .3, s: .92, c: 0 }), 0, 0);
    }
    if (type === 'loom') {
      glow(w * .6, h * .3, h * .9, 'rgba(255,170,80,.35)');
      const vx = w * .7, vy = h * .1;
      for (let i = 0; i < 260; i++) { const bx = -w * .1 + w * 1.2 * i / 260; x.strokeStyle = `rgba(255,${200 + R() * 40 | 0},140,${.12 + R() * .4})`; x.lineWidth = .8 + R(); x.beginPath(); x.moveTo(bx, h); x.lineTo(vx + (bx - vx) * .16, vy + (h - vy) * .16); x.stroke(); }
      for (const ry of [.2, .38]) { const rg = x.createLinearGradient(0, h * ry - 8, 0, h * ry + 8); rg.addColorStop(0, '#3a2210'); rg.addColorStop(.4, '#e0a858'); rg.addColorStop(1, '#2a160a'); x.fillStyle = rg; x.fillRect(0, h * ry - 8, w, 16); }
      const cl = mk(w, h), cx = cl.getContext('2d'); cx.drawImage(ikkat(0, 800, 500), 0, h * .55, w, h * .5);
      cx.globalCompositeOperation = 'destination-in'; const fm = cx.createLinearGradient(0, h * .56, 0, h * .86); fm.addColorStop(0, 'rgba(0,0,0,0)'); fm.addColorStop(1, 'rgba(0,0,0,1)'); cx.fillStyle = fm; cx.fillRect(0, 0, w, h);
      x.drawImage(cl, 0, 0);
    }
    if (type === 'silk') {
      glow(w * .55, h * .4, h, 'rgba(230,80,70,.35)'); x.filter = 'blur(5px)';
      for (let i = 0; i < 14; i++) { const y = h * (.05 + i * .075), L = 80 + R() * 70, path = () => { x.beginPath(); x.moveTo(-60, y); x.bezierCurveTo(w * .3, y - 230, w * .6, y + 240, w + 60, y - 70); x.stroke(); };
        x.strokeStyle = '#5c0e1c'; x.lineWidth = L; path(); x.strokeStyle = '#b8283a'; x.lineWidth = L * .62; path(); x.strokeStyle = 'rgba(255,215,175,.5)'; x.lineWidth = L * .1; x.translate(0, -L * .16); path(); x.translate(0, L * .16); }
      x.filter = 'none'; x.globalAlpha = .28; x.globalCompositeOperation = 'overlay'; x.drawImage(ikkat(0, 800, 500), 0, 0, w, h); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    }
    for (let i = 0; i < 40; i++) glow(R() * w, R() * h, 18 + R() * 55, `rgba(255,${150 + R() * 70 | 0},60,${.04 + R() * .12})`);
    return c;
  }
  const painted = {}, SRC = {};
  function paint(k) {
    const S = { hero1: 'temple', hero2: 'loom', hero3: 'silk', hero4: 'dusk', weave: 'loom' };
    if (S[k]) return scene(S[k]);
    const seed = { cat1: 0, cat2: 3, cat3: 1, cat4: 4, p1: 3, p2: 1, p3: 0, p4: 4 }[k] ?? (parseInt(k.slice(2), 10) || 0) % 5;
    const w = 420, h = k.startsWith('ig') ? 420 : 600, c = mk(w, h), x = c.getContext('2d');
    const B = [['#efdfc0', '#b98f5f'], ['#e0cd90', '#8c7a3a'], ['#ecd0ae', '#b87e5a'], ['#cfd9e0', '#7f93a8'], ['#e6d2dc', '#a785a0']][seed];
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, B[0]); g.addColorStop(1, B[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.filter = 'blur(14px)'; x.fillStyle = 'rgba(80,45,20,.28)'; x.fillRect(w * .78, 0, w * .16, h); x.fillRect(w * .02, 0, w * .08, h); x.filter = 'none';
    const vn = parseInt(k.replace(/\D/g, ''), 10) || 0; x.drawImage(figure(w, h, { cx: w * (.3 + (vn * 7 % 5) * .05), s: .92 + (vn * 3 % 4) * .08, c: seed }), 0, 0);
    return c;
  }
  // film grain tile (replaces the repeating-gradient that caused moiré)
  const gn = mk(120, 120), gx = gn.getContext('2d'), gd = gx.createImageData(120, 120);
  for (let i = 0; i < gd.data.length; i += 4) { const v = Math.random() * 255; gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = v; gd.data[i + 3] = 255; }
  gx.putImageData(gd, 0, 0); $('.grain').style.backgroundImage = `url(${gn.toDataURL()})`;
  $$('.ph[data-k]').forEach(el => { const k = el.dataset.k; SRC[k] = ASSETS[k] || (painted[k] ||= paint(k).toDataURL('image/jpeg', .88)); el.style.backgroundImage = `url(${SRC[k]})`; });

  // ---- Hero scenes (01–04), thumbnails, vertical index ----
  const HERO = [['The Art of', 'Pochampally'], ['Threads of', 'Heritage'], ['Poetry in', 'Motion'], ['Wear the', 'Tradition']];
  const layers = $$('.hb'), idx = $$('.hero-index button'), thumbs = $$('.th'), t1 = $('#t1'), t2 = $('#t2');
  let cur = 0, timer, heroVisible = true;
  const fillThumbs = () => { const o = [0, 1, 2, 3].filter(i => i !== cur); thumbs.forEach((t, j) => { t.dataset.s = o[j]; t.style.backgroundImage = `url(${SRC['hero' + (o[j] + 1)]})`; }); };
  function show(n) {
    if (n === cur) return; cur = n;
    layers.forEach((l, i) => l.classList.toggle('on', i === n)); idx.forEach((b, i) => b.parentElement.classList.toggle('on', i === n));
    const swap = () => { t1.textContent = HERO[n][0]; t2.textContent = HERO[n][1]; };
    if (window.gsap && !reduce) gsap.timeline().to([t1, t2], { yPercent: 115, duration: .45, ease: 'power3.in', stagger: .05, onComplete: swap }).fromTo([t1, t2], { yPercent: 115 }, { yPercent: 0, duration: .95, ease: 'power4.out', stagger: .1 }); else swap();
    fillThumbs(); restart();
  }
  const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => heroVisible && show((cur + 1) % 4), 6500); };
  idx.forEach(b => b.addEventListener('click', () => show(+b.dataset.s))); thumbs.forEach(b => b.addEventListener('click', () => show(+b.dataset.s)));
  fillThumbs(); restart();

  // ---- Three.js: flowing ikkat silk across the lower hero ----
  const canvas = $('#gl'), pointer = { x: 0, y: 0, sx: 0, sy: 0 }; let scrollP = 0, renderFrame = null;
  try {
    if (!canvas || !window.THREE) throw new Error('Three.js unavailable');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    const scene3 = new THREE.Scene(), cam = new THREE.PerspectiveCamera(37, 1, .1, 60); cam.position.set(0, 0, 7.8);
    const tex = new THREE.CanvasTexture(ikkat(0, 1200, 1200)); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2.4, 1.4); tex.encoding = THREE.sRGBEncoding;
    const geo = new THREE.PlaneGeometry(16, 8, 110, 70), base = geo.attributes.position.array.slice(), pos = geo.attributes.position;
    const silk = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, roughness: .36, metalness: .08, clearcoat: .35, clearcoatRoughness: .4, side: THREE.DoubleSide }));
    silk.position.set(2.4, -2.1, -.4); silk.rotation.set(-.95, -.12, .16); scene3.add(silk);
    scene3.add(new THREE.HemisphereLight(0xf0d9a8, 0x1a0f08, 1.4));
    const key = new THREE.DirectionalLight(0xffd79a, 2.2); key.position.set(-4, 4, 5); scene3.add(key);
    const rim = new THREE.PointLight(0xe3bd7a, 2.4, 22); rim.position.set(4, -1, 3); scene3.add(rim);
    const resize = () => { const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    addEventListener('resize', resize, { passive: true }); resize();
    renderFrame = time => {
      const t = reduce ? 0 : time * .00055;
      for (let i = 0; i < pos.count; i++) { const X = base[i * 3], Y = base[i * 3 + 1];
        pos.array[i * 3 + 2] = Math.sin(X * .8 + t * 1.5 + Y * .3) * .42 + Math.sin(Y * 1.2 - t * .9 + X * .35) * .26 + Math.sin(X * 2.3 + t * 1.2) * .06; }
      pos.needsUpdate = true; geo.computeVertexNormals();
      cam.position.set(pointer.sx * .6, -pointer.sy * .4 - scrollP * .3, 7.8 - scrollP * 1.1); cam.lookAt(0, -.4, 0);
      silk.rotation.z = .16 + scrollP * .2 + pointer.sx * .05; renderer.render(scene3, cam);
    };
  } catch (err) {
    console.warn('3D silk fallback:', err.message);
    if (canvas) canvas.style.background = 'linear-gradient(180deg,transparent 40%,rgba(120,22,36,.55))';
  }
  // single animation loop: pointer parallax + silk, paused when hero is off-screen
  new IntersectionObserver(e => { heroVisible = e[0].isIntersecting; }, { threshold: 0 }).observe(hero);
  addEventListener('pointermove', e => { pointer.x = e.clientX / innerWidth - .5; pointer.y = e.clientY / innerHeight - .5; }, { passive: true });
  (function loop(time) {
    requestAnimationFrame(loop); if (!heroVisible) return;
    pointer.sx += (pointer.x - pointer.sx) * .04; pointer.sy += (pointer.y - pointer.sy) * .04;
    if (!reduce) { hero.style.setProperty('--mx', pointer.sx.toFixed(3)); hero.style.setProperty('--my', pointer.sy.toFixed(3)); }
    scrollP = Math.min(1, scrollY / innerHeight); if (renderFrame) renderFrame(time);
  })(0);

  // ---- Reveals (IntersectionObserver, no GSAP needed) ----
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const t = e.target; [t, ...$$('.rv,.rvi', t)].forEach(n => n.classList.add('in')); setTimeout(() => [t, ...$$('.rv,.rvi', t)].forEach(n => n.style.transitionDelay = ''), 2200); io.unobserve(t); }), { threshold: .12, rootMargin: '0px 0px -6% 0px' }) : null;
  // IntersectionObserver ignores fully clip-pathed nodes, so observe the card (or the node itself) instead of the clipped image.
  const seen = new Set();
  $$('.rv,.rvi').forEach(el => {
    const card = el.closest('.cat,.prod,.ig,.trust>div') || el;
    if (!io) return el.classList.add('in');
    el.style.transitionDelay = [...card.parentElement.children].indexOf(card) * 110 + 'ms';
    if (!seen.has(card)) { seen.add(card); io.observe(card); }
  });

  // ---- GSAP: loader exit + hero entrance + story parallax ----
  const hideLoader = () => { const l = loader; if (!l) return; loader = null; l.style.opacity = '0'; setTimeout(() => l.remove(), 900); };
  const init = () => {
    if (window.gsap && !reduce) {
      gsap.registerPlugin(window.ScrollTrigger);
      // Real page load drives the exit; a brief minimum (~1.5s from navigation start) lets the brand reveal finish instead of flashing.
      const l = loader, wait = l ? Math.max(.2, (1500 - performance.now()) / 1000) : 0;
      const tl = gsap.timeline({ delay: wait });
      if (l) tl.to('.loader-mark', { y: -12, opacity: 0, duration: .45, ease: 'power2.in' }).to('.loader-name,.loader-line,.loader-tag,.loader-ikkat,.loader-skip,.loader-threads', { opacity: 0, duration: .3 }, '<')
        .to(l, { yPercent: -100, duration: .95, ease: 'power4.inOut', onComplete: () => { l.remove(); if (loader === l) loader = null; } }, '-=.05');
      tl.from('.tl>span', { yPercent: 115, duration: 1.2, stagger: .14, ease: 'power4.out' }, l ? '-=.4' : 0)
        .from('.tag,.btn-gold,.hero-side>*,.watch,.hero-index li', { opacity: 0, y: 18, duration: .8, stagger: .07, ease: 'power3.out' }, '-=.8')
        .from('#nav>*', { opacity: 0, y: -12, duration: .7, stagger: .08 }, '-=1.1');
      gsap.to('.hero-copy', { yPercent: -14, opacity: .1, ease: 'none', scrollTrigger: { trigger: hero, start: '15% top', end: 'bottom top', scrub: true } });
      gsap.fromTo('.story-bg', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '#story', start: 'top bottom', end: 'bottom top', scrub: true } });
    } else setTimeout(hideLoader, 500);
  };
  addEventListener('load', init, { once: true }); if (document.readyState === 'complete') init();
  setTimeout(() => loader && loader.isConnected && hideLoader(), 4500);   // failsafe if a CDN is slow
})();

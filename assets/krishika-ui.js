/* Krishika shared UI behaviour (storefront + Admin Studio). Progressive enhancement only:
   every feature is optional, nothing here changes forms, URLs or data. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ready = fn => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn, { once: true }) : fn();

  ready(() => {
    /* Sticky header shadow */
    const header = document.querySelector('.shop-header');
    if (header) {
      const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
      addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }

    /* Scroll reveal — only elements that start below the fold are hidden, so there is no flash or layout shift. */
    if (!reduce && 'IntersectionObserver' in window) {
      const sel = '.product-card,.page-heading,.form-card,.summary-card,.order-card,.cart-row,.account-section,.account-order,.story-layout,.policy-list>*,.review,.panel,.metric-card,.studio-page-head,.studio-alert,.table-panel';
      const io = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('kr-in'); io.unobserve(e.target); }
      }), { threshold: .08, rootMargin: '0px 0px -5% 0px' });
      $$(sel).forEach(el => {
        if (el.getBoundingClientRect().top < innerHeight * .95) return;   // already visible: leave alone
        const sibs = el.parentElement ? [...el.parentElement.children].filter(n => n.matches(sel)) : [];
        el.style.setProperty('--kr-d', Math.min(sibs.indexOf(el), 5) * 70 + 'ms');
        el.classList.add('kr-reveal'); io.observe(el);
      });
    }

    /* Images: fade in when loaded; show a branded placeholder if a file is missing (never a broken icon). */
    const wrapOf = img => img.closest('.product-image,.detail-gallery figure,.cart-thumb,.cart-row,.tile-image,.cat') || img.parentElement;
    $$('img').forEach(img => {
      if (img.closest('.image-lightbox')) return;
      if (img.complete) { if (img.naturalWidth === 0 && img.getAttribute('src')) wrapOf(img)?.classList.add('kr-img-failed'); return; }
      img.classList.add('kr-img-pending');
      const done = () => img.classList.remove('kr-img-pending');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', () => { done(); wrapOf(img)?.classList.add('kr-img-failed'); }, { once: true });
      setTimeout(done, 6000);
    });
    document.addEventListener('error', e => {   // errors on later-loaded images (lazy) — capture phase
      const img = e.target;
      if (img && img.tagName === 'IMG' && !img.closest('.image-lightbox')) wrapOf(img)?.classList.add('kr-img-failed');
    }, true);

    /* Form feedback: mark fields as touched (for validation colour) and show a busy state on submit.
       The button is NOT disabled, so its name/value is still submitted and nothing about the POST changes. */
    $$('form').forEach(form => {
      $$('input,textarea,select', form).forEach(f => f.addEventListener('blur', () => f.classList.add('kr-touched')));
      form.addEventListener('submit', e => {
        if (e.defaultPrevented) return;
        const btn = e.submitter || form.querySelector('button[type=submit],button:not([type]),input[type=submit]');
        if (!btn || btn.tagName !== 'BUTTON') return;
        btn.classList.add('is-busy');
        setTimeout(() => btn.classList.remove('is-busy'), 8000);
      });
    });

    /* Image upload preview for any image file input (Django admin forms + Studio). Purely local; nothing is uploaded early. */
    $$('input[type=file]').forEach(input => {
      const isImg = /image/i.test(input.accept || '') || /image|photo|logo/i.test(input.name || '');
      if (!isImg || input.dataset.krPreview) return;
      input.dataset.krPreview = '1';
      const box = document.createElement('div'); box.className = 'kr-upload-preview'; box.hidden = true;
      input.insertAdjacentElement('afterend', box);
      input.addEventListener('change', () => {
        box.textContent = '';
        const files = [...(input.files || [])].filter(f => f.type.startsWith('image/')).slice(0, 6);
        files.forEach(f => {
          const url = URL.createObjectURL(f), img = new Image();
          img.alt = f.name; img.src = url; img.onload = () => URL.revokeObjectURL(url);
          box.appendChild(img);
        });
        box.hidden = !files.length;
      });
    });
  });

  /* Restore the page if it is shown from the back/forward cache while the leave-transition overlay is active. */
  addEventListener('pageshow', e => {
    document.body.classList.remove('page-leaving');
    if (e.persisted) document.querySelectorAll('.btn.is-busy').forEach(b => b.classList.remove('is-busy'));
  });
})();

/* Product details page */
(function () {
  'use strict';
  const T = window.Tala;
  const AI = window.TalaAI;

  T.initPage('shop');

  const root = document.getElementById('product-root');
  const id = T.params().get('id');
  const p = T.productById(id);

  /* ---------- Not found ---------- */
  if (!p) {
    document.title = 'Product not found — Tala Tech';
    root.innerHTML = `
      <div class="not-found">
        <div class="empty-icon" style="margin:0 auto 16px">${T.icon('search')}</div>
        <h1 style="font-size:2rem">We couldn't find that product</h1>
        <p class="muted">The link may be outdated or the product is no longer available.</p>
        <div class="hero-ctas" style="justify-content:center">
          <a class="btn btn-dark" href="catalog.html">Browse all products</a>
          <a class="btn btn-outline" href="index.html">Back to home</a>
        </div>
      </div>`;
    return;
  }

  AI.recordView(p.id);
  document.title = `${p.name} — Tala Tech`;
  document.querySelector('meta[name="description"]').setAttribute('content', p.short);

  const cat = T.categoryById(p.category);
  const off = T.discountPct(p);
  const userReviews = () => (T.storage.get(T.KEYS.reviews, {})[p.id] || []);
  let selectedColor = p.colors[0].name;
  let qty = 1;

  /* ---------- Helpers ---------- */
  function stockInfo() {
    if (p.stock === 0) return { cls: 'stock-out', text: 'Out of stock — restocking soon' };
    if (p.stock <= 6) return { cls: 'stock-low', text: `Low stock — only ${p.stock} left` };
    return { cls: 'stock-in', text: `In stock — ${p.stock} available, ships in 24 hours` };
  }
  function maxQty() { return Math.max(0, p.stock - T.cart.qtyOf(p.id)); }
  function allReviews() { return [...userReviews(), ...p.reviews]; }
  function distribution() {
    const r = p.rating;
    const p5 = Math.max(5, Math.min(92, Math.round(((r - 3.5) / 1.5) * 85) + 5));
    const p4 = Math.round((100 - p5) * 0.65);
    const p3 = Math.round((100 - p5 - p4) * 0.6);
    const p2 = Math.round((100 - p5 - p4 - p3) * 0.6);
    return [p5, p4, p3, p2, 100 - p5 - p4 - p3 - p2];
  }
  const initials = (n) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  /* ---------- Render ---------- */
  const s = stockInfo();
  root.innerHTML = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><a href="index.html">Home</a></li>
        <li><a href="catalog.html">Shop</a></li>
        <li><a href="catalog.html?cat=${cat.id}">${cat.name}</a></li>
        <li><span aria-current="page">${T.escapeHtml(p.name)}</span></li>
      </ol>
    </nav>

    <div class="pd-layout">
      <div class="gallery">
        <div class="gallery-main" id="gallery-main" role="button" tabindex="0" aria-label="Zoom image. Press Enter to toggle zoom.">
          ${T.imgTag(p.images[0], p.name, '', 'id="main-img" loading="eager"')}
          <div class="badge-row">
            ${off ? `<span class="badge badge-sale">−${off}%</span>` : ''}
            ${T.isNew(p) ? '<span class="badge badge-new">New</span>' : ''}
          </div>
        </div>
        <div class="gallery-thumbs" role="group" aria-label="Product images">
          ${p.images.map((src, i) => `<button type="button" data-src="${src}" aria-current="${i === 0}" aria-label="Show image ${i + 1} of ${p.images.length}">${T.imgTag(src, '', '', '', 200)}</button>`).join('')}
        </div>
      </div>

      <div class="pd-info">
        <p class="pd-brand"><span class="badge badge-muted">${cat.name}</span> by ${T.escapeHtml(p.brand)}</p>
        <h1>${T.escapeHtml(p.name)}</h1>
        <div class="pd-rating">
          ${T.stars(p.rating, 'lg')}
          <strong>${p.rating.toFixed(1)}</strong>
          <a href="#reviews" data-open-tab="reviews">${p.reviewCount + userReviews().length} reviews</a>
        </div>

        <div class="pd-price">
          <span class="price">${T.peso(p.price)}</span>
          ${p.oldPrice ? `<span class="price-old"><span class="sr-only">Regular price </span>${T.peso(p.oldPrice)}</span><span class="badge badge-sale">Save ${off}%</span>` : ''}
        </div>
        <p class="pd-save">${p.oldPrice ? `You save ${T.peso(p.oldPrice - p.price)} · ` : ''}VAT included · or ${T.peso(Math.ceil(p.price / 6))}/mo for 6 months (0% simulated installment)</p>

        <p class="pd-short">${T.escapeHtml(p.short)}</p>
        <p class="stock-status ${s.cls}" id="stock-status">${s.text}</p>

        <div class="opt-group">
          <p class="opt-label" id="color-label">Colour: <span id="color-name">${T.escapeHtml(selectedColor)}</span></p>
          <div class="swatches" role="radiogroup" aria-labelledby="color-label">
            ${p.colors.map((c, i) => `<button type="button" class="swatch" role="radio" aria-checked="${i === 0}" data-color="${T.escapeHtml(c.name)}" tabindex="${i === 0 ? 0 : -1}"><i style="background:${c.hex}"></i>${T.escapeHtml(c.name)}</button>`).join('')}
          </div>
        </div>

        <div class="opt-group">
          <p class="opt-label" id="qty-label">Quantity <span id="qty-hint"></span></p>
          <div class="buy-row">
            <div class="qty" role="group" aria-labelledby="qty-label">
              <button type="button" data-qty="-1" aria-label="Decrease quantity">${T.icon('minus')}</button>
              <input type="number" id="qty-input" value="1" min="1" max="${Math.max(1, maxQty())}" aria-label="Quantity" inputmode="numeric">
              <button type="button" data-qty="1" aria-label="Increase quantity">${T.icon('plus')}</button>
            </div>
            <button class="btn btn-dark btn-lg" type="button" id="add-to-cart">${T.icon('cart')} Add to Cart</button>
            <button class="icon-btn wish-btn wish-lg ${T.wishlist.has(p.id) ? 'is-active' : ''}" style="position:static" type="button" data-action="wish" data-id="${p.id}"
              aria-pressed="${T.wishlist.has(p.id)}" aria-label="${T.wishlist.has(p.id) ? 'Remove from' : 'Save to'} saved items">${T.icon('heart')}</button>
          </div>
          <button class="btn btn-outline btn-block" type="button" id="buy-now">Buy now</button>
        </div>
        <p class="in-cart-note" id="in-cart-note" hidden></p>

        <div class="perks">
          <div class="perk">${T.icon('truck')}<div><strong>Free standard delivery on ₱5,000+</strong><span>Standard 3–5 days · Express 1–2 days nationwide</span></div></div>
          <div class="perk">${T.icon('shield')}<div><strong>${T.escapeHtml(p.specs.Warranty || '1 year Tala Care')}</strong><span>Official warranty with free repair or replacement</span></div></div>
          <div class="perk">${T.icon('refresh')}<div><strong>7-day easy returns</strong><span>Changed your mind? Return it unused, no questions asked.</span></div></div>
        </div>
      </div>
    </div>

    <section class="tabs" id="details-tabs" aria-label="Product information">
      <div class="tab-list" role="tablist">
        <button role="tab" id="tab-desc" aria-controls="panel-desc" aria-selected="true">Description</button>
        <button role="tab" id="tab-specs" aria-controls="panel-specs" aria-selected="false" tabindex="-1">Specifications</button>
        <button role="tab" id="tab-reviews" aria-controls="panel-reviews" aria-selected="false" tabindex="-1">Reviews (<span data-review-count>${p.reviewCount + userReviews().length}</span>)</button>
      </div>

      <div class="tab-panel" role="tabpanel" id="panel-desc" aria-labelledby="tab-desc" tabindex="0">
        <div class="prose"><p>${T.escapeHtml(p.description)}</p></div>
        <h3 style="margin-top:24px">Key features</h3>
        <ul class="feature-list">${p.tags.map((t) => `<li>${T.icon('check')} ${T.escapeHtml(t.replace(/-/g, ' '))}</li>`).join('')}</ul>
      </div>

      <div class="tab-panel" role="tabpanel" id="panel-specs" aria-labelledby="tab-specs" tabindex="0" hidden>
        <table class="spec-table">
          <caption class="sr-only">Technical specifications of ${T.escapeHtml(p.name)}</caption>
          <tbody>
            <tr><th scope="row">Brand</th><td>${T.escapeHtml(p.brand)}</td></tr>
            <tr><th scope="row">Model</th><td>${T.escapeHtml(p.name)}</td></tr>
            ${Object.entries(p.specs).map(([k, v]) => `<tr><th scope="row">${T.escapeHtml(k)}</th><td>${T.escapeHtml(v)}</td></tr>`).join('')}
            <tr><th scope="row">Available colours</th><td>${p.colors.map((c) => T.escapeHtml(c.name)).join(', ')}</td></tr>
          </tbody>
        </table>
      </div>

      <div class="tab-panel" role="tabpanel" id="panel-reviews" aria-labelledby="tab-reviews" tabindex="0" hidden>
        <div class="reviews-layout" id="reviews">
          <aside class="rating-summary" aria-label="Rating summary">
            <div class="rating-big">${p.rating.toFixed(1)}</div>
            ${T.stars(p.rating, 'lg')}
            <p class="muted small" style="margin:6px 0 0">Based on <span data-review-count>${p.reviewCount + userReviews().length}</span> reviews</p>
            <div class="rating-dist">
              ${distribution().map((pct, i) => `<div class="dist-row"><span>${5 - i}★</span><div class="bar" role="progressbar" aria-label="${5 - i} star reviews" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div><span>${pct}%</span></div>`).join('')}
            </div>
            <button class="btn btn-outline btn-block" style="margin-top:18px" type="button" id="write-review-btn">${T.icon('edit')} Write a review</button>
          </aside>
          <div>
            <div id="review-list"></div>
            <form class="panel review-form" id="review-form" novalidate hidden>
              <h3>Write a review</h3>
              <div class="form-grid">
                <div class="field span-2">
                  <span class="field-label" id="rv-rating-label">Your rating <span class="req">*</span></span>
                  <div class="star-input" role="radiogroup" aria-labelledby="rv-rating-label" id="star-input">
                    ${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-checked="false" data-star="${n}" aria-label="${n} star${n > 1 ? 's' : ''}" tabindex="${n === 1 ? 0 : -1}">★</button>`).join('')}
                  </div>
                  <span class="error" data-error-for="rating"></span>
                </div>
                <div class="field">
                  <label for="rv-name">Display name <span class="req">*</span></label>
                  <input id="rv-name" name="name" maxlength="40" autocomplete="nickname" required>
                  <span class="error"></span>
                </div>
                <div class="field">
                  <label for="rv-title">Review title <span class="req">*</span></label>
                  <input id="rv-title" name="title" maxlength="60" required>
                  <span class="error"></span>
                </div>
                <div class="field span-2">
                  <label for="rv-text">Your review <span class="req">*</span></label>
                  <textarea id="rv-text" name="text" maxlength="500" required aria-describedby="rv-text-hint"></textarea>
                  <span class="hint" id="rv-text-hint">At least 15 characters. Tell others about sound, battery, comfort, etc.</span>
                  <span class="error"></span>
                </div>
              </div>
              <div class="modal-actions">
                <button class="btn btn-ghost" type="button" id="cancel-review">Cancel</button>
                <button class="btn btn-dark" type="submit">Post review</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>`;

  /* ---------- Gallery ---------- */
  const mainWrap = document.getElementById('gallery-main');
  const mainImg = document.getElementById('main-img');
  root.querySelectorAll('.gallery-thumbs button').forEach((b) => {
    b.addEventListener('click', () => {
      root.querySelectorAll('.gallery-thumbs button').forEach((x) => x.setAttribute('aria-current', 'false'));
      b.setAttribute('aria-current', 'true');
      mainImg.style.opacity = '0';
      setTimeout(() => { mainImg.src = b.dataset.src; mainImg.style.opacity = '1'; }, 150);
      mainWrap.classList.remove('is-zoomed');
    });
  });
  const toggleZoom = () => mainWrap.classList.toggle('is-zoomed');
  mainWrap.addEventListener('click', toggleZoom);
  mainWrap.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleZoom(); } });
  mainWrap.addEventListener('mousemove', (e) => {
    const r = mainWrap.getBoundingClientRect();
    mainImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });
  mainWrap.addEventListener('mouseleave', () => mainWrap.classList.remove('is-zoomed'));

  /* ---------- Colour swatches (radio group with arrow keys) ---------- */
  const swatches = [...root.querySelectorAll('.swatch')];
  function selectSwatch(sw) {
    swatches.forEach((x) => { x.setAttribute('aria-checked', 'false'); x.tabIndex = -1; });
    sw.setAttribute('aria-checked', 'true');
    sw.tabIndex = 0;
    selectedColor = sw.dataset.color;
    document.getElementById('color-name').textContent = selectedColor;
  }
  swatches.forEach((sw, i) => {
    sw.addEventListener('click', () => selectSwatch(sw));
    sw.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const next = swatches[(i + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1) + swatches.length) % swatches.length];
      next.focus();
      selectSwatch(next);
    });
  });

  /* ---------- Quantity & cart ---------- */
  const qtyInput = document.getElementById('qty-input');
  const addBtn = document.getElementById('add-to-cart');
  const buyBtn = document.getElementById('buy-now');
  function refreshBuyState() {
    const max = maxQty();
    qty = Math.max(1, Math.min(qty, Math.max(1, max)));
    qtyInput.value = qty;
    qtyInput.max = Math.max(1, max);
    root.querySelector('[data-qty="-1"]').disabled = qty <= 1 || max === 0;
    root.querySelector('[data-qty="1"]').disabled = qty >= max;
    qtyInput.disabled = max === 0;
    const hint = document.getElementById('qty-hint');
    const inCart = T.cart.qtyOf(p.id);
    if (p.stock === 0) {
      addBtn.disabled = true; buyBtn.disabled = true;
      addBtn.innerHTML = `${T.icon('alert')} Out of stock`;
      hint.textContent = '';
    } else if (max === 0) {
      addBtn.disabled = true; buyBtn.disabled = false;
      addBtn.innerHTML = `${T.icon('check')} Max quantity in cart`;
      hint.textContent = `(all ${p.stock} units are in your cart)`;
    } else {
      addBtn.disabled = false; buyBtn.disabled = false;
      addBtn.innerHTML = `${T.icon('cart')} Add to Cart · ${T.peso(p.price * qty)}`;
      hint.textContent = `(max ${max})`;
    }
    const note = document.getElementById('in-cart-note');
    note.hidden = inCart === 0;
    note.innerHTML = `${T.icon('check')} <span>${inCart} in your cart. <a href="cart.html">View cart</a></span>`;
  }
  root.querySelectorAll('[data-qty]').forEach((b) => b.addEventListener('click', () => {
    qty += +b.dataset.qty;
    refreshBuyState();
  }));
  qtyInput.addEventListener('change', () => {
    const v = parseInt(qtyInput.value, 10);
    const max = maxQty();
    if (isNaN(v) || v < 1) { qty = 1; T.toast('Quantity must be at least 1.', 'info'); }
    else if (v > max) { qty = max; T.toast(`Only ${max} available to add.`, 'info'); }
    else qty = v;
    refreshBuyState();
  });
  addBtn.addEventListener('click', () => {
    const res = T.cart.add(p.id, qty, selectedColor);
    T.toast(res.ok ? `Added ${res.added} × ${p.name} (${selectedColor}) to your cart.` : res.message, res.ok ? 'success' : 'error',
      res.ok ? { label: 'View cart', href: 'cart.html' } : null);
    if (res.ok) { T.pulse(document.querySelector('[data-cart-count]')); qty = 1; }
    refreshBuyState();
    renderRecs();
  });
  buyBtn.addEventListener('click', () => {
    if (maxQty() > 0) {
      const res = T.cart.add(p.id, qty, selectedColor);
      if (!res.ok) { T.toast(res.message, 'error'); return; }
    }
    window.location.href = 'cart.html';
  });
  refreshBuyState();
  document.addEventListener('cart:change', refreshBuyState);

  /* Wishlist button on this page */
  T.bindCardActions(root.querySelector('.buy-row'));

  /* ---------- Tabs ---------- */
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  function openTab(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => openTab(t));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        openTab(tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length], true);
      }
    });
  });
  root.querySelector('[data-open-tab="reviews"]').addEventListener('click', (e) => {
    e.preventDefault();
    openTab(document.getElementById('tab-reviews'));
    document.getElementById('details-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---------- Reviews ---------- */
  function renderReviews() {
    document.getElementById('review-list').innerHTML = allReviews().map((r) => `
      <article class="review">
        <div class="review-head">
          <div class="review-author">
            <span class="avatar" aria-hidden="true">${T.escapeHtml(initials(r.name))}</span>
            <div><strong>${T.escapeHtml(r.name)}</strong><small>${T.escapeHtml(r.location)} · ${T.formatDate(r.date)}</small></div>
          </div>
          ${r.verified ? `<span class="verified">${T.icon('check')} Verified purchase</span>` : '<span class="badge badge-accent">Your review</span>'}
        </div>
        ${T.stars(r.rating)}
        <h4>${T.escapeHtml(r.title)}</h4>
        <p>${T.escapeHtml(r.text)}</p>
      </article>`).join('');
    root.querySelectorAll('[data-review-count]').forEach((el) => { el.textContent = p.reviewCount + userReviews().length; });
  }
  renderReviews();

  const form = document.getElementById('review-form');
  const starBtns = [...form.querySelectorAll('[data-star]')];
  let starValue = 0;
  function setStars(n) {
    starValue = n;
    starBtns.forEach((b) => {
      const v = +b.dataset.star;
      b.classList.toggle('is-on', v <= n);
      b.setAttribute('aria-checked', String(v === n));
      b.tabIndex = (n ? v === n : v === 1) ? 0 : -1;
    });
  }
  starBtns.forEach((b, i) => {
    b.addEventListener('click', () => setStars(+b.dataset.star));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const n = Math.max(1, Math.min(5, (starValue || i + 1) + (e.key === 'ArrowRight' ? 1 : -1)));
        setStars(n);
        starBtns[n - 1].focus();
      }
    });
  });
  document.getElementById('write-review-btn').addEventListener('click', () => {
    form.hidden = false;
    form.querySelector('[data-star]').focus();
  });
  document.getElementById('cancel-review').addEventListener('click', () => { form.hidden = true; form.reset(); setStars(0); });

  function setErr(fieldEl, msg) {
    const field = fieldEl.closest('.field');
    field.classList.toggle('has-error', !!msg);
    const err = field.querySelector('.error');
    err.innerHTML = msg ? `${T.icon('alert')} ${msg}` : '';
    if (fieldEl.tagName !== 'DIV') fieldEl.setAttribute('aria-invalid', String(!!msg));
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#rv-name');
    const title = form.querySelector('#rv-title');
    const text = form.querySelector('#rv-text');
    const errs = [];
    setErr(document.getElementById('star-input'), starValue ? '' : 'Please choose a star rating.'); if (!starValue) errs.push(starBtns[0]);
    setErr(name, name.value.trim().length >= 2 ? '' : 'Please enter a display name (2+ characters).'); if (name.value.trim().length < 2) errs.push(name);
    setErr(title, title.value.trim().length >= 3 ? '' : 'Please add a short title.'); if (title.value.trim().length < 3) errs.push(title);
    setErr(text, text.value.trim().length >= 15 ? '' : `Please write at least 15 characters (${text.value.trim().length}/15).`); if (text.value.trim().length < 15) errs.push(text);
    if (errs.length) { errs[0].focus(); return; }
    const all = T.storage.get(T.KEYS.reviews, {});
    all[p.id] = [{ name: name.value.trim(), location: 'Tala Tech shopper', rating: starValue, title: title.value.trim(), text: text.value.trim(), date: new Date().toISOString(), verified: false }, ...(all[p.id] || [])];
    T.storage.set(T.KEYS.reviews, all);
    form.reset(); setStars(0); form.hidden = true;
    renderReviews();
    T.toast('Thanks! Your review has been posted.', 'success');
  });

  /* ---------- AI recommendations ---------- */
  const aiSection = document.getElementById('ai-picks');
  function renderRecs() {
    aiSection.hidden = false;
    AI.renderInto(aiSection, { context: 'product', productId: p.id, limit: 4 });
  }
  renderRecs();
})();

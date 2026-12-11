/* Product catalog: search, filters, sorting (state mirrored in the URL) */
(function () {
  'use strict';
  const T = window.Tala;
  const p0 = T.params();

  const state = {
    q: p0.get('q') || '',
    cats: (p0.get('cat') || '').split(',').filter((c) => T.categoryById(c)),
    min: p0.get('min') || '',
    max: p0.get('max') || '',
    rating: p0.get('rating') || '0',
    instock: p0.get('instock') === '1',
    deals: p0.get('deals') === '1',
    saved: p0.get('saved') === '1',
    sort: p0.get('sort') || 'featured'
  };

  T.initPage(state.deals ? 'deals' : state.sort === 'newest' && !state.q && !state.cats.length ? 'new' : 'shop');

  const el = {
    grid: document.getElementById('product-grid'),
    count: document.getElementById('result-count'),
    chips: document.getElementById('active-filters'),
    search: document.getElementById('catalog-search'),
    catBox: document.getElementById('cat-filters'),
    min: document.getElementById('min-price'),
    max: document.getElementById('max-price'),
    sort: document.getElementById('sort'),
    instock: document.getElementById('f-instock'),
    deals: document.getElementById('f-deals'),
    saved: document.getElementById('f-saved'),
    filters: document.getElementById('filters'),
    toggle: document.getElementById('filter-toggle')
  };
  const headerSearch = document.getElementById('site-search');

  /* Build category checkboxes */
  el.catBox.innerHTML = T.categories.map((c) => `
    <label class="filter-option">
      <span><input type="checkbox" name="cat" value="${c.id}"> ${c.name}</span>
      <span class="count">${T.products.filter((p) => p.category === c.id).length}</span>
    </label>`).join('');

  /* Sync controls from state */
  function syncControls() {
    el.search.value = state.q;
    if (headerSearch) headerSearch.value = state.q;
    el.catBox.querySelectorAll('input').forEach((i) => { i.checked = state.cats.includes(i.value); });
    el.min.value = state.min;
    el.max.value = state.max;
    document.querySelectorAll('input[name="rating"]').forEach((r) => { r.checked = r.value === state.rating; });
    el.instock.checked = state.instock;
    el.deals.checked = state.deals;
    el.saved.checked = state.saved;
    el.sort.value = state.sort;
    document.getElementById('saved-count').textContent = T.wishlist.ids().length;
    document.querySelectorAll('#price-presets button').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.min === state.min && b.dataset.max === state.max);
    });
  }

  /* Filter + sort */
  function results() {
    let list = state.q ? T.searchProducts(state.q) : T.products.slice();
    if (state.cats.length) list = list.filter((p) => state.cats.includes(p.category));
    const min = parseFloat(state.min);
    const max = parseFloat(state.max);
    if (!isNaN(min)) list = list.filter((p) => p.price >= min);
    if (!isNaN(max)) list = list.filter((p) => p.price <= max);
    const r = parseFloat(state.rating);
    if (r > 0) list = list.filter((p) => p.rating >= r);
    if (state.instock) list = list.filter((p) => p.stock > 0);
    if (state.deals) list = list.filter((p) => p.oldPrice);
    if (state.saved) {
      const ids = T.wishlist.ids();
      list = list.filter((p) => ids.includes(p.id));
    }
    const sorters = {
      featured: (a, b) => (b.featured - a.featured) || (b.stock > 0) - (a.stock > 0) || b.rating - a.rating,
      newest: (a, b) => new Date(b.added) - new Date(a.added),
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
      popular: (a, b) => b.reviewCount - a.reviewCount,
      name: (a, b) => a.name.localeCompare(b.name)
    };
    // Keep relevance order for searches when sort is "featured"
    if (!(state.q && state.sort === 'featured')) list.sort(sorters[state.sort] || sorters.featured);
    return list;
  }

  /* Header text reflects context */
  function updateHeading() {
    let title = 'Shop all gadgets';
    let sub = 'Explore our full range. Use search, filters and sorting to find the right fit.';
    if (state.saved) { title = 'Your saved items'; sub = 'Products you\'ve saved with the ♥ button. Saved on this device.'; }
    else if (state.deals) { title = 'Deals & promos'; sub = 'Year-End Sale prices. Stack with code TALA10 for an extra 10% off.'; }
    else if (state.cats.length === 1) { const c = T.categoryById(state.cats[0]); title = c.name; sub = c.blurb + '. Free delivery on orders ₱5,000+.'; }
    else if (state.sort === 'newest' && !state.q) { title = 'New arrivals'; sub = 'The latest gadgets to land at Tala Tech.'; }
    if (state.q) { title = `Results for “${state.q}”`; }
    document.getElementById('page-title').textContent = title;
    document.getElementById('page-sub').textContent = sub;
    document.getElementById('crumb-current').textContent = state.q ? 'Search' : title.replace(/^Shop all gadgets$/, 'Shop All');
    document.title = `${title} — Tala Tech`;
  }

  /* Active filter chips */
  function renderChips() {
    const chips = [];
    const chip = (label, key, val) => chips.push(`<span class="chip">${T.escapeHtml(label)}<button type="button" data-remove="${key}" data-val="${val || ''}" aria-label="Remove filter: ${T.escapeHtml(label)}">${T.icon('x')}</button></span>`);
    if (state.q) chip(`Search: ${state.q}`, 'q');
    state.cats.forEach((c) => chip(T.categoryById(c).name, 'cat', c));
    if (state.min || state.max) chip(`${state.min ? T.peso(+state.min).replace('.00', '') : '₱0'} – ${state.max ? T.peso(+state.max).replace('.00', '') : 'any'}`, 'price');
    if (+state.rating > 0) chip(`${state.rating}★ & up`, 'rating');
    if (state.instock) chip('In stock', 'instock');
    if (state.deals) chip('On sale', 'deals');
    if (state.saved) chip('Saved items', 'saved');
    el.chips.innerHTML = chips.join('');
  }

  function writeUrl() {
    const u = new URLSearchParams();
    if (state.q) u.set('q', state.q);
    if (state.cats.length) u.set('cat', state.cats.join(','));
    if (state.min) u.set('min', state.min);
    if (state.max) u.set('max', state.max);
    if (+state.rating > 0) u.set('rating', state.rating);
    if (state.instock) u.set('instock', '1');
    if (state.deals) u.set('deals', '1');
    if (state.saved) u.set('saved', '1');
    if (state.sort !== 'featured') u.set('sort', state.sort);
    const qs = u.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  }

  function render() {
    const list = results();
    updateHeading();
    renderChips();
    writeUrl();
    el.count.innerHTML = `Showing <strong>${list.length}</strong> of ${T.products.length} products`;
    if (!list.length) {
      el.grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="empty-icon">${T.icon(state.saved ? 'heart' : 'search')}</div>
          <h2 style="font-size:1.3rem">${state.saved && !T.wishlist.ids().length ? 'No saved items yet' : 'No products match your filters'}</h2>
          <p>${state.saved && !T.wishlist.ids().length ? 'Tap the ♥ on any product to save it for later.' : 'Try removing a filter, widening the price range or searching for something broader like “wireless”.'}</p>
          <button class="btn btn-dark" type="button" data-reset>Clear all filters</button>
        </div>`;
      el.grid.querySelector('[data-reset]').addEventListener('click', clearAll);
      return;
    }
    el.grid.innerHTML = list.map((p) => T.productCard(p)).join('');
  }

  function clearAll() {
    Object.assign(state, { q: '', cats: [], min: '', max: '', rating: '0', instock: false, deals: false, saved: false });
    syncControls();
    render();
  }

  /* Events */
  let searchTimer;
  el.search.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.q = el.search.value.trim();
      if (headerSearch) headerSearch.value = state.q;
      render();
    }, 200);
  });
  el.catBox.addEventListener('change', () => {
    state.cats = [...el.catBox.querySelectorAll('input:checked')].map((i) => i.value);
    render();
  });
  const priceChange = () => {
    let min = el.min.value;
    let max = el.max.value;
    if (min && max && +min > +max) { [min, max] = [max, min]; el.min.value = min; el.max.value = max; T.toast('Minimum was higher than maximum, so we swapped them.', 'info'); }
    state.min = min; state.max = max;
    syncControls();
    render();
  };
  el.min.addEventListener('change', priceChange);
  el.max.addEventListener('change', priceChange);
  document.getElementById('price-presets').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const same = state.min === b.dataset.min && state.max === b.dataset.max;
    state.min = same ? '' : b.dataset.min;
    state.max = same ? '' : b.dataset.max;
    syncControls();
    render();
  });
  document.querySelectorAll('input[name="rating"]').forEach((r) => r.addEventListener('change', () => { state.rating = r.value; render(); }));
  el.instock.addEventListener('change', () => { state.instock = el.instock.checked; render(); });
  el.deals.addEventListener('change', () => {
    state.deals = el.deals.checked;
    document.querySelectorAll('#primary-nav a').forEach((a) => {
      const isDeals = a.getAttribute('href') === 'catalog.html?deals=1';
      const isShop = a.getAttribute('href') === 'catalog.html';
      if ((state.deals && isDeals) || (!state.deals && isShop)) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    render();
  });
  el.saved.addEventListener('change', () => { state.saved = el.saved.checked; render(); });
  el.sort.addEventListener('change', () => { state.sort = el.sort.value; render(); });
  document.getElementById('clear-filters').addEventListener('click', () => { clearAll(); T.toast('All filters cleared.', 'info'); });

  el.chips.addEventListener('click', (e) => {
    const b = e.target.closest('[data-remove]');
    if (!b) return;
    const k = b.dataset.remove;
    if (k === 'q') state.q = '';
    if (k === 'cat') state.cats = state.cats.filter((c) => c !== b.dataset.val);
    if (k === 'price') { state.min = ''; state.max = ''; }
    if (k === 'rating') state.rating = '0';
    if (k === 'instock') state.instock = false;
    if (k === 'deals') state.deals = false;
    if (k === 'saved') state.saved = false;
    syncControls();
    render();
  });

  // Saved filter must refresh when a heart is toggled
  T.bindCardActions(el.grid);
  el.grid.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="wish"]')) {
      document.getElementById('saved-count').textContent = T.wishlist.ids().length;
      if (state.saved) setTimeout(render, 0);
    }
  });

  /* Header search on this page filters in place */
  const headerForm = document.querySelector('.site-header .search');
  headerForm.addEventListener('submit', (e) => {
    const v = headerSearch.value.trim();
    if (!v) return;
    e.preventDefault();
    state.q = v;
    headerForm.querySelector('.search-suggest').hidden = true;
    syncControls();
    render();
    document.getElementById('results').focus({ preventScroll: true });
  });

  /* Mobile filter drawer */
  let backdrop = null;
  function openFilters() {
    el.filters.classList.add('is-open');
    el.toggle.setAttribute('aria-expanded', 'true');
    backdrop = document.createElement('div');
    backdrop.className = 'filters-backdrop';
    backdrop.addEventListener('click', closeFilters);
    document.body.appendChild(backdrop);
    document.body.classList.add('no-scroll');
    document.getElementById('filters-close').focus();
  }
  function closeFilters() {
    el.filters.classList.remove('is-open');
    el.toggle.setAttribute('aria-expanded', 'false');
    backdrop && backdrop.remove();
    document.body.classList.remove('no-scroll');
    el.toggle.focus();
  }
  el.toggle.addEventListener('click', openFilters);
  document.getElementById('filters-close').addEventListener('click', closeFilters);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.filters.classList.contains('is-open')) closeFilters(); });

  syncControls();
  render();
})();

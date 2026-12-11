/* ==========================================================================
   Tala AI Picks — simulated AI product recommendations (PROTOTYPE)
   --------------------------------------------------------------------------
   This is NOT a trained machine-learning model. It imitates how a real
   recommender behaves using a transparent, rule-based scoring formula
   over signals stored only in this browser (localStorage):
     • browsing history (recently viewed products, recency-weighted)
     • cart contents and saved (wishlist) items
     • product similarity (shared category + feature tags)
     • price range the shopper usually looks at
     • product rating & popularity (for "cold start" with no history)
   ========================================================================== */
(function () {
  'use strict';

  const T = window.Tala;
  const MAX_HISTORY = 20;
  const RECENCY_DECAY = 0.82;

  // Which categories naturally complement each other (used in the cart)
  const COMPLEMENTS = {
    mobile: ['audio', 'wearables', 'cameras'],
    computing: ['audio', 'computing', 'mobile'],
    audio: ['mobile', 'wearables', 'computing'],
    wearables: ['audio', 'mobile'],
    cameras: ['mobile', 'computing'],
    gaming: ['audio', 'computing']
  };

  /* ---------- History ---------- */
  function history() {
    return T.storage.get(T.KEYS.viewed, []).filter((v) => T.productById(v.id));
  }

  function recordView(id) {
    if (!T.productById(id)) return;
    const list = history().filter((v) => v.id !== id);
    list.unshift({ id, t: Date.now() });
    T.storage.set(T.KEYS.viewed, list.slice(0, MAX_HISTORY));
  }

  function reset() {
    T.storage.remove(T.KEYS.viewed);
  }

  /* ---------- Shopper profile ---------- */
  function profile() {
    const cat = {};
    const tags = {};
    let priceSum = 0;
    let priceWeight = 0;
    const signals = []; // { product, weight, source }

    history().forEach((v, rank) => signals.push({ product: T.productById(v.id), weight: Math.pow(RECENCY_DECAY, rank), source: 'viewed' }));
    T.cart.items().forEach((i) => signals.push({ product: T.productById(i.id), weight: 1.4, source: 'cart' }));
    T.wishlist.ids().forEach((id) => signals.push({ product: T.productById(id), weight: 1.1, source: 'saved' }));

    signals.forEach(({ product: p, weight }) => {
      cat[p.category] = (cat[p.category] || 0) + weight;
      p.tags.forEach((tag) => { tags[tag] = (tags[tag] || 0) + weight; });
      priceSum += Math.log(p.price) * weight;
      priceWeight += weight;
    });

    const catTotal = Object.values(cat).reduce((a, b) => a + b, 0) || 1;
    const maxTag = Math.max(1, ...Object.values(tags));
    return {
      signals,
      hasData: signals.length > 0,
      catShare: Object.fromEntries(Object.entries(cat).map(([k, v]) => [k, v / catTotal])),
      tagWeight: Object.fromEntries(Object.entries(tags).map(([k, v]) => [k, v / maxTag])),
      logPrice: priceWeight ? priceSum / priceWeight : null
    };
  }

  /* ---------- Similarity helpers ---------- */
  function jaccard(a, b) {
    const A = new Set(a);
    const B = new Set(b);
    const inter = [...A].filter((x) => B.has(x)).length;
    return inter / (new Set([...A, ...B]).size || 1);
  }

  function priceProximity(p, logPrice) {
    if (logPrice === null) return 0.5;
    const diff = Math.abs(Math.log(p.price) - logPrice); // 0 = same price, ~2.3 = 10× apart
    return Math.max(0, 1 - diff / 2.3);
  }

  function popularity(p) {
    // Rating (0–1) blended with review volume (log-scaled)
    return 0.65 * ((p.rating - 3.5) / 1.5) + 0.35 * Math.min(1, Math.log10(p.reviewCount) / 3);
  }

  function prettyTag(tag) {
    return tag.replace(/-/g, ' ');
  }

  /* ---------- Main recommender ---------- */
  /**
   * @param {object} opts
   *   context: 'home' | 'product' | 'cart'
   *   productId: seed product (product page)
   *   limit: number of results
   * @returns {Array<{product, score, match, reason}>}
   */
  function recommend({ context = 'home', productId = null, limit = 4 } = {}) {
    const prof = profile();
    const seed = productId ? T.productById(productId) : null;
    const cartItems = T.cart.items();
    const inCart = new Set(cartItems.map((i) => i.id));
    const cartProducts = [...inCart].map(T.productById);

    const candidates = T.products.filter((p) => p.stock > 0 && p.id !== productId && (context !== 'cart' || !inCart.has(p.id)));

    const scored = candidates.map((p) => {
      const parts = {};
      if (context === 'product' && seed) {
        parts.sameCat = p.category === seed.category ? 1 : 0;
        parts.tagSim = jaccard(p.tags, seed.tags);
        parts.profile = prof.catShare[p.category] || 0;
        parts.price = priceProximity(p, Math.log(seed.price));
        parts.pop = popularity(p);
        parts.score = 0.28 * parts.sameCat + 0.34 * parts.tagSim + 0.14 * parts.profile + 0.12 * parts.price + 0.12 * parts.pop;
      } else if (context === 'cart' && cartProducts.length) {
        const complementCats = new Set(cartProducts.flatMap((c) => COMPLEMENTS[c.category] || []));
        parts.complement = complementCats.has(p.category) ? 1 : 0;
        parts.tagSim = Math.max(...cartProducts.map((c) => jaccard(p.tags, c.tags)));
        parts.profile = prof.catShare[p.category] || 0;
        parts.price = priceProximity(p, prof.logPrice);
        parts.pop = popularity(p);
        parts.score = 0.3 * parts.complement + 0.3 * parts.tagSim + 0.12 * parts.profile + 0.1 * parts.price + 0.18 * parts.pop;
      } else if (prof.hasData) {
        parts.profile = prof.catShare[p.category] || 0;
        parts.tagSim = p.tags.reduce((s, t) => s + (prof.tagWeight[t] || 0), 0) / p.tags.length;
        parts.price = priceProximity(p, prof.logPrice);
        parts.pop = popularity(p);
        parts.score = 0.4 * parts.profile + 0.3 * parts.tagSim + 0.12 * parts.price + 0.18 * parts.pop;
        // Don't keep recommending exactly what was just viewed
        if (history().slice(0, 3).some((v) => v.id === p.id)) parts.score *= 0.55;
        if (inCart.has(p.id)) parts.score *= 0.5;
      } else {
        // Cold start: no history yet → trending / best rated, with a small featured boost
        parts.pop = popularity(p);
        parts.score = 0.85 * parts.pop + (p.featured ? 0.15 : 0);
      }
      return { product: p, parts, score: parts.score };
    });

    scored.sort((a, b) => b.score - a.score);

    // Diversity: avoid more than 2 from the same category in one row
    const picked = [];
    const perCat = {};
    for (const s of scored) {
      if (picked.length >= limit) break;
      const c = s.product.category;
      if ((perCat[c] || 0) >= 2 && scored.length > limit * 2) continue;
      perCat[c] = (perCat[c] || 0) + 1;
      picked.push(s);
    }

    const top = picked[0] ? picked[0].score : 1;
    return picked.map((s) => ({
      product: s.product,
      score: s.score,
      match: Math.round(72 + 26 * (s.score / (top || 1))), // displayed "match %" (72–98)
      reason: explain(s, { context, seed, prof, cartProducts })
    }));
  }

  /** Builds a human-readable "why this?" reason from the strongest signal */
  function explain({ product: p, parts }, { context, seed, prof, cartProducts }) {
    const cat = T.categoryById(p.category).name;
    if (context === 'product' && seed) {
      const shared = p.tags.filter((t) => seed.tags.includes(t)).slice(0, 2);
      if (parts.sameCat && shared.length) return `Similar to this item: ${shared.map(prettyTag).join(', ')}`;
      if (shared.length) return `Shares features: ${shared.map(prettyTag).join(', ')}`;
      if (parts.sameCat) return `More in ${cat}`;
      return `Highly rated · ${p.rating.toFixed(1)}★`;
    }
    if (context === 'cart' && cartProducts.length) {
      const best = cartProducts
        .map((c) => ({ c, sim: jaccard(p.tags, c.tags) + ((COMPLEMENTS[c.category] || []).includes(p.category) ? 0.3 : 0) }))
        .sort((a, b) => b.sim - a.sim)[0];
      return `Pairs well with your ${best.c.name}`;
    }
    if (prof.hasData) {
      // Find the viewed/saved product that most resembles this one
      const best = prof.signals
        .map((s) => ({ s, sim: jaccard(p.tags, s.product.tags) + (s.product.category === p.category ? 0.4 : 0) }))
        .sort((a, b) => b.sim - a.sim)[0];
      if (best && best.sim >= 0.45) {
        const verb = { viewed: 'viewed', cart: 'added', saved: 'saved' }[best.s.source];
        return `Because you ${verb} ${best.s.product.name}`;
      }
      if (parts.profile > 0.2) return `Matches your interest in ${cat}`;
      return `Popular with shoppers like you · ${p.rating.toFixed(1)}★`;
    }
    return p.featured ? `Trending this week · ${p.rating.toFixed(1)}★` : `Top rated in ${cat} · ${p.rating.toFixed(1)}★`;
  }

  /** Category interest breakdown for the "Your interest profile" UI */
  function insights() {
    const prof = profile();
    return Object.entries(prof.catShare)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([id, share]) => ({ category: T.categoryById(id), pct: Math.round(share * 100) }));
  }

  /** Explainer modal: transparent about what the prototype does */
  function showExplainer() {
    const h = history().length;
    T.openModal({
      title: 'How Tala AI Picks works',
      html: `
        <p class="notice notice-warn">${T.icon('info')}<span><strong>Prototype simulation.</strong> Tala AI Picks is not a trained machine-learning model. It simulates an AI recommender with a transparent scoring formula so the concept can be demonstrated.</span></p>
        <ol class="explain-steps">
          <li><strong>Collects signals.</strong> Products you view, add to cart or save — stored only in this browser (localStorage). You have ${h} viewed item${h === 1 ? '' : 's'} on record.</li>
          <li><strong>Builds an interest profile.</strong> Recent activity counts more (recency weighting) to estimate your favourite categories, features and price range.</li>
          <li><strong>Scores every product.</strong> Category affinity + feature-tag similarity + price fit + rating & popularity. Out-of-stock items are skipped.</li>
          <li><strong>Explains each pick.</strong> Every recommendation shows the main reason it was chosen, so the result is never a "black box".</li>
        </ol>
        <p class="muted small">In a production platform, this would be replaced by a model trained on many shoppers' anonymised behaviour (e.g., collaborative filtering), with consent and privacy controls.</p>
        <div class="modal-actions">
          <button class="btn btn-outline" type="button" data-ai-reset>${T.icon('refresh')} Reset my browsing data</button>
          <button class="btn btn-dark" type="button" data-close>Got it</button>
        </div>`
    }).el.querySelector('[data-ai-reset]').addEventListener('click', (e) => {
      reset();
      T.toast('Your AI browsing history was cleared. Recommendations are back to trending picks.', 'success');
      e.target.closest('.modal-backdrop').querySelector('[data-close]').click();
      document.dispatchEvent(new CustomEvent('ai:reset'));
    });
  }

  /**
   * Renders a recommendation section into a container.
   * Expects container to hold a [data-ai-grid] element.
   */
  function renderInto(container, opts) {
    if (!container) return;
    const grid = container.querySelector('[data-ai-grid]');
    const recs = recommend(opts);
    grid.innerHTML = recs.map((r) => T.productCard(r.product, { reason: `${r.match}% match · ${r.reason}` })).join('');
    T.bindCardActions(grid);
    container.querySelectorAll('[data-ai-explain]').forEach((btn) => {
      if (!btn.dataset.bound) {
        btn.dataset.bound = '1';
        btn.addEventListener('click', showExplainer);
      }
    });
    return recs;
  }

  window.TalaAI = { recordView, history, reset, profile, recommend, insights, showExplainer, renderInto };
})();

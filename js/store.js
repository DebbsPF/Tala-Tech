/* ==========================================================================
   Tala Tech — Core: storage, cart, wishlist, formatting, shared UI
   Loaded on every page after data.js
   ========================================================================== */
(function () {
  "use strict";

  const { products, categories } = window.TALA_DATA;

  /* ---------------------------------------------------------------------
     Storage (localStorage with safe JSON parsing)
     --------------------------------------------------------------------- */
  const KEYS = {
    cart: "tala_cart",
    wishlist: "tala_wishlist",
    viewed: "tala_viewed",
    checkout: "tala_checkout",
    orders: "tala_orders",
    reviews: "tala_user_reviews",
  };

  const storage = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        /* storage full or disabled */
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        /* ignore */
      }
    },
  };

  /* ---------------------------------------------------------------------
     Catalogue helpers
     --------------------------------------------------------------------- */
  const productById = (id) => products.find((p) => p.id === id) || null;
  const categoryById = (id) => categories.find((c) => c.id === id) || null;
  const discountPct = (p) =>
    p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const isNew = (p) =>
    (new Date("2026-12-11") - new Date(p.added)) / 86400000 <= 21;

  /* ---------------------------------------------------------------------
     Pricing rules (shared by cart & checkout)
     --------------------------------------------------------------------- */
  const PRICING = {
    freeShippingMin: 5000,
    delivery: {
      standard: {
        label: "Standard Delivery",
        eta: "3–5 business days",
        fee: 120,
      },
      express: {
        label: "Express Delivery",
        eta: "1–2 business days",
        fee: 250,
      },
    },
    promos: {
      TALA10: {
        type: "percent",
        value: 10,
        label: "10% off your order",
        max: 3000,
      },
      FREESHIP: { type: "shipping", value: 0, label: "Free standard delivery" },
      YEAREND500: {
        type: "fixed",
        value: 500,
        label: "₱500 off orders ₱10,000+",
        min: 10000,
      },
    },
  };

  const PAYMENT_METHODS = {
    cod: {
      label: "Cash on Delivery",
      icon: "cash",
      note: "Pay in cash when your order arrives.",
    },
    ewallet: {
      label: "E-Wallet",
      icon: "wallet",
      note: "Pay with GCash or Maya (simulated).",
    },
    card: {
      label: "Credit / Debit Card",
      icon: "card",
      note: "Visa, Mastercard, JCB (simulated).",
    },
    bank: {
      label: "Bank Transfer",
      icon: "bank",
      note: "Transfer via online banking (simulated).",
    },
  };

  /* ---------------------------------------------------------------------
     Cart
     Item shape: { id, qty, color }
     --------------------------------------------------------------------- */
  const cart = {
    items() {
      // Drop items whose product no longer exists
      return storage.get(KEYS.cart, []).filter((i) => productById(i.id));
    },
    save(items) {
      storage.set(KEYS.cart, items);
      updateBadges();
      document.dispatchEvent(new CustomEvent("cart:change"));
    },
    count() {
      return cart.items().reduce((n, i) => n + i.qty, 0);
    },
    qtyOf(id) {
      return cart
        .items()
        .filter((i) => i.id === id)
        .reduce((n, i) => n + i.qty, 0);
    },
    /** Adds qty of a product. Returns { ok, added, message } */
    add(id, qty = 1, color) {
      const p = productById(id);
      if (!p) return { ok: false, message: "Product not found." };
      if (p.stock <= 0)
        return { ok: false, message: `${p.name} is currently out of stock.` };
      const chosenColor = color || (p.colors[0] && p.colors[0].name) || "";
      const items = cart.items();
      const already = cart.qtyOf(id);
      const room = p.stock - already;
      if (room <= 0)
        return {
          ok: false,
          message: `You already have all ${p.stock} available units in your cart.`,
        };
      const added = Math.min(qty, room);
      const existing = items.find(
        (i) => i.id === id && i.color === chosenColor,
      );
      if (existing) existing.qty += added;
      else items.push({ id, qty: added, color: chosenColor });
      cart.save(items);
      const limited = added < qty ? ` (only ${added} more available)` : "";
      return {
        ok: true,
        added,
        message: `Added ${added} × ${p.name} to your cart${limited}.`,
      };
    },
    setQty(index, qty) {
      const items = cart.items();
      const item = items[index];
      if (!item) return;
      const p = productById(item.id);
      const otherQty = items
        .filter((x, i) => i !== index && x.id === item.id)
        .reduce((n, x) => n + x.qty, 0);
      item.qty = Math.max(1, Math.min(qty, p.stock - otherQty));
      cart.save(items);
    },
    remove(index) {
      const items = cart.items();
      const [removed] = items.splice(index, 1);
      cart.save(items);
      return removed;
    },
    restore(index, item) {
      const items = cart.items();
      items.splice(index, 0, item);
      cart.save(items);
    },
    clear() {
      cart.save([]);
    },
    /** Line items joined with product data */
    detailed() {
      return cart.items().map((i) => {
        const p = productById(i.id);
        return { ...i, product: p, lineTotal: p.price * i.qty };
      });
    },
    /** Totals given a delivery option + promo code */
    totals(deliveryKey = "standard", promoCode = "") {
      const lines = cart.detailed();
      const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
      const savings = lines.reduce(
        (s, l) =>
          s +
          (l.product.oldPrice
            ? (l.product.oldPrice - l.product.price) * l.qty
            : 0),
        0,
      );
      const option = PRICING.delivery[deliveryKey] || PRICING.delivery.standard;
      const promo = PRICING.promos[(promoCode || "").toUpperCase()] || null;
      let deliveryFee = option.fee;
      let freeShipNote = "";
      if (deliveryKey === "standard" && subtotal >= PRICING.freeShippingMin) {
        deliveryFee = 0;
        freeShipNote = "Free standard delivery on ₱5,000+";
      }
      let discount = 0;
      let promoValid = false;
      let promoMessage = "";
      if (promo) {
        if (promo.min && subtotal < promo.min) {
          promoMessage = `Code requires a minimum order of ${peso(promo.min)}.`;
        } else if (promo.type === "percent") {
          discount = Math.min(
            Math.round((subtotal * promo.value) / 100),
            promo.max || Infinity,
          );
          promoValid = true;
        } else if (promo.type === "fixed") {
          discount = promo.value;
          promoValid = true;
        } else if (promo.type === "shipping") {
          if (deliveryKey === "standard") deliveryFee = 0;
          else
            deliveryFee = Math.max(
              0,
              option.fee - PRICING.delivery.standard.fee,
            );
          promoValid = true;
        }
      }
      if (subtotal === 0) deliveryFee = 0;
      const total = Math.max(0, subtotal - discount + deliveryFee);
      return {
        lines,
        subtotal,
        savings,
        deliveryFee,
        discount,
        total,
        option,
        freeShipNote,
        promo: promoValid ? { code: promoCode.toUpperCase(), ...promo } : null,
        promoMessage,
        itemCount: lines.reduce((n, l) => n + l.qty, 0),
        toFreeShipping: Math.max(0, PRICING.freeShippingMin - subtotal),
      };
    },
  };

  /* ---------------------------------------------------------------------
     Wishlist
     --------------------------------------------------------------------- */
  const wishlist = {
    ids() {
      return storage.get(KEYS.wishlist, []).filter((id) => productById(id));
    },
    has(id) {
      return wishlist.ids().includes(id);
    },
    toggle(id) {
      const ids = wishlist.ids();
      const idx = ids.indexOf(id);
      if (idx >= 0) ids.splice(idx, 1);
      else ids.push(id);
      storage.set(KEYS.wishlist, ids);
      updateBadges();
      return idx < 0; // true = now saved
    },
  };

  /* ---------------------------------------------------------------------
     Formatting & small utils
     --------------------------------------------------------------------- */
  const pesoFmt = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  });
  function peso(n) {
    return pesoFmt.format(n);
  }

  function escapeHtml(str) {
    return String(str ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  }

  function formatDate(
    iso,
    opts = { year: "numeric", month: "short", day: "numeric" },
  ) {
    return new Date(iso).toLocaleDateString("en-PH", opts);
  }

  function params() {
    return new URLSearchParams(window.location.search);
  }

  const FALLBACK_IMG = "assets/product-fallback.svg";
  /** Request a smaller rendition of an Unsplash image (thumbnails, cart rows). */
  function sized(src, px) {
    return px ? String(src).replace("w=900&h=900", `w=${px}&h=${px}`) : src;
  }
  function imgTag(src, alt, cls = "", extra = "", px = 0) {
    const loading = /loading=/.test(extra) ? "" : 'loading="lazy" ';
    return `<img src="${escapeHtml(sized(src, px))}" alt="${escapeHtml(alt)}" class="${cls}" ${loading}decoding="async" onerror="this.onerror=null;this.src='${FALLBACK_IMG}'" ${extra}>`;
  }

  /* ---------------------------------------------------------------------
     Icons (inline SVG, stroke-based, 24×24)
     --------------------------------------------------------------------- */
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20.5" r="1.3"/><circle cx="17.5" cy="20.5" r="1.3"/>',
    heart:
      '<path d="M12 20.5s-7.5-4.4-9.2-9.1C1.6 8 3.6 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.6 0 5.6 3.5 4.4 6.9-1.7 4.7-9.2 9.1-9.2 9.1Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>',
    truck:
      '<path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
    shield:
      '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
    refresh:
      '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16m0 4v-4h-4"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    chevronLeft: '<path d="m15 6-6 6 6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash:
      '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    sparkles:
      '<path d="M12 3.5 13.6 8 18 9.6 13.6 11.2 12 15.7 10.4 11.2 6 9.6 10.4 8 12 3.5Z"/><path d="M18.5 15.5 19.3 17.7 21.5 18.5 19.3 19.3 18.5 21.5 17.7 19.3 15.5 18.5 17.7 17.7Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    headphones:
      '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.5"/>',
    watch:
      '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3M12 9.5V12l1.5 1.5"/>',
    smartphone:
      '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    laptop:
      '<rect x="4.5" y="5" width="15" height="10" rx="1.5"/><path d="M2.5 19h19"/>',
    camera:
      '<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    gamepad:
      '<path d="M7 8h10a4 4 0 0 1 4 4.4l-.5 4.1a2.4 2.4 0 0 1-4.2 1.2L14.5 16h-5l-1.8 1.7a2.4 2.4 0 0 1-4.2-1.2L3 12.4A4 4 0 0 1 7 8Z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="16" cy="11.5" r=".6"/><circle cx="17" cy="13.5" r=".6"/>',
    tag: '<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5-8.5-8.5Z"/><circle cx="8" cy="8.5" r="1.3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    wallet:
      '<path d="M4 7.5h14.5A1.5 1.5 0 0 1 20 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5V7.5Zm0 0V6a2 2 0 0 1 2-2h10v3.5"/><path d="M16 13.5h1.5"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
    bank: '<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18"/>',
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
    phone:
      '<path d="M5 4h3.5l1.5 4.5-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5a8 8 0 0 1 16 0"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4"/>',
    alert:
      '<path d="M12 3.5 2.5 20h19L12 3.5Z"/><path d="M12 10v4.5M12 17.2v.3"/>',
  };
  function icon(name, cls = "") {
    return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;
  }

  const LOGO = `<svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="11" fill="#15171E"/>
      <path d="M20 7.5l3.4 8.1 8.6.7-6.6 5.6 2 8.4L20 25.8l-7.4 4.5 2-8.4-6.6-5.6 8.6-.7L20 7.5Z" fill="#F2B33D"/>
      <circle cx="20" cy="19.6" r="2.4" fill="#15171E"/>
    </svg>`;

  /* ---------------------------------------------------------------------
     Stars
     --------------------------------------------------------------------- */
  function stars(rating, size = "") {
    const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
    return `<span class="stars ${size}" role="img" aria-label="Rated ${rating.toFixed(1)} out of 5">
      <span class="stars-base">★★★★★</span><span class="stars-fill" style="width:${pct}%">★★★★★</span>
    </span>`;
  }

  /* ---------------------------------------------------------------------
     Product card (used on Home, Catalog, Details, Cart)
     --------------------------------------------------------------------- */
  function productCard(p, opts = {}) {
    const cat = categoryById(p.category);
    const off = discountPct(p);
    const saved = wishlist.has(p.id);
    const url = `product.html?id=${encodeURIComponent(p.id)}`;
    const badges = [];
    if (p.stock === 0)
      badges.push('<span class="badge badge-muted">Out of stock</span>');
    else if (off) badges.push(`<span class="badge badge-sale">−${off}%</span>`);
    if (isNew(p) && p.stock !== 0)
      badges.push('<span class="badge badge-new">New</span>');
    const stockNote =
      p.stock > 0 && p.stock <= 6
        ? `<span class="card-stock-low">Only ${p.stock} left</span>`
        : "";
    const reason = opts.reason
      ? `<p class="ai-reason">${icon("sparkles")}<span>${escapeHtml(opts.reason)}</span></p>`
      : "";
    return `
      <article class="product-card ${opts.compact ? "is-compact" : ""}" data-id="${p.id}">
        <div class="product-media">
          <a href="${url}" class="product-media-link" tabindex="-1" aria-hidden="true">
            ${imgTag(p.images[0], p.name, "", "", 600)}
          </a>
          <div class="badge-row">${badges.join("")}</div>
          <button class="icon-btn wish-btn ${saved ? "is-active" : ""}" type="button" data-action="wish" data-id="${p.id}"
            aria-pressed="${saved}" aria-label="${saved ? "Remove" : "Save"} ${escapeHtml(p.name)} ${saved ? "from" : "to"} saved items">
            ${icon("heart")}
          </button>
        </div>
        <div class="product-body">
          <p class="product-cat">${escapeHtml(cat ? cat.name : "")}</p>
          <h3 class="product-name"><a href="${url}">${escapeHtml(p.name)}</a></h3>
          <div class="product-rating">${stars(p.rating)}<span>${p.rating.toFixed(1)} <span class="muted">(${p.reviewCount})</span></span></div>
          ${reason}
          <div class="product-foot">
            <div class="price-block">
              <span class="price">${peso(p.price)}</span>
              ${p.oldPrice ? `<span class="price-old"><span class="sr-only">Was </span>${peso(p.oldPrice)}</span>` : ""}
              ${stockNote}
            </div>
            <button class="btn btn-icon-only btn-dark add-btn" type="button" data-action="add" data-id="${p.id}"
              ${p.stock === 0 ? 'disabled aria-disabled="true"' : ""} aria-label="Add ${escapeHtml(p.name)} to cart" title="${p.stock === 0 ? "Out of stock" : "Add to cart"}">
              ${icon("plus")}
            </button>
          </div>
        </div>
      </article>`;
  }

  /** Delegated handler for product-card buttons inside a container */
  function bindCardActions(container) {
    if (!container || container.dataset.bound) return;
    container.dataset.bound = "1";
    container.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn || !container.contains(btn)) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === "add") {
        const res = cart.add(id, 1);
        toast(
          res.message,
          res.ok ? "success" : "error",
          res.ok ? { label: "View cart", href: "cart.html" } : null,
        );
        if (res.ok) pulse(btn);
      } else if (btn.dataset.action === "wish") {
        const nowSaved = wishlist.toggle(id);
        const p = productById(id);
        document.querySelectorAll(`.wish-btn[data-id="${id}"]`).forEach((b) => {
          b.classList.toggle("is-active", nowSaved);
          b.setAttribute("aria-pressed", String(nowSaved));
          b.setAttribute(
            "aria-label",
            `${nowSaved ? "Remove" : "Save"} ${p.name} ${nowSaved ? "from" : "to"} saved items`,
          );
        });
        toast(
          nowSaved
            ? `Saved ${p.name} to your list.`
            : `Removed ${p.name} from saved items.`,
          "info",
          nowSaved
            ? { label: "View saved", href: "catalog.html?saved=1" }
            : null,
        );
      }
    });
  }

  function pulse(el) {
    el.classList.remove("pulse");
    void el.offsetWidth; // restart animation
    el.classList.add("pulse");
  }

  /* ---------------------------------------------------------------------
     Toast notifications (aria-live)
     --------------------------------------------------------------------- */
  function toast(message, type = "info", action = null) {
    let region = document.getElementById("toast-region");
    if (!region) {
      region = document.createElement("div");
      region.id = "toast-region";
      region.className = "toast-region";
      region.setAttribute("role", "status");
      region.setAttribute("aria-live", "polite");
      document.body.appendChild(region);
    }
    const t = document.createElement("div");
    const iconName =
      { success: "check", error: "alert", info: "info" }[type] || "info";
    t.className = `toast toast-${type}`;
    t.innerHTML = `<span class="toast-icon">${icon(iconName)}</span><span class="toast-msg">${escapeHtml(message)}</span>
      ${action ? `<a class="toast-action" href="${action.href || "#"}">${escapeHtml(action.label)}</a>` : ""}
      <button class="toast-close" type="button" aria-label="Dismiss notification">${icon("x")}</button>`;
    if (action && action.onClick) {
      t.querySelector(".toast-action").addEventListener("click", (e) => {
        e.preventDefault();
        action.onClick();
        dismiss();
      });
    }
    region.appendChild(t);
    while (region.children.length > 3) region.firstElementChild.remove();
    requestAnimationFrame(() => t.classList.add("is-visible"));
    const timer = setTimeout(dismiss, 4500);
    t.querySelector(".toast-close").addEventListener("click", dismiss);
    function dismiss() {
      clearTimeout(timer);
      t.classList.remove("is-visible");
      setTimeout(() => t.remove(), 250);
    }
  }

  /* ---------------------------------------------------------------------
     Header + footer (identical on every page for consistency)
     --------------------------------------------------------------------- */
  const NAV = [
    { id: "home", label: "Home", href: "index.html" },
    { id: "shop", label: "Shop All", href: "catalog.html" },
    { id: "deals", label: "Deals", href: "catalog.html?deals=1" },
    { id: "new", label: "New Arrivals", href: "catalog.html?sort=newest" },
  ];

  function renderHeader(active) {
    const host = document.getElementById("site-header");
    if (!host) return;
    const q = params().get("q") || "";
    host.className = "site-header";
    host.innerHTML = `
      <div class="announce">
        <!--<div class="container announce-inner">
          <p>${icon("truck")} <span>Free standard delivery on orders ₱5,000+<span class="announce-extra"> &nbsp;·&nbsp; Year-End Sale: use code <strong>TALA10</strong> for 10% off</span></span></p>
        </div>-->
      </div>
      <div class="container header-main">
        <button class="icon-btn nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="primary-nav">${icon("menu")}</button>
        <a href="index.html" class="brand" aria-label="Tala Tech home">${LOGO}<span class="brand-text">Tala<span>Tech</span></span></a>
        <form class="search" role="search" action="catalog.html" method="get" autocomplete="off">
          <label for="site-search" class="sr-only">Search products</label>
          ${icon("search", "search-icon")}
          <input id="site-search" name="q" type="search" placeholder="Search headphones, phones, laptops…" value="${escapeHtml(q)}"
            aria-autocomplete="list" aria-controls="search-suggest" aria-expanded="false">
          <button class="btn btn-dark search-btn" type="submit">Search</button>
          <div id="search-suggest" class="search-suggest" role="listbox" hidden></div>
        </form>
        <nav class="header-actions" aria-label="Account">
          <a href="catalog.html?saved=1" class="icon-btn header-icon" aria-label="Saved items">
            ${icon("heart")}<span class="count-badge" data-wish-count hidden>0</span>
          </a>
          <a href="cart.html" class="icon-btn header-icon ${active === "cart" ? "is-current" : ""}" aria-label="Shopping cart">
            ${icon("cart")}<span class="count-badge" data-cart-count aria-live="polite">0</span>
          </a>
        </nav>
      </div>
      <nav id="primary-nav" class="primary-nav" aria-label="Main">
        <div class="container">
          <ul>
            ${NAV.map((n) => `<li><a href="${n.href}" ${n.id === active ? 'aria-current="page"' : ""}>${n.label}</a></li>`).join("")}
            ${categories.map((c) => `<li class="nav-cat"><a href="catalog.html?cat=${c.id}">${c.name}</a></li>`).join("")}
          </ul>
        </div>
      </nav>`;

    // Mobile menu toggle
    const toggle = host.querySelector(".nav-toggle");
    const nav = host.querySelector("#primary-nav");
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      toggle.innerHTML = icon(open ? "x" : "menu");
    });

    initSearchSuggest(host.querySelector(".search"));
    updateBadges();
  }

  /** Live search suggestions in the header */
  function initSearchSuggest(form) {
    const input = form.querySelector("input");
    const box = form.querySelector(".search-suggest");
    let activeIndex = -1;

    form.addEventListener("submit", (e) => {
      if (!input.value.trim()) {
        e.preventDefault();
        input.focus();
        toast("Type a product name, category or feature to search.", "info");
      }
    });

    function close() {
      box.hidden = true;
      input.setAttribute("aria-expanded", "false");
      activeIndex = -1;
    }

    input.addEventListener("input", () => {
      const term = input.value.trim().toLowerCase();
      if (term.length < 2) return close();
      const matches = searchProducts(term).slice(0, 5);
      if (!matches.length) {
        box.innerHTML = `<p class="suggest-empty">No matches for “${escapeHtml(input.value)}”. Try “earbuds” or “laptop”.</p>`;
      } else {
        box.innerHTML =
          matches
            .map(
              (p, i) => `
          <a role="option" id="sugg-${i}" class="suggest-item" href="product.html?id=${p.id}">
            ${imgTag(p.images[0], "", "suggest-thumb", "", 120)}
            <span><strong>${escapeHtml(p.name)}</strong><small>${escapeHtml(categoryById(p.category).name)} · ${peso(p.price)}</small></span>
          </a>`,
            )
            .join("") +
          `<a class="suggest-all" href="catalog.html?q=${encodeURIComponent(input.value.trim())}">See all results for “${escapeHtml(input.value.trim())}” ${icon("arrowRight")}</a>`;
      }
      box.hidden = false;
      input.setAttribute("aria-expanded", "true");
      activeIndex = -1;
    });

    input.addEventListener("keydown", (e) => {
      const items = [...box.querySelectorAll("a")];
      if (box.hidden || !items.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        activeIndex =
          (activeIndex + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
          items.length;
        items.forEach((a, i) =>
          a.classList.toggle("is-active", i === activeIndex),
        );
        items[activeIndex].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && activeIndex >= 0) {
        e.preventDefault();
        window.location.href = items[activeIndex].href;
      } else if (e.key === "Escape") {
        close();
      }
    });

    document.addEventListener("click", (e) => {
      if (!form.contains(e.target)) close();
    });
  }

  /** Shared search: matches name, brand, category, tags, description */
  function searchProducts(term, list = products) {
    const words = term.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return list.slice();
    return list
      .map((p) => {
        const cat = categoryById(p.category).name.toLowerCase();
        const hay = {
          name: p.name.toLowerCase(),
          meta: `${p.brand} ${cat} ${p.tags.join(" ")}`.toLowerCase(),
          desc: `${p.short} ${p.description}`.toLowerCase(),
        };
        let score = 0;
        for (const w of words) {
          const stem = w.replace(/s$/, "");
          if (hay.name.includes(stem)) score += 5;
          else if (hay.meta.includes(stem)) score += 3;
          else if (hay.desc.includes(stem)) score += 1;
          else return { p, score: 0 }; // every word must match somewhere
        }
        return { p, score };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.p);
  }

  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;
    host.className = "site-footer";
    host.innerHTML = `
      <div class="container footer-grid">
        <div class="footer-brand">
          <a href="index.html" class="brand brand-light" aria-label="Tala Tech home">${LOGO}<span class="brand-text">Tala<span>Tech</span></span></a>
          <p>Gadgets that shine. Trusted tech for Filipino students, creators and professionals — delivered nationwide.</p>
          <p class="footer-note">${icon("info")} This is an academic UI prototype. Payments are simulated and no real orders are processed.</p>
        </div>
        <div>
          <h2 class="footer-title">Shop</h2>
          <ul>${categories.map((c) => `<li><a href="catalog.html?cat=${c.id}">${c.name}</a></li>`).join("")}</ul>
        </div>
        <div>
          <h2 class="footer-title">Quick links</h2>
          <ul>
            <li><a href="catalog.html?deals=1">Deals & Promos</a></li>
            <li><a href="catalog.html?sort=newest">New Arrivals</a></li>
            <li><a href="catalog.html?saved=1">Saved Items</a></li>
            <li><a href="cart.html">My Cart</a></li>
            <li><a href="checkout.html">Checkout</a></li>
          </ul>
        </div>
        <div>
          <h2 class="footer-title">Customer care</h2>
          <ul class="footer-contact">
            <li>${icon("phone")} (085) 342-0000</li>
            <li>${icon("mail")} hello@talatech.example</li>
            <li>${icon("pin")} J.C. Aquino Ave., Butuan City</li>
            <li>${icon("clock")} Mon–Sat, 9:00 AM – 6:00 PM</li>
          </ul>
        </div>
      </div>
      <div class="container footer-bottom">
        <p>© 2026 Tala Tech. All rights reserved.</p>
        <p class="pay-list" aria-label="Accepted payment methods">
          ${Object.values(PAYMENT_METHODS)
            .map((m) => `<span>${icon(m.icon)} ${m.label}</span>`)
            .join("")}
        </p>
      </div>`;
  }

  function updateBadges() {
    const c = cart.count();
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = c > 99 ? "99+" : String(c);
      el.hidden = c === 0;
      el.closest("a")?.setAttribute(
        "aria-label",
        `Shopping cart, ${c} item${c === 1 ? "" : "s"}`,
      );
    });
    const w = wishlist.ids().length;
    document.querySelectorAll("[data-wish-count]").forEach((el) => {
      el.textContent = String(w);
      el.hidden = w === 0;
      el.closest("a")?.setAttribute("aria-label", `Saved items, ${w}`);
    });
  }

  // Keep badges in sync across browser tabs
  window.addEventListener("storage", (e) => {
    if (e.key === KEYS.cart || e.key === KEYS.wishlist) {
      updateBadges();
      document.dispatchEvent(new CustomEvent("cart:change"));
    }
  });

  /** Order totals markup — identical on Cart and Checkout for consistency */
  function totalsHtml(t) {
    const deliveryText = t.deliveryFee === 0 ? "FREE" : peso(t.deliveryFee);
    return `
      <div class="summary-lines">
        <div class="summary-line"><span>Subtotal (${t.itemCount} item${t.itemCount === 1 ? "" : "s"})</span><span>${peso(t.subtotal)}</span></div>
        ${t.discount ? `<div class="summary-line discount"><span>Promo (${escapeHtml(t.promo.code)})</span><span>−${peso(t.discount)}</span></div>` : ""}
        <div class="summary-line ${t.deliveryFee === 0 ? "free" : ""}"><span>Delivery fee <small class="muted">(${escapeHtml(t.option.label.replace(" Delivery", ""))})</small></span><span>${deliveryText}</span></div>
      </div>
      <div class="summary-total"><span>Total</span><span class="price" data-total>${peso(t.total)}</span></div>
      <p class="vat">VAT included${t.savings ? ` · You save ${peso(t.savings + t.discount)} on this order` : ""}</p>`;
  }

  /* ---------------------------------------------------------------------
     Simple modal (used for AI explainer)
     --------------------------------------------------------------------- */
  function openModal({ title, html }) {
    const lastFocus = document.activeElement;
    const wrap = document.createElement("div");
    wrap.className = "modal-backdrop";
    wrap.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-head">
          <h2 id="modal-title">${escapeHtml(title)}</h2>
          <button class="icon-btn" type="button" data-close aria-label="Close dialog">${icon("x")}</button>
        </div>
        <div class="modal-body">${html}</div>
      </div>`;
    document.body.appendChild(wrap);
    document.body.classList.add("no-scroll");
    requestAnimationFrame(() => wrap.classList.add("is-open"));
    const dialog = wrap.querySelector(".modal");
    const focusables = () => [
      ...dialog.querySelectorAll("button, a[href], input, select, textarea"),
    ];
    focusables()[0].focus();
    function close() {
      wrap.classList.remove("is-open");
      document.body.classList.remove("no-scroll");
      setTimeout(() => wrap.remove(), 200);
      document.removeEventListener("keydown", onKey);
      lastFocus && lastFocus.focus();
    }
    function onKey(e) {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const f = focusables();
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    }
    wrap.addEventListener("click", (e) => {
      if (e.target === wrap || e.target.closest("[data-close]")) close();
    });
    document.addEventListener("keydown", onKey);
    return { close, el: wrap };
  }

  /* ---------------------------------------------------------------------
     Init shared chrome
     --------------------------------------------------------------------- */
  function initPage(active) {
    renderHeader(active);
    renderFooter();
    document.querySelectorAll("[data-icon]").forEach((el) => {
      el.innerHTML = icon(el.dataset.icon);
    });
  }

  window.Tala = {
    KEYS,
    storage,
    products,
    categories,
    PRICING,
    PAYMENT_METHODS,
    productById,
    categoryById,
    discountPct,
    isNew,
    cart,
    wishlist,
    peso,
    escapeHtml,
    formatDate,
    params,
    imgTag,
    icon,
    stars,
    productCard,
    bindCardActions,
    toast,
    pulse,
    searchProducts,
    updateBadges,
    openModal,
    initPage,
    totalsHtml,
  };
})();

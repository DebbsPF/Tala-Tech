/* Shopping cart: items, customer & delivery details, payment method, totals */
(function () {
  "use strict";
  const T = window.Tala;
  const AI = window.TalaAI;
  const V = window.TalaValidate;

  T.initPage("cart");

  const root = document.getElementById("cart-root");
  const PROVINCES = [
    "Agusan del Norte",
    "Agusan del Sur",
    "Surigao del Norte",
    "Surigao del Sur",
    "Dinagat Islands",
    "Misamis Oriental",
    "Davao del Sur",
    "Bukidnon",
    "Lanao del Norte",
    "Cebu",
    "Bohol",
    "Iloilo",
    "Negros Occidental",
    "Leyte",
    "Metro Manila",
    "Cavite",
    "Laguna",
    "Bulacan",
    "Pampanga",
    "Benguet",
  ];

  // Saved draft of the checkout details
  const draft = Object.assign(
    { customer: {}, address: {}, delivery: "standard", payment: "", promo: "" },
    T.storage.get(T.KEYS.checkout, {}),
  );
  const saveDraft = () => T.storage.set(T.KEYS.checkout, draft);

  const FIELDS = {
    "c-first": V.rules.name("First name"),
    "c-last": V.rules.name("Last name"),
    "c-email": V.rules.email,
    "c-phone": V.rules.phPhone,
    "a-street": V.rules.minLen("House no. & street", 5),
    "a-barangay": V.rules.minLen("Barangay", 2),
    "a-city": V.rules.minLen("City / Municipality", 3),
    "a-province": V.rules.required("Province"),
    "a-zip": V.rules.zip,
  };
  const FIELD_MAP = {
    "c-first": ["customer", "firstName"],
    "c-last": ["customer", "lastName"],
    "c-email": ["customer", "email"],
    "c-phone": ["customer", "phone"],
    "a-street": ["address", "street"],
    "a-barangay": ["address", "barangay"],
    "a-city": ["address", "city"],
    "a-province": ["address", "province"],
    "a-zip": ["address", "zip"],
    "a-landmark": ["address", "landmark"],
  };

  /* ---------- Empty cart ---------- */
  function renderEmpty() {
    document.getElementById("cart-sub").textContent =
      "Your cart is waiting to be filled.";
    root.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${T.icon("cart")}</div>
        <h2 style="font-size:1.4rem">Your cart is empty</h2>
        <p>Looks like you haven't added anything yet. Browse our bestsellers or check out today's deals.</p>
        <div class="hero-ctas" style="justify-content:center">
          <a class="btn btn-dark" href="catalog.html">Start shopping</a>
          <a class="btn btn-outline" href="catalog.html?deals=1">View deals</a>
        </div>
      </div>`;
    document.getElementById("ai-heading").textContent = "Recommended for you";
    document.getElementById("ai-sub").textContent =
      "Based on your browsing. A good place to start.";
  }

  /* ---------- Full layout (built once) ---------- */
  function renderLayout() {
    const fld = (id, label, attrs = "", span = false, hint = "") => {
      const [group, key] = FIELD_MAP[id];
      const val = T.escapeHtml(draft[group][key] || "");
      const req = FIELDS[id]
        ? '<span class="req" aria-hidden="true">*</span>'
        : '<span class="muted">(optional)</span>';
      return `<div class="field ${span ? "span-2" : ""}">
          <label for="${id}">${label} ${req}</label>
          <input id="${id}" value="${val}" ${attrs} ${FIELDS[id] ? 'required aria-required="true"' : ""} ${hint ? `aria-describedby="${id}-hint"` : ""}>
          ${hint ? `<span class="hint" id="${id}-hint">${hint}</span>` : ""}
          <span class="error" id="${id}-error"></span>
        </div>`;
    };

    root.innerHTML = `
      <form class="cart-layout" id="cart-form" novalidate>
        <div>
          <section class="panel" aria-labelledby="items-title">
            <div class="section-head" style="margin-bottom:16px;align-items:center">
              <h2 class="panel-title" id="items-title" style="margin:0"><span class="step-num">1</span> Selected products</h2>
              <button class="btn btn-ghost btn-sm" type="button" id="clear-cart">${T.icon("trash")} Clear cart</button>
            </div>
            <div class="ship-progress" id="ship-progress"></div>
            <div class="cart-items" id="cart-items"></div>
            <a href="catalog.html" class="link-arrow" style="margin-top:18px">${T.icon("chevronLeft")} Continue shopping</a>
          </section>

          <section class="panel" aria-labelledby="cust-title">
            <h2 class="panel-title" id="cust-title"><span class="step-num">2</span> Customer &amp; contact information</h2>
            <div class="form-grid">
              ${fld("c-first", "First name", 'autocomplete="given-name" maxlength="40"')}
              ${fld("c-last", "Last name", 'autocomplete="family-name" maxlength="40"')}
              ${fld("c-email", "Email address", 'type="email" autocomplete="email" maxlength="80" placeholder="juan.delacruz@email.com"', false, "Your order confirmation goes here.")}
              ${fld("c-phone", "Mobile number", 'type="tel" autocomplete="tel" inputmode="tel" maxlength="16" placeholder="0917 123 4567"', false, "The rider will contact you on this number.")}
            </div>
          </section>

          <section class="panel" aria-labelledby="addr-title">
            <h2 class="panel-title" id="addr-title"><span class="step-num">3</span> Delivery address</h2>
            <div class="form-grid">
              ${fld("a-street", "House no., street, subdivision", 'autocomplete="address-line1" maxlength="120" placeholder="e.g. 123 J.C. Aquino Ave."', true)}
              ${fld("a-barangay", "Barangay", 'autocomplete="address-line2" maxlength="60" placeholder="e.g. Brgy. Libertad"')}
              ${fld("a-city", "City / Municipality", 'autocomplete="address-level2" maxlength="60" placeholder="e.g. Butuan City"')}
              <div class="field">
                <label for="a-province">Province <span class="req" aria-hidden="true">*</span></label>
                <select id="a-province" autocomplete="address-level1" required aria-required="true">
                  <option value="">Select province</option>
                  ${PROVINCES.map((p) => `<option ${draft.address.province === p ? "selected" : ""}>${p}</option>`).join("")}
                </select>
                <span class="error" id="a-province-error"></span>
              </div>
              ${fld("a-zip", "ZIP code", 'inputmode="numeric" autocomplete="postal-code" maxlength="4" placeholder="8600"')}
              ${fld("a-landmark", "Landmark / delivery notes", 'maxlength="120" placeholder="e.g. Blue gate beside sari-sari store"', true)}
            </div>

            <fieldset style="border:0;padding:0;margin:22px 0 0">
              <legend class="field-label" style="margin-bottom:10px">Delivery option</legend>
              <div class="option-cards" id="delivery-options">
                ${Object.entries(T.PRICING.delivery)
                  .map(
                    ([k, d]) => `
                  <label class="option-card">
                    <input type="radio" name="delivery" value="${k}" ${draft.delivery === k ? "checked" : ""}>
                    <span class="opt-ico">${T.icon(k === "express" ? "clock" : "truck")}</span>
                    <span><strong>${d.label}</strong><small>${d.eta}${k === "standard" ? " · free on ₱5,000+" : ""}</small></span>
                    <span class="opt-price">${T.peso(d.fee)}</span>
                  </label>`,
                  )
                  .join("")}
              </div>
            </fieldset>
          </section>

          <section class="panel" aria-labelledby="pay-title">
            <h2 class="panel-title" id="pay-title"><span class="step-num">4</span> Payment method</h2>
            <!--<p class="notice notice-info">${T.icon("info")}<span>Payments are <strong>simulated</strong> for this prototype. No real money is charged.</span></p>-->
            <fieldset style="border:0;padding:0;margin:0" aria-describedby="payment-error">
              <legend class="sr-only">Choose a payment method</legend>
              <div class="option-cards" id="payment-options">
                ${Object.entries(T.PAYMENT_METHODS)
                  .map(
                    ([k, m]) => `
                  <label class="option-card has-dot">
                    <input type="radio" name="payment" value="${k}" ${draft.payment === k ? "checked" : ""}>
                    <span class="opt-ico">${T.icon(m.icon)}</span>
                    <span><strong>${m.label}</strong><small>${m.note}</small></span>
                    <span class="check-dot" aria-hidden="true"></span>
                  </label>`,
                  )
                  .join("")}
                <p class="group-error" id="payment-error">${T.icon("alert")} Please choose a payment method.</p>
              </div>
            </fieldset>
          </section>
        </div>

        <aside class="summary" aria-labelledby="summary-title">
          <div class="panel">
            <h2 id="summary-title">Order summary</h2>
            <div id="summary-totals" aria-live="polite"></div>
            <label for="promo-input" class="field-label">Promo code</label>
            <div class="promo-form">
              <input id="promo-input" placeholder="Enter code" maxlength="16" value="${T.escapeHtml(draft.promo)}" autocomplete="off" aria-describedby="promo-msg">
              <button class="btn btn-outline btn-sm" style="height:42px" type="button" id="promo-apply">Apply</button>
            </div>
            <p class="promo-msg" id="promo-msg" aria-live="polite"></p>
            <!-- <p class="promo-hint">Try <button type="button" data-code="TALA10">TALA10</button>, <button type="button" data-code="FREESHIP">FREESHIP</button> or <button type="button" data-code="YEAREND500">YEAREND500</button></p> -->
            <button class="btn btn-dark btn-lg btn-block" type="submit" id="to-checkout">Proceed to Place Order ${T.icon("arrowRight")}</button>
            <p class="secure-note">${T.icon("lock")} Details are saved on this device only</p>
          </div>
        </aside>
      </form>`;

    bindForm();
  }

  /* ---------- Items + totals (re-rendered on every change) ---------- */
  function renderItems() {
    const lines = T.cart.detailed();
    document.getElementById("cart-items").innerHTML = lines
      .map((l, i) => {
        const p = l.product;
        const otherQty = lines
          .filter((x, j) => j !== i && x.id === l.id)
          .reduce((n, x) => n + x.qty, 0);
        const max = p.stock - otherQty;
        return `
        <article class="cart-item" data-index="${i}">
          <a href="product.html?id=${p.id}" class="cart-item-img" tabindex="-1" aria-hidden="true">${T.imgTag(p.images[0], "", "", "", 240)}</a>
          <div>
            <p class="product-cat" style="margin:0">${T.categoryById(p.category).name}</p>
            <h3><a href="product.html?id=${p.id}">${T.escapeHtml(p.name)}</a></h3>
            <p class="cart-item-meta"><span>Colour: ${T.escapeHtml(l.color)}</span><span>Unit price: ${T.peso(p.price)}</span>${max <= 6 ? `<span style="color:var(--red)">Only ${p.stock} in stock</span>` : ""}</p>
            <div class="cart-item-actions">
              <div class="qty qty-sm" role="group" aria-label="Quantity for ${T.escapeHtml(p.name)}">
                <button type="button" data-step="-1" aria-label="Decrease quantity" ${l.qty <= 1 ? "disabled" : ""}>${T.icon("minus")}</button>
                <input type="number" value="${l.qty}" min="1" max="${max}" aria-label="Quantity" data-qty-input inputmode="numeric">
                <button type="button" data-step="1" aria-label="Increase quantity" ${l.qty >= max ? "disabled" : ""}>${T.icon("plus")}</button>
              </div>
              <button type="button" class="remove-btn" data-remove aria-label="Remove ${T.escapeHtml(p.name)} from cart">${T.icon("trash")} Remove</button>
            </div>
          </div>
          <div class="cart-item-price">
            <span class="price">${T.peso(l.lineTotal)}</span>
            ${l.qty > 1 ? `<small>${l.qty} × ${T.peso(p.price)}</small>` : ""}
            ${p.oldPrice ? `<small style="display:block;color:var(--teal);font-weight:600">Saving ${T.peso((p.oldPrice - p.price) * l.qty)}</small>` : ""}
          </div>
        </article>`;
      })
      .join("");
    renderTotals();
  }

  function renderTotals() {
    const t = T.cart.totals(draft.delivery, draft.promo);
    document.getElementById("summary-totals").innerHTML = T.totalsHtml(t);
    const msg = document.getElementById("promo-msg");
    if (draft.promo) {
      if (t.promo) {
        msg.className = "promo-msg ok";
        msg.textContent = `✓ ${t.promo.code} applied: ${t.promo.label}`;
      } else {
        msg.className = "promo-msg bad";
        msg.textContent =
          t.promoMessage || `“${draft.promo}” is not a valid promo code.`;
      }
    } else {
      msg.textContent = "";
    }
    const sp = document.getElementById("ship-progress");
    const pct = Math.min(
      100,
      Math.round((t.subtotal / T.PRICING.freeShippingMin) * 100),
    );
    sp.classList.toggle("is-done", t.toFreeShipping === 0);
    sp.innerHTML = `<p>${T.icon("truck")} ${
      t.toFreeShipping === 0
        ? "<span>You've unlocked <strong>free standard delivery</strong>!</span>"
        : `<span>Add <strong>${T.peso(t.toFreeShipping)}</strong> more for free standard delivery.</span>`
    }</p>
      <div class="bar" role="progressbar" aria-label="Progress to free delivery" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>`;
    document.getElementById("cart-sub").textContent =
      `You have ${t.itemCount} item${t.itemCount === 1 ? "" : "s"} in your cart. Review them, then tell us where to deliver.`;
  }

  /* ---------- Events ---------- */
  function bindForm() {
    const form = document.getElementById("cart-form");
    const items = document.getElementById("cart-items");

    items.addEventListener("click", (e) => {
      const row = e.target.closest(".cart-item");
      if (!row) return;
      const idx = +row.dataset.index;
      const line = T.cart.detailed()[idx];
      const step = e.target.closest("[data-step]");
      if (step) {
        T.cart.setQty(idx, line.qty + +step.dataset.step);
        const after = T.cart.detailed()[idx];
        if (+step.dataset.step > 0 && after.qty === line.qty)
          T.toast(
            `Only ${line.product.stock} units of ${line.product.name} are available.`,
            "info",
          );
        refresh(
          idx,
          step.dataset.step > 0 ? '[data-step="1"]' : '[data-step="-1"]',
        );
      }
      if (e.target.closest("[data-remove]")) {
        const removed = T.cart.remove(idx);
        refresh();
        T.toast(`Removed ${line.product.name} from your cart.`, "info", {
          label: "Undo",
          onClick: () => {
            T.cart.restore(idx, removed);
            refresh();
            T.toast("Item restored to your cart.", "success");
          },
        });
      }
    });
    items.addEventListener("change", (e) => {
      if (!e.target.matches("[data-qty-input]")) return;
      const idx = +e.target.closest(".cart-item").dataset.index;
      const line = T.cart.detailed()[idx];
      let v = parseInt(e.target.value, 10);
      if (isNaN(v) || v < 1) {
        v = 1;
        T.toast(
          "Quantity must be at least 1. Use Remove to delete an item.",
          "info",
        );
      }
      if (v > +e.target.max)
        T.toast(
          `Only ${e.target.max} available for ${line.product.name}.`,
          "info",
        );
      T.cart.setQty(idx, v);
      refresh();
    });

    document.getElementById("clear-cart").addEventListener("click", () => {
      const backup = T.cart.items();
      T.cart.clear();
      refresh();
      T.toast("Your cart was cleared.", "info", {
        label: "Undo",
        onClick: () => {
          T.cart.save(backup);
          refresh();
        },
      });
    });

    // Delivery & payment
    form.querySelectorAll('input[name="delivery"]').forEach((r) =>
      r.addEventListener("change", () => {
        draft.delivery = r.value;
        saveDraft();
        renderTotals();
      }),
    );
    form.querySelectorAll('input[name="payment"]').forEach((r) =>
      r.addEventListener("change", () => {
        draft.payment = r.value;
        saveDraft();
        document
          .getElementById("payment-options")
          .classList.remove("has-error");
      }),
    );

    // Promo
    const promoInput = document.getElementById("promo-input");
    const applyPromo = (code) => {
      draft.promo = code.trim().toUpperCase();
      promoInput.value = draft.promo;
      saveDraft();
      renderTotals();
      const t = T.cart.totals(draft.delivery, draft.promo);
      if (!draft.promo) T.toast("Please enter a promo code.", "info");
      else if (t.promo) T.toast(`Promo ${t.promo.code} applied.`, "success");
    };
    document
      .getElementById("promo-apply")
      .addEventListener("click", () => applyPromo(promoInput.value));
    promoInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyPromo(promoInput.value);
      }
    });
    form
      .querySelectorAll("[data-code]")
      .forEach((b) =>
        b.addEventListener("click", () => applyPromo(b.dataset.code)),
      );

    // Autosave text fields
    Object.entries(FIELD_MAP).forEach(([id, [group, key]]) => {
      const input = document.getElementById(id);
      // Any edit means details must be re-validated before checkout
      const store = () => {
        draft[group][key] = input.value;
        draft.ready = false;
        saveDraft();
      };
      input.addEventListener("input", store);
      input.addEventListener("change", store);
    });
    V.attachLive(FIELDS);

    // Submit → validate → checkout
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!T.cart.count()) {
        T.toast("Your cart is empty.", "error");
        return;
      }
      const firstBad = V.validateAll(FIELDS);
      const payOk = !!draft.payment;
      document
        .getElementById("payment-options")
        .classList.toggle("has-error", !payOk);
      if (firstBad || !payOk) {
        const target =
          firstBad || document.querySelector('input[name="payment"]');
        const count =
          document.querySelectorAll(".field.has-error").length +
          (payOk ? 0 : 1);
        T.toast(
          `Please fix ${count} highlighted field${count === 1 ? "" : "s"} before continuing.`,
          "error",
        );
        target.focus();
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        Object.keys(FIELDS).forEach((id) => {
          document.getElementById(id).dataset.touched = "1";
        });
        return;
      }
      // Normalise phone before saving
      draft.customer.phone = formatPhone(draft.customer.phone);
      const t = T.cart.totals(draft.delivery, draft.promo);
      if (draft.promo && !t.promo) draft.promo = ""; // drop invalid codes
      draft.ready = true;
      saveDraft();
      window.location.href = "checkout.html";
    });
  }

  function formatPhone(v) {
    let d = V.digits(v);
    if (d.startsWith("63")) d = "0" + d.slice(2);
    return d.replace(/^(\d{4})(\d{3})(\d{4})$/, "$1 $2 $3");
  }

  /** Re-render after cart changes, keeping keyboard focus where it was */
  function refresh(focusIndex, focusSelector) {
    if (!T.cart.count()) {
      renderEmpty();
      renderRecs();
      return;
    }
    renderItems();
    renderRecs();
    if (focusIndex !== undefined && focusSelector) {
      const btn = document.querySelector(
        `.cart-item[data-index="${focusIndex}"] ${focusSelector}`,
      );
      if (btn && !btn.disabled) btn.focus();
      else
        document
          .querySelector(
            `.cart-item[data-index="${focusIndex}"] [data-qty-input]`,
          )
          ?.focus();
    }
  }

  function renderRecs() {
    AI.renderInto(document.getElementById("ai-picks"), {
      context: T.cart.count() ? "cart" : "home",
      limit: 4,
    });
  }

  // Cards in the recommendation grid can add to cart → refresh the page state
  let idsKey = "";
  const currentIdsKey = () =>
    [...new Set(T.cart.items().map((i) => i.id))].sort().join(",");
  document.addEventListener("cart:change", () => {
    if (T.cart.count() && !document.getElementById("cart-form")) {
      renderLayout();
    }
    if (document.getElementById("cart-form") && T.cart.count()) {
      renderItems();
    }
    const k = currentIdsKey();
    if (k !== idsKey) {
      idsKey = k;
      renderRecs();
    }
  });
  idsKey = currentIdsKey();

  /* ---------- Init ---------- */
  if (T.cart.count()) {
    renderLayout();
    renderItems();
  } else renderEmpty();
  renderRecs();
})();

/* Checkout: review order, simulated payment, confirmation screen */
(function () {
  'use strict';
  const T = window.Tala;
  const V = window.TalaValidate;

  T.initPage('cart');

  const root = document.getElementById('checkout-root');
  const draft = T.storage.get(T.KEYS.checkout, null);

  /* ---------- Route ---------- */
  const orderId = T.params().get('order');
  const existing = orderId && T.storage.get(T.KEYS.orders, []).find((o) => o.id === orderId);
  if (existing) renderSuccess(existing);
  else if (!T.cart.count()) renderBlocked('cart');
  else if (!draft || !draft.ready || !draft.payment) renderBlocked('details');
  else renderReview();

  /* ---------- Guard states ---------- */
  function renderBlocked(reason) {
    const isCart = reason === 'cart';
    root.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${T.icon(isCart ? 'cart' : 'edit')}</div>
        <h1 style="font-size:1.6rem">${isCart ? 'Your cart is empty' : 'A few details are missing'}</h1>
        <p>${isCart ? 'Add products to your cart before checking out.' : 'Please enter your contact information, delivery address and payment method in your cart first.'}</p>
        <a class="btn btn-dark" href="${isCart ? 'catalog.html' : 'cart.html'}">${isCart ? 'Browse products' : 'Complete my details'} ${T.icon('arrowRight')}</a>
      </div>`;
  }

  /* ---------- Review & pay ---------- */
  function renderReview() {
    const c = draft.customer;
    const a = draft.address;
    const fullAddress = [a.street, a.barangay, a.city, a.province, a.zip].filter(Boolean).join(', ');

    root.innerHTML = `
      <div class="page-head" style="padding-top:0">
        <h1>Review &amp; place your order</h1>
        <p>Check that everything is correct. You can still make changes before confirming.</p>
      </div>
      <form class="checkout-layout" id="checkout-form" novalidate>
        <div>
          <section class="panel" aria-labelledby="rv-cust">
            <div class="review-block">
              <div>
                <h2 class="panel-title" id="rv-cust">${T.icon('user')} Customer information</h2>
                <dl>
                  <dt>Name</dt><dd>${T.escapeHtml(`${c.firstName} ${c.lastName}`)}</dd>
                  <dt>Email</dt><dd>${T.escapeHtml(c.email)}</dd>
                  <dt>Mobile</dt><dd>${T.escapeHtml(c.phone)}</dd>
                </dl>
              </div>
              <a class="btn btn-ghost btn-sm" href="cart.html#cust-title" aria-label="Edit customer information">${T.icon('edit')} Edit</a>
            </div>
          </section>

          <section class="panel" aria-labelledby="rv-addr">
            <div class="review-block">
              <div>
                <h2 class="panel-title" id="rv-addr">${T.icon('pin')} Delivery details</h2>
                <dl>
                  <dt>Address</dt><dd>${T.escapeHtml(fullAddress)}</dd>
                  ${a.landmark ? `<dt>Notes</dt><dd>${T.escapeHtml(a.landmark)}</dd>` : ''}
                  <dt>Option</dt><dd id="rv-delivery"></dd>
                  <dt>Estimated</dt><dd id="rv-eta"></dd>
                </dl>
              </div>
              <a class="btn btn-ghost btn-sm" href="cart.html#addr-title" aria-label="Edit delivery details">${T.icon('edit')} Edit</a>
            </div>
          </section>

          <section class="panel" aria-labelledby="rv-pay">
            <h2 class="panel-title" id="rv-pay">${T.icon('wallet')} Payment method</h2>
            <p class="notice notice-info">${T.icon('lock')}<span>This is a <strong>simulated payment</strong> for a UI prototype. Do not enter real card or account details. Nothing is charged or sent anywhere.</span></p>
            <fieldset style="border:0;padding:0;margin:0">
              <legend class="sr-only">Payment method</legend>
              <div class="option-cards" id="pay-options">
                ${Object.entries(T.PAYMENT_METHODS).map(([k, m]) => `
                  <label class="option-card has-dot">
                    <input type="radio" name="payment" value="${k}" ${draft.payment === k ? 'checked' : ''}>
                    <span class="opt-ico">${T.icon(m.icon)}</span>
                    <span><strong>${m.label}</strong><small>${m.note}</small></span>
                    <span class="check-dot" aria-hidden="true"></span>
                  </label>`).join('')}
              </div>
            </fieldset>

            <div class="pay-fields" data-pay="cod" hidden>
              <p style="margin:0" class="small">${T.icon('cash')} Please prepare <strong data-total-text></strong> in cash. Our rider will call <strong>${T.escapeHtml(c.phone)}</strong> before arriving.</p>
            </div>

            <div class="pay-fields" data-pay="ewallet" hidden>
              <div class="form-grid">
                <div class="field">
                  <label for="ew-provider">E-wallet provider <span class="req" aria-hidden="true">*</span></label>
                  <select id="ew-provider" required>
                    <option value="">Select e-wallet</option>
                    <option>GCash</option>
                    <option>Maya</option>
                    <option>ShopeePay</option>
                  </select>
                  <span class="error"></span>
                </div>
                <div class="field">
                  <label for="ew-number">E-wallet mobile number <span class="req" aria-hidden="true">*</span></label>
                  <input id="ew-number" type="tel" inputmode="tel" maxlength="16" value="${T.escapeHtml(c.phone)}" required>
                  <span class="error"></span>
                </div>
              </div>
              <p class="small muted" style="margin:12px 0 0">You'll see a simulated approval step when you confirm.</p>
            </div>

            <div class="pay-fields" data-pay="card" hidden>
              <p class="notice notice-warn" style="margin-bottom:14px">${T.icon('info')}<span>Demo test card: <strong>4242 4242 4242 4242</strong>, any future expiry, any 3-digit CVV.</span></p>
              <div class="form-grid">
                <div class="field span-2">
                  <label for="cd-name">Name on card <span class="req" aria-hidden="true">*</span></label>
                  <input id="cd-name" autocomplete="off" maxlength="60" value="${T.escapeHtml(`${c.firstName} ${c.lastName}`.toUpperCase())}" required>
                  <span class="error"></span>
                </div>
                <div class="field span-2">
                  <label for="cd-number">Card number <span class="req" aria-hidden="true">*</span></label>
                  <input id="cd-number" inputmode="numeric" autocomplete="off" maxlength="19" placeholder="4242 4242 4242 4242" required>
                  <span class="error"></span>
                </div>
                <div class="field">
                  <label for="cd-exp">Expiry (MM/YY) <span class="req" aria-hidden="true">*</span></label>
                  <input id="cd-exp" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="08/28" required>
                  <span class="error"></span>
                </div>
                <div class="field">
                  <label for="cd-cvv">CVV <span class="req" aria-hidden="true">*</span></label>
                  <input id="cd-cvv" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="123" required>
                  <span class="error"></span>
                </div>
              </div>
            </div>

            <div class="pay-fields" data-pay="bank" hidden>
              <dl class="bank-details">
                <dt>Bank</dt><dd>Sample Bank of Mindanao (demo)</dd>
                <dt>Account name</dt><dd>Tala Tech Trading</dd>
                <dt>Account no.</dt><dd>0000-1234-5678 (demo)</dd>
                <dt>Amount</dt><dd data-total-text></dd>
              </dl>
              <div class="field">
                <label class="check" for="bank-ack"><input type="checkbox" id="bank-ack"> I will transfer the exact amount within 24 hours and use my order number as the reference.</label>
                <span class="error"></span>
              </div>
            </div>
          </section>

          <section class="panel" aria-labelledby="rv-items">
            <div class="section-head" style="margin-bottom:14px;align-items:center">
              <h2 class="panel-title" id="rv-items" style="margin:0">${T.icon('box')} Items in this order</h2>
              <a class="btn btn-ghost btn-sm" href="cart.html" aria-label="Edit cart items">${T.icon('edit')} Edit cart</a>
            </div>
            <div class="order-lines" id="order-lines"></div>
          </section>
        </div>

        <aside class="summary" aria-labelledby="sum-title">
          <div class="panel">
            <h2 id="sum-title">Order summary</h2>
            <div id="summary-totals"></div>
            <p class="small" style="margin:-6px 0 14px">Paying with: <strong id="sum-pay"></strong></p>
            <div class="field" style="margin-bottom:16px">
              <label class="check" for="terms"><input type="checkbox" id="terms"> I agree to Tala Tech's terms of sale and 7-day return policy.</label>
              <span class="error"></span>
            </div>
            <button class="btn btn-dark btn-lg btn-block" type="submit" id="confirm-btn">${T.icon('lock')} Confirm Order</button>
            <p class="secure-note">${T.icon('shield')} Simulated checkout · no real payment</p>
          </div>
        </aside>
      </form>`;

    const form = document.getElementById('checkout-form');

    function update() {
      const t = T.cart.totals(draft.delivery, draft.promo);
      document.getElementById('summary-totals').innerHTML = T.totalsHtml(t);
      document.getElementById('order-lines').innerHTML = t.lines.map((l) => `
        <div class="order-line">
          <span class="thumb">${T.imgTag(l.product.images[0], '', '', '', 160)}<b aria-hidden="true">${l.qty}</b></span>
          <div><strong>${T.escapeHtml(l.product.name)}</strong><small>${T.escapeHtml(l.color)} · Qty ${l.qty} × ${T.peso(l.product.price)}</small></div>
          <span class="price" style="font-size:.98rem">${T.peso(l.lineTotal)}</span>
        </div>`).join('');
      document.getElementById('rv-delivery').textContent = `${t.option.label} (${t.deliveryFee === 0 ? 'Free' : T.peso(t.deliveryFee)})`;
      document.getElementById('rv-eta').textContent = etaText(draft.delivery);
      document.getElementById('sum-pay').textContent = T.PAYMENT_METHODS[draft.payment].label;
      document.querySelectorAll('[data-total-text]').forEach((el) => { el.textContent = T.peso(t.total); });
    }

    function showPayFields() {
      document.querySelectorAll('.pay-fields').forEach((el) => { el.hidden = el.dataset.pay !== draft.payment; });
    }

    form.querySelectorAll('input[name="payment"]').forEach((r) => r.addEventListener('change', () => {
      draft.payment = r.value;
      T.storage.set(T.KEYS.checkout, draft);
      showPayFields();
      update();
    }));

    // Input formatting for card fields
    const cdNum = document.getElementById('cd-number');
    cdNum.addEventListener('input', () => { cdNum.value = V.digits(cdNum.value).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); });
    const cdExp = document.getElementById('cd-exp');
    cdExp.addEventListener('input', (e) => {
      const d = V.digits(cdExp.value).slice(0, 4);
      cdExp.value = d.length > 2 || (d.length === 2 && e.inputType !== 'deleteContentBackward') ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
    });
    const cdCvv = document.getElementById('cd-cvv');
    cdCvv.addEventListener('input', () => { cdCvv.value = V.digits(cdCvv.value).slice(0, 4); });

    const PAY_RULES = {
      ewallet: { 'ew-provider': V.rules.required('E-wallet provider'), 'ew-number': V.rules.phPhone },
      card: { 'cd-name': V.rules.name('Name on card'), 'cd-number': V.rules.cardNumber, 'cd-exp': V.rules.expiry, 'cd-cvv': V.rules.cvv },
      bank: { 'bank-ack': V.rules.checked('Please confirm you will complete the bank transfer.') },
      cod: {}
    };
    const TERMS = { terms: V.rules.checked('Please accept the terms to place your order.') };
    Object.values(PAY_RULES).forEach((r) => V.attachLive(r));
    V.attachLive(TERMS);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!T.cart.count()) { renderBlocked('cart'); return; }
      const bad = V.validateAll({ ...PAY_RULES[draft.payment], ...TERMS });
      if (bad) {
        T.toast('Please complete the highlighted fields to place your order.', 'error');
        bad.focus();
        bad.scrollIntoView({ behavior: 'smooth', block: 'center' });
        Object.keys({ ...PAY_RULES[draft.payment], ...TERMS }).forEach((id) => { const el = document.getElementById(id); if (el) el.dataset.touched = '1'; });
        return;
      }
      placeOrder();
    });

    function placeOrder() {
      const btn = document.getElementById('confirm-btn');
      btn.disabled = true;
      btn.classList.add('is-loading');
      const steps = {
        cod: 'Placing your order…',
        ewallet: `Waiting for ${document.getElementById('ew-provider').value} approval…`,
        card: 'Authorising card…',
        bank: 'Reserving your order…'
      };
      btn.innerHTML = `<span class="spinner" aria-hidden="true"></span> ${steps[draft.payment]}`;
      btn.setAttribute('aria-busy', 'true');

      setTimeout(() => {
        const t = T.cart.totals(draft.delivery, draft.promo);
        const id = `TT-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
        let payDetail = '';
        if (draft.payment === 'ewallet') payDetail = `${document.getElementById('ew-provider').value} · ${document.getElementById('ew-number').value}`;
        if (draft.payment === 'card') payDetail = `Card ending •••• ${V.digits(cdNum.value).slice(-4)}`; // never store full card data
        const order = {
          id,
          placedAt: new Date().toISOString(),
          customer: { ...draft.customer },
          address: { ...draft.address },
          delivery: draft.delivery,
          payment: draft.payment,
          payDetail,
          promo: t.promo ? t.promo.code : '',
          lines: t.lines.map((l) => ({ id: l.id, name: l.product.name, image: l.product.images[0], color: l.color, qty: l.qty, price: l.product.price, lineTotal: l.lineTotal })),
          totals: { subtotal: t.subtotal, discount: t.discount, deliveryFee: t.deliveryFee, total: t.total, itemCount: t.itemCount, savings: t.savings }
        };
        const orders = T.storage.get(T.KEYS.orders, []);
        orders.unshift(order);
        T.storage.set(T.KEYS.orders, orders.slice(0, 20));
        T.cart.clear();
        // Keep contact/address for next time; reset one-time choices
        T.storage.set(T.KEYS.checkout, { customer: draft.customer, address: draft.address, delivery: 'standard', payment: '', promo: '' });
        history.replaceState(null, '', `checkout.html?order=${encodeURIComponent(id)}`);
        renderSuccess(order, true);
      }, 1600);
    }

    showPayFields();
    update();
  }

  function etaText(deliveryKey, from = new Date()) {
    const [minD, maxD] = deliveryKey === 'express' ? [1, 2] : [3, 5];
    const addBiz = (n) => {
      const d = new Date(from);
      let added = 0;
      while (added < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) added++; } // skip Sundays
      return d;
    };
    const fmt = (d) => d.toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' });
    return `${fmt(addBiz(minD))} – ${fmt(addBiz(maxD))}`;
  }

  /* ---------- Success ---------- */
  function renderSuccess(o, fresh) {
    const steps = document.getElementById('steps');
    steps.innerHTML = `
      <li class="is-done"><span class="dot">${T.icon('check')}</span><span class="step-text">Cart &amp; details</span></li>
      <li class="is-done"><span class="dot">${T.icon('check')}</span><span class="step-text">Review &amp; pay</span></li>
      <li class="is-current is-done" aria-current="step"><span class="dot">${T.icon('check')}</span><span class="step-text">Confirmation</span></li>`;
    document.title = `Order ${o.id} confirmed — Tala Tech`;
    const m = T.PAYMENT_METHODS[o.payment];
    const a = o.address;
    const payStatus = {
      cod: { title: 'Pay on delivery', text: `Prepare ${T.peso(o.totals.total)} in cash`, done: false },
      ewallet: { title: 'Payment approved (simulated)', text: o.payDetail, done: true },
      card: { title: 'Payment authorised (simulated)', text: o.payDetail, done: true },
      bank: { title: 'Awaiting bank transfer', text: `Use reference ${o.id}`, done: false }
    }[o.payment];

    root.innerHTML = `
      <section class="success" aria-labelledby="success-title">
        <div class="success-icon">${T.icon('check')}</div>
        <h1 id="success-title" tabindex="-1">Thank you, ${T.escapeHtml(o.customer.firstName)}! Your order is confirmed.</h1>
        <p class="lead">We've sent a confirmation to <strong>${T.escapeHtml(o.customer.email)}</strong> <span class="small">(simulated)</span>. Your gadgets are being prepared for shipping.</p>
        <p class="order-id">Order number <strong>${T.escapeHtml(o.id)}</strong></p>

        <div class="success-grid">
          <div class="panel">
            <h2 class="panel-title">${T.icon('truck')} Delivery</h2>
            <p style="margin-bottom:6px"><strong>${T.escapeHtml(`${o.customer.firstName} ${o.customer.lastName}`)}</strong> · ${T.escapeHtml(o.customer.phone)}</p>
            <p class="muted small">${T.escapeHtml([a.street, a.barangay, a.city, a.province, a.zip].filter(Boolean).join(', '))}</p>
            <ol class="timeline">
              <li class="done"><strong>Order placed</strong><small>${new Date(o.placedAt).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}</small></li>
              <li class="${payStatus.done ? 'done' : ''}"><strong>${payStatus.title}</strong><small>${T.escapeHtml(payStatus.text)}</small></li>
              <li><strong>Packed &amp; shipped</strong><small>Within 24 hours</small></li>
              <li><strong>Estimated delivery</strong><small>${etaText(o.delivery, new Date(o.placedAt))} · ${T.PRICING.delivery[o.delivery].label}</small></li>
            </ol>
          </div>
          <div class="panel">
            <h2 class="panel-title">${T.icon('box')} Order summary</h2>
            <div class="order-lines">
              ${o.lines.map((l) => `
                <div class="order-line">
                  <span class="thumb">${T.imgTag(l.image, '', '', '', 160)}<b aria-hidden="true">${l.qty}</b></span>
                  <div><strong>${T.escapeHtml(l.name)}</strong><small>${T.escapeHtml(l.color)} · Qty ${l.qty}</small></div>
                  <span style="font-weight:700">${T.peso(l.lineTotal)}</span>
                </div>`).join('')}
            </div>
            <div class="summary-lines">
              <div class="summary-line"><span>Subtotal</span><span>${T.peso(o.totals.subtotal)}</span></div>
              ${o.totals.discount ? `<div class="summary-line discount"><span>Promo (${T.escapeHtml(o.promo)})</span><span>−${T.peso(o.totals.discount)}</span></div>` : ''}
              <div class="summary-line ${o.totals.deliveryFee === 0 ? 'free' : ''}"><span>Delivery fee</span><span>${o.totals.deliveryFee === 0 ? 'FREE' : T.peso(o.totals.deliveryFee)}</span></div>
            </div>
            <div class="summary-total"><span>Total</span><span class="price">${T.peso(o.totals.total)}</span></div>
            <p class="small muted" style="margin:6px 0 0">Payment: ${m.label}</p>
          </div>
        </div>

        <p class="notice notice-info" style="text-align:left">${T.icon('info')}<span>This order was placed in a <strong>UI prototype</strong>. No payment was processed and no items will be shipped.</span></p>

        <div class="success-actions">
          <a class="btn btn-dark btn-lg" href="catalog.html">Continue shopping ${T.icon('arrowRight')}</a>
          <button class="btn btn-outline btn-lg" type="button" id="print-btn">Print receipt</button>
          <a class="btn btn-ghost btn-lg" href="index.html">Back to home</a>
        </div>
      </section>`;
    document.getElementById('print-btn').addEventListener('click', () => window.print());
    window.scrollTo({ top: 0, behavior: fresh ? 'smooth' : 'auto' });
    document.getElementById('success-title').focus({ preventScroll: true });
    if (fresh) T.toast(`Order ${o.id} placed successfully!`, 'success');
  }
})();

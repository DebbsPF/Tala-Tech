/* ==========================================================================
   Form validation helpers (Cart & Checkout)
   Each rule returns an error message, or '' when valid.
   ========================================================================== */
(function () {
  'use strict';
  const T = window.Tala;

  const digits = (v) => String(v || '').replace(/\D/g, '');

  const rules = {
    required: (label) => (v) => (String(v || '').trim() ? '' : `${label} is required.`),
    name: (label) => (v) => {
      v = String(v || '').trim();
      if (!v) return `${label} is required.`;
      if (v.length < 2) return `${label} must be at least 2 characters.`;
      if (!/^[A-Za-zÀ-ÿñÑ .'-]+$/.test(v)) return `${label} can only contain letters, spaces, apostrophes and hyphens.`;
      return '';
    },
    email: (v) => {
      v = String(v || '').trim();
      if (!v) return 'Email address is required.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email address, e.g. juan.delacruz@email.com.';
    },
    phPhone: (v) => {
      const d = digits(v);
      if (!d) return 'Mobile number is required.';
      return /^(09\d{9}|639\d{9})$/.test(d) ? '' : 'Enter a valid PH mobile number, e.g. 0917 123 4567.';
    },
    minLen: (label, n) => (v) => {
      v = String(v || '').trim();
      if (!v) return `${label} is required.`;
      return v.length >= n ? '' : `${label} looks too short. Please add more detail.`;
    },
    zip: (v) => (/^\d{4}$/.test(String(v || '').trim()) ? '' : 'Enter a 4-digit ZIP code, e.g. 8600.'),
    cardNumber: (v) => {
      const d = digits(v);
      if (!d) return 'Card number is required.';
      if (d.length < 15 || d.length > 16) return 'Card number must be 15–16 digits.';
      // Luhn checksum
      let sum = 0;
      for (let i = 0; i < d.length; i++) {
        let n = +d[d.length - 1 - i];
        if (i % 2) { n *= 2; if (n > 9) n -= 9; }
        sum += n;
      }
      return sum % 10 === 0 ? '' : 'This card number is not valid. For the demo use 4242 4242 4242 4242.';
    },
    expiry: (v) => {
      const m = String(v || '').match(/^(\d{2})\s*\/\s*(\d{2})$/);
      if (!m) return 'Use MM/YY format, e.g. 08/28.';
      const month = +m[1];
      const year = 2000 + +m[2];
      if (month < 1 || month > 12) return 'Month must be between 01 and 12.';
      const now = new Date();
      if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return 'This card has expired.';
      return '';
    },
    cvv: (v) => (/^\d{3,4}$/.test(String(v || '').trim()) ? '' : 'CVV is the 3–4 digits on the back of the card.'),
    checked: (msg) => (v) => (v ? '' : msg)
  };

  /** Shows/clears the error state of one input inside a .field wrapper */
  function showError(input, msg) {
    const field = input.closest('.field');
    if (!field) return;
    let err = field.querySelector('.error');
    if (!err) {
      err = document.createElement('span');
      err.className = 'error';
      field.appendChild(err);
    }
    if (!err.id) err.id = `${input.id}-error`;
    const describedBy = new Set((input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
    describedBy.add(err.id);
    input.setAttribute('aria-describedby', [...describedBy].join(' '));
    field.classList.toggle('has-error', !!msg);
    field.classList.toggle('is-valid', !msg && !!String(input.value || '').trim());
    input.setAttribute('aria-invalid', String(!!msg));
    err.innerHTML = msg ? `${T.icon('alert')} <span>${T.escapeHtml(msg)}</span>` : '';
  }

  /**
   * Validates a map of { inputId: ruleFn }. Returns the first invalid input (or null).
   * Inputs that are hidden (inside [hidden]) are skipped.
   */
  function validateAll(map) {
    let first = null;
    Object.entries(map).forEach(([id, rule]) => {
      const input = document.getElementById(id);
      if (!input || input.closest('[hidden]')) return;
      const value = input.type === 'checkbox' ? input.checked : input.value;
      const msg = rule(value);
      showError(input, msg);
      if (msg && !first) first = input;
    });
    return first;
  }

  /** Live re-validation after the first blur */
  function attachLive(map) {
    Object.entries(map).forEach(([id, rule]) => {
      const input = document.getElementById(id);
      if (!input) return;
      const run = () => showError(input, rule(input.type === 'checkbox' ? input.checked : input.value));
      input.addEventListener('blur', () => { if (input.value || input.dataset.touched) { input.dataset.touched = '1'; run(); } });
      input.addEventListener(input.tagName === 'SELECT' || input.type === 'checkbox' ? 'change' : 'input', () => { if (input.dataset.touched) run(); });
    });
  }

  window.TalaValidate = { rules, showError, validateAll, attachLive, digits };
})();

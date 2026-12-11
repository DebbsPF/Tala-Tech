/* Home page */
(function () {
  "use strict";
  const T = window.Tala;
  const AI = window.TalaAI;

  T.initPage("home");

  /* Hero floating product */
  const heroP = T.productById("aurora-anc-headphones");
  // document.getElementById('hero-float').innerHTML = `
  //   ${T.imgTag(heroP.images[0], '', '', 'loading="eager"', 160)}
  //   <div><small>Bestseller</small><strong>${T.escapeHtml(heroP.name)}</strong>
  //   <span class="price">${T.peso(heroP.price)}</span> <span class="price-old">${T.peso(heroP.oldPrice)}</span></div>`;
  // document.getElementById('hero-float').setAttribute('aria-label', `Bestseller: ${heroP.name}, ${T.peso(heroP.price)}`);

  /* Categories */
  document.getElementById("cat-grid").innerHTML = T.categories
    .map((c) => {
      const n = T.products.filter((p) => p.category === c.id).length;
      return `<a class="cat-tile" href="catalog.html?cat=${c.id}">
        <span class="cat-ico">${T.icon(c.icon)}</span>
        <div><strong>${c.name}</strong><span>${n} products · ${c.blurb}</span></div>
      </a>`;
    })
    .join("");

  /* Featured tabs */
  const collections = {
    featured: () => T.products.filter((p) => p.featured),
    new: () =>
      [...T.products]
        .sort((a, b) => new Date(b.added) - new Date(a.added))
        .slice(0, 8),
    top: () =>
      [...T.products]
        .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
        .slice(0, 8),
  };
  const grid = document.getElementById("featured-grid");
  const tabs = [...document.querySelectorAll('#featured-tabs [role="tab"]')];
  function showCollection(key) {
    tabs.forEach((t) => {
      const on = t.dataset.tab === key;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    grid.setAttribute("aria-labelledby", `tab-${key}`);
    grid.innerHTML = collections[key]()
      .slice(0, 8)
      .map((p) => T.productCard(p))
      .join("");
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => showCollection(t.dataset.tab));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next =
        tabs[
          (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length
        ];
      next.focus();
      showCollection(next.dataset.tab);
    });
  });
  showCollection("featured");
  T.bindCardActions(grid);

  /* Copy promo code */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(code);
        T.toast(
          `Code ${code} copied. Paste it in your cart to apply.`,
          "success",
          { label: "Go to cart", href: "cart.html" },
        );
      } catch (e) {
        T.toast(`Use code ${code} in your cart.`, "info", {
          label: "Go to cart",
          href: "cart.html",
        });
      }
      btn.textContent = "Copied!";
      setTimeout(() => {
        btn.textContent = "Copy code";
      }, 2000);
    });
  });

  /* AI picks */
  // const aiSection = document.getElementById("ai-picks");
  // function renderAI() {
  //   const prof = AI.profile();
  //   AI.renderInto(aiSection, { context: "home", limit: 4 });
  //   const bars = document.getElementById("ai-bars");
  //   const subtitle = document.getElementById("ai-subtitle");
  //   if (!prof.hasData) {
  //     subtitle.textContent =
  //       "No browsing history yet, so here are trending picks. View a few products and these recommendations will adapt to you.";
  //     bars.innerHTML = `<p class="small muted" style="margin:0">Start browsing. Your top categories will appear here.</p>`;
  //   } else {
  //     subtitle.textContent =
  //       "Personalised from the products you viewed, saved and added to cart. Each card explains why it was picked.";
  //     bars.innerHTML = AI.insights()
  //       .map(
  //         (i) => `
  //       <div class="bar-row">
  //         <div class="bar-row-top"><span>${i.category.name}</span><span>${i.pct}%</span></div>
  //         <div class="bar" role="progressbar" aria-label="${i.category.name} interest" aria-valuenow="${i.pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${i.pct}%"></span></div>
  //       </div>`,
  //       )
  //       .join("");
  //   }
  // }
  // renderAI();
  // document.addEventListener("ai:reset", () => {
  //   renderAI();
  //   renderRecent();
  // });
  // document.addEventListener("cart:change", renderAI);

  /* Flash deal with countdown to midnight */
  // const dealP = T.productById("pulse-pods-pro");
  // const deal = document.getElementById("deal");
  // const sold = 34;
  // const soldPct = Math.round((sold / (sold + dealP.stock)) * 100);
  // deal.innerHTML = `
  //   <!--<div class="deal-media">${T.imgTag(dealP.images[0], dealP.name)}</div>
  //   <div class="deal-copy">
  //     <p class="eyebrow">${T.icon("clock")} Deal of the day</p>
  //     <h2 id="deal-title">${T.escapeHtml(dealP.name)}</h2>
  //     <p>${T.escapeHtml(dealP.short)} Today only, while stocks last.</p>
  //     <div class="countdown" aria-live="off" aria-label="Time left for this deal">
  //       <div><strong data-cd="h">00</strong><span>Hours</span></div>
  //       <div><strong data-cd="m">00</strong><span>Mins</span></div>
  //       <div><strong data-cd="s">00</strong><span>Secs</span></div>
  //     </div>
  //     <div class="deal-price"><span class="price">${T.peso(dealP.price)}</span><span class="price-old">${T.peso(dealP.oldPrice)}</span><span class="badge badge-sale">−${T.discountPct(dealP)}%</span></div>
  //     <div class="stock-meter">
  //       <div class="bar" role="progressbar" aria-label="Deal stock claimed" aria-valuenow="${soldPct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${soldPct}%"></span></div>
  //       <p>${soldPct}% claimed · only ${dealP.stock} left</p>
  //     </div>
  //     <div class="hero-ctas">
  //       <button class="btn btn-accent btn-lg" type="button" data-deal-add>${T.icon("cart")} Add to cart</button>
  //       <a class="btn btn-ghost btn-lg" style="color:#fff" href="product.html?id=${dealP.id}">View details</a>
  //     </div>
  //   </div>-->`;
  // deal.querySelector("[data-deal-add]").addEventListener("click", (e) => {
  //   const res = T.cart.add(dealP.id, 1);
  //   T.toast(
  //     res.message,
  //     res.ok ? "success" : "error",
  //     res.ok ? { label: "View cart", href: "cart.html" } : null,
  //   );
  //   if (res.ok) T.pulse(e.currentTarget);
  // });
  // function tick() {
  //   const now = new Date();
  //   const end = new Date(now);
  //   end.setHours(24, 0, 0, 0);
  //   let s = Math.max(0, Math.floor((end - now) / 1000));
  //   const h = Math.floor(s / 3600);
  //   s -= h * 3600;
  //   const m = Math.floor(s / 60);
  //   s -= m * 60;
  //   deal.querySelector('[data-cd="h"]').textContent = String(h).padStart(
  //     2,
  //     "0",
  //   );
  //   deal.querySelector('[data-cd="m"]').textContent = String(m).padStart(
  //     2,
  //     "0",
  //   );
  //   deal.querySelector('[data-cd="s"]').textContent = String(s).padStart(
  //     2,
  //     "0",
  //   );
  // }
  // tick();
  // setInterval(tick, 1000);

  /* Recently viewed */
  function renderRecent() {
    const ids = AI.history()
      .slice(0, 4)
      .map((v) => v.id);
    const section = document.getElementById("recent");
    section.hidden = ids.length === 0;
    const g = document.getElementById("recent-grid");
    g.innerHTML = ids.map((id) => T.productCard(T.productById(id))).join("");
    T.bindCardActions(g);
  }
  renderRecent();

  /* Newsletter validation */
  const form = document.getElementById("newsletter-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = form.querySelector("input");
    const field = input.closest(".field");
    const err = document.getElementById("news-error");
    const v = input.value.trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    field.classList.toggle("has-error", !ok);
    input.setAttribute("aria-invalid", String(!ok));
    if (!ok) {
      err.innerHTML = `${T.icon("alert")} ${v ? "Please enter a valid email address, e.g. juan@email.com." : "Please enter your email address."}`;
      input.focus();
      return;
    }
    form.reset();
    field.classList.remove("has-error");
    T.toast(
      `Thanks! Flash-deal alerts will be sent to ${v}. (Prototype only, no email is sent.)`,
      "success",
    );
  });
})();

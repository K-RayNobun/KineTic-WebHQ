/* ==========================================================================
   Kmer Sneakers — script unique (4 pages)
   Panier simulé, filtres, formulaires validés, suivi de commande, animations
   ========================================================================== */
"use strict";

(function () {
  /* ------------------------------ Utilitaires --------------------------- */
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const fmt = (n) => n.toLocaleString("fr-FR") + " FCFA";
  const fmtNum = (n) => n.toLocaleString("fr-FR");

  const store = {
    get(key, fallback) {
      try { const v = sessionStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
      catch (e) { return fallback; }
    },
    set(key, val) {
      try { sessionStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
    }
  };

  /* ------------------------------- Données ------------------------------ */
  const CAT_LABELS = {
    running: "Running", lifestyle: "Lifestyle", basketball: "Basketball", streetwear: "Streetwear"
  };

  const PRODUCTS = [
    { id: 1,  name: "Air Motion 270",     brand: "Nike",        cat: "running",    price: 45000, old: null,  badge: "nouveau", sizes: [38, 39, 40, 41, 42, 43, 44, 45], tone: 1, color: "#FF6B00", feat: true },
    { id: 2,  name: "Urban Street",       brand: "Adidas",      cat: "lifestyle",  price: 38000, old: null,  badge: null,       sizes: [39, 40, 41, 42, 43, 44],       tone: 4, color: "#D7DAE0", feat: false },
    { id: 3,  name: "Court Pro Mid",      brand: "Puma",        cat: "basketball", price: 42000, old: 49000, badge: "promo",    sizes: [40, 41, 42, 43, 44, 45],       tone: 2, color: "#E23A3A", feat: true },
    { id: 4,  name: "574 Classic",        brand: "New Balance", cat: "lifestyle",  price: 52000, old: null,  badge: null,       sizes: [38, 39, 40, 41, 42, 43, 44],  tone: 4, color: "#B9BDC6", feat: false },
    { id: 5,  name: "Dunk High Retro",    brand: "Nike",        cat: "lifestyle",  price: 68000, old: null,  badge: "nouveau", sizes: [39, 40, 41, 42, 43, 44, 45],  tone: 3, color: "#F2B705", feat: true },
    { id: 6,  name: "Hoops Elite 2",      brand: "Adidas",      cat: "basketball", price: 55000, old: 62000, badge: "promo",    sizes: [40, 41, 42, 43, 44, 45, 46],  tone: 1, color: "#FF6B00", feat: true },
    { id: 7,  name: "Velocity Runner",   brand: "Puma",        cat: "running",    price: 36000, old: null,  badge: null,       sizes: [38, 39, 40, 41, 42, 43, 44],  tone: 2, color: "#E23A3A", feat: false },
    { id: 8,  name: "Classic Leather",    brand: "Reebok",      cat: "lifestyle",  price: 41000, old: null,  badge: null,       sizes: [38, 39, 40, 41, 42, 43],       tone: 4, color: "#D7DAE0", feat: false },
    { id: 9,  name: "Air Zoom Fusion",    brand: "Nike",        cat: "running",    price: 59000, old: null,  badge: "nouveau", sizes: [39, 40, 41, 42, 43, 44, 45],  tone: 3, color: "#F2B705", feat: true },
    { id: 10, name: "RS-X Chunky Street", brand: "Puma",        cat: "streetwear", price: 47000, old: null,  badge: null,       sizes: [39, 40, 41, 42, 43, 44],       tone: 6, color: "#B9BDC6", feat: false },
    { id: 11, name: "Cross Sprint FX",   brand: "Reebok",      cat: "running",    price: 39000, old: null,  badge: null,       sizes: [38, 39, 40, 41, 42, 43, 44, 45], tone: 2, color: "#E23A3A", feat: false },
    { id: 12, name: "Street Bold 9060",   brand: "New Balance", cat: "streetwear", price: 44000, old: 50000, badge: "promo",    sizes: [38, 39, 40, 41, 42, 43],       tone: 5, color: "#FF6B00", feat: true }
  ];

  const QUARTIERS = [
    "Akwa (Douala)", "Bonapriso (Douala)", "Bonamoussadi (Douala)",
    "Makepe (Douala)", "Ndogbong (Douala)", "Deido (Douala)", "Logpom (Douala)",
    "Bastos (Yaoundé)", "Odza (Yaoundé)", "Mvan (Yaoundé)", "Autre ville"
  ];

  const PHONE_RE = /^(?:\+?237)?6[0-9]{8}$/;

  /* ------------------------------ Fragments SVG ------------------------- */
  const SNEAKER_PATHS =
    '<ellipse class="sn-shadow" cx="130" cy="119" rx="102" ry="6"/>' +
    '<path class="sn-sole" d="M20 82h220c2 14-6 26-26 28H46C26 108 18 96 20 82z"/>' +
    '<path class="sn-mid" d="M20 82h220v6H20z"/>' +
    '<path class="sn-upper" d="M20 84c-2-16 10-26 26-30l40-10c10-12 24-15 38-11l36 10c28 8 46 16 62 29 6 5 10 9 10 14H20z"/>' +
    '<path class="sn-collar" d="M64 46c8-10 18-13 26-11l6 2-10 8-20 6z"/>' +
    '<path class="sn-lace" d="M104 52l16 10M124 46l16 10M144 46l14 10"/>' +
    '<path class="sn-accent" d="M92 80c16-16 44-18 66-10l-6 12H90z"/>';

  const ICONS = {
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.6 12.2A2 2 0 0 0 9.6 18h8.8a2 2 0 0 0 2-1.6L22 8H6"/><circle cx="10" cy="21" r="1.5"/><circle cx="18" cy="21" r="1.5"/></svg>',
    plus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    checkBig: '<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    truck: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 7h13v10H1z"/><path d="M14 10h4l4 4v3h-8z"/><circle cx="6" cy="19.5" r="1.8"/><circle cx="17.5" cy="19.5" r="1.8"/></svg>',
    info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M12 11v5"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/></svg>'
  };

  /* ------------------------------- Panier ------------------------------- */
  const CART_KEY = "ks_cart";
  let cart = store.get(CART_KEY, []);
  let drawerView = "cart";
  let lastOrder = null;

  const findProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));
  const cartCount = () => cart.reduce((s, it) => s + it.qty, 0);
  const cartTotal = () => cart.reduce((s, it) => s + it.qty * findProduct(it.id).price, 0);

  function saveCart() { store.set(CART_KEY, cart); }

  function updateBadge() {
    const badge = $("#cartCount");
    if (!badge) return;
    const n = cartCount();
    badge.textContent = String(n);
    badge.classList.toggle("hidden", n === 0);
  }

  function addToCart(id, size) {
    const p = findProduct(id);
    if (!p) return;
    let chosenSize = size;
    if (!chosenSize || !p.sizes.includes(Number(chosenSize))) {
      chosenSize = p.sizes[Math.floor(p.sizes.length / 2)];
    }
    chosenSize = Number(chosenSize);
    const existing = cart.find((it) => it.id === p.id && it.size === chosenSize);
    if (existing) existing.qty += 1;
    else cart.push({ id: p.id, size: chosenSize, qty: 1 });
    saveCart();
    updateBadge();
    showToast(p.name + " (taille " + chosenSize + ") ajoutée au panier");
    if (document.body.classList.contains("drawer-open")) renderDrawer();
  }

  function changeQty(id, size, delta) {
    const idx = cart.findIndex((it) => it.id === Number(id) && it.size === Number(size));
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCart();
    updateBadge();
    renderDrawer();
  }

  function removeItem(id, size) {
    cart = cart.filter((it) => !(it.id === Number(id) && it.size === Number(size)));
    saveCart();
    updateBadge();
    renderDrawer();
  }

  /* ------------------------------ Toast --------------------------------- */
  let toastTimer = null;
  function showToast(msg) {
    const t = $("#toast");
    if (!t) return;
    t.innerHTML = ICONS.check + "<span>" + msg + "</span>";
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* ------------------------------ Drawer -------------------------------- */
  function injectChrome() {
    document.body.insertAdjacentHTML("beforeend", `
      <div class="drawer-overlay" id="drawerOverlay"></div>
      <aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Panier" aria-hidden="true">
        <div class="drawer-head">
          <h3>Panier <span class="drawer-count" id="drawerCount"></span></h3>
          <button class="icon-btn" id="drawerClose" aria-label="Fermer le panier">${ICONS.close}</button>
        </div>
        <div class="drawer-body" id="drawerBody"></div>
        <div class="drawer-foot" id="drawerFoot"></div>
      </aside>
      <div class="toast" id="toast" role="status" aria-live="polite"></div>
    `);
  }

  function openDrawer(view) {
    drawerView = view || "cart";
    renderDrawer();
    document.body.classList.add("drawer-open");
    $("#drawer").setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    document.body.classList.remove("drawer-open");
    $("#drawer").setAttribute("aria-hidden", "true");
  }

  function renderDrawer() {
    const body = $("#drawerBody");
    const foot = $("#drawerFoot");
    if (!body) return;
    $("#drawerCount").textContent = cartCount() ? "(" + cartCount() + ")" : "";

    if (drawerView === "cart") {
      foot.innerHTML = "";
      if (cart.length === 0) {
        body.innerHTML = `
          <div class="cart-empty">
            ${ICONS.cart}
            <p>Ton panier est vide.<br>Lâche tes paires dans la boutique.</p>
            <a class="btn btn-primary" href="boutique.html">Voir la boutique</a>
          </div>`;
        return;
      }
      const items = cart.map((it) => {
        const p = findProduct(it.id);
        return `
        <div class="cart-item">
          <div class="cart-thumb ph--${p.tone}" style="background:var(--g)">
            <svg class="sneaker" style="color:${p.color}" viewBox="0 0 260 130" aria-hidden="true">${SNEAKER_PATHS}</svg>
          </div>
          <div class="cart-item-info">
            <h4>${p.name}</h4>
            <span class="cart-item-meta">${p.brand} — taille ${it.size}</span>
            <div class="cart-item-price">${fmtNum(p.price)} F</div>
          </div>
          <div class="cart-item-side">
            <div class="qty">
              <button type="button" data-dec="${it.id}" data-size="${it.size}" aria-label="Retirer une paire ${p.name}">${ICONS.minus}</button>
              <span>${it.qty}</span>
              <button type="button" data-inc="${it.id}" data-size="${it.size}" aria-label="Ajouter une paire ${p.name}">${ICONS.plus}</button>
            </div>
            <span class="cart-item-price">${fmtNum(p.price * it.qty)} F</span>
            <button type="button" class="remove-btn" data-remove="${it.id}" data-size="${it.size}">Retirer</button>
          </div>
        </div>`;
      }).join("");

      const delivery = cartTotal() >= 80000 ? 0 : 1500;
      body.innerHTML = `
        <div class="cart-list">${items}</div>
        <div class="cart-totals">
          <div class="cart-total-row"><span>Sous-total</span><span>${fmt(cartTotal())}</span></div>
          <div class="cart-total-row"><span>Livraison (Douala)</span><span>${delivery === 0 ? "Offerte" : fmt(delivery)}</span></div>
          <div class="cart-total-row total"><span>Total</span><strong>${fmt(cartTotal() + delivery)}</strong></div>
        </div>`;
      foot.innerHTML = `
        <button class="btn btn-primary btn-block" id="goOrderForm">Commander</button>
        <p style="color:var(--gray);font-size:.8rem;text-align:center;margin-top:.7rem">
          Paiement à la livraison — aucune carte requise
        </p>`;
      $("#goOrderForm").addEventListener("click", () => { drawerView = "form"; renderDrawer(); });
    }

    else if (drawerView === "form") {
      foot.innerHTML = "";
      const delivery = cartTotal() >= 80000 ? 0 : 1500;
      const options = QUARTIERS.map((q) => `<option value="${q}">${q}</option>`).join("");
      body.innerHTML = `
        <h3 style="font-size:1.2rem;margin-bottom:1rem">Finaliser la commande</h3>
        <div class="order-recap"><span>${cartCount()} paire(s) — Total</span><strong>${fmt(cartTotal() + delivery)}</strong></div>
        <form id="orderForm" novalidate>
          <div class="field">
            <label for="oName">Nom complet <span class="req" aria-hidden="true">*</span></label>
            <input type="text" id="oName" autocomplete="name" placeholder="Ex : Emmanuel Nkoulou">
            <p class="field-error" id="err-oName"></p>
          </div>
          <div class="field">
            <label for="oPhone">Téléphone <span class="req" aria-hidden="true">*</span></label>
            <input type="tel" id="oPhone" autocomplete="tel" placeholder="Ex : 699 12 34 56">
            <p class="field-error" id="err-oPhone"></p>
          </div>
          <div class="field">
            <label for="oArea">Quartier de livraison <span class="req" aria-hidden="true">*</span></label>
            <div class="select-wrap" style="display:flex;width:100%">
              <select id="oArea">
                <option value="">Choisir un quartier</option>
                ${options}
              </select>
            </div>
            <p class="field-error" id="err-oArea"></p>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-ghost" id="backToCart">Retour</button>
            <button type="submit" class="btn btn-primary">Confirmer la commande</button>
          </div>
        </form>`;
      $("#backToCart").addEventListener("click", () => { drawerView = "cart"; renderDrawer(); });
      $("#orderForm").addEventListener("submit", (e) => submitOrder(e, delivery));
    }

    else if (drawerView === "done") {
      foot.innerHTML = "";
      body.innerHTML = `
        <div class="confirm">
          <div class="confirm-check">${ICONS.checkBig}</div>
          <h3>Commande confirmée</h3>
          <span class="order-ref">${lastOrder.ref}</span>
          <p>Merci ${lastOrder.name} ! Un conseiller t'appelle au <strong style="color:var(--white)">${lastOrder.phone}</strong>
          pour confirmer la livraison à ${lastOrder.area}. Conserve ton numéro de commande.</p>
          <div class="order-recap" style="margin-top:1.2rem">
            <span>${lastOrder.items} paire(s) payables à la réception</span>
            <strong>${fmt(lastOrder.total)}</strong>
          </div>
          <a class="btn btn-primary" href="livraison.html">Suivre ma commande</a>
          <button class="btn btn-ghost" id="doneContinue" type="button">Continuer mes achats</button>
        </div>`;
      $("#doneContinue").addEventListener("click", closeDrawer);
    }
  }

  function setFieldError(inputId, messageId, msg) {
    const input = $("#" + inputId);
    const err = $("#" + messageId);
    if (msg) { input.classList.add("invalid"); err.textContent = msg; }
    else { input.classList.remove("invalid"); err.textContent = ""; }
    return !msg;
  }

  function submitOrder(e, delivery) {
    e.preventDefault();
    const nameOk = setFieldError("oName", "err-oName",
      $("#oName").value.trim().length >= 3 ? "" : "Indique ton nom complet (3 caractères minimum).");
    const phoneRaw = $("#oPhone").value.replace(/[\s.-]/g, "");
    const phoneOk = setFieldError("oPhone", "err-oPhone",
      PHONE_RE.test(phoneRaw) ? "" : "Numéro invalide. Format attendu : 699 12 34 56.");
    const areaOk = setFieldError("oArea", "err-oArea",
      $("#oArea").value ? "" : "Choisis ton quartier de livraison.");
    if (!(nameOk && phoneOk && areaOk)) return;

    const ref = "KMR-" + String(Math.floor(10000 + Math.random() * 89999));
    lastOrder = {
      ref: ref,
      name: $("#oName").value.trim().split(" ")[0],
      phone: $("#oPhone").value.trim(),
      area: $("#oArea").value,
      items: cartCount(),
      total: cartTotal() + delivery
    };
    store.set("ks_last_order", lastOrder);
    cart = [];
    saveCart();
    updateBadge();
    drawerView = "done";
    renderDrawer();
    showToast("Commande " + ref + " confirmée");
  }

  /* ------------------------- Rendu des produits ------------------------- */
  function cardHTML(p) {
    const badge = p.badge === "promo"
      ? '<span class="badge badge-promo">Promo</span>'
      : p.badge === "nouveau"
        ? '<span class="badge badge-new">Nouveau</span>'
        : "";
    const old = p.old ? `<s>${fmtNum(p.old)} FCFA</s>` : "";
    return `
    <article class="product-card">
      <div class="ph ph--${p.tone}">
        ${badge}
        <svg class="sneaker" style="color:${p.color}" viewBox="0 0 260 130" aria-hidden="true">${SNEAKER_PATHS}</svg>
        <button class="quick-add" type="button" data-add="${p.id}" aria-label="Ajouter ${p.name} au panier">${ICONS.plus}</button>
      </div>
      <div class="product-info">
        <span class="product-brand">${p.brand} — ${CAT_LABELS[p.cat]}</span>
        <h3 class="product-name">${p.name}</h3>
        <span class="product-sizes">Pointures ${p.sizes[0]} à ${p.sizes[p.sizes.length - 1]}</span>
        <div class="product-price">
          <strong>${fmtNum(p.price)}</strong><span class="unit">FCFA</span>${old}
        </div>
        <button class="btn btn-primary btn-add" type="button" data-add="${p.id}">Ajouter au panier</button>
      </div>
    </article>`;
  }

  function renderGrid(container, list) {
    if (!container) return;
    if (list.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          ${ICONS.search}
          <p>Aucun modèle ne correspond à ces filtres.<br>Essaie une autre pointure ou une autre marque.</p>
          <button class="btn btn-ghost btn-sm" type="button" id="emptyReset">Réinitialiser les filtres</button>
        </div>`;
      const r = $("#emptyReset");
      if (r) r.addEventListener("click", () => { resetFilters(); });
      return;
    }
    container.innerHTML = list.map(cardHTML).join("");
  }

  /* ------------------------------ Boutique ------------------------------ */
  const state = { cat: "all", brand: "all", size: null, price: "all", sort: "default" };

  function applyFilters() {
    let list = PRODUCTS.slice();
    if (state.cat !== "all") list = list.filter((p) => p.cat === state.cat);
    if (state.brand !== "all") list = list.filter((p) => p.brand === state.brand);
    if (state.size) list = list.filter((p) => p.sizes.includes(state.size));
    if (state.price === "lt40") list = list.filter((p) => p.price < 40000);
    if (state.price === "40-55") list = list.filter((p) => p.price >= 40000 && p.price <= 55000);
    if (state.price === "gt55") list = list.filter((p) => p.price > 55000);
    if (state.sort === "asc") list.sort((a, b) => a.price - b.price);
    if (state.sort === "desc") list.sort((a, b) => b.price - a.price);
    if (state.sort === "new") list.sort((a, b) => (b.badge === "nouveau") - (a.badge === "nouveau"));
    renderGrid($("#productGrid"), list);
    const count = $("#resultsCount");
    if (count) {
      count.textContent = list.length + (list.length > 1 ? " modèles" : " modèle");
    }
  }

  function syncPills() {
    $$("#catFilters .pill").forEach((b) => b.classList.toggle("is-active", b.dataset.cat === state.cat));
    $$("#brandFilters .pill").forEach((b) => b.classList.toggle("is-active", b.dataset.brand === state.brand));
    $$("#sizeFilters .size-btn").forEach((b) => b.classList.toggle("is-active", Number(b.dataset.size) === state.size));
    $("#priceFilter").value = state.price;
    $("#sortFilter").value = state.sort;
  }

  function resetFilters() {
    state.cat = "all"; state.brand = "all"; state.size = null;
    state.price = "all"; state.sort = "default";
    syncPills();
    applyFilters();
  }

  function initBoutique() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("cat");
    if (cat && CAT_LABELS[cat]) state.cat = cat;

    $("#catFilters").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.cat = btn.dataset.cat;
      syncPills(); applyFilters();
    });
    $("#brandFilters").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-brand]");
      if (!btn) return;
      state.brand = btn.dataset.brand;
      syncPills(); applyFilters();
    });
    $("#sizeFilters").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-size]");
      if (!btn) return;
      state.size = state.size === Number(btn.dataset.size) ? null : Number(btn.dataset.size);
      syncPills(); applyFilters();
    });
    $("#priceFilter").addEventListener("change", (e) => { state.price = e.target.value; applyFilters(); });
    $("#sortFilter").addEventListener("change", (e) => { state.sort = e.target.value; applyFilters(); });
    $("#resetFilters").addEventListener("click", resetFilters);

    syncPills();
    applyFilters();
  }

  /* ------------------------------ Livraison ----------------------------- */
  function initLivraison() {
    const form = $("#trackForm");
    if (!form) return;
    const input = $("#trackInput");
    const error = $("#trackError");
    const tl = $("#timeline");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input.value.trim();
      const match = /^KMR[- ]?(\d{4,6})$/i.exec(val);
      if (!match) {
        error.textContent = "Numéro invalide. Le format attendu est KMR suivi de 4 à 6 chiffres, ex : KMR-58231.";
        error.classList.add("show");
        tl.classList.remove("show");
        return;
      }
      error.classList.remove("show");

      const digits = match[1].split("").reduce((s, d) => s + Number(d), 0);
      const stepsDone = 1 + (digits % 4); // entre 1 et 4 etapes franchies
      const ref = "KMR-" + match[1];

      const dayFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
      const d1 = new Date(); const d2 = new Date(); const d3 = new Date(); const d4 = new Date();
      d1.setDate(d1.getDate() - 2); d2.setDate(d2.getDate() - 1); d3.setDate(d3.getDate());
      d4.setDate(d4.getDate() + 1);

      const steps = [
        { t: "Commande confirmée", p: "Commande " + ref + " validée et réglée à la livraison.", d: d1 },
        { t: "En préparation", p: "Ta paire est contrôlée, nettoyée et emballée dans la boutique d'Akwa.", d: d2 },
        { t: "En route", p: "Le livreur est parti avec le colis. Tu recevras un appel avant le passage.", d: d3 },
        { t: "Livrée", p: "Colis remis en main propre. Merci pour ta confiance, garde ton numéro pour tout échange.", d: d4 }
      ];

      tl.innerHTML = `
        <div class="tl-summary">
          <strong>${ref}</strong>
          <span>1 paire — passe le ${dayFmt.format(d1)}</span>
          <span>Destination : Douala</span>
          <span>Statut : ${stepsDone === 4 ? "Livrée" : steps[stepsDone - 1].t}</span>
        </div>
        ${steps.map((s, i) => `
          <div class="tl-step" data-step="${i}">
            <div class="tl-dot">${ICONS.check}</div>
            <div class="tl-content">
              <h4>${s.t}</h4>
              <p>${s.p}</p>
              <span class="tl-date">${dayFmt.format(s.d)}</span>
            </div>
          </div>`).join("")}`;
      tl.classList.add("show");

      $$(".tl-step", tl).forEach((el) => el.classList.remove("done", "current"));
      steps.slice(0, stepsDone).forEach((_, i) => {
        setTimeout(() => {
          const step = $('.tl-step[data-step="' + i + '"]', tl);
          if (step) {
            step.classList.add("done");
            if (i === stepsDone - 1 && stepsDone < 4) step.classList.add("current");
          }
        }, 220 * (i + 1));
      });
    });
  }

  /* --------------------------------- FAQ -------------------------------- */
  function initFaq() {
    $$(".faq-item").forEach((item) => {
      const q = $(".faq-q", item);
      const a = $(".faq-a", item);
      if (!q || !a) return;
      q.addEventListener("click", () => {
        const isOpen = item.classList.contains("open");
        $$(".faq-item.open").forEach((other) => {
          if (other !== item) {
            other.classList.remove("open");
            $(".faq-a", other).style.maxHeight = null;
            $(".faq-q", other).setAttribute("aria-expanded", "false");
          }
        });
        item.classList.toggle("open", !isOpen);
        q.setAttribute("aria-expanded", String(!isOpen));
        a.style.maxHeight = !isOpen ? a.scrollHeight + "px" : null;
      });
    });
  }

  /* ------------------------------- Contact ------------------------------ */
  function initContact() {
    const form = $("#contactForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameOk = setFieldError("cName", "err-cName",
        $("#cName").value.trim().length >= 3 ? "" : "Indique ton nom complet (3 caractères minimum).");
      const email = $("#cEmail").value.trim();
      const emailOk = setFieldError("cEmail", "err-cEmail",
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "" : "Adresse email invalide, ex : emmanuel@email.cm");
      const phoneRaw = $("#cPhone").value.replace(/[\s.-]/g, "");
      const phoneOk = $("#cPhone").value.trim() === "" || PHONE_RE.test(phoneRaw)
        ? setFieldError("cPhone", "err-cPhone", "")
        : setFieldError("cPhone", "err-cPhone", "Numéro invalide. Format attendu : 699 12 34 56.");
      const subjectOk = setFieldError("cSubject", "err-cSubject",
        $("#cSubject").value ? "" : "Choisis un sujet pour ton message.");
      const messageOk = setFieldError("cMessage", "err-cMessage",
        $("#cMessage").value.trim().length >= 10 ? "" : "Ton message doit contenir au moins 10 caractères.");
      if (!(nameOk && emailOk && phoneOk && subjectOk && messageOk)) return;
      form.hidden = true;
      $("#contactSuccess").hidden = false;
      $("#contactSuccess").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    const resetBtn = $("#contactReset");
    if (resetBtn) resetBtn.addEventListener("click", () => {
      form.reset();
      form.hidden = false;
      $("#contactSuccess").hidden = true;
    });
  }

  /* ------------------------ Apparition au scroll ------------------------ */
  let io = null;
  function observeReveals() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    if (!io) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
    }
    els.forEach((el) => io.observe(el));
  }

  /* ------------------------------ Divers -------------------------------- */
  function initChromeEvents() {
    const cartBtn = $("#cartBtn");
    if (cartBtn) cartBtn.addEventListener("click", () => openDrawer("cart"));
    $("#drawerClose").addEventListener("click", closeDrawer);
    $("#drawerOverlay").addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeDrawer();
        document.body.classList.remove("nav-open");
      }
    });

    $("#drawerBody").addEventListener("click", (e) => {
      const inc = e.target.closest("[data-inc]");
      const dec = e.target.closest("[data-dec]");
      const rem = e.target.closest("[data-remove]");
      if (inc) changeQty(inc.dataset.inc, inc.dataset.size, 1);
      else if (dec) changeQty(dec.dataset.dec, dec.dataset.size, -1);
      else if (rem) removeItem(rem.dataset.remove, rem.dataset.size);
    });

    const burger = $("#burger");
    if (burger) {
      burger.addEventListener("click", () => {
        const open = document.body.classList.toggle("nav-open");
        burger.setAttribute("aria-expanded", String(open));
        burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      });
    }
    $$(".main-nav .nav-link").forEach((link) =>
      link.addEventListener("click", () => {
        document.body.classList.remove("nav-open");
        if (burger) burger.setAttribute("aria-expanded", "false");
      })
    );

    document.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-add]");
      if (addBtn) addToCart(addBtn.dataset.add);
    });
  }

  /* -------------------------------- Init -------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    injectChrome();
    initChromeEvents();
    updateBadge();

    const page = document.body.dataset.page;
    if (page === "home") {
      renderGrid($("#featuredGrid"), PRODUCTS.filter((p) => p.feat));
    } else if (page === "boutique") {
      initBoutique();
    } else if (page === "livraison") {
      initLivraison();
      initFaq();
    } else if (page === "contact") {
      initContact();
    }
    observeReveals();
  });
})();

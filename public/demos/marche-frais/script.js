/* ==========================================================================
   MarchéFrais — script unique (4 pages)
   Liste de courses, filtres, recherche, abonnements, formulaires, animations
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
  const RAYON_LABELS = { legumes: "Légumes & tubercules", fruits: "Fruits", epicerie: "Épicerie", viandes: "Viandes & Poissons" };
  const RAYON_CLS = { legumes: "legumes", fruits: "fruits", epicerie: "epicerie", viandes: "viandes" };

  const PRODUCTS = [
    { id: 1, img: "img/p-tomates.jpg",  name: "Tomates fraîches",          rayon: "legumes", price: 800,  old: null, badge: "bio",   unit: "kg",         art: "tomate" },
    { id: 2, img: "img/p-oignons.jpg",  name: "Oignons rouges de Garoua",  rayon: "legumes", price: 700,  old: null, badge: null,     unit: "kg",         art: "oignon" },
    { id: 3, img: "img/p-plantains.jpg",  name: "Plantains mûrs",             rayon: "legumes", price: 750,  old: 900,  badge: "promo",   unit: "kg",         art: "plantain" },
    { id: 4, img: "img/p-mangues.jpg",  name: "Mangues Palmer",             rayon: "fruits",  price: 1500, old: 1800, badge: "promo",   unit: "kg",         art: "mangue" },
    { id: 5, img: "img/p-ananas.jpg",  name: "Ananas pain de sucre",      rayon: "fruits",  price: 1000, old: null, badge: null,     unit: "pièce",      art: "ananas" },
    { id: 6, img: "img/p-papayes.jpg",  name: "Papayes Solo",               rayon: "fruits",  price: 900,  old: null, badge: "bio",     unit: "pièce",      art: "papaye" },
    { id: 7, img: "img/p-huile.jpg",  name: "Huile de palme rouge",      rayon: "epicerie", price: 1500, old: null, badge: null,     unit: "bouteille",  art: "huile" },
    { id: 8, img: "img/p-arachides.jpg",  name: "Arachides grillées",         rayon: "epicerie", price: 2000, old: null, badge: null,     unit: "kg",         art: "arachide" },
    { id: 9, img: "img/p-riz.jpg",  name: "Riz parfumé de Ndop",        rayon: "epicerie", price: 4500, old: null, badge: "bio",    unit: "sac de 5 kg", art: "riz" },
    { id: 10, img: "img/p-poulet.jpg", name: "Poulet fermier de Bafang",   rayon: "viandes", price: 2800, old: null, badge: "bio",     unit: "kg",         art: "poulet" },
    { id: 11, img: "img/p-poisson.jpg", name: "Tilapia frais du Wouri",     rayon: "viandes", price: 2500, old: 3000, badge: "promo",   unit: "kg",         art: "poisson" },
    { id: 12, img: "img/p-boeuf.jpg", name: "Bœuf de boucherie",          rayon: "viandes", price: 4000, old: null, badge: null,     unit: "kg",         art: "boeuf" }
  ];

  const QUARTIERS = [
    "Bonamoussadi", "Makepe", "Ndogbong", "Bonapriso", "Akwa",
    "Deido", "Logpom", "Bepanda", "Yassa", "Bonaberi", "Autre quartier de Douala"
  ];

  const PHONE_RE = /^(?:\+?237)?6[0-9]{8}$/;

  /* ------------------------------- Arts SVG ----------------------------- */
  const ART = {
    tomate: '<circle cx="50" cy="58" r="32" fill="#E24B3B"/><path d="M50 28c-4 8-13 10-20 8 8 8 18 10 20 4 2 6 12 4 20-4-7 2-16 0-20-8z" fill="#2E7D32"/><ellipse cx="38" cy="50" rx="6" ry="4" fill="#F08A7A" opacity="0.8"/>',
    oignon: '<path d="M50 22C34 36 26 52 26 66c0 10 10 16 24 16s24-6 24-16c0-14-8-30-24-44z" fill="#C2493B"/><path d="M50 30v52" stroke="#A8372C" stroke-width="3" stroke-linecap="round"/><path d="M38 42q-4 16 0 32M62 42q4 16 0 32" stroke="#A8372C" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.6"/><path d="M50 22c-3-6-2-10 2-14" stroke="#43A047" stroke-width="4" stroke-linecap="round" fill="none"/>',
    plantain: '<path d="M30 16c34 6 50 26 50 50 0 12-8 20-17 16-16-7-32-28-36-52z" fill="#F2C94C"/><path d="M33 22q10 40 32 56" stroke="#D9A62E" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="30" cy="18" rx="7" ry="5" fill="#8B6B1F" transform="rotate(-20 30 18)"/>',
    mangue: '<ellipse cx="50" cy="60" rx="30" ry="34" fill="#F2994A"/><path d="M50 30q4-16 20-20-2 15-13 22z" fill="#2E7D32"/><path d="M42 56q8-6 18-2" stroke="#E0803A" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="42" cy="52" rx="6" ry="4" fill="#F5C291" opacity="0.8"/>',
    ananas: '<ellipse cx="50" cy="62" rx="25" ry="30" fill="#F2C94C"/><path d="M32 42l36 40M34 82l32-40M42 34l16 56M58 34l-16 56" stroke="#D9A62E" stroke-width="2.4"/><path d="M50 34l-10-18 14 10 2-14 8 16 12-10-6 18z" fill="#2E7D32"/>',
    papaye: '<ellipse cx="50" cy="58" rx="30" ry="34" fill="#F08A24"/><ellipse cx="50" cy="64" rx="18" ry="20" fill="#F5C65C"/><circle cx="44" cy="60" r="2.6" fill="#3E2C14"/><circle cx="52" cy="56" r="2.6" fill="#3E2C14"/><circle cx="50" cy="68" r="2.6" fill="#3E2C14"/><circle cx="44" cy="68" r="2.6" fill="#3E2C14"/>',
    huile: '<rect x="42" y="10" width="16" height="10" rx="3" fill="#8F6526"/><path d="M40 22h20q6 12 6 24v32a8 8 0 0 1-8 8H42a8 8 0 0 1-8-8V46q0-12 6-24z" fill="#E8722A"/><rect x="38" y="52" width="24" height="20" rx="4" fill="#FAF7EE"/><path d="M42 60q8 3 16 0" stroke="#C0392B" stroke-width="3" fill="none" stroke-linecap="round"/>',
    arachide: '<ellipse cx="38" cy="55" rx="16" ry="26" fill="#D9A96A" transform="rotate(-18 38 55)"/><ellipse cx="66" cy="58" rx="14" ry="22" fill="#C99357" transform="rotate(14 66 58)"/><path d="M38 40v30M66 44v28" stroke="#A9772F" stroke-width="2.6" stroke-linecap="round"/>',
    riz: '<path d="M32 34h36l6 8v40a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6V42z" fill="#EADFC8"/><path d="M32 34q18 8 36 0" fill="none" stroke="#C9B88C" stroke-width="4" stroke-linecap="round"/><rect x="28" y="56" width="44" height="16" rx="4" fill="#2E7D32"/><circle cx="38" cy="64" r="2.2" fill="#FAF7EE"/><circle cx="46" cy="64" r="2.2" fill="#FAF7EE"/><circle cx="54" cy="64" r="2.2" fill="#FAF7EE"/><circle cx="62" cy="64" r="2.2" fill="#FAF7EE"/>',
    poulet: '<ellipse cx="48" cy="58" rx="26" ry="22" fill="#E8B04B"/><circle cx="74" cy="40" r="12" fill="#E8B04B"/><path d="M84 40l9-3-9-3z" fill="#E8722A"/><circle cx="77" cy="37" r="2.2" fill="#3E2C14"/><path d="M52 80l-4 10M62 80l-2 10" stroke="#E8722A" stroke-width="5" stroke-linecap="round"/><path d="M30 50q-10-4-12-14 10 2 14 8z" fill="#D99530"/>',
    poisson: '<path d="M14 50c16-18 44-24 60-13l12-9 3 22-3 22-12-9c-16 11-44 5-60-13z" fill="#8FA6A0"/><path d="M42 46l9 4-9 4z" fill="#6E8C86"/><circle cx="30" cy="46" r="3" fill="#26351F"/><path d="M60 40q10 10 0 20" stroke="#6E8C86" stroke-width="3" fill="none" stroke-linecap="round"/>',
    boeuf: '<path d="M22 50c0-18 14-30 32-28 18 2 26 14 24 30-2 18-16 28-34 26S22 68 22 50z" fill="#B03A2E"/><path d="M36 42q14-8 26 4M36 62q16 8 28-4" stroke="#F5E6D3" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.75"/><circle cx="42" cy="50" r="7" fill="#F5E6D3"/>'
  };

  /* ------------------------------ Icônes ------------------------------- */
  const ICONS = {
    basket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h16l-1.6 9.5A3 3 0 0 1 15.4 22H8.6a3 3 0 0 1-3-2.5z"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    plus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    checkBig: '<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/></svg>',
    info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M12 11v5"/></svg>',
    truck: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h11M13 8V5.5A1.5 1.5 0 0 1 14.5 4H21v13h-3"/><path d="M13 12h.01M7 12l1.6 4.4A2 2 0 0 0 10.5 18h7a2 2 0 0 0 1.9-1.4L21 12"/><circle cx="7" cy="19" r="1.7"/><circle cx="17.5" cy="19" r="1.7"/></svg>'
  };

  /* --------------------------- Liste de courses ------------------------- */
  const LIST_KEY = "mf_list";
  let list = store.get(LIST_KEY, []);
  let drawerView = "list"; // list | orderForm | planForm | done
  let currentPlan = null;
  let currentFreq = "hebdo";
  let lastOrder = null;

  const findProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));
  const listCount = () => list.reduce((s, it) => s + it.qty, 0);
  const listTotal = () => list.reduce((s, it) => s + it.qty * findProduct(it.id).price, 0);
  const saveList = () => store.set(LIST_KEY, list);

  function updateBadge() {
    const badge = $("#listCount");
    if (!badge) return;
    const n = listCount();
    badge.textContent = String(n);
    badge.classList.toggle("hidden", n === 0);
  }

  function addItem(id) {
    const p = findProduct(id);
    if (!p) return;
    const existing = list.find((it) => it.id === p.id);
    if (existing) existing.qty += 1;
    else list.push({ id: p.id, qty: 1 });
    saveList();
    updateBadge();
    showToast(p.name + " ajouté à votre liste");
    if (document.body.classList.contains("drawer-open") && drawerView === "list") renderDrawer();
  }

  function changeQty(id, delta) {
    const it = list.find((x) => x.id === Number(id));
    if (!it) return;
    it.qty += delta;
    if (it.qty <= 0) list = list.filter((x) => x !== it);
    saveList();
    updateBadge();
    renderDrawer();
  }

  function removeItem(id) {
    list = list.filter((x) => x.id !== Number(id));
    saveList();
    updateBadge();
    renderDrawer();
  }

  /* ------------------------------- Toast -------------------------------- */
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
      <aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Liste de courses" aria-hidden="true">
        <div class="drawer-head">
          <h3 id="drawerTitle">Ma liste</h3>
          <button class="icon-btn" id="drawerClose" aria-label="Fermer">${ICONS.close}</button>
        </div>
        <div class="drawer-body" id="drawerBody"></div>
        <div class="drawer-foot" id="drawerFoot"></div>
      </aside>
      <div class="toast" id="toast" role="status" aria-live="polite"></div>
    `);
  }

  function openDrawer(view, plan) {
    drawerView = view || "list";
    if (plan) currentPlan = plan;
    renderDrawer();
    document.body.classList.add("drawer-open");
    $("#drawer").setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    document.body.classList.remove("drawer-open");
    $("#drawer").setAttribute("aria-hidden", "true");
  }

  function quartierOptions() {
    return QUARTIERS.map((q) => `<option value="${q}">${q}</option>`).join("");
  }

  function renderDrawer() {
    const body = $("#drawerBody");
    const foot = $("#drawerFoot");
    const title = $("#drawerTitle");
    if (!body) return;
    foot.innerHTML = "";

    /* --------- Vue 1 : liste de courses --------- */
    if (drawerView === "list") {
      title.innerHTML = 'Ma liste <span class="drawer-count">' + (listCount() ? "(" + listCount() + ")" : "") + "</span>";
      if (list.length === 0) {
        body.innerHTML = `
          <div class="cart-empty">
            ${ICONS.basket}
            <p>Votre liste est vide.<br>Ajoutez vos produits du jour depuis le catalogue.</p>
            <a class="btn btn-primary" href="produits.html">Voir les produits</a>
          </div>`;
        return;
      }
      const items = list.map((it) => {
        const p = findProduct(it.id);
        return `
        <div class="list-item">
          <div class="cart-thumb"><img src="${p.img}" alt=""></div>
          <div class="list-item-info">
            <h4>${p.name}</h4>
            <span class="list-item-meta">${fmtNum(p.price)} FCFA / ${p.unit}</span>
            <div class="list-item-price">${fmtNum(p.price * it.qty)} F</div>
          </div>
          <div class="list-item-side">
            <div class="qty">
              <button type="button" data-dec="${it.id}" aria-label="Retirer un ${p.name}">${ICONS.minus}</button>
              <span>${it.qty}</span>
              <button type="button" data-inc="${it.id}" aria-label="Ajouter un ${p.name}">${ICONS.plus}</button>
            </div>
            <button type="button" class="remove-btn" data-remove="${it.id}">Retirer</button>
          </div>
        </div>`;
      }).join("");

      const delivery = listTotal() >= 25000 ? 0 : 1000;
      body.innerHTML = `
        <div class="list-items">${items}</div>
        <div class="cart-totals">
          <div class="cart-total-row"><span>Sous-total</span><span>${fmt(listTotal())}</span></div>
          <div class="cart-total-row"><span>Livraison à Douala</span><span>${delivery === 0 ? "Offerte" : fmt(delivery)}</span></div>
          <div class="cart-total-row total"><span>Total</span><strong>${fmt(listTotal() + delivery)}</strong></div>
        </div>`;
      foot.innerHTML = `
        <button class="btn btn-primary btn-block" id="goOrderForm">Passer la commande</button>
        <p style="color:var(--muted);font-size:.82rem;text-align:center;margin-top:.7rem">
          Paiement à la livraison, en espèces ou Mobile Money
        </p>`;
      $("#goOrderForm").addEventListener("click", () => { drawerView = "orderForm"; renderDrawer(); });
    }

    /* --------- Vue 2 : formulaire de commande --------- */
    else if (drawerView === "orderForm") {
      title.textContent = "Ma commande";
      const delivery = listTotal() >= 25000 ? 0 : 1000;
      body.innerHTML = `
        <h3 style="font-size:1.25rem;margin-bottom:1rem">Finaliser ma commande</h3>
        <div class="order-recap">
          <span>${listCount()} article(s) — Total à payer</span>
          <strong>${fmt(listTotal() + delivery)}</strong>
        </div>
        <form id="orderForm" novalidate>
          <div class="field">
            <label for="oName">Nom complet <span class="req" aria-hidden="true">*</span></label>
            <input type="text" id="oName" autocomplete="name" placeholder="Ex : Marlyse Ebogo">
            <p class="field-error" id="err-oName"></p>
          </div>
          <div class="field">
            <label for="oPhone">Téléphone <span class="req" aria-hidden="true">*</span></label>
            <input type="tel" id="oPhone" autocomplete="tel" placeholder="Ex : 677 45 23 89">
            <p class="field-error" id="err-oPhone"></p>
          </div>
          <div class="field">
            <label for="oAddress">Adresse de livraison <span class="req" aria-hidden="true">*</span></label>
            <input type="text" id="oAddress" autocomplete="street-address" placeholder="Ex : Rue 1.234, immeuble Palmier, 3e étage">
            <p class="field-error" id="err-oAddress"></p>
          </div>
          <div class="field">
            <label for="oArea">Quartier <span class="req" aria-hidden="true">*</span></label>
            <div class="select-wrap">
              <select id="oArea">
                <option value="">Choisir un quartier</option>
                ${quartierOptions()}
              </select>
            </div>
            <p class="field-error" id="err-oArea"></p>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-ghost" id="backToList">Retour</button>
            <button type="submit" class="btn btn-primary">Confirmer la commande</button>
          </div>
        </form>`;
      $("#backToList").addEventListener("click", () => { drawerView = "list"; renderDrawer(); });
      $("#orderForm").addEventListener("submit", (e) => submitOrder(e, delivery));
    }

    /* --------- Vue 3 : formulaire d'abonnement --------- */
    else if (drawerView === "planForm") {
      title.textContent = "Mon abonnement";
      const isBi = currentFreq === "bimensuel";
      const price = currentPlan.base * (isBi ? 0.9 : 1);
      const rounded = Math.round(price / 500) * 500;
      body.innerHTML = `
        <h3 style="font-size:1.25rem;margin-bottom:1rem">Souscrire un panier</h3>
        <div class="order-recap">
          <span>${currentPlan.name} — ${isBi ? "bimensuel" : "hebdomadaire"}</span>
          <strong>${fmt(rounded)} / livraison</strong>
        </div>
        <form id="planForm" novalidate>
          <div class="field">
            <label for="pName">Nom complet <span class="req" aria-hidden="true">*</span></label>
            <input type="text" id="pName" autocomplete="name" placeholder="Ex : Marlyse Ebogo">
            <p class="field-error" id="err-pName"></p>
          </div>
          <div class="field">
            <label for="pPhone">Téléphone <span class="req" aria-hidden="true">*</span></label>
            <input type="tel" id="pPhone" autocomplete="tel" placeholder="Ex : 677 45 23 89">
            <p class="field-error" id="err-pPhone"></p>
          </div>
          <div class="field">
            <label for="pArea">Quartier de livraison <span class="req" aria-hidden="true">*</span></label>
            <div class="select-wrap">
              <select id="pArea">
                <option value="">Choisir un quartier</option>
                ${quartierOptions()}
              </select>
            </div>
            <p class="field-error" id="err-pArea"></p>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-ghost" id="backToPlans">Annuler</button>
            <button type="submit" class="btn btn-primary">Confirmer l'abonnement</button>
          </div>
        </form>`;
      $("#backToPlans").addEventListener("click", closeDrawer);
      $("#planForm").addEventListener("submit", submitPlan);
    }

    /* --------- Vue 4 : confirmation --------- */
    else if (drawerView === "done" && lastOrder) {
      title.textContent = "Confirmation";
      body.innerHTML = `
        <div class="confirm">
          <div class="confirm-check">${ICONS.checkBig}</div>
          <h3>${lastOrder.heading}</h3>
          <span class="order-ref">${lastOrder.ref}</span>
          <p>${lastOrder.text}</p>
          ${lastOrder.recap ? `
          <div class="order-recap" style="margin-top:1.2rem">
            <span>${lastOrder.recap}</span>
            <strong>${lastOrder.total}</strong>
          </div>` : ""}
          ${lastOrder.cta === "produits"
            ? '<a class="btn btn-primary" href="produits.html">Voir les produits</a><button class="btn btn-ghost" id="doneContinue" type="button">Fermer</button>'
            : '<button class="btn btn-primary" id="doneContinue" type="button">Parfait, merci !</button>'}
        </div>`;
      const cont = $("#doneContinue");
      if (cont) cont.addEventListener("click", closeDrawer);
    }
  }

  /* --------------------------- Validation ------------------------------- */
  function setFieldError(inputId, messageId, msg) {
    const input = $("#" + inputId);
    const err = $("#" + messageId);
    if (!input || !err) return false;
    if (msg) { input.classList.add("invalid"); err.textContent = msg; }
    else { input.classList.remove("invalid"); err.textContent = ""; }
    return !msg;
  }

  function submitOrder(e, delivery) {
    e.preventDefault();
    const nameOk = setFieldError("oName", "err-oName",
      $("#oName").value.trim().length >= 3 ? "" : "Indiquez votre nom complet (3 caractères minimum).");
    const phoneRaw = $("#oPhone").value.replace(/[\s.-]/g, "");
    const phoneOk = setFieldError("oPhone", "err-oPhone",
      PHONE_RE.test(phoneRaw) ? "" : "Numéro invalide. Format attendu : 677 45 23 89.");
    const addrOk = setFieldError("oAddress", "err-oAddress",
      $("#oAddress").value.trim().length >= 6 ? "" : "Indiquez une adresse précise (rue, immeuble, repère).");
    const areaOk = setFieldError("oArea", "err-oArea",
      $("#oArea").value ? "" : "Choisissez votre quartier.");
    if (!(nameOk && phoneOk && addrOk && areaOk)) return;

    const ref = "MF-" + String(Math.floor(1000 + Math.random() * 8999));
    const total = listTotal() + delivery;
    const area = $("#oArea").value;
    lastOrder = {
      heading: "Commande confirmée",
      ref: ref,
      text: "Merci " + $("#oName").value.trim().split(" ")[0] + " ! Votre commande est enregistrée. "
        + "Le livreur vous appelle demain matin avant de passer à " + area
        + " (créneau 8h - 12h). Préparez " + fmt(total) + ", payables à la livraison.",
      recap: listCount() + " article(s) — Paiement à la réception",
      total: fmt(total),
      cta: "produits"
    };
    list = [];
    saveList();
    updateBadge();
    drawerView = "done";
    renderDrawer();
    showToast("Commande " + ref + " confirmée");
  }

  function nextSaturday(extraWeeks) {
    const d = new Date();
    const add = (6 - d.getDay() + 7) % 7 || 7;
    d.setDate(d.getDate() + add + (extraWeeks || 0) * 7);
    return d;
  }

  function submitPlan(e) {
    e.preventDefault();
    const nameOk = setFieldError("pName", "err-pName",
      $("#pName").value.trim().length >= 3 ? "" : "Indiquez votre nom complet (3 caractères minimum).");
    const phoneRaw = $("#pPhone").value.replace(/[\s.-]/g, "");
    const phoneOk = setFieldError("pPhone", "err-pPhone",
      PHONE_RE.test(phoneRaw) ? "" : "Numéro invalide. Format attendu : 677 45 23 89.");
    const areaOk = setFieldError("pArea", "err-pArea",
      $("#pArea").value ? "" : "Choisissez votre quartier de livraison.");
    if (!(nameOk && phoneOk && areaOk)) return;

    const ref = "ABO-" + String(Math.floor(1000 + Math.random() * 8999));
    const isBi = currentFreq === "bimensuel";
    const price = Math.round((currentPlan.base * (isBi ? 0.9 : 1)) / 500) * 500;
    const firstDate = nextSaturday(isBi ? 1 : 0);
    const dayFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    lastOrder = {
      heading: "Abonnement confirmé",
      ref: ref,
      text: "Merci " + $("#pName").value.trim().split(" ")[0] + " ! Votre panier « " + currentPlan.name
        + " » est réservé en formule " + (isBi ? "bimensuelle" : "hebdomadaire") + ". Première livraison le "
        + dayFmt.format(firstDate) + " à " + $("#pArea").value + ". Vous recevrez le contenu détaillé par SMS la veille.",
      recap: "Paiement à chaque livraison, sans engagement",
      total: fmt(price),
      cta: "fermer"
    };
    drawerView = "done";
    renderDrawer();
    showToast("Abonnement " + ref + " enregistré");
  }

  /* ------------------------ Rendu des produits -------------------------- */
  function cardHTML(p) {
    const badge = p.badge === "bio"
      ? '<span class="badge badge-bio">Bio</span>'
      : p.badge === "promo"
        ? '<span class="badge badge-promo">Promo</span>'
        : "";
    const old = p.old ? `<s>${fmtNum(p.old)} F</s>` : "";
    return `
    <article class="product-card">
      <div class="ph">
        ${badge}
        <img src="${p.img}" alt="${p.name}" loading="lazy" width="600" height="520">
        <button class="quick-add" type="button" data-add="${p.id}" aria-label="Ajouter ${p.name} à la liste">${ICONS.plus}</button>
      </div>
      <div class="product-info">
        <span class="product-meta">${RAYON_LABELS[p.rayon]}</span>
        <h3 class="product-name">${p.name}</h3>
        <span class="product-meta">Vendu au ${p.unit === "pièce" ? "pièce" : p.unit === "kg" ? "kilogramme" : p.unit}</span>
        <div class="product-price">
          <strong>${fmtNum(p.price)}</strong>
          <span class="unit">FCFA / ${p.unit}</span>
          ${old}
        </div>
      </div>
    </article>`;
  }

  function renderGrid(container, filtered) {
    if (!container) return;
    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-note">
          ${ICONS.search}
          <p>Aucun produit ne correspond à votre recherche.<br>Essayez un autre nom ou changez de rayon.</p>
          <button class="btn btn-ghost" type="button" id="emptyReset">Réinitialiser</button>
        </div>`;
      const r = $("#emptyReset");
      if (r) r.addEventListener("click", resetFilters);
      return;
    }
    container.innerHTML = filtered.map(cardHTML).join("");
  }

  /* --------------------------- Page Produits ---------------------------- */
  const state = { rayon: "all", query: "" };

  function applyFilters() {
    const q = state.query.trim().toLowerCase();
    let filtered = PRODUCTS;
    if (state.rayon !== "all") filtered = filtered.filter((p) => p.rayon === state.rayon);
    if (q) filtered = filtered.filter((p) => p.name.toLowerCase().includes(q));
    renderGrid($("#productGrid"), filtered);
    const count = $("#resultsCount");
    if (count) count.textContent = filtered.length + (filtered.length > 1 ? " produits" : " produit");
  }

  function syncPills() {
    $$("#rayonFilters .pill").forEach((b) => b.classList.toggle("is-active", b.dataset.rayon === state.rayon));
    const input = $("#searchInput");
    if (input && input.value !== state.query) input.value = state.query;
  }

  function resetFilters() {
    state.rayon = "all";
    state.query = "";
    syncPills();
    applyFilters();
  }

  function initProduits() {
    const params = new URLSearchParams(window.location.search);
    const rayon = params.get("rayon");
    if (rayon && RAYON_LABELS[rayon]) state.rayon = rayon;

    $("#rayonFilters").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-rayon]");
      if (!btn) return;
      state.rayon = btn.dataset.rayon;
      syncPills();
      applyFilters();
    });
    $("#searchInput").addEventListener("input", (e) => {
      state.query = e.target.value;
      applyFilters();
    });
    $("#resetFilters").addEventListener("click", resetFilters);

    syncPills();
    applyFilters();
  }

  /* ------------------------- Page Abonnements --------------------------- */
  function updatePrices() {
    const isBi = currentFreq === "bimensuel";
    $$("[data-base]").forEach((el) => {
      const base = Number(el.dataset.base);
      const price = isBi ? Math.round((base * 0.9) / 500) * 500 : base;
      el.textContent = fmtNum(price);
    });
    $$("[data-base-old]").forEach((el) => {
      const base = Number(el.dataset.baseOld);
      el.innerHTML = isBi ? `Plein tarif : <s>${fmtNum(base)} FCFA</s> — remise bimensuelle de 10%` : "";
    });
    const note = $("#freqNote");
    if (note) {
      note.textContent = isBi
        ? "1 livraison toutes les 2 semaines, 10% de remise appliquée sur chaque panier."
        : "1 livraison par semaine, prix indiqués par livraison.";
    }
    $$(".freq-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.freq === currentFreq));
  }

  function initAbonnements() {
    $$(".freq-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentFreq = btn.dataset.freq;
        updatePrices();
      });
    });
    $$("[data-plan]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.dataset.plan;
        const base = Number(btn.closest(".plan-card").querySelector("[data-base]").dataset.base);
        openDrawer("planForm", { name: name, base: base });
      });
    });
    updatePrices();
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
        $("#cName").value.trim().length >= 3 ? "" : "Indiquez votre nom complet (3 caractères minimum).");
      const email = $("#cEmail").value.trim();
      const emailOk = setFieldError("cEmail", "err-cEmail",
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "" : "Adresse email invalide, ex : marlyse@email.cm");
      const phoneRaw = $("#cPhone").value.replace(/[\s.-]/g, "");
      const phoneOk = $("#cPhone").value.trim() === "" || PHONE_RE.test(phoneRaw)
        ? setFieldError("cPhone", "err-cPhone", "")
        : setFieldError("cPhone", "err-cPhone", "Numéro invalide. Format attendu : 677 45 23 89.");
      const subjectOk = setFieldError("cSubject", "err-cSubject",
        $("#cSubject").value ? "" : "Choisissez un sujet pour votre message.");
      const messageOk = setFieldError("cMessage", "err-cMessage",
        $("#cMessage").value.trim().length >= 10 ? "" : "Votre message doit contenir au moins 10 caractères.");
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
    const listBtn = $("#listBtn");
    if (listBtn) listBtn.addEventListener("click", () => openDrawer("list"));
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
      if (inc) changeQty(inc.dataset.inc, 1);
      else if (dec) changeQty(dec.dataset.dec, -1);
      else if (rem) removeItem(rem.dataset.remove);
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
      if (addBtn) addItem(addBtn.dataset.add);
    });
  }

  /* -------------------------------- Init -------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    injectChrome();
    initChromeEvents();
    updateBadge();

    const page = document.body.dataset.page;
    if (page === "produits") initProduits();
    else if (page === "abonnements") initAbonnements();
    else if (page === "contact") { initContact(); initFaq(); }
    observeReveals();
  });
})();

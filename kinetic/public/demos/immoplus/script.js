/* ============================================================
   ImmoPlus — interactions 100% front-end, aucun appel réseau
   ============================================================ */
"use strict";

/* ---------- Utilitaires ---------- */
function fmtFCFA(n) {
  return new Intl.NumberFormat("fr-FR").format(Math.round(n));
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

/* ---------- Données : portefeuille de biens ---------- */
var BIENS = [
  {
    id: 1, type: "villa", transaction: "vente", ville: "douala", quartier: "Bonanjo",
    titre: "Villa 6 pièces avec piscine", surface: 420, pieces: 6, chambres: 4,
    prix: 265000000, unite: "FCFA", ref: "IP-4102", g: "g1", recent: true,
    dpe: "Vérifié", description: "Superbe villa haut standing dans une rue calme de Bonanjo : séjour double de 52 m², cuisine américaine équipée, quatre chambres dont une suite parentale, piscine entretenue, groupe électrogène et forage. Titre foncier définitif, disponible immédiatement."
  },
  {
    id: 2, type: "appartement", transaction: "location", ville: "douala", quartier: "Bonapriso",
    titre: "Appartement 4 pièces meublé", surface: 145, pieces: 4, chambres: 3,
    prix: 450000, unite: "FCFA / mois", ref: "IP-3987", g: "g2", recent: true,
    description: "Bel appartement meublé au 2e étage d'un immeuble sécurisé de Bonapriso : trois chambres climatisées, salon spacieux, cuisine séparée, balcon. Charges et gardiennage inclus dans le loyer. Caution : deux mois."
  },
  {
    id: 3, type: "terrain", transaction: "vente", ville: "douala", quartier: "Makepe",
    titre: "Terrain viabilisé 600 m²", surface: 600, pieces: 0, chambres: 0,
    prix: 42000000, unite: "FCFA", ref: "IP-3871", g: "g3", recent: true,
    description: "Parcelle plate de 600 m² à Makepe, à 5 minutes de la route de Yassa. Titre foncier individuel, bornage effectué, eau et électricité en bordure. Idéale pour villa familiale."
  },
  {
    id: 4, type: "villa", transaction: "location", ville: "douala", quartier: "Akwa",
    titre: "Villa 5 pièces avec cour", surface: 260, pieces: 5, chambres: 4,
    prix: 850000, unite: "FCFA / mois", ref: "IP-4055", g: "g4", recent: true,
    description: "Villa de standing dans une résidence fermée d'Akwa : quatre chambres climatisées, grand séjour, cuisine buanderie, cour fleurie et dépendance de deux pièces. Parking deux véhicules, gardien 24h/24."
  },
  {
    id: 5, type: "bureau", transaction: "location", ville: "douala", quartier: "Bonanjo",
    titre: "Plateau de bureaux 180 m²", surface: 180, pieces: 6, chambres: 0,
    prix: 1200000, unite: "FCFA / mois", ref: "IP-3790", g: "g5", recent: true,
    description: "Plateau de bureaux au 3e étage d'un immeuble professionnel de Bonanjo : six bureaux climatisés, salle de réunion, réception, sanitaires séparés. Fibre optique disponible, ascenseur, parking clients."
  },
  {
    id: 6, type: "appartement", transaction: "vente", ville: "yaounde", quartier: "Bastos",
    titre: "Appartement 4 pièces duplex", surface: 165, pieces: 4, chambres: 3,
    prix: 98000000, unite: "FCFA", ref: "IP-4019", g: "g6", recent: true,
    description: "Duplex lumineux dans une résidence récente de Bastos : trois chambres en étage, terrasse privative de 24 m², cuisine équipée, double vitrage. Copropriété calme avec ascenseur et gardien."
  },
  {
    id: 7, type: "villa", transaction: "vente", ville: "yaounde", quartier: "Nlongkak",
    titre: "Villa 7 pièces à rénover", surface: 380, pieces: 7, chambres: 5,
    prix: 135000000, unite: "FCFA", ref: "IP-3650", g: "g7", recent: false,
    description: "Grande villa familiale sur parcelle de 800 m² à Nlongkak : cinq chambres, double séjour, garage clos. Rafraîchissement intérieur à prévoir. Excellent rapport surface / prix pour le quartier."
  },
  {
    id: 8, type: "terrain", transaction: "vente", ville: "yaounde", quartier: "Odza",
    titre: "Terrain 800 m² proche axe principal", surface: 800, pieces: 0, chambres: 0,
    prix: 52000000, unite: "FCFA", ref: "IP-3712", g: "g8", recent: false,
    description: "Parcelle de 800 m² dans un lotissement structuré de l'Odza, à 300 m de l'axe principal. Titre foncier en cours de finalisation (attestation de vente notariée disponible). Pente douce, vue dégagée."
  },
  {
    id: 9, type: "appartement", transaction: "location", ville: "yaounde", quartier: "Nlongkak",
    titre: "Studio moderne équipé", surface: 42, pieces: 1, chambres: 1,
    prix: 120000, unite: "FCFA / mois", ref: "IP-3960", g: "g9", recent: false,
    description: "Studio rénové à deux pas du centre administratif de Nlongkak : coin nuit séparé, kitchenette équipée, salle d'eau moderne. Loyer adapté aux jeunes cadres. Caution : deux mois."
  },
  {
    id: 10, type: "villa", transaction: "vente", ville: "douala", quartier: "Logpom",
    titre: "Villa 4 pièces sur 500 m²", surface: 190, pieces: 4, chambres: 3,
    prix: 68000000, unite: "FCFA", ref: "IP-3604", g: "g10", recent: false,
    description: "Villa simple et solide à Logpom : trois chambres ventilées, séjour salon, cuisine extérieure, cour plantée de manguiers sur une parcelle de 500 m². Quartier résidentiel calme, école et marché à proximité."
  },
  {
    id: 11, type: "bureau", transaction: "vente", ville: "yaounde", quartier: "Bastos",
    titre: "Immeuble de bureaux R+2", surface: 540, pieces: 12, chambres: 0,
    prix: 395000000, unite: "FCFA", ref: "IP-4088", g: "g11", recent: false,
    description: "Immeuble professionnel R+2 de 540 m² sur avenue principale de Bastos : rez-de-chaussée commercial avec vitrine, deux étages de bureaux climatisés, parking six places. Rentabilité locative estimée à 6,5 % par an."
  },
  {
    id: 12, type: "appartement", transaction: "vente", ville: "douala", quartier: "Bali",
    titre: "Appartement 3 pièces rénové", surface: 95, pieces: 3, chambres: 2,
    prix: 32000000, unite: "FCFA", ref: "IP-3745", g: "g12", recent: false,
    description: "Appartement entièrement rénové au 1er étage d'un petit immeuble de Bali : deux chambres climatisées, salon lumineux, cuisine refaite, carrelage neuf. Idéal premier achat ou investissement locatif."
  }
];

var TYPE_LABEL = { villa: "Villa", appartement: "Appartement", terrain: "Terrain", bureau: "Bureaux" };

/* ---------- Icônes SVG ---------- */
var ICONS = {
  house: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  area: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 9h5v11M14 4v5h6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  door: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="15" cy="12" r="1.3" fill="currentColor"/></svg>',
  bed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18v-7a2 2 0 0 1 2-2h9V7h4v2h3v9M3 14h18M7 9a2 2 0 1 1 0-.01" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.4-6.5-10.2A6.5 6.5 0 0 1 12 4.3a6.5 6.5 0 0 1 6.5 6.5C18.5 15.6 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10.7" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
};

/* ---------- Menu burger ---------- */
(function initBurger() {
  var burger = document.getElementById("burger");
  var nav = document.getElementById("main-nav");
  if (!burger || !nav) return;
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.classList.contains("nav-link")) {
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    }
  });
})();

/* ---------- Apparition au scroll ---------- */
(function initReveal() {
  var els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("is-visible"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  els.forEach(function (el) { io.observe(el); });
})();

/* ---------- Compteurs de stats (accueil) ---------- */
(function initCounters() {
  var nums = document.querySelectorAll(".stat-num[data-count]");
  if (!nums.length || !("IntersectionObserver" in window)) {
    nums.forEach(function (n) {
      var v = parseInt(n.dataset.count, 10);
      n.textContent = v.toLocaleString("fr-FR") + (n.dataset.suffix || "");
    });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      io.unobserve(el);
      var target = parseInt(el.dataset.count, 10);
      var suffix = el.dataset.suffix || "";
      var start = null;
      var dur = 1400;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString("fr-FR") + (p === 1 ? suffix : "");
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  nums.forEach(function (n) { io.observe(n); });
})();

/* ---------- Rendu d'une carte de bien ---------- */
function bienCardHTML(b) {
  var specs = '';
  specs += '<span>' + ICONS.pin + esc(b.quartier) + '</span>';
  specs += '<span>' + ICONS.area + b.surface + ' m²</span>';
  if (b.pieces > 0) specs += '<span>' + ICONS.door + b.pieces + ' pièces</span>';
  if (b.chambres > 0) specs += '<span>' + ICONS.bed + b.chambres + ' ch.</span>';
  return (
    '<article class="bien-card reveal" data-id="' + b.id + '" tabindex="0" role="button" aria-label="Voir la fiche : ' + esc(b.titre) + '">' +
      '<div class="ph ' + b.g + '">' +
        '<svg class="ph-ic" viewBox="0 0 24 24" aria-hidden="true">' + (b.type === "terrain"
          ? '<path d="M3 19 8 7l4 6 3-8 6 14H3z" fill="currentColor" opacity="0.9"/>'
          : '<path d="M4 11 12 4l8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9z" fill="currentColor" opacity="0.9"/>') + '</svg>' +
        '<span class="ph-label">' + esc(b.quartier) + ' — ' + (b.ville === "douala" ? "Douala" : "Yaoundé") + '</span>' +
      '</div>' +
      '<div class="bien-body">' +
        '<div class="bien-topline">' +
          '<span class="bien-type">' + TYPE_LABEL[b.type] + '</span>' +
          '<span class="bien-transaction">' + (b.transaction === "vente" ? "À vendre" : "À louer") + '</span>' +
        '</div>' +
        '<h3 class="bien-title">' + esc(b.titre) + '</h3>' +
        '<div class="bien-specs">' + specs + '</div>' +
        '<div class="bien-price">' +
          '<div><strong>' + fmtFCFA(b.prix) + '</strong> <small>' + b.unite + '</small></div>' +
          '<span class="bien-see">Voir la fiche</span>' +
        '</div>' +
      '</div>' +
    '</article>'
  );
}

function observeNewReveals(container) {
  var els = container.querySelectorAll(".reveal:not(.is-visible)");
  if (!("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("is-visible"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
    });
  }, { threshold: 0.1 });
  els.forEach(function (el) { io.observe(el); });
}

/* ---------- Accueil : biens récents + recherche rapide ---------- */
(function initHome() {
  var grid = document.getElementById("featured-grid");
  if (grid) {
    var featured = BIENS.filter(function (b) { return b.recent; }).slice(0, 6);
    grid.innerHTML = featured.map(bienCardHTML).join("");
    grid.addEventListener("click", function (e) {
      var card = e.target.closest(".bien-card");
      if (card) location.href = "biens.html?focus=" + card.dataset.id;
    });
    observeNewReveals(grid);
  }

  var qs = document.getElementById("quick-search");
  if (qs) {
    qs.addEventListener("submit", function (e) {
      e.preventDefault();
      var params = new URLSearchParams();
      var type = document.getElementById("qs-type").value;
      var ville = document.getElementById("qs-ville").value;
      var budget = document.getElementById("qs-budget").value;
      if (type) params.set("type", type);
      if (ville) params.set("ville", ville);
      if (budget) params.set("budget", budget);
      var q = params.toString();
      location.href = "biens.html" + (q ? "?" + q : "");
    });
  }
})();

/* ---------- Page catalogue : filtres, tri, modale ---------- */
(function initCatalog() {
  var grid = document.getElementById("catalog-grid");
  if (!grid) return;

  var params = new URLSearchParams(location.search);
  var state = {
    search: "",
    type: params.get("type") || "",
    ville: params.get("ville") || "",
    budget: params.get("budget") || "",
    sort: "recent",
    focus: params.get("focus") || ""
  };

  var fSearch = document.getElementById("f-search");
  var fVille = document.getElementById("f-ville");
  var fBudget = document.getElementById("f-budget");
  var fSort = document.getElementById("f-sort");
  var countEl = document.getElementById("results-count");
  var emptyEl = document.getElementById("empty-msg");
  var resetBtn = document.getElementById("reset-filters");

  if (state.ville) fVille.value = state.ville;
  if (state.budget) {
    var opt = fBudget.querySelector('option[value="' + state.budget + '"]');
    fBudget.value = opt ? state.budget : "";
    if (!opt) state.budget = "";
  }
  if (state.type) {
    var chip = document.querySelector('.chip[data-type="' + state.type + '"]');
    if (chip) setActiveChip(state.type);
    else state.type = "";
  }

  function setActiveChip(type) {
    document.querySelectorAll(".chip").forEach(function (c) {
      c.classList.toggle("is-active", c.dataset.type === type);
    });
  }

  document.querySelectorAll(".chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      state.type = chip.dataset.type;
      setActiveChip(state.type);
      render();
    });
  });

  var debounce;
  fSearch.addEventListener("input", function () {
    clearTimeout(debounce);
    debounce = setTimeout(function () {
      state.search = fSearch.value.trim().toLowerCase();
      render();
    }, 160);
  });

  fVille.addEventListener("change", function () { state.ville = fVille.value; render(); });
  fBudget.addEventListener("change", function () { state.budget = fBudget.value; render(); });
  fSort.addEventListener("change", function () { state.sort = fSort.value; render(); });

  resetBtn.addEventListener("click", function () {
    state = { search: "", type: "", ville: "", budget: "", sort: "recent", focus: "" };
    fSearch.value = ""; fVille.value = ""; fBudget.value = ""; fSort.value = "recent";
    setActiveChip("");
    render();
  });

  function render() {
    var list = BIENS.filter(function (b) {
      if (state.type && b.type !== state.type) return false;
      if (state.ville && b.ville !== state.ville) return false;
      if (state.budget && b.prix > parseInt(state.budget, 10)) return false;
      if (state.search) {
        var hay = (b.titre + " " + b.quartier + " " + TYPE_LABEL[b.type] + " " + b.ref + " " + (b.ville === "douala" ? "douala" : "yaoundé")).toLowerCase();
        if (hay.indexOf(state.search) === -1) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      if (state.sort === "price-asc") return a.prix - b.prix;
      if (state.sort === "price-desc") return b.prix - a.prix;
      if (state.sort === "surface-desc") return b.surface - a.surface;
      return b.id - a.id;
    });

    grid.innerHTML = list.map(bienCardHTML).join("");
    emptyEl.hidden = list.length > 0;
    countEl.textContent = list.length + (list.length > 1 ? " biens correspondent à votre recherche" : " bien correspond à votre recherche");
    observeNewReveals(grid);

    if (state.focus) {
      var target = BIENS.filter(function (b) { return String(b.id) === state.focus; })[0];
      if (target) setTimeout(function () { openModal(target); }, 250);
      state.focus = "";
    }
  }

  grid.addEventListener("click", function (e) {
    var card = e.target.closest(".bien-card");
    if (!card) return;
    var bien = BIENS.filter(function (b) { return String(b.id) === card.dataset.id; })[0];
    if (bien) openModal(bien);
  });

  grid.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var card = e.target.closest(".bien-card");
    if (!card) return;
    e.preventDefault();
    var bien = BIENS.filter(function (b) { return String(b.id) === card.dataset.id; })[0];
    if (bien) openModal(bien);
  });

  render();
})();

/* ---------- Modale fiche bien + formulaire de visite ---------- */
var modal = document.getElementById("bien-modal");
var modalBody = modal ? modal.querySelector("#modal-body") : null;
var lastFocus = null;

function openModal(bien) {
  lastFocus = document.activeElement;
  var ville = bien.ville === "douala" ? "Douala" : "Yaoundé";
  var gallery = [bien.g, "g18", "g15", "g13"].map(function (g, i) {
    return '<div class="ph ' + g + '" aria-hidden="true">' + (i === 0
      ? '<svg class="ph-ic" viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9z" fill="currentColor" opacity="0.9"/></svg>'
      : "") + '</div>';
  });

  var specs = '';
  specs += specCell(ICONS.pin, bien.quartier + ", " + ville);
  specs += specCell(ICONS.area, bien.surface + " m²");
  if (bien.pieces > 0) specs += specCell(ICONS.door, bien.pieces + " pièces");
  if (bien.chambres > 0) specs += specCell(ICONS.bed, bien.chambres + " chambres");
  specs += specCell('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8a2 2 0 1 1 0-.01M7 8v9M7 8h7a3 3 0 0 1 3 3v6M17 17h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="6" r="1.6" fill="currentColor"/></svg>', "Réf. " + bien.ref);

  modalBody.innerHTML =
    '<div class="modal-gallery">' + gallery.join("") + '</div>' +
    '<div class="modal-tags">' +
      '<span class="tag tag-navy">' + TYPE_LABEL[bien.type] + '</span>' +
      '<span class="tag tag-gold">' + (bien.transaction === "vente" ? "À vendre" : "À louer") + '</span>' +
      '<span class="tag tag-line">Dossier vérifié</span>' +
    '</div>' +
    '<h2 class="modal-title" id="modal-title">' + esc(bien.titre) + '</h2>' +
    '<p class="modal-price">' + fmtFCFA(bien.prix) + ' <small>' + bien.unite + '</small></p>' +
    '<p class="modal-desc">' + esc(bien.description) + '</p>' +
    '<div class="spec-grid">' + specs + '</div>' +
    '<div class="visit-form">' +
      '<h3>Planifier une visite</h3>' +
      '<form id="visit-form" novalidate>' +
        '<div class="form-field-row">' +
          '<div class="form-field">' +
            '<label for="v-nom">Nom complet <span class="req">*</span></label>' +
            '<input type="text" id="v-nom" placeholder="ex : Pauline Etoundi">' +
            '<p class="field-error" data-error-for="v-nom"></p>' +
          '</div>' +
          '<div class="form-field">' +
            '<label for="v-tel">Téléphone <span class="req">*</span></label>' +
            '<input type="tel" id="v-tel" placeholder="+237 6XX XX XX XX">' +
            '<p class="field-error" data-error-for="v-tel"></p>' +
          '</div>' +
        '</div>' +
        '<div class="form-field-row">' +
          '<div class="form-field">' +
            '<label for="v-date">Date souhaitée <span class="req">*</span></label>' +
            '<input type="date" id="v-date">' +
            '<p class="field-error" data-error-for="v-date"></p>' +
          '</div>' +
          '<div class="form-field">' +
            '<label for="v-creneau">Créneau <span class="req">*</span></label>' +
            '<select id="v-creneau">' +
              '<option value="">— Choisir —</option>' +
              '<option value="matin">Matin (9h – 12h)</option>' +
              '<option value="apres-midi">Après-midi (14h – 17h)</option>' +
              '<option value="soir">Fin de journée (17h – 18h30)</option>' +
            '</select>' +
            '<p class="field-error" data-error-for="v-creneau"></p>' +
          '</div>' +
        '</div>' +
        '<button type="submit" class="btn btn-gold">Demander cette visite</button>' +
      '</form>' +
      '<div class="form-ok" id="visit-success" hidden>' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8 12.5 2.5 2.5L16 9.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<div><p><strong>Demande de visite enregistrée.</strong> Un conseiller vous confirme le créneau par téléphone dans les 2 heures ouvrées. Bien : ' + esc(bien.ref) + '.</p></div>' +
      '</div>' +
    '</div>';

  modal.hidden = false;
  document.body.style.overflow = "hidden";
  modal.querySelector(".modal-close").focus();

  modal.querySelector(".modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", escListener);

  var form = document.getElementById("visit-form");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = validate([
      { id: "v-nom", check: function (v) { return v.trim().length >= 3; }, msg: "Indiquez votre nom complet (3 caractères minimum)." },
      { id: "v-tel", check: telOK, msg: "Numéro invalide. Format attendu : +237 6XX XX XX XX ou 6XX XX XX XX." },
      { id: "v-date", check: dateOK, msg: "Choisissez une date à partir de demain." },
      { id: "v-creneau", check: function (v) { return v !== ""; }, msg: "Sélectionnez un créneau de visite." }
    ]);
    if (ok) {
      form.hidden = true;
      document.getElementById("visit-success").hidden = false;
      document.getElementById("visit-success").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
}

function specCell(icon, label) {
  return '<div class="spec-cell">' + icon + '<span>' + esc(label) + '</span></div>';
}

function escListener(e) {
  if (e.key === "Escape") closeModal();
}

function closeModal() {
  if (!modal) return;
  modal.hidden = true;
  document.body.style.overflow = "";
  document.removeEventListener("keydown", escListener);
  if (lastFocus) lastFocus.focus();
}

/* ---------- Validation : helpers ---------- */
function telOK(v) {
  var clean = v.replace(/[\s.-]/g, "");
  return /^(\+237)?6\d{8}$/.test(clean);
}

function emailOK(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}

function dateOK(v) {
  if (!v) return false;
  var d = new Date(v + "T12:00:00");
  var tomorrow = new Date();
  tomorrow.setHours(0, 0, 0, 0);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return d >= tomorrow;
}

function setError(id, msg) {
  var field = document.getElementById(id);
  var err = document.querySelector('[data-error-for="' + id + '"]');
  if (!field || !err) return;
  if (msg) {
    field.classList.add("is-invalid");
    err.textContent = msg;
    err.classList.add("is-visible");
  } else {
    field.classList.remove("is-invalid");
    err.textContent = "";
    err.classList.remove("is-visible");
  }
}

function validate(rules) {
  var allOk = true;
  rules.forEach(function (r) {
    var field = document.getElementById(r.id);
    var ok = r.check(field.value);
    setError(r.id, ok ? null : r.msg);
    if (!ok && allOk) { field.focus(); allOk = false; }
    if (!ok) allOk = false;
  });
  return allOk;
}

/* ---------- Page estimation ---------- */
(function initEstimation() {
  var form = document.getElementById("estim-form");
  if (!form) return;

  var PRIX_M2 = {
    douala: {
      Bonanjo: 450000, Bonapriso: 380000, Akwa: 300000, Bali: 250000,
      Makepe: 220000, Logpom: 180000, "Bonamoussadi": 200000
    },
    yaounde: {
      Bastos: 500000, Nlongkak: 420000, Tsinga: 350000, "Odza": 200000,
      Mvan: 180000, Nsam: 260000
    }
  };

  var eType = document.getElementById("e-type");
  var eVille = document.getElementById("e-ville");
  var eQuartier = document.getElementById("e-quartier");
  var eSurface = document.getElementById("e-surface");
  var ePieces = document.getElementById("e-pieces");

  eVille.addEventListener("change", function () {
    var v = eVille.value;
    eQuartier.innerHTML = "";
    if (!v) {
      eQuartier.disabled = true;
      eQuartier.insertAdjacentHTML("beforeend", '<option value="">— Choisir une ville d\'abord —</option>');
      return;
    }
    eQuartier.disabled = false;
    eQuartier.insertAdjacentHTML("beforeend", '<option value="">— Choisir —</option>');
    Object.keys(PRIX_M2[v]).forEach(function (q) {
      eQuartier.insertAdjacentHTML("beforeend", '<option value="' + q + '">' + q + '</option>');
    });
  });

  var lastResult = null;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = validate([
      { id: "e-type", check: function (v) { return v !== ""; }, msg: "Sélectionnez le type de bien." },
      { id: "e-ville", check: function (v) { return v !== ""; }, msg: "Sélectionnez la ville." },
      { id: "e-quartier", check: function (v) { return v !== ""; }, msg: "Sélectionnez le quartier." },
      {
        id: "e-surface", check: function (v) {
          var n = parseInt(v, 10);
          return !isNaN(n) && n >= 20 && n <= 5000;
        }, msg: "Surface entre 20 et 5 000 m²."
      }
    ]);
    if (!ok) return;

    var surface = parseInt(eSurface.value, 10);
    var pieces = parseInt(ePieces.value, 10) || 0;
    var standing = form.querySelector('input[name="standing"]:checked').value;
    var etat = form.querySelector('input[name="etat"]:checked').value;

    var base = PRIX_M2[eVille.value][eQuartier.value];
    var coefType = { villa: 1.1, appartement: 1.0, terrain: 0.55, bureau: 1.05 }[eType.value];
    var coefStanding = { simple: 0.85, moyen: 1.0, haut: 1.35 }[standing];
    var coefEtat = { neuf: 1.1, bon: 1.0, renover: 0.8 }[etat];

    var valeur = base * surface * coefType * coefStanding * coefEtat * (1 + Math.min(pieces, 10) * 0.008);
    valeur = Math.round(valeur / 500000) * 500000;
    var basse = Math.round((valeur * 0.93) / 500000) * 500000;
    var haute = Math.round((valeur * 1.09) / 500000) * 500000;

    lastResult = {
      valeur: valeur, basse: basse, haute: haute,
      texte: TYPE_LABEL[eType.value] + " de " + surface + " m² à " + eQuartier.value +
        ", " + (eVille.value === "douala" ? "Douala" : "Yaoundé") +
        " — standing " + ({ simple: "simple", moyen: "moyen", haut: "haut de gamme" }[standing]) +
        ", " + ({ neuf: "état neuf", bon: "bon état", renover: "à rénover" }[etat]) +
        (pieces ? ", " + pieces + " pièces" : "") + "."
    };

    document.getElementById("result-placeholder").hidden = true;
    var card = document.getElementById("result-card");
    card.hidden = false;
    document.getElementById("result-qualif").textContent = lastResult.texte;
    document.getElementById("result-range").textContent =
      "Fourchette : " + fmtFCFA(basse) + " — " + fmtFCFA(haute) + " FCFA";
    document.getElementById("result-detail").innerHTML =
      '<div><span>Prix de base au m² (' + esc(eQuartier.value) + ')</span><strong>' + fmtFCFA(base) + ' FCFA/m²</strong></div>' +
      '<div><span>Surface retenue</span><strong>' + surface + ' m²</strong></div>' +
      '<div><span>Méthode</span><strong>Analyse comparative 2025</strong></div>';

    card.scrollIntoView({ behavior: "smooth", block: "nearest" });

    var el = document.getElementById("result-price");
    var start = null, dur = 1600;
    function stepFn(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmtFCFA(valeur * eased);
      if (p < 1) requestAnimationFrame(stepFn);
      else el.textContent = fmtFCFA(valeur);
    }
    requestAnimationFrame(stepFn);
  });

  /* Rapport détaillé */
  var reportModal = document.getElementById("report-modal");
  var reportForm = document.getElementById("report-form");

  document.getElementById("open-report").addEventListener("click", function () {
    if (!lastResult) return;
    document.getElementById("report-recap").textContent =
      "Estimation retenue : " + fmtFCFA(lastResult.valeur) + " FCFA (" + lastResult.texte + ")";
    reportForm.hidden = false;
    document.getElementById("report-success").hidden = true;
    reportModal.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("r-nom").focus();
  });

  function closeReport() {
    reportModal.hidden = true;
    document.body.style.overflow = "";
  }

  document.getElementById("report-close").addEventListener("click", closeReport);
  reportModal.addEventListener("click", function (e) { if (e.target === reportModal) closeReport(); });
  document.getElementById("report-ok").addEventListener("click", closeReport);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !reportModal.hidden) closeReport(); });

  reportForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = validate([
      { id: "r-nom", check: function (v) { return v.trim().length >= 3; }, msg: "Indiquez votre nom complet." },
      { id: "r-tel", check: telOK, msg: "Numéro invalide. Format attendu : +237 6XX XX XX XX." },
      { id: "r-email", check: emailOK, msg: "Adresse e-mail invalide (ex : nom@exemple.cm)." }
    ]);
    if (ok) {
      reportForm.hidden = true;
      document.getElementById("report-success").hidden = false;
    }
  });
})();

/* ---------- Page contact ---------- */
(function initContact() {
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = validate([
        { id: "c-nom", check: function (v) { return v.trim().length >= 3; }, msg: "Indiquez votre nom complet." },
        { id: "c-tel", check: telOK, msg: "Numéro invalide. Format attendu : +237 6XX XX XX XX." },
        { id: "c-email", check: emailOK, msg: "Adresse e-mail invalide (ex : nom@exemple.cm)." },
        { id: "c-agence", check: function (v) { return v !== ""; }, msg: "Choisissez l'agence à contacter." },
        { id: "c-objet", check: function (v) { return v !== ""; }, msg: "Choisissez un objet." },
        { id: "c-msg", check: function (v) { return v.trim().length >= 15; }, msg: "Votre message doit contenir au moins 15 caractères." }
      ]);
      var rgpd = document.getElementById("c-rgpd");
      var rgpdErr = document.querySelector('[data-error-for="c-rgpd"]');
      if (!rgpd.checked) {
        rgpdErr.textContent = "Cochez cette case pour que nous puissions vous répondre.";
        rgpdErr.classList.add("is-visible");
        ok = false;
      } else {
        rgpdErr.textContent = "";
        rgpdErr.classList.remove("is-visible");
      }
      if (ok) {
        document.getElementById("contact-ref").textContent =
          "IP-" + new Date().getFullYear() + "-" + String(Math.floor(1000 + Math.random() * 9000));
        document.getElementById("contact-success").hidden = false;
        document.getElementById("contact-success").scrollIntoView({ behavior: "smooth", block: "nearest" });
        form.querySelector("button[type=submit]").disabled = true;
      }
    });
  }

  var mandate = document.getElementById("mandate-form");
  if (mandate) {
    mandate.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = validate([
        { id: "m-nom", check: function (v) { return v.trim().length >= 3; }, msg: "Indiquez votre nom complet." },
        { id: "m-tel", check: telOK, msg: "Numéro invalide. Format attendu : +237 6XX XX XX XX." },
        { id: "m-type", check: function (v) { return v !== ""; }, msg: "Choisissez le type de mandat." },
        { id: "m-bien", check: function (v) { return v.trim().length >= 8; }, msg: "Décrivez le bien (ville, quartier, type)." }
      ]);
      if (ok) {
        document.getElementById("mandate-ref").textContent =
          "MD-" + new Date().getFullYear() + "-" + String(Math.floor(100 + Math.random() * 900));
        document.getElementById("mandate-success").hidden = false;
        document.getElementById("mandate-success").scrollIntoView({ behavior: "smooth", block: "nearest" });
        mandate.querySelector("button[type=submit]").disabled = true;
      }
    });
  }
})();

/* ============================================================
   Santéa — interactions 100% front-end, aucun appel réseau
   ============================================================ */
"use strict";

/* ---------- Utilitaires ---------- */
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

var JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/* ---------- Données : départements ---------- */
var SPECIALITES = [
  {
    id: "medecine-generale", nom: "Médecine générale", tarif: 5000,
    icone: '<path d="M12 3v18M3 12h18" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="12" r="9.4" stroke-width="1.6" opacity="0.4"/>',
    desc: "Le point d'entrée de la clinique : consultations courantes, suivi des maladies chroniques (diabète, hypertension, paludisme), certificats médicaux et vaccinations.",
    medecins: [
      { nom: "Dr Thérèse Abega", img: "img/doc-5.jpg", diplome: "Doctorat en médecine, UDS Yaoundé", annees: 16, mp: "mp-1" },
      { nom: "Dr Marc Essomba", img: "img/doc-6.jpg", diplome: "Doctorat en médecine, UD Douala", annees: 9, mp: "mp-3" },
      { nom: "Dr Léa Tchoumi", img: "img/doc-2.jpg", diplome: "Doctorat en médecine, UDs", annees: 5, mp: "mp-2" }
    ],
    planning: [
      ["Lundi", "8h00 – 17h00"], ["Mardi", "8h00 – 17h00"],
      ["Mercredi", "8h00 – 17h00"], ["Jeudi", "8h00 – 17h00"],
      ["Vendredi", "8h00 – 16h30"], ["Samedi", "9h00 – 15h00"], ["Dimanche", "Fermé"]
    ]
  },
  {
    id: "cardiologie", nom: "Cardiologie", tarif: 25000,
    icone: '<path d="M12 20.5S3.5 15 3.5 9.3A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.5 2.9c0 5.7-8.5 11.2-8.5 11.2z" stroke-width="1.9"/>',
    desc: "Bilan cardiovasculaire complet : électrocardiogramme, échographie cardiaque, holter tensionnel et suivi au long cours de l'hypertension artérielle.",
    medecins: [
      { nom: "Dr Florence Ngo Balog", img: "img/doc-4.jpg", diplome: "DU de cardiologie clinique", annees: 18, mp: "mp-4" },
      { nom: "Dr Jean-Bosco Nkoulou", img: "img/doc-1.jpg", diplome: "Spécialisation cardiologie, Dakar", annees: 11, mp: "mp-1" }
    ],
    planning: [
      ["Lundi", "8h00 – 13h00"], ["Mardi", "Fermé"],
      ["Mercredi", "9h00 – 16h00"], ["Jeudi", "8h00 – 13h00"],
      ["Vendredi", "14h00 – 17h00"], ["Samedi", "9h00 – 12h00"], ["Dimanche", "Fermé"]
    ]
  },
  {
    id: "pediatrie", nom: "Pédiatrie", tarif: 10000,
    icone: '<circle cx="12" cy="13" r="6.5" stroke-width="1.9"/><path d="M9.5 11.5h.01M14.5 11.5h.01M9.5 15c.8 1 1.6 1.4 2.5 1.4s1.7-.4 2.5-1.4" stroke-width="1.7" stroke-linecap="round"/><path d="M10.5 6.5 12 3l1.5 3.5" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    desc: "Suivi de la croissance du nourrisson à l'adolescent, vaccinations selon le Programme Élargi de Vaccination, conseil parental et urgences pédiatriques mineures.",
    medecins: [
      { nom: "Dr Samuel Ekwalla", img: "img/doc-3.jpg", diplome: "Spécialisation pédiatrie, CHU Douala", annees: 12, mp: "mp-3" },
      { nom: "Dr Nadine Fotso", img: "img/doc-2.jpg", diplome: "DES pédiatrie, Yaoundé", annees: 7, mp: "mp-2" }
    ],
    planning: [
      ["Lundi", "9h00 – 16h00"], ["Mardi", "8h00 – 17h00"],
      ["Mercredi", "8h00 – 12h00"], ["Jeudi", "9h00 – 16h00"],
      ["Vendredi", "8h00 – 17h00"], ["Samedi", "9h00 – 13h00"], ["Dimanche", "Fermé"]
    ]
  },
  {
    id: "gynecologie", nom: "Gynécologie", tarif: 20000,
    icone: '<circle cx="12" cy="7" r="4" stroke-width="1.9"/><path d="M8.5 10.5 6 21M15.5 10.5 18 21M12 11v10" stroke-width="1.7" stroke-linecap="round"/>',
    desc: "Suivi de grossesse mensuel avec échographie, contraception, frottis de dépistage, consultations jeunes filles (samedi matin, sans rendez-vous obligatoire).",
    medecins: [
      { nom: "Dr Alice Mballa", img: "img/doc-4.jpg", diplome: "Spécialisation gynécologie-obstétrique", annees: 15, mp: "mp-2" },
      { nom: "Dr Estelle Nana", img: "img/doc-2.jpg", diplome: "DES gynécologie, UDS", annees: 6, mp: "mp-4" }
    ],
    planning: [
      ["Lundi", "Fermé"], ["Mardi", "8h30 – 16h00"],
      ["Mercredi", "8h30 – 16h00"], ["Jeudi", "Fermé"],
      ["Vendredi", "8h30 – 15h00"], ["Samedi", "9h00 – 13h00"], ["Dimanche", "Fermé"]
    ]
  },
  {
    id: "dentaire", nom: "Soins dentaires", tarif: 15000,
    icone: '<path d="M7.5 3.5C5 3.5 3.5 5.5 3.5 8c0 3 1 4.5 1.5 7 .4 2 1 5.5 2.5 5.5s1.5-3 2-5.5c.3-1.6.7-2.5 2.5-2.5s2.2.9 2.5 2.5c.5 2.5.5 5.5 2 5.5s2.1-3.5 2.5-5.5c.5-2.5 1.5-4 1.5-7 0-2.5-1.5-4.5-4-4.5-1.6 0-2.4 1-3.5 1s-1.9-1-3.5-1z" stroke-width="1.7"/>',
    desc: "Détartrage, soins des caries, extractions simples, prothèses amovibles et blanchiment encadré. Devis gratuit pour toute prothèse.",
    medecins: [
      { nom: "Dr Patrick Moukouri", img: "img/doc-6.jpg", diplome: "Doctorat en chirurgie dentaire", annees: 14, mp: "mp-1" },
      { nom: "Dr Carine Biya", img: "img/doc-2.jpg", diplome: "Doctorat en chirurgie dentaire, UD", annees: 8, mp: "mp-3" }
    ],
    planning: [
      ["Lundi", "9h00 – 17h00"], ["Mardi", "9h00 – 17h00"],
      ["Mercredi", "Fermé"], ["Jeudi", "9h00 – 17h00"],
      ["Vendredi", "9h00 – 15h00"], ["Samedi", "10h00 – 14h00"], ["Dimanche", "Fermé"]
    ]
  },
  {
    id: "ophtalmologie", nom: "Ophtalmologie", tarif: 15000,
    icone: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z" stroke-width="1.9"/><circle cx="12" cy="12" r="3" stroke-width="1.9"/>',
    desc: "Bilan de vue complet, dépistage du glaucome et de la cataracte, prescription de corrections et adaptation des lunettes avec devis optique.",
    medecins: [
      { nom: "Dr Serge Etoundi", img: "img/doc-1.jpg", diplome: "Spécialisation ophtalmologie, Cocody", annees: 13, mp: "mp-4" },
      { nom: "Dr Mireille Soppo", img: "img/doc-4.jpg", diplome: "DES ophtalmologie, UDs", annees: 6, mp: "mp-2" }
    ],
    planning: [
      ["Lundi", "8h30 – 15h30"], ["Mardi", "Fermé"],
      ["Mercredi", "8h30 – 15h30"], ["Jeudi", "8h30 – 15h30"],
      ["Vendredi", "Fermé"], ["Samedi", "9h00 – 12h30"], ["Dimanche", "Fermé"]
    ]
  }
];

var TARIF_LABEL = function (t) {
  return "Consultation : " + new Intl.NumberFormat("fr-FR").format(t) + " FCFA";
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
  }, { threshold: 0.12 });
  els.forEach(function (el) { io.observe(el); });
})();

function observeNewReveals(scope) {
  var els = scope.querySelectorAll(".reveal:not(.is-visible)");
  if (!("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("is-visible"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
    });
  }, { threshold: 0.08 });
  els.forEach(function (el) { io.observe(el); });
}

/* ---------- Page spécialités ---------- */
(function initSpecialites() {
  var container = document.getElementById("departements");
  if (!container) return;

  function renderDept(spec) {
    var meds = spec.medecins.map(function (m) {
      return (
        '<div class="med-item">' +
          '<img class="mini-portrait" src="' + m.img + '" alt="" aria-hidden="true">' +
          '<div><strong>' + esc(m.nom) + '</strong><small>' + esc(m.diplome) + ' — ' + m.annees + ' ans d\'expérience</small></div>' +
        '</div>'
      );
    }).join("");

    var rows = spec.planning.map(function (p) {
      var closed = p[1] === "Fermé";
      return '<tr' + (closed ? ' class="closed"' : '') + '><td>' + p[0] + '</td><td' + (closed ? ' class="closed"' : '') + '>' + p[1] + '</td></tr>';
    }).join("");

    return (
      '<article class="departement reveal" id="' + spec.id + '">' +
        '<div class="dep-head">' +
          '<div class="dep-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">' + spec.icone + '</svg></div>' +
          '<div class="dep-title-group">' +
            '<h2>' + esc(spec.nom) + '</h2>' +
            '<span class="tarif-tag">' + TARIF_LABEL(spec.tarif) + '</span>' +
          '</div>' +
        '</div>' +
        '<p style="color:var(--muted);margin-bottom:22px;">' + esc(spec.desc) + '</p>' +
        '<div class="dep-layout">' +
          '<div><p class="dep-subhead">Médecins du service</p>' + meds + '</div>' +
          '<div><p class="dep-subhead">Planning hebdomadaire</p>' +
            '<table class="planning-table"><thead><tr><th>Jour</th><th>Consultations</th></tr></thead><tbody>' + rows + '</tbody></table>' +
          '</div>' +
        '</div>' +
        '<div class="dep-cta"><a class="btn btn-teal" href="rendez-vous.html?spec=' + spec.id + '">Rendez-vous en ' + esc(spec.nom.toLowerCase()) + '</a></div>' +
      '</article>'
    );
  }

  container.innerHTML = SPECIALITES.map(renderDept).join("");
  observeNewReveals(container);

  document.querySelectorAll(".spec-filter .chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      document.querySelectorAll(".spec-filter .chip").forEach(function (c) {
        c.classList.toggle("is-active", c === chip);
      });
      var id = chip.dataset.spec;
      container.querySelectorAll(".departement").forEach(function (d) {
        d.hidden = (id !== "all" && d.id !== id);
      });
    });
  });
})();

/* ---------- Page rendez-vous ---------- */
(function initRDV() {
  var specPick = document.getElementById("spec-pick");
  if (!specPick) return;

  var steps = document.querySelectorAll("#rdv-steps .step");
  var progressBar = document.getElementById("rdv-progress");
  var panels = {
    1: document.getElementById("step-1"),
    2: document.getElementById("step-2"),
    3: document.getElementById("step-3"),
    4: document.getElementById("rdv-confirm")
  };

  var rdv = { spec: null, medecin: null, jour: null, creneau: null };

  function setStep(n) {
    steps.forEach(function (s) {
      var v = parseInt(s.dataset.step, 10);
      s.classList.toggle("is-active", v === n);
      s.classList.toggle("is-done", v < n);
    });
    progressBar.style.width = Math.min(n, 3) / 3 * 100 + "%";
    Object.keys(panels).forEach(function (k) {
      panels[k].hidden = parseInt(k, 10) !== n;
    });
    window.scrollTo({ top: panels[n].getBoundingClientRect().top + window.scrollY - 130, behavior: "smooth" });
  }

  function refreshRecap() {
    var recap = document.getElementById("recap-compact");
    if (rdv.spec && rdv.medecin && rdv.jour && rdv.creneau) {
      recap.textContent = "Rendez-vous : " + rdv.spec.nom + " avec " + rdv.medecin.nom +
        ", le " + dateLabel(rdv.jour) + " à " + rdv.creneau + ". Tarif : " + TARIF_LABEL(rdv.spec.tarif) + ".";
    }
  }

  function dateLabel(d) {
    return JOURS[d.getDay()] + " " + d.getDate() + " " + MOIS[d.getMonth()];
  }

  /* Etape 1 : spécialités */
  specPick.innerHTML = SPECIALITES.map(function (s) {
    return (
      '<button type="button" class="pick-card" data-spec="' + s.id + '">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">' + s.icone + '</svg>' +
        '<span>' + esc(s.nom) + '</span>' +
      '</button>'
    );
  }).join("");

  var toStep2 = document.getElementById("to-step-2");
  var toStep3 = document.getElementById("to-step-3");

  specPick.addEventListener("click", function (e) {
    var card = e.target.closest(".pick-card");
    if (!card) return;
    specPick.querySelectorAll(".pick-card").forEach(function (c) { c.classList.toggle("is-selected", c === card); });
    rdv.spec = SPECIALITES.filter(function (s) { return s.id === card.dataset.spec; })[0];
    rdv.medecin = null; rdv.jour = null; rdv.creneau = null;
    toStep2.disabled = false;
    renderMedecins();
    renderAgenda();
  });

  /* Etape 2 : médecins */
  function renderMedecins() {
    var medPick = document.getElementById("med-pick");
    medPick.innerHTML = rdv.spec.medecins.map(function (m) {
      return (
        '<button type="button" class="pick-card med-card" data-med="' + esc(m.nom) + '">' +
          '<img class="mini-portrait" src="' + m.img + '" alt="" aria-hidden="true">' +
          '<strong>' + esc(m.nom) + '</strong>' +
          '<small>' + esc(m.diplome) + ' — ' + m.annees + ' ans d\'expérience</small>' +
        '</button>'
      );
    }).join("");

    medPick.querySelectorAll(".pick-card").forEach(function (card) {
      card.addEventListener("click", function () {
        medPick.querySelectorAll(".pick-card").forEach(function (c) { c.classList.toggle("is-selected", c === card); });
        rdv.medecin = rdv.spec.medecins.filter(function (m) { return m.nom === card.dataset.med; })[0];
        clearSlotSelection();
        checkStep3();
        refreshRecap();
      });
    });
  }

  /* Etape 2 : agenda 14 jours */
  var CRENEAUX = ["08:00", "09:00", "10:00", "11:00", "15:00", "16:00"];

  function slotDisponible(date, idx, slotIdx) {
    var dow = date.getDay();
    if (dow === 0) return false; // dimanche : urgences uniquement
    var seed = date.getDate() + dow * 3 + idx * 7 + (rdv.medecin ? rdv.medecin.nom.length : 0);
    return (seed + slotIdx * 5) % 4 !== 0;
  }

  function renderAgenda() {
    var agenda = document.getElementById("agenda");
    var today = new Date();
    var cols = "";

    for (var i = 1; i <= 14; i++) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      var dim = d.getDay() === 0;
      var slots = CRENEAUX.map(function (creneau, sIdx) {
        var dispo = !dim && slotDisponible(d, i, sIdx);
        return '<button type="button" class="slot" data-date="' + d.toISOString().slice(0, 10) + '" data-creneau="' + creneau + '"' + (dispo ? "" : " disabled") + '>' + creneau + '</button>';
      }).join("");
      cols +=
        '<div class="day-col">' +
          '<div class="day-head"><strong>' + JOURS[d.getDay()].slice(0, 3) + '</strong><small>' + d.getDate() + " " + MOIS[d.getMonth()].slice(0, 4) + '</small></div>' +
          (dim ? '<p class="day-closed">Urgences uniquement</p>' : slots) +
        '</div>';
    }

    agenda.innerHTML =
      '<div class="agenda-legend">' +
        '<span><span class="legend-sq free"></span>Disponible</span>' +
        '<span><span class="legend-sq full"></span>Complet</span>' +
      '</div>' +
      '<div class="day-cols">' + cols + '</div>';

    agenda.querySelectorAll(".slot:not(:disabled)").forEach(function (btn) {
      btn.addEventListener("click", function () {
        clearSlotSelection();
        btn.classList.add("is-selected");
        rdv.jour = new Date(btn.dataset.date + "T12:00:00");
        rdv.creneau = btn.dataset.creneau;
        var recap = document.getElementById("slot-recap");
        recap.hidden = false;
        recap.textContent = "Créneau choisi : " + dateLabel(rdv.jour) + " à " + rdv.creneau + " avec " + rdv.medecin.nom + ".";
        checkStep3();
        refreshRecap();
      });
    });
  }

  function clearSlotSelection() {
    rdv.jour = null; rdv.creneau = null;
    document.querySelectorAll("#agenda .slot.is-selected").forEach(function (s) { s.classList.remove("is-selected"); });
    var recap = document.getElementById("slot-recap");
    if (recap) { recap.hidden = true; recap.textContent = ""; }
    checkStep3();
  }

  function checkStep3() {
    toStep3.disabled = !(rdv.spec && rdv.medecin && rdv.jour && rdv.creneau);
  }

  /* Navigation entre étapes */
  toStep2.addEventListener("click", function () { if (rdv.spec) setStep(2); });
  document.getElementById("back-1").addEventListener("click", function () { setStep(1); });
  toStep3.addEventListener("click", function () { if (!toStep3.disabled) { refreshRecap(); setStep(3); } });
  document.getElementById("back-2").addEventListener("click", function () { setStep(2); });

  /* Etape 3 : formulaire */
  function telOK(v) {
    var clean = v.replace(/[\s.-]/g, "");
    return /^(\+237)?6\d{8}$/.test(clean) || /^(\+237)?2\d{8}$/.test(clean);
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

  var form = document.getElementById("rdv-form");
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var nom = document.getElementById("p-nom");
    var tel = document.getElementById("p-tel");
    var motif = document.getElementById("p-motif");
    var rgpd = document.getElementById("p-rgpd");
    var allOk = true;

    if (nom.value.trim().length < 3) { setError("p-nom", "Indiquez votre nom complet (3 caractères minimum)."); allOk = false; }
    else setError("p-nom", null);

    if (!telOK(tel.value)) { setError("p-tel", "Numéro invalide. Format attendu : +237 6XX XX XX XX."); allOk = false; }
    else setError("p-tel", null);

    if (motif.value === "") { setError("p-motif", "Choisissez le motif de votre consultation."); allOk = false; }
    else setError("p-motif", null);

    var rgpdErr = document.querySelector('[data-error-for="p-rgpd"]');
    if (!rgpd.checked) {
      rgpdErr.textContent = "Cochez cette case pour que la clinique puisse vous confirmer le rendez-vous.";
      rgpdErr.classList.add("is-visible");
      allOk = false;
    } else {
      rgpdErr.textContent = "";
      rgpdErr.classList.remove("is-visible");
    }

    if (!allOk) return;

    var num = "SA-2026-" + String(Math.floor(1000 + Math.random() * 9000));
    document.getElementById("confirm-num").textContent = num;

    var motifTxt = motif.options[motif.selectedIndex].text;
    document.getElementById("confirm-recap").innerHTML =
      '<p><span>Spécialité</span><span>' + esc(rdv.spec.nom) + '</span></p>' +
      '<p><span>Médecin</span><span>' + esc(rdv.medecin.nom) + '</span></p>' +
      '<p><span>Date</span><span>' + dateLabel(rdv.jour) + '</span></p>' +
      '<p><span>Heure</span><span>' + rdv.creneau + '</span></p>' +
      '<p><span>Patient</span><span>' + esc(nom.value.trim()) + '</span></p>' +
      '<p><span>Téléphone</span><span>' + esc(tel.value.trim()) + '</span></p>' +
      '<p><span>Motif</span><span>' + esc(motifTxt) + '</span></p>' +
      '<p><span>Tarif de consultation</span><span>' + TARIF_LABEL(rdv.spec.tarif) + '</span></p>';

    setStep(4);
  });

  document.getElementById("restart-rdv").addEventListener("click", function () {
    form.reset();
    rdv = { spec: null, medecin: null, jour: null, creneau: null };
    specPick.querySelectorAll(".pick-card").forEach(function (c) { c.classList.remove("is-selected"); });
    toStep2.disabled = true;
    setStep(1);
  });

  /* Pré-sélection via query string (?spec=...) */
  var params = new URLSearchParams(location.search);
  var preSpec = params.get("spec");
  if (preSpec) {
    var card = specPick.querySelector('[data-spec="' + preSpec + '"]');
    if (card) card.click();
  }
})();

/* ---------- FAQ accordéon ---------- */
(function initFAQ() {
  var faq = document.getElementById("faq");
  if (!faq) return;

  faq.querySelectorAll(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var expanded = btn.getAttribute("aria-expanded") === "true";
      faq.querySelectorAll(".faq-q").forEach(function (other) {
        other.setAttribute("aria-expanded", "false");
        other.closest(".faq-item").querySelector(".faq-a").style.maxHeight = null;
      });
      if (!expanded) {
        btn.setAttribute("aria-expanded", "true");
        var answer = btn.closest(".faq-item").querySelector(".faq-a");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });
})();

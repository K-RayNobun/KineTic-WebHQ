/* ============================================================
   LE MAQUIS DU NIL — interactions (JS pur, aucun appel réseau)
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Header : ombre au scroll ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menu hamburger mobile ---------- */
  var burger = document.querySelector(".burger");
  var navLinks = document.querySelector(".nav__links");
  if (burger && navLinks) {
    burger.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        navLinks.classList.remove("is-open");
        burger.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Apparition au scroll (IntersectionObserver) ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Toast ---------- */
  var toastEl = null;
  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span></span>';
      document.body.appendChild(toastEl);
    }
    toastEl.querySelector("span").textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastEl._t);
    toastEl._t = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 4200);
  }

  /* ---------- Onglets (menu.html) ---------- */
  var tabButtons = document.querySelectorAll(".tab-btn");
  var tabPanels = document.querySelectorAll(".tab-panel");
  if (tabButtons.length && tabPanels.length) {
    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-tab");
        tabButtons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        tabPanels.forEach(function (panel) {
          panel.classList.toggle("is-active", panel.id === target);
        });
      });
    });
  }

  /* ---------- Plan des tables (reservation.html) ---------- */
  var tableField = document.getElementById("table-choice");
  document.querySelectorAll(".table-btn").forEach(function (t) {
    if (t.classList.contains("is-reserved")) {
      t.setAttribute("aria-disabled", "true");
      t.addEventListener("click", function () {
        toast("Table indisponible pour ce service. Choisissez une table en vert.");
      });
      return;
    }
    t.addEventListener("click", function () {
      document.querySelectorAll(".table-btn").forEach(function (o) { o.classList.remove("is-selected"); });
      t.classList.add("is-selected");
      if (tableField) tableField.value = t.getAttribute("data-table");
    });
  });

  /* ---------- Stepper nombre de personnes ---------- */
  var stepper = document.querySelector(".stepper");
  if (stepper) {
    var minus = stepper.querySelector("[data-step='minus']");
    var plus = stepper.querySelector("[data-step='plus']");
    var output = stepper.querySelector("output");
    var hidden = document.getElementById("guests-value");
    function getGuests() { return parseInt(hidden ? hidden.value : "2", 10); }
    function setGuests(v) {
      v = Math.min(14, Math.max(1, v));
      if (hidden) hidden.value = String(v);
      if (output) output.textContent = v + (v > 1 ? " personnes" : " personne");
    }
    setGuests(getGuests());
    minus.addEventListener("click", function () { setGuests(getGuests() - 1); });
    plus.addEventListener("click", function () {
      setGuests(getGuests() + 1);
      if (getGuests() >= 9) toast("Au-delà de 8 personnes, appelez-nous au +237 6 94 27 18 55.");
    });
  }

  /* ---------- Validation générique de formulaire ---------- */
  var PHONE_RE = /^(?:\+237[\s.-]?|237[\s.-]?)?6\s?[0-9](?:[\s.-]?[0-9]{2}){3,4}$/;

  function setError(field, message) {
    field.classList.add("is-error");
    var msg = field.querySelector(".field__error");
    if (msg) msg.textContent = message;
  }
  function clearError(field) { field.classList.remove("is-error"); }

  function validatorsFor(name) {
    switch (name) {
      case "fullname": return function (v) {
        if (!v.trim()) return "Veuillez indiquer votre nom complet.";
        if (v.trim().length < 3) return "Le nom doit contenir au moins 3 caractères.";
        return "";
      };
      case "phone": return function (v) {
        if (!v.trim()) return "Le téléphone est obligatoire.";
        if (!PHONE_RE.test(v.trim())) return "Numéro invalide. Format attendu : +237 6 XX XX XX XX.";
        return "";
      };
      case "email": return function (v) {
        if (!v.trim()) return "";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) return "Adresse e-mail invalide.";
        return "";
      };
      case "date": return function (v) {
        if (!v) return "Choisissez une date.";
        var today = new Date(); today.setHours(0, 0, 0, 0);
        var d = new Date(v + "T00:00:00");
        if (isNaN(d.getTime())) return "Date invalide.";
        if (d < today) return "La date ne peut pas être dans le passé.";
        var day = d.getDay();
        if (day === 1) return "Nous sommes fermés le lundi. Choisissez un autre jour.";
        return "";
      };
      case "time": return function (v) {
        if (!v) return "Choisissez un horaire d'arrivée.";
        return "";
      };
      case "message": return function (v) {
        if (!v.trim()) return "Écrivez votre message.";
        if (v.trim().length < 10) return "Votre message est un peu court (10 caractères minimum).";
        return "";
      };
      default: return function () { return ""; };
    }
  }

  function bindValidation(form) {
    form.querySelectorAll("input[data-validate], select[data-validate], textarea[data-validate]").forEach(function (input) {
      var field = input.closest(".field");
      if (!field) return;
      var check = function () {
        var msg = validatorsFor(input.getAttribute("data-validate"))(input.value);
        if (msg) { setError(field, msg); return false; }
        clearError(field); return true;
      };
      input.addEventListener("blur", check);
      input.addEventListener("input", function () {
        if (field.classList.contains("is-error")) check();
      });
      input._check = check;
    });
  }

  function validateAll(form) {
    var ok = true;
    var first = null;
    form.querySelectorAll("input[data-validate], select[data-validate], textarea[data-validate]").forEach(function (input) {
      if (!input._check()) {
        ok = false;
        if (!first) first = input;
      }
    });
    if (first) first.focus();
    return ok;
  }

  /* ---------- Formulaire de réservation ---------- */
  var resaForm = document.getElementById("resa-form");
  if (resaForm) {
    bindValidation(resaForm);
    var dateInput = resaForm.querySelector("input[name='date']");
    if (dateInput) {
      var d = new Date(); d.setDate(d.getDate() + 1);
      dateInput.min = d.toISOString().split("T")[0];
    }
    resaForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateAll(resaForm)) {
        toast("Certains champs doivent être corrigés.");
        return;
      }
      var ref = "MN-" + String(Math.floor(1000 + Math.random() * 9000));
      var data = {
        nom: resaForm.fullname.value.trim(),
        personnes: parseInt(resaForm.querySelector("#guests-value").value, 10),
        date: resaForm.date.value,
        heure: resaForm.time.value,
        table: resaForm.querySelector("#table-choice").value || "À l'arrivée"
      };
      var dObj = new Date(data.date + "T00:00:00");
      var fmt = dObj.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
      document.getElementById("c-nom").textContent = data.nom;
      document.getElementById("c-date").textContent = fmt;
      document.getElementById("c-heure").textContent = data.heure;
      document.getElementById("c-pers").textContent = data.personnes + (data.personnes > 1 ? " personnes" : " personne");
      document.getElementById("c-table").textContent = data.table;
      document.getElementById("c-ref").textContent = ref;
      resaForm.closest(".form-card").style.display = "none";
      document.getElementById("resa-confirm").classList.add("is-visible");
      document.getElementById("resa-confirm").scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* ---------- Formulaire de contact ---------- */
  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    bindValidation(contactForm);
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateAll(contactForm)) {
        toast("Certains champs doivent être corrigés.");
        return;
      }
      contactForm.reset();
      contactForm.querySelectorAll(".field").forEach(clearError);
      toast("Message envoyé — nous vous répondons sous 24h.");
    });
  }
})();

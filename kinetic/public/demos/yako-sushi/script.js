/* ============================================================
   YAKO SUSHI — interactions (JS pur, aucun appel réseau)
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

  /* ---------- Apparition au scroll ---------- */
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

  /* ============================================================
     PAGE CARTE — filtres par catégorie + recherche en direct
     ============================================================ */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var searchInput = document.getElementById("dish-search");
  var dishes = document.querySelectorAll(".dish[data-cat]");
  var noResult = document.getElementById("no-result");
  var counters = document.querySelectorAll(".count[data-count-for]");

  function updateCounts() {
    counters.forEach(function (c) {
      var cat = c.getAttribute("data-count-for");
      var n = document.querySelectorAll('.dish[data-cat="' + cat + '"]:not(.is-hidden)').length;
      c.textContent = n + (n > 1 ? " pièces" : " pièce");
    });
  }

  function applyFilters() {
    if (!dishes.length) return;
    var activeCat = document.querySelector(".filter-btn.is-active");
    activeCat = activeCat ? activeCat.getAttribute("data-filter") : "all";
    var q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    var visible = 0;
    dishes.forEach(function (dish) {
      var matchCat = activeCat === "all" || dish.getAttribute("data-cat") === activeCat;
      var text = dish.textContent.toLowerCase();
      var matchQuery = !q || text.indexOf(q) !== -1;
      var show = matchCat && matchQuery;
      dish.classList.toggle("is-hidden", !show);
      if (show) visible++;
    });
    document.querySelectorAll(".menu-cat").forEach(function (cat) {
      var any = cat.querySelectorAll(".dish:not(.is-hidden)").length > 0;
      cat.style.display = any ? "" : "none";
    });
    if (noResult) noResult.classList.toggle("is-visible", visible === 0);
    updateCounts();
  }

  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterBtns.forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        applyFilters();
      });
    });
  }
  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }
  if (dishes.length) { updateCounts(); }

  /* ============================================================
     PAGE GALERIE — lightbox (Échap, flèches, boutons)
     ============================================================ */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll(".g-item"));
  var lightbox = document.getElementById("lightbox");
  if (lightbox && galleryItems.length) {
    var lbPh = document.getElementById("lb-ph");
    var lbTitle = document.getElementById("lb-title");
    var lbDesc = document.getElementById("lb-desc");
    var lbCounter = document.getElementById("lb-counter");
    var current = 0;
    var lastFocus = null;

    function render(i) {
      var item = galleryItems[i];
      var ph = item.querySelector(".ph");
      /* on recopie la classe de dégradé (ph-1 ... ph-8) du bloc cliqué */
      var gradClass = "";
      var classes = ph.className.split(/\s+/);
      for (var k = 0; k < classes.length; k++) {
        if (/^ph-\d$/.test(classes[k])) { gradClass = classes[k]; break; }
      }
      lbPh.className = "ph ph--wide " + gradClass;
      lbPh.setAttribute("data-cap", ph.getAttribute("data-cap") || "");
      lbTitle.textContent = item.getAttribute("data-title") || "";
      lbDesc.textContent = item.getAttribute("data-desc") || "";
      lbCounter.textContent = String(i + 1).padStart(2, "0") + " / " + String(galleryItems.length).padStart(2, "0");
    }

    function openLightbox(i) {
      current = i;
      render(current);
      lastFocus = document.activeElement;
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
      lightbox.querySelector(".lightbox__close").focus();
    }
    function closeLightbox() {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    function move(dir) {
      current = (current + dir + galleryItems.length) % galleryItems.length;
      render(current);
    }

    galleryItems.forEach(function (item, i) {
      item.addEventListener("click", function () { openLightbox(i); });
      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(i); }
      });
    });

    lightbox.querySelector(".lightbox__close").addEventListener("click", closeLightbox);
    lightbox.querySelector(".lightbox__prev").addEventListener("click", function () { move(-1); });
    lightbox.querySelector(".lightbox__next").addEventListener("click", function () { move(1); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    });
  }

  /* ============================================================
     PAGE RÉSERVER — stepper, créneaux, service, validation
     ============================================================ */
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
      case "date": return function (v) {
        if (!v) return "Choisissez une date.";
        var today = new Date(); today.setHours(0, 0, 0, 0);
        var d = new Date(v + "T00:00:00");
        if (isNaN(d.getTime())) return "Date invalide.";
        if (d < today) return "La date ne peut pas être dans le passé.";
        if (d.getDay() === 0) return "Nous sommes fermés le dimanche. Choisissez un autre jour.";
        return "";
      };
      case "time": return function (v) {
        if (!v) return "Sélectionnez un créneau horaire.";
        return "";
      };
      default: return function () { return ""; };
    }
  }

  /* Stepper couverts */
  var stepper = document.querySelector(".stepper");
  var guestsHidden = document.getElementById("guests-value");
  if (stepper && guestsHidden) {
    var out = stepper.querySelector("output");
    function setGuests(v) {
      v = Math.min(10, Math.max(1, v));
      guestsHidden.value = String(v);
      out.textContent = v + (v > 1 ? " couverts" : " couvert");
      syncSummary();
    }
    stepper.querySelector("[data-step='minus']").addEventListener("click", function () { setGuests(parseInt(guestsHidden.value, 10) - 1); });
    stepper.querySelector("[data-step='plus']").addEventListener("click", function () {
      setGuests(parseInt(guestsHidden.value, 10) + 1);
      if (parseInt(guestsHidden.value, 10) >= 10) toast("Pour plus de 10 couverts, appelez le +237 6 77 45 12 90.");
    });
    setGuests(2);
  }

  /* Créneaux horaires cliquables */
  var slotHidden = document.getElementById("slot-value");
  document.querySelectorAll(".slot").forEach(function (slot) {
    if (slot.classList.contains("is-full")) {
      slot.addEventListener("click", function () {
        toast("Créneau complet. Merci de choisir un autre horaire.");
      });
      return;
    }
    slot.addEventListener("click", function () {
      document.querySelectorAll(".slot").forEach(function (s) { s.classList.remove("is-active"); });
      slot.classList.add("is-active");
      if (slotHidden) slotHidden.value = slot.getAttribute("data-slot");
      syncSummary();
    });
  });

  /* Choix service (déjeuner / dîner) */
  var serviceRadios = document.querySelectorAll("input[name='service']");
  serviceRadios.forEach(function (r) {
    r.addEventListener("change", function () {
      document.querySelectorAll(".slots").forEach(function (zone) {
        var forService = zone.getAttribute("data-service");
        zone.style.display = (forService === r.value) ? "" : "none";
      });
      var active = document.querySelector(".slot.is-active");
      var inZone = active && active.closest(".slots").getAttribute("data-service") === r.value;
      if (!inZone) {
        document.querySelectorAll(".slot").forEach(function (s) { s.classList.remove("is-active"); });
        if (slotHidden) slotHidden.value = "";
      }
      syncSummary();
    });
  });

  /* Panneau récapitulatif latéral */
  function syncSummary() {
    var map = {
      "sum-service": function () {
        var c = document.querySelector("input[name='service']:checked");
        return c ? (c.value === "dejeuner" ? "Déjeuner" : "Dîner") : "—";
      },
      "sum-date": function () {
        var d = document.getElementById("date");
        if (!d || !d.value) return "—";
        var obj = new Date(d.value + "T00:00:00");
        return obj.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
      },
      "sum-time": function () { return slotHidden && slotHidden.value ? slotHidden.value : "—"; },
      "sum-guests": function () { return guestsHidden ? guestsHidden.value + " couvert" + (parseInt(guestsHidden.value, 10) > 1 ? "s" : "") : "—"; }
    };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = map[id]();
    });
  }
  var dateField = document.getElementById("date");
  if (dateField) {
    var d = new Date(); d.setDate(d.getDate() + 1);
    dateField.min = d.toISOString().split("T")[0];
    dateField.addEventListener("change", syncSummary);
    syncSummary();
  }

  /* Validation + soumission */
  var resaForm = document.getElementById("resa-form");
  if (resaForm) {
    resaForm.querySelectorAll("input[data-validate], select[data-validate], textarea[data-validate]").forEach(function (input) {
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

    resaForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      var first = null;
      resaForm.querySelectorAll("input[data-validate], select[data-validate], textarea[data-validate]").forEach(function (input) {
        if (!input._check()) { ok = false; if (!first) first = input; }
      });
      var timeOk = true;
      if (!slotHidden || !slotHidden.value) {
        var timeError = document.getElementById("slot-error");
        if (timeError) timeError.style.display = "block";
        timeOk = false;
      } else if (document.getElementById("slot-error")) {
        document.getElementById("slot-error").style.display = "none";
      }
      if (!ok || !timeOk) {
        toast("Certains éléments de votre réservation sont à compléter.");
        if (first) first.focus();
        return;
      }
      var ref = "YK-" + String(Math.floor(1000 + Math.random() * 9000));
      document.getElementById("rc-nom").textContent = resaForm.fullname.value.trim();
      document.getElementById("rc-service").textContent = document.getElementById("sum-service").textContent;
      document.getElementById("rc-date").textContent = document.getElementById("sum-date").textContent;
      document.getElementById("rc-heure").textContent = slotHidden.value;
      document.getElementById("rc-couverts").textContent = document.getElementById("sum-guests").textContent;
      document.getElementById("rc-ref").textContent = ref;
      document.getElementById("resa-steps").style.display = "none";
      document.getElementById("resa-confirm").classList.add("is-visible");
      document.getElementById("resa-confirm").scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }
})();

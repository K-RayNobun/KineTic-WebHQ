/* ============================================================
   LENS DOUALA - Interactions (JS pur, aucun appel reseau)
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Menu hamburger ---------- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav-principal");

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var ouvert = nav.classList.toggle("ouvert");
      burger.classList.toggle("ouvert", ouvert);
      burger.setAttribute("aria-expanded", ouvert ? "true" : "false");
      burger.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("ouvert");
        burger.classList.remove("ouvert");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Apparition au scroll (IntersectionObserver) ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observateur = new IntersectionObserver(
      function (entrees) {
        entrees.forEach(function (entree) {
          if (entree.isIntersecting) {
            entree.target.classList.add("visible");
            observateur.unobserve(entree.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) { observateur.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Utilitaires ---------- */
  function validerTel(valeur) {
    var v = valeur.replace(/[\s.()-]/g, "");
    return /^(\+237)?6[0-9]{8}$/.test(v);
  }
  function validerEmail(valeur) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valeur.trim());
  }
  function marquerErreur(champ, estErreur) {
    var parent = champ.closest(".champ");
    if (parent) parent.classList.toggle("erreur", estErreur);
    return !estErreur;
  }

  /* ============================================================
     PAGE PORTFOLIO : filtres, compteur, lightbox
     ============================================================ */
  var galerie = document.getElementById("galerie");
  if (galerie) {
    var items = Array.prototype.slice.call(galerie.querySelectorAll(".gal-item"));
    var boutonsFiltre = document.querySelectorAll(".filtre-btn");
    var compteur = document.getElementById("compteur");

    function mettreAJourCompteur(nb) {
      compteur.textContent = nb + (nb > 1 ? " clichés affichés" : " cliché affiché");
    }

    boutonsFiltre.forEach(function (btn) {
      btn.addEventListener("click", function () {
        boutonsFiltre.forEach(function (b) { b.classList.remove("actif"); });
        btn.classList.add("actif");
        var filtre = btn.dataset.filtre;
        var visibles = 0;
        items.forEach(function (item) {
          var montrer = filtre === "tous" || item.dataset.cat === filtre;
          item.classList.toggle("masque", !montrer);
          if (montrer) {
            visibles++;
            item.classList.remove("visible");
            void item.offsetWidth; /* relance l'animation de transition */
            item.classList.add("visible");
          }
        });
        mettreAJourCompteur(visibles);
      });
    });

    /* ----- Lightbox ----- */
    var lightbox = document.getElementById("lightbox");
    var lbImage = document.getElementById("lb-image");
    var lbTitre = document.getElementById("lb-titre");
    var lbSous = document.getElementById("lb-sous");
    var lbCompteur = document.getElementById("lb-compteur");
    var lbPrec = document.getElementById("lb-prec");
    var lbSuiv = document.getElementById("lb-suiv");
    var lbFermer = document.getElementById("lb-fermer");
    var indexActuel = 0;

    function visibles() {
      return items.filter(function (it) { return !it.classList.contains("masque"); });
    }

    function ouvrirLightbox(item) {
      var liste = visibles();
      indexActuel = liste.indexOf(item);
      afficher(liste[indexActuel], liste);
      lightbox.classList.add("ouvert");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      lbFermer.focus();
    }

    function afficher(item, liste) {
      var img = item.querySelector("img.ph");
      lbImage.src = img ? img.src : "";
      lbImage.alt = item.dataset.titre;
      lbTitre.textContent = item.dataset.titre;
      lbSous.textContent = item.dataset.sous;
      lbCompteur.textContent = (indexActuel + 1) + " / " + liste.length;
    }

    function naviguer(direction) {
      var liste = visibles();
      if (!liste.length) return;
      indexActuel = (indexActuel + direction + liste.length) % liste.length;
      afficher(liste[indexActuel], liste);
    }

    function fermerLightbox() {
      lightbox.classList.remove("ouvert");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    items.forEach(function (item) {
      item.addEventListener("click", function () { ouvrirLightbox(item); });
      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          ouvrirLightbox(item);
        }
      });
    });

    lbPrec.addEventListener("click", function () { naviguer(-1); });
    lbSuiv.addEventListener("click", function () { naviguer(1); });
    lbFermer.addEventListener("click", fermerLightbox);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) fermerLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("ouvert")) return;
      if (e.key === "Escape") fermerLightbox();
      if (e.key === "ArrowLeft") naviguer(-1);
      if (e.key === "ArrowRight") naviguer(1);
    });
  }

  /* ============================================================
     PAGE PRESTATIONS : formulaire de reservation
     ============================================================ */
  var formResa = document.getElementById("form-reservation");
  if (formResa) {
    var champDate = document.getElementById("r-date");
    if (champDate) {
      var aujourd = new Date();
      var min = new Date(aujourd.getTime() + 3 * 24 * 3600 * 1000);
      var iso = min.toISOString().split("T")[0];
      champDate.setAttribute("min", iso);
    }

    formResa.addEventListener("submit", function (e) {
      e.preventDefault();
      var nom = document.getElementById("r-nom");
      var tel = document.getElementById("r-tel");
      var formule = document.getElementById("r-formule");
      var date = document.getElementById("r-date");
      var lieu = document.getElementById("r-lieu");

      var okNom = marquerErreur(nom, nom.value.trim().length < 3);
      var okTel = marquerErreur(tel, !validerTel(tel.value));
      var okFormule = marquerErreur(formule, formule.value === "");
      var okDate = true;
      if (date.value) {
        var choisie = new Date(date.value + "T00:00:00");
        var limite = new Date(aujourd.getTime() + 3 * 24 * 3600 * 1000);
        limite.setHours(0, 0, 0, 0);
        okDate = choisie >= limite;
      } else {
        okDate = false;
      }
      marquerErreur(date, !okDate);
      var okLieu = marquerErreur(lieu, lieu.value.trim().length < 3);

      if (okNom && okTel && okFormule && okDate && okLieu) {
        var ref = "LD-" + new Date().getFullYear() + "-" +
          Math.floor(1000 + Math.random() * 9000);
        document.getElementById("conf-nom").textContent = nom.value.trim();
        document.getElementById("conf-formule").textContent = formule.value.split(" - ")[0];
        var d = new Date(date.value + "T00:00:00");
        var mois = ["janvier", "février", "mars", "avril", "mai", "juin",
          "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
        document.getElementById("conf-date").textContent =
          d.getDate() + " " + mois[d.getMonth()] + " " + d.getFullYear();
        document.getElementById("conf-tel").textContent = tel.value.trim();
        document.getElementById("conf-ref").textContent = "Référence : " + ref;
        formResa.style.display = "none";
        var conf = document.getElementById("conf-reservation");
        conf.classList.add("visible");
        conf.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        var premier = formResa.querySelector(".champ.erreur input, .champ.erreur select");
        if (premier) premier.focus();
      }
    });

    /* Nettoyage des erreurs pendant la saisie */
    formResa.querySelectorAll("input, select").forEach(function (champ) {
      champ.addEventListener("input", function () {
        marquerErreur(champ, false);
      });
    });
  }

  /* ============================================================
     PAGE CONTACT : formulaire de message
     ============================================================ */
  var formContact = document.getElementById("form-contact");
  if (formContact) {
    formContact.addEventListener("submit", function (e) {
      e.preventDefault();
      var nom = document.getElementById("c-nom");
      var email = document.getElementById("c-email");
      var tel = document.getElementById("c-tel");
      var sujet = document.getElementById("c-sujet");
      var message = document.getElementById("c-message");

      var okNom = marquerErreur(nom, nom.value.trim().length < 3);
      var okEmail = marquerErreur(email, !validerEmail(email.value));
      var okTel = true;
      if (tel.value.trim() !== "") okTel = marquerErreur(tel, !validerTel(tel.value));
      var okSujet = marquerErreur(sujet, sujet.value === "");
      var okMessage = marquerErreur(message, message.value.trim().length < 15);

      if (okNom && okEmail && okTel && okSujet && okMessage) {
        document.getElementById("c-conf-nom").textContent = nom.value.trim();
        document.getElementById("c-conf-email").textContent = email.value.trim();
        formContact.style.display = "none";
        var conf = document.getElementById("conf-contact");
        conf.classList.add("visible");
        conf.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        var premier = formContact.querySelector(".champ.erreur input, .champ.erreur select, .champ.erreur textarea");
        if (premier) premier.focus();
      }
    });

    formContact.querySelectorAll("input, select, textarea").forEach(function (champ) {
      champ.addEventListener("input", function () {
        marquerErreur(champ, false);
      });
    });
  }
})();

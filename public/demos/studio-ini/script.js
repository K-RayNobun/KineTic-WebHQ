/* ============================================================
   STUDIO INI - Interactions (JS pur, aucun appel reseau)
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
  function formatFCFA(nb) {
    return nb.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ");
  }

  /* ============================================================
     DONNEES DES PROJETS (fiche modale)
     ============================================================ */
  var PROJETS = [
    {
      img: "img/case-logo-1.jpg", degrade: "g1", mono: "MB", type: "Logo",
      nom: "Mama Benz Traiteur", secteur: "Restauration", annee: "2025",
      brief: "Aline gère un service de traiteur réputé à Bastos mais communique avec des photos de téléphone et un logo dessiné par un cousin. Elle veut une image professionnelle pour viser les mariages et les entreprises.",
      solution: "Nous avons dessiné un logotype rond et généreux, inspiré des couvercles de marmites, avec une typographie manuscrite chaleureuse. Décliné sur les étiquettes des barquettes et les sachets, il rend la marque immédiatement reconnaissable sur les buffets.",
      tags: ["Logotype", "Packaging", "Etiquettes", "Papeterie"]
    },
    {
      img: "img/case-ident-1.jpg", degrade: "g2", mono: "SF", type: "Identité complète",
      nom: "Sawa Fitness", secteur: "Sport et bien-être", annee: "2024",
      brief: "Une salle de sport moderne du quartier Bastos voulait se différencier des enseignes gris et bleu de la ville et fédérer une communauté autour d'une identité assumée.",
      solution: "Identité complète : monogramme dynamique, palette lime et violet énergique, typographie condensée et forte. Charte de 24 pages, signalétique de la salle, tenues du staff, gabarits réseaux et papeterie livrés en un mois.",
      tags: ["Charte graphique", "Signalétique", "Tenues", "Réseaux sociaux"]
    },
    {
      img: "img/case-aff-1.jpg", degrade: "g7", mono: "FD", type: "Affiche",
      nom: "Festival Diba", secteur: "Culture et musique", annee: "2025",
      brief: "La quatrième édition du festival de musiques urbaines de Yaoundé avait besoin d'une campagne d'affiches visible de loin, dans une ville saturée de publicités peintes.",
      solution: "Une série de trois affiches à fond saturé et compositions typographiques explosives, chacune portée par un artiste tête d'affiche. Le système de grille a permis à l'équipe de produire les déclinaisons stories et bâches en interne.",
      tags: ["Campagne", "Print", "Déclinaisons digitales"]
    },
    {
      img: "img/case-web-1.jpg", degrade: "g8", mono: "K+", type: "Web",
      nom: "Kiwi Express", secteur: "Livraison et services", annee: "2024",
      brief: "Une startup de livraison de courses à domicile cherchait une landing page qui rassure dès les cinq premières secondes : clarté du service, zones couvertes, tarifs simples.",
      solution: "Design d'interface épuré sur fond clair, parcours de commande simulé en trois étapes, illustrations vectorielles des livreurs. La maquette a été livrée avec un guide de composants pour l'intégration.",
      tags: ["UI", "Landing page", "Guide de composants"]
    },
    {
      img: "img/case-logo-2.jpg", degrade: "g9", mono: "NC", type: "Logo",
      nom: "Ndu Coffee Coop", secteur: "Agro-alimentaire", annee: "2023",
      brief: "Une coopérative de café des hauts plateaux de l'Ouest voulait valoriser son café auprès des torréfacteurs urbains avec des étiquettes dignes des cafés de spécialité.",
      solution: "Un monogramme gravé évoquant à la fois la feuille de caféier et la chaîne de montagnes, associé à une gamme d'étiquettes sobres sur papier kraft. La cohérence de la gamme a ouvert la porte à deux nouveaux revendeurs à Douala.",
      tags: ["Monogramme", "Etiquettes", "Gamme produit"]
    },
    {
      img: "img/case-ident-2.jpg", degrade: "g5", mono: "AE", type: "Identité complète",
      nom: "Axis Energy", secteur: "Energie solaire", annee: "2024",
      brief: "Installateur de solutions solaires pour particuliers et PME, Axis Energy souffrait d'une image datée qui contrastait avec la modernité de ses installations.",
      solution: "Refonte complète : logo à l'axe dynamique suggérant la course du soleil, palette solaire ambre et encre, ton de voix direct. Tenues de pose, véhicules sérigraphiés et modèles de devis repensés avec la même rigueur.",
      tags: ["Branding", "Tenues", "Véhicules", "Modèles administratifs"]
    },
    {
      img: "img/case-aff-2.jpg", degrade: "g10", mono: "TT", type: "Affiche",
      nom: "Teranga Theatre", secteur: "Culture et scène", annee: "2025",
      brief: "Le Centre culturel franco-camerounais programmant une saison théâtrale bilingue voulait une série d'affiches unifiée mais singulière pour chaque pièce.",
      solution: "Un système d'affiches sérigraphiées : une couleur dominante par pièce, des portraits masqués et une grille typographique commune. Le public a commencé à collectionner la série, au grand bonheur de la billetterie.",
      tags: ["Saison culturelle", "Sérigraphie", "Série"]
    },
    {
      img: "img/case-web-2.jpg", degrade: "g12", mono: "DP", type: "Web",
      nom: "Dossier Presse CM", secteur: "Média et édition", annee: "2023",
      brief: "Un média en ligne d'information économique avait une maquette datée et des articles illisibles sur mobile, où se trouvent 80 pour cent de ses lecteurs.",
      solution: "Refonte éditoriale complète : grille de lecture aérée, typographie adaptée aux longs textes, gabarits d'articles, de dossiers et de newsletters. Le temps de lecture moyen a progressé de 40 pour cent en trois mois.",
      tags: ["Maquette éditoriale", "Gabarits", "Newsletter", "Ergonomie"]
    }
  ];

  /* ============================================================
     MODALE PROJET (accueil et page projets)
     ============================================================ */
  var modaleFond = document.getElementById("modale-fond");
  if (modaleFond) {
    var mPh = document.getElementById("m-ph");
    var mMono = document.getElementById("m-mono");
    var mType = document.getElementById("m-type");
    var mNom = document.getElementById("m-nom");
    var mSecteur = document.getElementById("m-secteur");
    var mAnnee = document.getElementById("m-annee");
    var mBrief = document.getElementById("m-brief");
    var mSolution = document.getElementById("m-solution");
    var mTags = document.getElementById("m-tags");
    var mFermer = document.getElementById("m-fermer");

    function ouvrirModale(index) {
      var p = PROJETS[index];
      if (!p) return;
      mPh.className = "ph";
      mPh.src = p.img;
      mPh.alt = p.nom;
      mMono.textContent = p.mono;
      mType.textContent = p.type;
      mNom.textContent = p.nom;
      mSecteur.textContent = p.secteur;
      mAnnee.textContent = p.annee;
      mBrief.textContent = p.brief;
      mSolution.textContent = p.solution;
      mTags.innerHTML = "";
      p.tags.forEach(function (t) {
        var s = document.createElement("span");
        s.className = "tag";
        s.textContent = t;
        mTags.appendChild(s);
      });
      modaleFond.classList.add("ouvert");
      modaleFond.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      mFermer.focus();
    }

    function fermerModale() {
      modaleFond.classList.remove("ouvert");
      modaleFond.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    document.querySelectorAll("[data-projet]").forEach(function (carte) {
      carte.addEventListener("click", function () {
        ouvrirModale(parseInt(carte.dataset.projet, 10));
      });
    });

    mFermer.addEventListener("click", fermerModale);
    modaleFond.addEventListener("click", function (e) {
      if (e.target === modaleFond) fermerModale();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modaleFond.classList.contains("ouvert")) fermerModale();
    });
  }

  /* ============================================================
     PAGE PROJETS : filtres et compteur
     ============================================================ */
  var grille = document.getElementById("projets-grille");
  if (grille) {
    var cartes = Array.prototype.slice.call(grille.querySelectorAll(".projet-carte"));
    var boutonsFiltre = document.querySelectorAll(".filtre-btn");
    var compteur = document.getElementById("compteur");

    function majCompteur(nb) {
      compteur.textContent = nb + (nb > 1 ? " projets affichés" : " projet affiché");
    }

    boutonsFiltre.forEach(function (btn) {
      btn.addEventListener("click", function () {
        boutonsFiltre.forEach(function (b) { b.classList.remove("actif"); });
        btn.classList.add("actif");
        var filtre = btn.dataset.filtre;
        var visibles = 0;
        cartes.forEach(function (carte) {
          var montrer = filtre === "tous" || carte.dataset.cat === filtre;
          carte.classList.toggle("masque", !montrer);
          if (montrer) visibles++;
        });
        majCompteur(visibles);
      });
    });
  }

  /* ============================================================
     SIMULATEUR DE DEVIS
     ============================================================ */
  var simTotal = document.getElementById("sim-total");
  if (simTotal) {
    var PRIX_SERVICES = {
      logo: { libelle: "Création de logo", prix: 120000 },
      identite: { libelle: "Identité complète", prix: 400000 },
      affiche: { libelle: "Affiche et print", prix: 60000 },
      web: { libelle: "Refonte web (base)", prix: 450000 }
    };
    var LIBELLES_OPTIONS = {
      cartes: "Cartes de visite",
      charte: "Charte graphique PDF",
      reseaux: "Kit réseaux sociaux"
    };

    var radiosService = document.querySelectorAll('input[name="sim-service"]');
    var checksOption = document.querySelectorAll('input[name="sim-option"]');
    var radiosUrgence = document.querySelectorAll('input[name="sim-urgence"]');
    var detail = document.getElementById("sim-detail");

    var totalAffiche = 0;

    function calculer() {
      var service = document.querySelector('input[name="sim-service"]:checked').value;
      var urgence = document.querySelector('input[name="sim-urgence"]:checked').value;
      var base = PRIX_SERVICES[service].prix;
      var total = base;

      var lignes = [];
      lignes.push({ libelle: PRIX_SERVICES[service].libelle, montant: base });

      checksOption.forEach(function (c) {
        if (c.checked) {
          var p = parseInt(c.dataset.prix, 10);
          total += p;
          lignes.push({ libelle: LIBELLES_OPTIONS[c.value], montant: p });
        }
      });

      if (urgence === "express") {
        var majoration = Math.round(total * 0.3);
        total += majoration;
        lignes.push({ libelle: "Supplément express (+30%)", montant: majoration });
      }

      return { total: total, lignes: lignes };
    }

    function animerTotal(cible) {
      var depart = totalAffiche;
      var duree = 450;
      var debut = null;
      function pas(temps) {
        if (!debut) debut = temps;
        var progression = Math.min((temps - debut) / duree, 1);
        progression = 1 - Math.pow(1 - progression, 3);
        var valeur = Math.round(depart + (cible - depart) * progression);
        simTotal.textContent = formatFCFA(valeur);
        if (progression < 1) requestAnimationFrame(pas);
      }
      requestAnimationFrame(pas);
      totalAffiche = cible;
    }

    function rafraichir() {
      var resultat = calculer();
      animerTotal(resultat.total);
      detail.innerHTML = "";
      resultat.lignes.forEach(function (l) {
        var li = document.createElement("li");
        var spanLibelle = document.createElement("span");
        spanLibelle.textContent = l.libelle;
        var strong = document.createElement("strong");
        strong.textContent = "+" + formatFCFA(l.montant) + " FCFA";
        li.appendChild(spanLibelle);
        li.appendChild(strong);
        detail.appendChild(li);
      });
    }

    radiosService.forEach(function (r) { r.addEventListener("change", rafraichir); });
    checksOption.forEach(function (c) { c.addEventListener("change", rafraichir); });
    radiosUrgence.forEach(function (r) { r.addEventListener("change", rafraichir); });

    rafraichir();
  }

  /* ============================================================
     PAGE SERVICES : formulaire de demande de devis
     ============================================================ */
  var formDevis = document.getElementById("form-devis");
  if (formDevis) {
    formDevis.addEventListener("submit", function (e) {
      e.preventDefault();
      var nom = document.getElementById("d-nom");
      var tel = document.getElementById("d-tel");
      var email = document.getElementById("d-email");
      var marque = document.getElementById("d-marque");

      var okNom = marquerErreur(nom, nom.value.trim().length < 3);
      var okTel = marquerErreur(tel, !validerTel(tel.value));
      var okEmail = marquerErreur(email, !validerEmail(email.value));
      var okMarque = marquerErreur(marque, marque.value.trim().length < 2);

      if (okNom && okTel && okEmail && okMarque) {
        var serviceCoche = document.querySelector('input[name="sim-service"]:checked');
        var nomService = serviceCoche
          ? PRIX_SERVICES ? PRIX_SERVICES[serviceCoche.value].libelle : ""
          : "";
        document.getElementById("d-conf-nom").textContent = nom.value.trim();
        document.getElementById("d-conf-service").textContent =
          nomService + " (marque : " + marque.value.trim() + ")";
        document.getElementById("d-conf-total").textContent =
          simTotal ? simTotal.textContent + " FCFA" : "le montant estimé";
        document.getElementById("d-conf-tel").textContent = tel.value.trim();
        document.getElementById("bloc-devis").style.display = "none";
        var conf = document.getElementById("conf-devis");
        conf.classList.add("visible");
        conf.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        var premier = formDevis.querySelector(".champ.erreur input");
        if (premier) premier.focus();
      }
    });
    formDevis.querySelectorAll("input, textarea").forEach(function (champ) {
      champ.addEventListener("input", function () { marquerErreur(champ, false); });
    });
  }

  /* ============================================================
     PAGE CONTACT : formulaire avec budget
     ============================================================ */
  var formContact = document.getElementById("form-contact");
  if (formContact) {
    formContact.addEventListener("submit", function (e) {
      e.preventDefault();
      var nom = document.getElementById("f-nom");
      var email = document.getElementById("f-email");
      var tel = document.getElementById("f-tel");
      var marque = document.getElementById("f-marque");
      var message = document.getElementById("f-message");
      var budget = formContact.querySelector('input[name="budget"]:checked');

      var okNom = marquerErreur(nom, nom.value.trim().length < 3);
      var okEmail = marquerErreur(email, !validerEmail(email.value));
      var okTel = true;
      if (tel.value.trim() !== "") okTel = marquerErreur(tel, !validerTel(tel.value));
      var okMarque = marquerErreur(marque, marque.value.trim().length < 2);
      var okMessage = marquerErreur(message, message.value.trim().length < 15);

      var champBudget = formContact.querySelector("fieldset.champ");
      var okBudget = !!budget;
      champBudget.classList.toggle("erreur", !okBudget);

      if (okNom && okEmail && okTel && okMarque && okMessage && okBudget) {
        document.getElementById("f-conf-nom").textContent = nom.value.trim();
        document.getElementById("f-conf-marque").textContent = marque.value.trim();
        document.getElementById("f-conf-email").textContent = email.value.trim();
        document.getElementById("bloc-contact").style.display = "none";
        var conf = document.getElementById("conf-contact");
        conf.classList.add("visible");
        conf.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        var premier = formContact.querySelector(
          ".champ.erreur input, .champ.erreur textarea");
        if (premier) premier.focus();
      }
    });
    formContact.querySelectorAll("input, textarea").forEach(function (champ) {
      champ.addEventListener("input", function () {
        if (champ.name === "budget") {
          champ.closest("fieldset.champ").classList.remove("erreur");
        } else {
          marquerErreur(champ, false);
        }
      });
    });
  }
})();

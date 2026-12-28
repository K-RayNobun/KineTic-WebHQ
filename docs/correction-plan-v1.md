# KIND — Plan de correction v1 (post-audit) — TERMINÉ

> **Statut : tous les lots (1–7) implémentés, vérifiés à l'écran
> (VLM + DOM), committés et poussés.** Détail des commits sur
> `origin/main` (7 commits de correction). Build production vert,
> console sans warning.

Source : audit deep (prescan + inspection 7 pages + 6 démos + flux quiz complet
+ mobile 390 px + build production + revue VLM croisée avec le code).
Chaque défaut ci-dessous a été **vérifié dans le code ou reproduit à l'écran**.
Les artefacts dev-only (badge Next.js, warnings Turbopack) sont exclus.

## P0 — Bloquants fonctionnels

| # | Défaut | Preuve | Fichiers |
|---|--------|--------|----------|
| 1 | **Store navy plein écran au chargement** : `lastIdx = -1` initial → la 1ʳᵉ frame compte comme changement de chapitre → wipe `#0d1526` de 0,68 s qui couvre tout, à un instant aléatoire (après le boot WebGL). Reproduit : page service mobile sombre 0→3 s. | `department-stage.tsx` l.148, `kind-stage.tsx` (même pattern) | les deux stages |
| 2 | **`/demos/<slug>` et `/demos/<slug>/` → 404 Next par défaut** (anglais, sans CTA). Les liens du portfolio utilisent `/demos/<slug>/index.html` (fonctionnent), mais toute URL propre partagée casse. | curl 404 | `next.config.ts`, `app/not-found.tsx` (à créer) |
| 3 | **Page résultats du quiz : CTA de conversion sous le fold** — la carte « prochaine étape » arrive après les insights ; à l'écran le rapport paraît sans CTA. | VLM : « no primary CTA on the results page » | `app/quiz/resultats/page.tsx` |

## P1 — Accueil : chapitres à lisibilité cassée (kind-stage.tsx)

| # | Défaut | Preuve |
|---|--------|--------|
| 4 | Ch.03 (diagnostic) : le bâtiment 3D passe **derrière la liste** Finances/Ventes… contrast instable ; zone morte ~250 px sous le paragraphe gauche ; horloge fantôme « 11:15 » en collision au-dessus de « Finances ». |
| 5 | Ch.05 (méthode) : bandeau marquee **coupé au caractère** aux deux bords (pas de masque) ; bâtiment plein centre derrière les colonnes 02–04 ; double horloge redondante (live + fantôme). |
| 6 | Ch.07 (tableau) : le bâtiment traverse la **colonne du milieu** du tableau (lignes illisibles : « Sur devis », « Rarement »…) ; tableau à 65 % de hauteur (bande vide dessous) ; horloge fantôme qui mord la zone d'en-tête. |
| 7 | Ch.09 (CTA final) : micro-label gris 11 px illisible ; marquee coupé en bas ; virgule orpheline « ne dort jamais, » ; bande morte ~150 px avant le marquee. |
| 8 | Hero mobile : titre + paragraphe **posés directement sur le bâtiment 3D** sans scrim (contraste 2:1 → 6:1 au fil des mots). |

## P1 — Pages départements (department-stage.tsx)

| # | Défaut | Preuve |
|---|--------|--------|
| 9 | Ch.01 : voile trop dense côté maquette → **l'étage est délavé à ~10 %**, lit comme un papier peint. |
| 10 | Ch.04 « Sorties de l'atelier » : promet des sites, montre ~700 px de vide + cartes rognées au bord (mobile) sans affordance. |
| 11 | Ch.05 : panneaux déséquilibrés (zones mortes 200–300 px des deux côtés) ; lien « MONTER AU 2ᵉ ÉTAGE » gris sur gris ; le header blanc claque sur le panneau navy. |
| 12 | Ch.03 (bandeau calendrier sombre) : même collision header blanc / bandeau sombre. |

## P2 — Portfolio, quiz, contact

| # | Défaut |
|---|--------|
| 13 | Portfolio index : méta « 2 sites présentés » orpheline flottante ; largeurs de filets incohérentes ; grammaire d'eyebrow (— vs ·) non uniforme. |
| 14 | Portfolio détail : métadonnées dupliquées (badge + barre légende) ; paddings asymétriques des cartes ; bannière CTA sous-remplie ; systèmes d'icônes mixtes (✓ vs tuiles). |
| 15 | Quiz (landing) : marge gauche x≈367 contre x≈112 partout ailleurs ; moitié droite du hero vide (~460 px) ; divider orphène ; moitié basse vide. |
| 16 | Contact : colonnes déséquilibrées ; aucune mention vie privée / consentement près du bouton ; labels et bordures d'inputs en contraste limite ; inputs collés aux bords sur mobile. |

## P2 — Les six démos (notes par démo, hero en priorité)

| # | Démo | Défauts majeurs |
|---|------|-----------------|
| 17 | Studio Ini (4/10) | boutons du hero **coupés à mi-hauteur**, titre empilé sur 6 lignes — vraie casse de layout. |
| 18 | ImmoPlus (6/10) | rectangles blancs qui cassent le bandeau footer ; téléphone collé au bord droit ; moitié droite du hero morte. |
| 19 | Kmer Sneakers (6/10) | marquee coupé au mot aux bords ; « 270 » orphelin ; bande noire vide sous le CTA. |
| 20 | Marché Frais (5/10) | « é » du titre **rossé** (line-height trop serré) ; boutons de hauteurs différentes. |
| 21 | Lens Douala (7/10) | retours à la ligne gauchers du titre ; nav trop resserrée. |
| 22 | Santéa (5/10) | rythme vertical du hero écrasé (bandeau urgences collé au fold) ; « 24h/24 » dans une rangée de chiffres ; 3 accents chauds concurrents. |

## P3 — Cohérence & robustesse

| # | Défaut |
|---|--------|
| 23 | Header clair posé sur sections sombres (accueil ch.09, départements ch.03/05) → bande blanche qui claque. Ajouter un skin adaptatif (observateur de sections sombres). |
| 24 | Footer : colonne CONTACT vide (2 lignes) ; note démo à reformuler proprement. |
| 25 | three r188 : `PCFSoftShadowMap` supprimé (warning console) ; `THREE.Clock` déprécié → `THREE.Timer`. |
| 26 | Eyebrows : unifier la grammaire `NN / NN · LABEL` sur toutes les pages. |
| 27 | Quiz résultats : anneau de score sans max dynamique (« sur 10 » figé alors que le max vient du résultat) ; valeurs x/x minuscules ; barres sans distinction de niveau. |

## Ordre d'exécution (un commit + push par lot)

1. **Lot 1 (P0)** : wipe parasite, URLs démos propres + 404 sur-mesure, CTA résultats au-dessus du fold.
2. **Lot 2 (P1 accueil)** : scrims chapitres 03/05/07/09, horloges, marquee, hero mobile.
3. **Lot 3 (P1 départements)** : voile ch.01, cartes ch.04, équilibre ch.05, bandes sombres sous header.
4. **Lot 4 (P2 pages)** : portfolio (index + détail), quiz landing, contact.
5. **Lot 5 (P2 démos)** : les 6 correctifs hero/typo.
6. **Lot 6 (P3)** : header adaptatif, footer, Timer three.js, eyebrows, anneau score.
7. **Lot 7** : passe complète desktop + mobile 390 px, build production, commit final.

Chaque lot est vérifié à l'écran (captures + VLM) avant commit. Les régressions
connues (Tailwind v4 `text-base`, range contrôlé, etc.) restent sous veille.

---

## Journal de résolution (vérifié écran par écran)

| Lot | Résultats des contrôles VLM |
|-----|------------------------------|
| 1 | Wipe navy au chargement : disparu (première peinture 4,5 % sombre vs 92 % avant). `/demos/:slug` → 307 vers index.html. 404 sur-mesure bilingue. CTA résultats visible au fold (« Réserver un appel découverte »). |
| 2 | Ch. 03/05/07/09 : PASS lisibilité + zéro collision + composition équilibrée (re-contrôle VLM). Marquee boucle uniforme, masque 12/88. |
| 3 | Étage ch.01 : maquette lisible comme pièce maîtresse. Ch.04 cartes + domaine. Ch.05 équilibré, raccord header. Header sombre adaptatif opérationnel. |
| 4 | Quiz : panneau « ce que vous recevez » à droite — PASS. Contact : 3 cartes + note vie privée — PASS (labels en block après correctif). Portfolio : pastille compte — PASS. |
| 5 | Studio Ini : 3 lignes de titre, boutons entiers — PASS. ImmoPlus : footer sombre continu (le CSS ciblait `.footer`, le HTML utilise `.site-footer`) — PASS. Kmer « 270 » badge — PASS. Marché Frais « é » entier — PASS. Lens : titre 3 lignes — PASS. Santéa : rythme + croix médicale — PASS. |
| 6 | Console production : zéro warning (THREE.Timer, PCFShadowMap). Footer 3 colonnes remplies. Anneau de score : « 100 % » court + « 10 / 10 bonnes pratiques cochées » sous le titre — PASS. |
| 7 | Gate finale desktop 12 écrans : 12/12 PASS. Gate mobile 9 écrans : 9/9 PASS après ajout de l'indice « Faites glisser le tableau » + fondu latéral (ch.07) et interligne Studio Ini (1.14). |

## Limites connues restantes (hors périmètre de ce plan)

- Les pages portfolio restent unilingues FR (structure de contenu riche,
  server components) — bascule EN non câblée sur ces deux pages.
- Deux règles ESLint préexistantes (`set-state-in-effect` dans CountUp et
  la page résultats) : motif voulu (lecture localStorage), sans impact build.
- L'erreur dev-only « instant-shell-url-data » (Turbopack, navigation
  client vers /services/[id]) : absente du build production.

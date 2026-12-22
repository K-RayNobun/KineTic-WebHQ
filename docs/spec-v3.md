# Spec — KINETIC v3 : refonte "au-dessus de la moyenne"

Compétences appliquées, dans l'ordre : **antialgorithm** (mankidev/antialgorithm, 2,1k ★) pour la
direction créative, **scrolltide-ai-studio** (scrolltide/ai-studio-skill) pour le design scroll-driven
et le style maison, **mattpocock** (to-spec / implement-spec / code-review) pour la discipline de
travail. Images IA remplacées par des photos réelles choisies une par une (recherche d'images web,
esthétique Pinterest).

## Problem Statement

La note est 6/10. Le site, refait récemment, reste « légèrement au-dessus de la moyenne » : images
générées par IA (fini lisse, sans marque de méthode), coquille par défaut (hero + stats + marquee +
rangées de cartes), aucun moment que le scroll joue, textes de marketing génériques. Une plateforme
qui vend des sites doit prouver ce qu'elle vend sur sa propre page.

## Solution

Une page d'accueil organisée autour d'un moment de scroll, des photos réelles, du texte concret,
et plusieurs éléments 3D. Le reste du site hérite du même style.

## User Stories

1. Comme visiteur pressé, je veux comprendre en 5 secondes ce que vend KINETIC, pour savoir si ça
   me concerne.
2. Comme visiteur, je veux que le scroll fasse quelque chose de mémorable, pour juger le niveau de
   l'atelier sur preuve et non sur promesse.
3. Comme commerçant de Douala, je veux voir des prix en FCFA et des quartiers que je connais, pour
   faire confiance.
4. Comme prospects, nous voulons cliquer dans une vraie démo depuis la page d'accueil, pour tester
   avant de demander un devis.
5. Comme visiteur sur téléphone d'entrée de gamme, je veux que la page reste fluide, pour ne pas
   renoncer.
6. Comme visiteur sensible au design, je veux un thème sombre graphite + orange et un thème clair
   argent + violet soignés, pour choisir mon ambiance.
7. Comme client potentiel, je veux un chemin clair (contact / devis), pour agir.

## Implementation Decisions

- **Moteur de scroll** (pattern Scrolltide `engine.md`) : une seule boucle `requestAnimationFrame`,
  Lenis `lerp: 0.09`, chaque section épinglée lit sa progression (`pinProgress`) et écrit les styles
  directement. Pas d'état React pendant le scroll. `prefers-reduced-motion` respecté.
- **Moment de scroll** (un seul, nommé) : « le scroll recule la caméra du nœud de chrome jusqu'à ce
  que les six démos s'alignent en éventail ». Stage épinglé ~400svh, composant client.
- **Éléments 3D** (plusieurs) : scène three.js du nœud torique chrome (déjà existante, rendue
  pilotée par le scroll), bobine 3D en CSS transforms de la section portfolio, bande de fermeture
  WebGL à dégradé de maillage (mesh-gradient) façon « Drop a Line ».
- **Chemin qui se dessine** (pattern `drawn.md`) : les 4 premières semaines en SVG, tracé animé par
  la progression, compteur de semaine en mono tabular-nums.
- **Style maison Scrolltide** : fond encre `#0b0c0f` (sombre) / argent `#f0f1f3` (clair), UN accent
  par page (orange `#ff5c1a` / violet `#7433e8`), actions en pastilles, cartes 28px, courbes
  `cubic-bezier(0.16,1,0.3,1)`, readouts mono avec unités réelles.
- **Antialgorithm — défauts rejetés** : pas de marquee de mots-clés, pas de halos colorés flous,
  pas de paires miroir dans les titres, pas de listes de trois adjectifs, pas de phrase finale qui
  « remonte la mayonnaise ». Le texte part du métier : prix, délais, quartiers, matières.
- **Images** : les 5 visuels IA (`hero.png`, `cat-*.png` ×3, `cta.png`) sont remplacés par des
  photos réelles (recherche web d'images), téléchargées dans `public/art/`, deux formats si besoin.
  Jamais d'images IA sur la page.
- **Pages** : accueil refaite ; portfolio, services, contact relus (copie + cohérence visuelle) ;
  démos inchangées (elles n'utilisent pas d'images IA).

## Definition of Done

- `bunx tsc --noEmit` propre, `bun run build` propre.
- Checkpoints visuels desktop (1280) et mobile (390) : haut, pic du moment de scroll, bobine, pied.
- Aucune trace de « slop » : ni image IA, ni marquee, ni section vide, ni placeholder.
- Déployé en ligne + repo GitHub « KineTic WebHQ » à jour.

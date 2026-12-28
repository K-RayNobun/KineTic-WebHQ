import type { Metadata } from "next";
import { MotionPageClient } from "@/components/motion-page";

/* =====================================================================
   /MOTION — la page d'accueil de KIND, coupée au montage.

   Même funnel, même contenu que l'accueil, mais chaque section
   devient un écran de motion design : typo cinétique, saisie au
   clavier, musique et SFX, orchestration de l'attention, bâtiment 3D
   en personnage. Trois modes de présentation (Book, Motion Less,
   Motion Full) et un laboratoire pour tout basculer à la volée.
   ===================================================================== */

export const metadata: Metadata = {
  title: "Motion — l'accueil en motion design",
  description:
    "La page d'accueil KIND réinterprétée en motion design : chaque section devient un écran animé, avec musique, effets sonores et bâtiment 3D. Une démonstration du savoir-faire KIND. Douala, Cameroun.",
};

export default function MotionPage() {
  return <MotionPageClient />;
}

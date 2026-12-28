import type { Metadata } from "next";
import { MotionStage } from "@/components/motion-stage";

/* =====================================================================
   /MOTION — la page d'accueil de KIND, coupée au montage.

   Même funnel, même contenu que l'accueil, mais chaque section
   devient un écran de motion design : typo cinétique, timecode
   scrubé par le scroll, jauges, scanlines, grilles qui dérivent.
   Une démonstration de ce que KIND ferait du vôtre.
   ===================================================================== */

export const metadata: Metadata = {
  title: "Motion — l'accueil en motion design",
  description:
    "La page d'accueil KIND réinterprétée en motion design : chaque section devient un écran animé. Une démonstration du savoir-faire KIND. Douala, Cameroun.",
};

export default function MotionPage() {
  return <MotionStage />;
}

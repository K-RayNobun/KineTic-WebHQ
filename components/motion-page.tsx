"use client";

import { MotionConfigProvider } from "@/lib/motion-config";
import { MotionStage } from "@/components/motion-stage";

/* =====================================================================
   /MOTION — enveloppe cliente : le laboratoire (modes + fonctionnalités
   activables) entoure la scène. La page elle-même reste un composant
   serveur pour les métadonnées.
   ===================================================================== */

export function MotionPageClient() {
  return (
    <MotionConfigProvider>
      <MotionStage />
    </MotionConfigProvider>
  );
}

"use client";

import { usePrefs } from "@/lib/prefs";
import { DEPARTMENTS } from "@/lib/services";
import { DepartmentStage } from "@/components/department-stage";

/* =====================================================================
   VUE DÉPARTEMENT — une seule scène épinglée, comme l'accueil.
   La page ne défile pas : l'étage reste plein écran et le contenu
   change chapitre par chapitre au fil du défilement.
   ===================================================================== */

export function DepartmentView({ id }: { id: string }) {
  const { lang } = usePrefs();
  const list = DEPARTMENTS[lang];
  const idx = list.findIndex((dp) => dp.id === id);
  if (idx < 0) return null;
  const dept = list[idx];
  const next = list[(idx + 1) % list.length];
  return <DepartmentStage dept={dept} next={next} />;
}

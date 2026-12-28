"use client";

import { useEffect } from "react";
import { startScroll } from "@/lib/scroll-engine";

/**
 * Démarre la boucle de scroll unique (Lenis + rAF) au niveau racine.
 * Sans script : le site reste un document ordinaire.
 */
export function ScrollInit() {
  useEffect(() => startScroll(), []);
  return null;
}

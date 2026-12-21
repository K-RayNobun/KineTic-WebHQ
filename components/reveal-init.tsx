"use client";

import { useEffect } from "react";

/**
 * Active l'apparition au scroll des éléments `.reveal`.
 * - Sans JS (ou si l'observateur échoue), tout reste visible.
 * - Un MutationObserver prend en charge les éléments ajoutés lors
 *   des navigations côté client.
 */
export function RevealInit() {
  useEffect(() => {
    const root = document.documentElement;
    if (!("IntersectionObserver" in window)) return;

    root.classList.add("js");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );

    const observeAll = () => {
      document
        .querySelectorAll<HTMLElement>(".reveal:not(.revealed)")
        .forEach((t) => {
          observer.observe(t);
          // Déjà visible (au-dessus de la ligne de flottaison) ?
          if (t.getBoundingClientRect().top < window.innerHeight) {
            t.classList.add("revealed");
          }
        });
    };

    observeAll();

    const mutations = new MutationObserver(() => observeAll());
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}

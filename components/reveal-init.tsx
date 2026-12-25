"use client";

import { useEffect } from "react";

/**
 * Active l'apparition au scroll des éléments `.reveal`, `.io-words`
 * et `.io-rise` (chapitrage des pages intérieures).
 * - Sans JS (ou si l'observateur échoue), tout reste visible.
 * - Un MutationObserver prend en charge les éléments ajoutés lors
 *   des navigations côté client.
 */
export function RevealInit() {
  useEffect(() => {
    const root = document.documentElement;
    if (!("IntersectionObserver" in window)) return;

    root.classList.add("js");

    const activate = (el: Element) => {
      if (el.classList.contains("reveal")) el.classList.add("revealed");
      if (el.classList.contains("io-words") || el.classList.contains("io-rise")) {
        el.classList.add("inview");
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            activate(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );

    const SEL = ".reveal:not(.revealed), .io-words:not(.inview), .io-rise:not(.inview)";
    const observeAll = () => {
      document.querySelectorAll<HTMLElement>(SEL).forEach((t) => {
        observer.observe(t);
        // Déjà visible (au-dessus de la ligne de flottaison) ?
        if (t.getBoundingClientRect().top < window.innerHeight) {
          activate(t);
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

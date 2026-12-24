import type { Metadata } from "next";
import {
  Orbitron,
  Sora,
  Epilogue,
  Anton,
  Chivo,
  Figtree,
  Michroma,
  Chakra_Petch,
  Asap,
  Archivo_Black,
  Oswald,
  Barlow,
  IBM_Plex_Mono,
  Space_Mono,
  JetBrains_Mono,
} from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RevealInit } from "@/components/reveal-init";
import { ScrollInit } from "@/components/scroll-init";
import { PrefsDock } from "@/components/prefs-dock";
import { PrefsProvider } from "@/lib/prefs";

/* Quatre sets typographiques — les deux préférés du client
   (Chrome, Signal) puis deux variantes cousines (Radar, Béton).
   Un set = display (XL), heading (titres), body (texte), mono (données). */
const orbitron = Orbitron({ variable: "--font-orbitron", subsets: ["latin"], display: "swap" });
const sora = Sora({ variable: "--font-sora", subsets: ["latin"], display: "swap" });
const epilogue = Epilogue({ variable: "--font-epilogue", subsets: ["latin"], display: "swap" });
const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400", display: "swap" });
const chivo = Chivo({ variable: "--font-chivo", subsets: ["latin"], display: "swap" });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"], display: "swap" });
const michroma = Michroma({ variable: "--font-michroma", subsets: ["latin"], weight: "400", display: "swap" });
const chakra = Chakra_Petch({ variable: "--font-chakra", subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
const asap = Asap({ variable: "--font-asap", subsets: ["latin"], display: "swap" });
const archivoblack = Archivo_Black({ variable: "--font-archivoblack", subsets: ["latin"], weight: "400", display: "swap" });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"], display: "swap" });
const barlow = Barlow({ variable: "--font-barlow", subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
const plexmono = IBM_Plex_Mono({ variable: "--font-plex", subsets: ["latin"], weight: ["400", "500"], display: "swap" });
const spacemono = Space_Mono({ variable: "--font-spacemono", subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "KIND — Le diagnostic qui allume votre entreprise",
    template: "%s | KIND",
  },
  description:
    "KIND construit et fait vivre le siège digital de votre entreprise : diagnostic gratuit en 3 minutes, sites web, contenus, réseaux sociaux. Douala, Cameroun.",
};

/* Restaure les préférences (palette, typo, langue, opacité, taille,
   position, animations) avant la première peinture pour éviter tout
   flash et toute animation de démarrage parasites. */
const prefsBoot = `(function(){try{
  var p = JSON.parse(localStorage.getItem("kind-prefs") || "{}");
  var r = document.documentElement;
  r.setAttribute("data-palette", p.palette >= 1 && p.palette <= 4 ? p.palette : "1");
  r.setAttribute("data-typography", p.typography >= 1 && p.typography <= 4 ? p.typography : "1");
  if (p.lang === "en" || p.lang === "fr") r.setAttribute("lang", p.lang);
  window.__kindOpacity = (typeof p.opacity === "number" && p.opacity >= 0.3 && p.opacity <= 1) ? p.opacity : 0.75;
  window.__kindScale = (typeof p.scale === "number" && p.scale >= 0.3 && p.scale <= 1) ? p.scale : 0.6;
  window.__kindX = (typeof p.posX === "number" && p.posX >= -1 && p.posX <= 1) ? p.posX : 0;
  var anim = (typeof p.anim === "number" && p.anim >= 0 && p.anim <= 1) ? p.anim : 1;
  window.__kindAnim = anim;
  r.setAttribute("data-anim", anim <= 0.001 ? "0" : "1");
  r.style.setProperty("--anim", String(anim));
}catch(e){
  window.__kindOpacity = 0.75;
  window.__kindScale = 0.6;
  window.__kindX = 0;
  window.__kindAnim = 1;
}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      data-palette="1"
      data-typography="1"
      className={`${orbitron.variable} ${sora.variable} ${epilogue.variable} ${anton.variable} ${chivo.variable} ${figtree.variable} ${michroma.variable} ${chakra.variable} ${asap.variable} ${archivoblack.variable} ${oswald.variable} ${barlow.variable} ${plexmono.variable} ${spacemono.variable} ${jetbrains.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: prefsBoot }} />
      </head>
      <body className="flex min-h-full flex-col">
        <PrefsProvider>
          <Suspense
            fallback={
              <div
                className="h-16 border-b border-line/80 bg-base/85"
                aria-hidden="true"
              />
            }
          >
            <SiteHeader />
          </Suspense>
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <RevealInit />
          <ScrollInit />
          <PrefsDock />
        </PrefsProvider>
      </body>
    </html>
  );
}

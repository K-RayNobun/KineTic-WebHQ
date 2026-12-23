import type { Metadata } from "next";
import {
  Fraunces,
  Inter,
  Space_Grotesk,
  DM_Sans,
  Quicksand,
  Figtree,
  Playfair_Display,
  Public_Sans,
  IBM_Plex_Mono,
} from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RevealInit } from "@/components/reveal-init";
import { ScrollInit } from "@/components/scroll-init";
import { PrefsProvider } from "@/lib/prefs";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], display: "swap" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], display: "swap" });
const dmsans = DM_Sans({ variable: "--font-dmsans", subsets: ["latin"], display: "swap" });
const quicksand = Quicksand({ variable: "--font-quicksand", subsets: ["latin"], display: "swap" });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap" });
const publicsans = Public_Sans({ variable: "--font-publicsans", subsets: ["latin"], display: "swap" });
const mono = IBM_Plex_Mono({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "KIND — Le diagnostic qui allume votre entreprise",
    template: "%s | KIND",
  },
  description:
    "KIND construit et fait vivre le siège digital de votre entreprise : diagnostic gratuit en 3 minutes, sites web, contenus, réseaux sociaux. Douala, Cameroun.",
};

/* Restaure les préférences (palette, typo, langue) avant la première
   peinture pour éviter tout flash. */
const prefsBoot = `(function(){try{
  var p = JSON.parse(localStorage.getItem("kind-prefs") || "{}");
  var r = document.documentElement;
  r.setAttribute("data-palette", p.palette >= 1 && p.palette <= 4 ? p.palette : "1");
  r.setAttribute("data-typography", p.typography >= 1 && p.typography <= 4 ? p.typography : "1");
  if (p.lang === "en" || p.lang === "fr") r.setAttribute("lang", p.lang);
}catch(e){}})();`;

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
      className={`${fraunces.variable} ${inter.variable} ${grotesk.variable} ${dmsans.variable} ${quicksand.variable} ${figtree.variable} ${playfair.variable} ${publicsans.variable} ${mono.variable} h-full antialiased`}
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
        </PrefsProvider>
      </body>
    </html>
  );
}

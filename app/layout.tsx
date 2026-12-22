import type { Metadata } from "next";
import { Syne, Archivo, IBM_Plex_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RevealInit } from "@/components/reveal-init";
import { ScrollInit } from "@/components/scroll-init";

const display = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const body = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

const mono = IBM_Plex_Mono({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "KINETIC — Sites web, contenu et community management",
    template: "%s | KINETIC",
  },
  description:
    "KINETIC construit des sites web à Douala, puis les fait vivre : contenu régulier, réseaux sociaux animés, maintenance incluse. Six démos complètes à tester.",
};

/* Applique le thème sauvegardé avant la peinture pour éviter le flash. */
const themeInit = `(function(){try{var t=localStorage.getItem("kinetic-theme");if(t==="light"){document.documentElement.setAttribute("data-theme","light")}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      className={`${display.variable} ${body.variable} ${mono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="min-h-full flex flex-col">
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
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { ContactSection } from "@/components/contact-section";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Parlez de votre projet à KIND : création de site web, production de contenu, community management. Réponse sous 24 h ouvrées, Douala.",
};

export default function ContactPage() {
  return <ContactSection />;
}

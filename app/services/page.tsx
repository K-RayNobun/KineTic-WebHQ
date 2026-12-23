import type { Metadata } from "next";
import { ServicesIndex } from "@/components/services-index";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Trois départements sous le même toit : création de site web, production de contenu, community management. KIND, Douala.",
};

export default function ServicesPage() {
  return <ServicesIndex />;
}

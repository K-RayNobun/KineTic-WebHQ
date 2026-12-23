import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DepartmentView } from "@/components/department-view";
import { DEPARTMENTS, DEPARTMENT_IDS } from "@/lib/services";

/* Pages départements — un service = un étage ouvert du bâtiment. */

export function generateStaticParams() {
  return DEPARTMENT_IDS.map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const dept = DEPARTMENTS.fr.find((d) => d.id === id) ?? DEPARTMENTS.en.find((d) => d.id === id);
  if (!dept) return {};
  return {
    title: dept.kicker,
    description: dept.lead,
  };
}

export default async function DepartmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!DEPARTMENT_IDS.includes(id)) notFound();
  return <DepartmentView id={id} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PAPERS, getPaper, todayUTC } from "@/content";
import { Mission } from "@/components/Mission";
import { JsonLd, breadcrumbs } from "@/lib/structured-data";

export function generateStaticParams() {
  return PAPERS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const paper = getPaper(id);
  if (!paper) return { title: "Mission not found", robots: { index: false } };
  const title = `${paper.theme}: AICE Global Perspectives Practice`;
  const exam = paper.exam ? ` (${paper.exam})` : "";
  const description = `Practise AICE Global Perspectives with the "${paper.theme}" source-based exam paper${exam}. Drag, highlight and write answers across three stages, with the mark scheme.`;
  return {
    title,
    description,
    alternates: { canonical: `/missions/${paper.id}` },
    openGraph: { url: `/missions/${paper.id}`, title: `${title} | The Telescope`, description },
  };
}

export default async function MissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const paper = getPaper(id);
  if (!paper) notFound();
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "The Telescope", path: "/" }, { name: "Missions", path: "/missions" }, { name: paper.theme, path: `/missions/${paper.id}` }])} />
      <Mission paper={paper} date={todayUTC()} />
    </>
  );
}

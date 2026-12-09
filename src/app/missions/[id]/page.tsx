import { notFound } from "next/navigation";
import { getPaper, todayUTC } from "@/content";
import { Mission } from "@/components/Mission";
export default async function MissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const paper = getPaper(id);
  if (!paper) notFound();
  return <Mission paper={paper} date={todayUTC()} />;
}

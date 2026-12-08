import { paperForDate, todayUTC } from "@/content";
import { computeDifficulty } from "@/lib/difficulty";
import { Home } from "@/components/Home";

export const dynamic = "force-dynamic";

export default function Page() {
  const date = todayUTC();
  const paper = paperForDate(date);
  return <Home date={date} paper={paper} difficulty={computeDifficulty(paper)} />;
}

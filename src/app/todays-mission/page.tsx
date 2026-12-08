import { paperForDate, todayUTC } from "@/content";
import { Mission } from "@/components/Mission";

export const dynamic = "force-dynamic";
export const metadata = { title: "Today's Mission | The Darrin Schwartz Telescope" };

export default function TodaysMissionPage() {
  const date = todayUTC();
  return <Mission paper={paperForDate(date)} date={date} />;
}

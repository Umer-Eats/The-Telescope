"use client";
import { useRouter } from "next/navigation";
import type { Paper } from "@/game/types";
import { Game } from "./Game";

export function Mission({ paper, date }: { paper: Paper; date: string }) {
  const router = useRouter();
  return <Game paper={paper} date={date} onExit={() => router.push("/missions")} />;
}

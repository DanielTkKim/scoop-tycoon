"use client";

import { useCallback, useState } from "react";

import type { DaySummary } from "@/lib/game/day";
import { DayScreen } from "./day-screen";
import { NightScreen } from "./night-screen";
import { ResultScreen } from "./result-screen";

type Phase =
  | { name: "night" }
  | { name: "day"; taste: number; seed: number }
  | { name: "result"; taste: number; summary: DaySummary };

export function Game({ rng = Math.random }: { rng?: () => number }) {
  const [phase, setPhase] = useState<Phase>({ name: "night" });
  const [round, setRound] = useState(0);

  const finishDay = useCallback(
    (taste: number) => (summary: DaySummary) => setPhase({ name: "result", taste, summary }),
    [],
  );

  return (
    <div className="gx min-h-dvh">
      <main className="mx-auto flex w-full max-w-[460px] flex-col px-3 py-4">
        {phase.name === "night" && (
          <NightScreen
            key={round}
            rng={rng}
            onStartDay={(taste) =>
              setPhase({ name: "day", taste, seed: Math.floor(rng() * 2 ** 32) })
            }
          />
        )}
        {phase.name === "day" && (
          <DayScreen taste={phase.taste} seed={phase.seed} onFinish={finishDay(phase.taste)} />
        )}
        {phase.name === "result" && (
          <ResultScreen
            taste={phase.taste}
            summary={phase.summary}
            onRestart={() => {
              setRound((r) => r + 1);
              setPhase({ name: "night" });
            }}
          />
        )}
      </main>
    </div>
  );
}

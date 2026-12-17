"use client";

import { useCallback, useState } from "react";

import { START_REPUTATION, type DaySummary } from "@/lib/game/day";
import { START_MONEY } from "@/lib/game/progress";
import { DayScreen } from "./day-screen";
import { NightScreen } from "./night-screen";
import { ResultScreen } from "./result-screen";

type Phase =
  | { name: "night" }
  | { name: "day"; taste: number; seed: number }
  | { name: "result"; taste: number; summary: DaySummary };

/** 날짜를 넘어 이어지는 값. 밤 화면이 시작할 때 이 값을 보여 준다. */
type Progress = { day: number; money: number; reputation: number };
const FIRST_DAY: Progress = { day: 1, money: START_MONEY, reputation: START_REPUTATION };

export function Game({ rng = Math.random }: { rng?: () => number }) {
  const [phase, setPhase] = useState<Phase>({ name: "night" });
  const [progress, setProgress] = useState<Progress>(FIRST_DAY);
  const [round, setRound] = useState(0);

  const finishDay = useCallback(
    (taste: number) => (summary: DaySummary) => setPhase({ name: "result", taste, summary }),
    [],
  );

  const goToNight = (next: Progress) => {
    setProgress(next);
    setRound((r) => r + 1);
    setPhase({ name: "night" });
  };

  return (
    <div className="gx min-h-dvh">
      <main className="mx-auto flex w-full max-w-[460px] flex-col px-3 py-4">
        {phase.name === "night" && (
          <NightScreen
            key={round}
            rng={rng}
            day={progress.day}
            money={progress.money}
            reputation={progress.reputation}
            onRestart={() => goToNight(FIRST_DAY)}
            onStartDay={(taste, cost) => {
              setProgress((p) => ({ ...p, money: p.money - cost }));
              setPhase({ name: "day", taste, seed: Math.floor(rng() * 2 ** 32) });
            }}
          />
        )}
        {phase.name === "day" && (
          <DayScreen
            taste={phase.taste}
            seed={phase.seed}
            day={progress.day}
            reputation={progress.reputation}
            onFinish={finishDay(phase.taste)}
          />
        )}
        {phase.name === "result" && (
          <ResultScreen
            taste={phase.taste}
            summary={phase.summary}
            day={progress.day}
            totalMoney={progress.money + phase.summary.money}
            onNextDay={() =>
              goToNight({
                day: progress.day + 1,
                money: progress.money + phase.summary.money,
                reputation: phase.summary.reputationTo,
              })
            }
            onRestart={() => goToNight(FIRST_DAY)}
          />
        )}
      </main>
    </div>
  );
}

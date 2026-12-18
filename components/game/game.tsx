"use client";

import { useCallback, useState } from "react";

import { START_REPUTATION, type DaySummary } from "@/lib/game/day";
import { UNLOCK_PRICE, type Ingredient } from "@/lib/game/ingredients";
import { MIN_BREW_COST, START_MONEY, TOTAL_DAYS } from "@/lib/game/progress";
import { DayScreen } from "./day-screen";
import { EndingScreen } from "./ending-screen";
import { MusicToggle } from "./music-toggle";
import { NightScreen } from "./night-screen";
import { ResultScreen } from "./result-screen";

type Phase =
  | { name: "night" }
  | { name: "day"; taste: number; seed: number }
  | { name: "result"; taste: number; summary: DaySummary }
  | { name: "ending"; money: number; reputation: number };

/** 날짜를 넘어 이어지는 값. 밤 화면이 시작할 때 이 값을 보여 준다. */
type Progress = { day: number; money: number; reputation: number };
const FIRST_DAY: Progress = { day: 1, money: START_MONEY, reputation: START_REPUTATION };

export function Game({ rng = Math.random, startAt = FIRST_DAY }: { rng?: () => number; startAt?: Progress }) {
  const [phase, setPhase] = useState<Phase>({ name: "night" });
  const [progress, setProgress] = useState<Progress>(startAt);
  const [round, setRound] = useState(0);
  /** 상점에서 산 재료. 날짜가 지나도 유지되고, 처음부터 다시 하면 사라진다. */
  const [owned, setOwned] = useState<string[]>([]);

  const finishDay = useCallback(
    (taste: number) => (summary: DaySummary) => setPhase({ name: "result", taste, summary }),
    [],
  );

  const buy = (item: Ingredient) => {
    const price = UNLOCK_PRICE[item.quality as 4 | 5];
    if (owned.includes(item.id) || progress.money - price < MIN_BREW_COST) return;
    setOwned((o) => [...o, item.id]);
    setProgress((p) => ({ ...p, money: p.money - price }));
  };

  const restart = () => {
    setOwned([]);
    goToNight(FIRST_DAY);
  };

  const goToNight = (next: Progress) => {
    setProgress(next);
    setRound((r) => r + 1);
    setPhase({ name: "night" });
  };

  return (
    <div className={`gx min-h-dvh ${phase.name === "night" ? "gx-night" : ""}`}>
      <main className="mx-auto flex w-full max-w-[460px] flex-col px-3 py-3">
        <div className="mb-2 flex justify-end">
          {/* 낮 영업에는 발랄한 마림바, 그 밖(밤·결과·엔딩)에는 오르골 자장가 */}
          <MusicToggle track={phase.name === "day" ? "day" : "night"} />
        </div>
        {phase.name === "night" && (
          <NightScreen
            key={round}
            rng={rng}
            day={progress.day}
            money={progress.money}
            reputation={progress.reputation}
            onRestart={restart}
            owned={owned}
            onBuy={buy}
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
            final={progress.day >= TOTAL_DAYS}
            onNextDay={() => {
              const money = progress.money + phase.summary.money;
              const reputation = phase.summary.reputationTo;
              if (progress.day >= TOTAL_DAYS) setPhase({ name: "ending", money, reputation });
              else goToNight({ day: progress.day + 1, money, reputation });
            }}
            onRestart={restart}
          />
        )}
        {phase.name === "ending" && (
          <EndingScreen money={phase.money} reputation={phase.reputation} onRestart={restart} />
        )}
      </main>
    </div>
  );
}

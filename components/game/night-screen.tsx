"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { INGREDIENT_GROUPS } from "@/lib/game/ingredients";
import { START_REPUTATION } from "@/lib/game/day";
import { averageQuality, dayPlan, rollTaste, tasteRange } from "@/lib/game/taste";

const STARS = ["★☆☆", "★★☆", "★★★"];

export function NightScreen({
  onStartDay,
  rng = Math.random,
  day = 1,
  money = 0,
  reputation = START_REPUTATION,
}: {
  onStartDay: (score: number) => void;
  rng?: () => number;
  day?: number;
  money?: number;
  reputation?: number;
}) {
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [score, setScore] = useState<number | null>(null);

  const qualities = INGREDIENT_GROUPS.flatMap((g) => (g.id in picks ? [g.items[picks[g.id]].quality] : []));
  const ready = qualities.length === INGREDIENT_GROUPS.length;
  const average = ready ? averageQuality(qualities) : 0;
  const plan = score === null ? null : dayPlan(score, day);

  let hint = "재료를 3가지 모두 고르세요. 재료 품질이 높을수록 높은 맛 점수가 나올 확률이 커져요.";
  if (score !== null) {
    hint = "맛이 정해졌어요. 맛이 좋을수록 손님이 많이 오고 더 비싸게 사 가요.";
  } else if (ready) {
    const [low, high] = tasteRange(average);
    hint = `평균 품질 ★${average.toFixed(1)} → 맛 점수는 대략 ${low}~${high}% 사이에서 랜덤으로 정해져요.`;
  }

  return (
    <section className="flex flex-col gap-3" aria-labelledby="night-title">
      <div className="gx-panel flex justify-between gap-2 px-2.5 py-2 text-[13px] font-bold">
        <span>🌙 {day}일차 밤</span>
        <span>
          누적 <output aria-label="누적 금액">{money.toLocaleString("ko-KR")}원</output>
        </span>
        <span>
          명성 <output aria-label="명성" className="font-bold text-(--gx-green)">{reputation}%</output>
        </span>
      </div>
      <h2 id="night-title" className="text-lg font-extrabold [text-shadow:2px_2px_0_#fff6dc]">
        오늘의 아이스크림 만들기
      </h2>

      {INGREDIENT_GROUPS.map((group) => (
        <fieldset key={group.id} className="gx-panel p-2.5">
          <legend className="sr-only">{group.title}</legend>
          <h3 className="mb-2 text-[13px] font-bold text-muted-foreground" aria-hidden="true">
            {group.title}
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {group.items.map((item, index) => (
              <Button
                key={item.name}
                type="button"
                variant="secondary"
                aria-pressed={picks[group.id] === index}
                disabled={score !== null}
                onClick={() => setPicks((p) => ({ ...p, [group.id]: index }))}
                className="h-auto flex-col gap-0 border-[3px] border-border py-2 text-[13px] font-bold whitespace-normal aria-pressed:border-(--gx-green) aria-pressed:bg-accent aria-pressed:ring-2 aria-pressed:ring-(--gx-green) disabled:opacity-60"
              >
                {item.name}
                <small className="tracking-widest text-(--gx-gold-text)">{STARS[item.quality - 1]}</small>
              </Button>
            ))}
          </div>
        </fieldset>
      ))}

      <p className="border-2 border-border bg-card/90 px-2 py-1.5 text-xs leading-relaxed">{hint}</p>

      {score !== null && plan && (
        <div className="gx-panel p-2.5 text-center">
          <h3 className="mb-1 text-[13px] font-bold text-muted-foreground">🍨 완성! 오늘의 맛 점수</h3>
          <output
            aria-label="맛 점수"
            className={`block text-[44px] leading-tight font-extrabold ${
              score >= 75 ? "text-(--gx-green)" : score >= 50 ? "text-(--gx-gold-text)" : "text-destructive"
            }`}
          >
            {score}%
          </output>
          <div className="gx-bar">
            <i style={{ width: `${score}%` }} />
          </div>
          <ul className="mt-2 text-[13px] leading-8">
            <li>
              예상 손님 <b>{plan.guests}명</b>
            </li>
            <li>
              스쿱 1개당 <b>{plan.price.toLocaleString("ko-KR")}원</b>
            </li>
          </ul>
        </div>
      )}

      {score === null ? (
        <Button
          type="button"
          disabled={!ready}
          onClick={() => setScore(rollTaste(average, rng))}
          className="h-12 border-[3px] border-(--gx-shadow) text-[15px] font-extrabold shadow-[3px_3px_0_var(--gx-shadow)]"
        >
          만들기
        </Button>
      ) : (
        <Button
          type="button"
          onClick={() => onStartDay(score)}
          className="h-12 border-[3px] border-(--gx-shadow) bg-(--gx-gold) text-[15px] font-extrabold text-foreground shadow-[3px_3px_0_var(--gx-shadow)] hover:bg-(--gx-gold)/90"
        >
          ☀ 영업 시작
        </Button>
      )}
    </section>
  );
}

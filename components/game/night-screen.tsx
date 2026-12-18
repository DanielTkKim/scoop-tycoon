"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { START_REPUTATION } from "@/lib/game/day";
import {
  availableItems,
  INGREDIENT_GROUPS,
  INGREDIENT_PRICE,
  UNLOCK_PRICE,
  type Ingredient,
} from "@/lib/game/ingredients";
import { IngredientIcon } from "./ingredient-icon";
import { brewCost, MIN_BREW_COST, START_MONEY } from "@/lib/game/progress";
import { averageQuality, dayPlan, rollTaste, tasteRange } from "@/lib/game/taste";

const stars = (quality: number) => "★".repeat(quality) + "☆".repeat(5 - quality);
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

export function NightScreen({
  onStartDay,
  rng = Math.random,
  day = 1,
  money = START_MONEY,
  reputation = START_REPUTATION,
  onRestart,
  owned = [],
  onBuy,
}: {
  onStartDay: (score: number, cost: number) => void;
  rng?: () => number;
  day?: number;
  money?: number;
  reputation?: number;
  onRestart?: () => void;
  /** 상점에서 산 재료의 id들 */
  owned?: readonly string[];
  onBuy?: (item: Ingredient) => void;
}) {
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [score, setScore] = useState<number | null>(null);
  const [shopOpen, setShopOpen] = useState(false);

  const qualities = INGREDIENT_GROUPS.flatMap((g) => {
    const item = availableItems(g, owned).find((i) => i.id === picks[g.id]);
    return item ? [item.quality] : [];
  });
  const ready = qualities.length === INGREDIENT_GROUPS.length;
  const cost = brewCost(qualities);
  const brewed = score !== null;
  const held = brewed ? money - cost : money;
  const broke = !brewed && money < MIN_BREW_COST;
  const short = ready && !brewed && cost > money;
  const average = ready ? averageQuality(qualities) : 0;
  const plan = score === null ? null : dayPlan(score, day, reputation);

  let hint = "재료를 3가지 모두 고르세요. 재료 품질이 높을수록 높은 맛 점수가 나올 확률이 커져요.";
  if (broke) {
    hint = "돈이 바닥났어요. 가장 싼 재료도 살 수 없어서 더는 진행할 수 없어요.";
  } else if (short) {
    hint = `돈이 부족해요. ${(cost - money).toLocaleString("ko-KR")}원이 더 필요해요. 더 싼 재료로 바꿔 보세요.`;
  } else if (score !== null) {
    hint = "맛이 정해졌어요. 맛이 좋을수록 손님이 많이 오고 더 비싸게 사 가요.";
  } else if (ready) {
    const [low, high] = tasteRange(average);
    hint = `평균 품질 ★${average.toFixed(1)} → 맛 점수는 대략 ${low}~${high}% 사이에서 랜덤으로 정해져요.`;
  }

  if (shopOpen) {
    return (
      <ShopPanel money={money} owned={owned} onBuy={onBuy} onClose={() => setShopOpen(false)} day={day} reputation={reputation} />
    );
  }

  return (
    <section className="flex flex-col gap-3" aria-labelledby="night-title">
      <div className="gx-panel flex justify-between gap-2 px-2.5 py-2 text-[13px] font-bold">
        <span>🌙 {day}일차 밤</span>
        <span>
          보유 <output aria-label="보유 금액">{held.toLocaleString("ko-KR")}원</output>
        </span>
        <span>
          명성 <output aria-label="명성" className="font-bold text-(--gx-green)">{reputation}%</output>
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <h2 id="night-title" className="text-lg font-extrabold [text-shadow:2px_2px_0_#fff6dc]">
          오늘의 아이스크림 만들기
        </h2>
        <Button
          type="button"
          variant="secondary"
          disabled={brewed}
          onClick={() => setShopOpen(true)}
          className="h-auto border-[3px] border-border px-2.5 py-1 text-[13px] font-extrabold shadow-[2px_2px_0_var(--gx-shadow)]"
        >
          🏪 상점
        </Button>
      </div>

      {INGREDIENT_GROUPS.map((group) => (
        <fieldset key={group.id} className="gx-panel p-2.5">
          <legend className="sr-only">{group.title}</legend>
          <h3 className="mb-2 text-[13px] font-bold text-muted-foreground" aria-hidden="true">
            {group.title}
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {availableItems(group, owned).map((item) => (
              <Button
                key={item.id}
                type="button"
                variant="secondary"
                aria-pressed={picks[group.id] === item.id}
                disabled={score !== null}
                onClick={() => setPicks((p) => ({ ...p, [group.id]: item.id }))}
                className="h-auto flex-col gap-0 border-[3px] border-border py-2 text-[13px] font-bold whitespace-normal aria-pressed:border-(--gx-green) aria-pressed:bg-accent aria-pressed:ring-2 aria-pressed:ring-(--gx-green) disabled:opacity-60"
              >
                <IngredientIcon id={item.id} px={4} />
                {item.name}
                <small className="text-[11px] tracking-tight text-(--gx-gold-text)">{stars(item.quality)}</small>
                <small className="text-[11px] font-bold text-muted-foreground">{won(INGREDIENT_PRICE[item.quality])}</small>
              </Button>
            ))}
          </div>
        </fieldset>
      ))}

      <p className="flex items-center justify-between gap-2 text-[13px] font-bold">
        <span>재료비</span>
        <output aria-label="재료비">{cost.toLocaleString("ko-KR")}원</output>
      </p>
      <p
        className={`border-2 border-border bg-card/90 px-2 py-1.5 text-xs leading-relaxed ${
          broke || short ? "text-destructive" : ""
        }`}
      >
        {hint}
      </p>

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

      {broke && onRestart && (
        <Button
          type="button"
          onClick={onRestart}
          className="h-12 border-[3px] border-(--gx-shadow) bg-(--gx-gold) text-[15px] font-extrabold text-foreground shadow-[3px_3px_0_var(--gx-shadow)] hover:bg-(--gx-gold)/90"
        >
          처음부터 다시
        </Button>
      )}

      {score === null ? (
        <Button
          type="button"
          disabled={!ready || cost > money}
          onClick={() => setScore(rollTaste(average, rng))}
          className="h-12 border-[3px] border-(--gx-shadow) text-[15px] font-extrabold shadow-[3px_3px_0_var(--gx-shadow)]"
        >
          만들기
        </Button>
      ) : (
        <Button
          type="button"
          onClick={() => onStartDay(score, cost)}
          className="h-12 border-[3px] border-(--gx-shadow) bg-(--gx-gold) text-[15px] font-extrabold text-foreground shadow-[3px_3px_0_var(--gx-shadow)] hover:bg-(--gx-gold)/90"
        >
          ☀ 영업 시작
        </Button>
      )}
    </section>
  );
}

/** 상점: ★4~5 재료를 한 번 사면 그 뒤로 계속 쓸 수 있다. */
function ShopPanel({
  money,
  owned,
  onBuy,
  onClose,
  day,
  reputation,
}: {
  money: number;
  owned: readonly string[];
  onBuy?: (item: Ingredient) => void;
  onClose: () => void;
  day: number;
  reputation: number;
}) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby="shop-title">
      <div className="gx-panel flex justify-between gap-2 px-2.5 py-2 text-[13px] font-bold">
        <span>🌙 {day}일차 밤</span>
        <span>
          보유 <output aria-label="보유 금액">{won(money)}</output>
        </span>
        <span>
          명성 <output aria-label="명성" className="font-bold text-(--gx-green)">{reputation}%</output>
        </span>
      </div>
      <h2 id="shop-title" className="text-lg font-extrabold [text-shadow:2px_2px_0_#fff6dc]">
        🏪 재료 상점
      </h2>
      <p className="border-2 border-border bg-card/90 px-2 py-1.5 text-xs leading-relaxed">
        비싼 재료를 한 번 사 두면 그 뒤로 계속 쓸 수 있어요. 쓸 때마다 재료비는 따로 들고, 사고 나서 가장 싼 재료비({won(MIN_BREW_COST)})는 남아 있어야 해요.
      </p>
      {INGREDIENT_GROUPS.map((group) => (
        <div key={group.id} className="gx-panel p-2.5">
          <h3 className="mb-2 text-[13px] font-bold text-muted-foreground">{group.title}</h3>
          <ul className="flex flex-col gap-2">
            {group.premium.map((item) => {
              const have = owned.includes(item.id);
              const price = UNLOCK_PRICE[item.quality as 4 | 5];
              const lacking = !have && money - price < MIN_BREW_COST;
              return (
                <li key={item.id} className="flex items-center gap-2 border-2 border-border bg-card px-2 py-1.5">
                  <IngredientIcon id={item.id} px={4} />
                  <div className="flex-1 text-[13px] font-bold leading-tight">
                    {item.name}
                    <small className="block text-[11px] tracking-tight text-(--gx-gold-text)">{stars(item.quality)}</small>
                    <small className="block text-[11px] text-muted-foreground">
                      쓸 때마다 재료비 {won(INGREDIENT_PRICE[item.quality])}
                    </small>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={have || lacking}
                    aria-label={have ? `${item.name} 보유 중` : `${item.name} 구매 ${won(price)}`}
                    onClick={() => onBuy?.(item)}
                    className="h-auto min-w-[84px] flex-col gap-0 border-[3px] border-border px-2 py-1 text-xs font-extrabold shadow-[2px_2px_0_var(--gx-shadow)]"
                  >
                    {have ? "보유 중" : "구매"}
                    {!have && <small className={lacking ? "text-destructive" : ""}>{won(price)}</small>}
                  </Button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <Button
        type="button"
        onClick={onClose}
        className="h-12 border-[3px] border-(--gx-shadow) text-[15px] font-extrabold shadow-[3px_3px_0_var(--gx-shadow)]"
      >
        상점 닫기
      </Button>
    </section>
  );
}

"use client";

import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { START_REPUTATION } from "@/lib/game/day";
import {
  availableItems,
  INGREDIENT_GROUPS,
  INGREDIENT_PRICE,
  UNLOCK_PRICE,
  type Ingredient,
} from "@/lib/game/ingredients";
import { CatSprite, CoinIcon, HeartIcon } from "./art";
import { IngredientIcon } from "./ingredient-icon";
import { brewCost, MIN_BREW_COST, START_MONEY } from "@/lib/game/progress";
import { averageQuality, dayPlan, rollTaste, tasteRange } from "@/lib/game/taste";

const stars = (quality: number) => "★".repeat(quality) + "☆".repeat(5 - quality);
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const BIG_BUTTON = "h-13 rounded-2xl border-[3px] border-(--gx-shadow) text-[17px] font-extrabold shadow-[0_4px_0_var(--gx-shadow)]";
const GOLD = "bg-(--gx-gold) text-foreground hover:bg-(--gx-gold)/90";

function NightHud({ day, money, reputation }: { day: number; money: number; reputation: number }) {
  return (
    <div className="gx-hud">
      <span className="gx-pill">🌙 {day}일차 밤</span>
      <span className="gx-pill">
        <CoinIcon />
        <span className="sr-only">보유</span>
        <output aria-label="보유 금액">{won(money)}</output>
      </span>
      <span className="gx-pill">
        <HeartIcon />
        <span className="sr-only">명성</span>
        <output aria-label="명성">{reputation}%</output>
      </span>
    </div>
  );
}

/** 셰프 냥이가 말풍선으로 알려 준다. */
function ChefSays({ children, alert }: { children: ReactNode; alert?: boolean }) {
  return (
    <div className="flex items-end gap-3">
      <CatSprite look={0} size={78} chef happy />
      <p className={`gx-say mb-3 flex-1 ${alert ? "text-destructive" : ""}`}>
        <b className="block text-xs text-(--border)">셰프 냥이</b>
        {children}
      </p>
    </div>
  );
}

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
      <NightHud day={day} money={held} reputation={reputation} />
      <h2 id="night-title" className="gx-tab mt-2">
        오늘의 아이스크림 만들기
      </h2>
      <div className="gx-panel flex flex-col gap-2.5 px-3 pt-7 pb-3">
        <Button
          type="button"
          variant="secondary"
          disabled={brewed}
          onClick={() => setShopOpen(true)}
          className="-mt-3 h-auto self-end rounded-xl border-2 border-(--gx-shadow) bg-white px-2.5 py-0.5 text-xs font-extrabold shadow-[0_2px_0_var(--gx-shadow)]"
        >
          🏪 상점
        </Button>

      {INGREDIENT_GROUPS.map((group) => (
        <fieldset key={group.id}>
          <legend className="sr-only">{group.title}</legend>
          <h3 className="gx-group" aria-hidden="true">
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
                className="relative h-auto flex-col gap-0 overflow-visible rounded-2xl border-2 border-border bg-white py-1.5 text-[13px] leading-tight font-extrabold whitespace-normal shadow-[0_2px_0_var(--border)] aria-pressed:border-(--gx-green) aria-pressed:bg-accent aria-pressed:ring-3 aria-pressed:ring-(--gx-green)/40 disabled:opacity-60"
              >
                {picks[group.id] === item.id && (
                  <span className="gx-check" aria-hidden="true">
                    ✓
                  </span>
                )}
                <IngredientIcon id={item.id} />
                {item.name}
                <small className="text-[11px] tracking-tight text-(--gx-gold-text)">{stars(item.quality)}</small>
                <small className="flex items-center gap-0.5 text-[11px] font-extrabold">
                  <CoinIcon size={12} />
                  {won(INGREDIENT_PRICE[item.quality])}
                </small>
              </Button>
            ))}
          </div>
        </fieldset>
      ))}

      <p className="flex items-center justify-between gap-2 rounded-xl border-2 border-dashed border-border bg-white px-3 py-1.5 text-[13px] font-extrabold">
        <span>재료비</span>
        <span className="flex items-center gap-1">
          <CoinIcon size={14} />
          <output aria-label="재료비">{cost.toLocaleString("ko-KR")}원</output>
        </span>
      </p>

      {score !== null && plan && (
        <div className="rounded-2xl border-2 border-border bg-white p-2.5 text-center">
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
          <ul className="mt-2 text-[13px] leading-7">
            <li>
              예상 손님 <b>{plan.guests}명</b>
            </li>
            <li>
              스쿱 1개당 <b>{plan.price.toLocaleString("ko-KR")}원</b>
            </li>
          </ul>
        </div>
      )}
      </div>

      <ChefSays alert={broke || short}>{hint}</ChefSays>

      {broke && onRestart && (
        <Button
          type="button"
          onClick={onRestart}
          className={`${BIG_BUTTON} ${GOLD}`}
        >
          처음부터 다시
        </Button>
      )}

      {score === null ? (
        <Button
          type="button"
          disabled={!ready || cost > money}
          onClick={() => setScore(rollTaste(average, rng))}
          className={BIG_BUTTON}
        >
          만들기
        </Button>
      ) : (
        <Button
          type="button"
          onClick={() => onStartDay(score, cost)}
          className={`${BIG_BUTTON} ${GOLD}`}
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
      <NightHud day={day} money={money} reputation={reputation} />
      <h2 id="shop-title" className="gx-tab mt-2">
        🏪 재료 상점
      </h2>
      <div className="gx-panel flex flex-col gap-2.5 px-3 pt-7 pb-3">
      {INGREDIENT_GROUPS.map((group) => (
        <div key={group.id}>
          <h3 className="gx-group">{group.title}</h3>
          <ul className="flex flex-col gap-2">
            {group.premium.map((item) => {
              const have = owned.includes(item.id);
              const price = UNLOCK_PRICE[item.quality as 4 | 5];
              const lacking = !have && money - price < MIN_BREW_COST;
              return (
                <li key={item.id} className="flex items-center gap-2 rounded-2xl border-2 border-border bg-white px-2 py-1.5 shadow-[0_2px_0_var(--border)]">
                  <IngredientIcon id={item.id} size={40} />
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
                    className="h-auto min-w-[84px] flex-col gap-0 rounded-xl border-2 border-(--gx-shadow) bg-(--gx-gold) px-2 py-1 text-xs font-extrabold shadow-[0_2px_0_var(--gx-shadow)] disabled:bg-muted"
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
      </div>
      <ChefSays>
        비싼 재료를 한 번 사 두면 그 뒤로 계속 쓸 수 있다냥. 쓸 때마다 재료비는 따로 들고, 사고 나서 가장 싼 재료비({won(MIN_BREW_COST)})는 남아 있어야 한다냥!
      </ChefSays>
      <Button
        type="button"
        onClick={onClose}
        className={BIG_BUTTON}
      >
        상점 닫기
      </Button>
    </section>
  );
}

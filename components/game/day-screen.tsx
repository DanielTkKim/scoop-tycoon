"use client";

import { useEffect, useReducer, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  addScoop,
  clearCone,
  createDay,
  DAY_SECONDS,
  settleCone,
  START_REPUTATION,
  summarizeDay,
  tickDay,
  type Customer,
  type DayState,
  type DaySummary,
} from "@/lib/game/day";
import { FLAVORS, type FlavorIndex } from "@/lib/game/flavors";
import { drainScale, spawnWindow } from "@/lib/game/progress";
import { dayPlan } from "@/lib/game/taste";
import {
  BushSprite,
  CatSprite,
  ClockIcon,
  CoinIcon,
  ConeSprite,
  HeartIcon,
  ScoopSprite,
  TreeSprite,
  TubSprite,
} from "./art";

const TICK_SECONDS = 0.1;
const SETTLE_DELAY_MS = 260;
const TOAST_MS = 1100;
const VISIBLE_TICKETS = 6;

type Action =
  | { type: "tick" }
  | { type: "scoop"; flavor: FlavorIndex }
  | { type: "clear" }
  | { type: "settle" };

function reducer(state: DayState, action: Action): DayState {
  switch (action.type) {
    case "tick":
      return tickDay(state, TICK_SECONDS);
    case "scoop":
      return addScoop(state, action.flavor);
    case "clear":
      return clearCone(state);
    case "settle":
      return settleCone(state);
  }
}

/** 처음 담는 스쿱(맨 아래)부터 차례로 읽어 준다. */
const describeOrder = (c: Customer) =>
  `${c.id}번 손님 주문: ${c.order.map((f) => FLAVORS[f].name).join(", ")} 순서대로`;

const TOAST_TEXT = {
  served: (amount: number) => `+${amount.toLocaleString("ko-KR")}원  명성 +0.5`,
  "served-fast": (amount: number) => `⚡ 빠르게 전달! +${amount.toLocaleString("ko-KR")}원  명성 +1.5`,
  mistake: () => "✖ 주문과 달라요  명성 -1",
  missed: () => "😢 손님을 놓쳤어요  명성 -3",
} as const;

// 가게 앞에서부터 길을 따라 아래로 줄을 선다. 앞 손님이 가장 크다.
const LANE_TOP = [124, 160, 190, 216, 238, 256];
const LANE_SIZE = [60, 52, 48, 45, 42, 40];

export function DayScreen({
  taste,
  seed,
  onFinish,
  day = 1,
  reputation = START_REPUTATION,
}: {
  taste: number;
  seed?: number;
  onFinish: (summary: DaySummary) => void;
  day?: number;
  reputation?: number;
}) {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const plan = dayPlan(taste, day, reputation);
    return createDay({
      guests: plan.guests,
      price: plan.price,
      reputation,
      drainScale: drainScale(day),
      day,
      window: spawnWindow(day, reputation),
      seed: seed ?? Math.floor(Math.random() * 2 ** 32),
    });
  });

  useEffect(() => {
    if (state.done) return;
    const id = setInterval(() => dispatch({ type: "tick" }), TICK_SECONDS * 1000);
    return () => clearInterval(id);
  }, [state.done]);

  useEffect(() => {
    if (!state.awaiting) return;
    const id = setTimeout(() => dispatch({ type: "settle" }), SETTLE_DELAY_MS);
    return () => clearTimeout(id);
  }, [state.awaiting]);

  const finished = useRef(false);
  const latestOnFinish = useRef(onFinish);
  useEffect(() => {
    latestOnFinish.current = onFinish;
  });
  useEffect(() => {
    if (state.done && !finished.current) {
      finished.current = true;
      latestOnFinish.current(summarizeDay(state));
    }
  }, [state]);

  const eventSeq = state.event?.seq ?? 0;
  const [dismissedSeq, setDismissedSeq] = useState(0);
  useEffect(() => {
    if (eventSeq === 0) return;
    const id = setTimeout(() => setDismissedSeq(eventSeq), TOAST_MS);
    return () => clearTimeout(id);
  }, [eventSeq]);
  const toast = state.event && state.event.seq !== dismissedSeq ? state.event : null;

  const front = state.queue[0];
  const waiting = state.queue.length - 1;
  const shown = state.queue.slice(0, VISIBLE_TICKETS);
  const extra = state.queue.length - shown.length;

  return (
    <section className="flex flex-col gap-3" aria-label="낮 영업">
      <div className="gx-hud">
        <span className="gx-pill">
          <ClockIcon left={state.time / DAY_SECONDS} />
          {day}일차 · <output aria-label="남은 시간">{Math.ceil(state.time)}</output>초
        </span>
        <span className="gx-pill">
          <CoinIcon />
          <output aria-label="번 돈">{state.money.toLocaleString("ko-KR")}원</output>
        </span>
        <span className="gx-pill">
          <HeartIcon />
          <output aria-label="명성">{Math.round(state.reputation)}점</output>
        </span>
      </div>

      <div className="gx-panel px-1.5 pt-1 pb-1.5">
        <div className="mb-1.5 flex justify-between px-1 text-xs font-extrabold">
          <span>💬 주문표 · 왼쪽부터 순서대로</span>
          <span>대기 {state.queue.length}장</span>
        </div>
        <ol aria-label="주문표" className="flex h-[78px] items-start gap-1.5 overflow-hidden px-0.5">
          {shown.map((c, i) => (
            <li key={c.id} aria-label={describeOrder(c)} aria-current={i === 0 ? "true" : undefined} className="gx-ticket">
              <div className="mb-0.5 flex items-center gap-1" aria-hidden="true">
                <CatSprite look={c.look} size={i === 0 ? 24 : 18} headOnly />
                <b className="text-[10px] text-muted-foreground">#{c.id}</b>
              </div>
              <div className={`flex flex-wrap ${i === 0 ? "gap-[3px]" : "gap-[2px]"}`} aria-hidden="true">
                {c.order.map((f, k) => {
                  const done = i === 0 && k < state.cone.length;
                  const next = i === 0 && k === state.cone.length;
                  return (
                    <span
                      key={k}
                      data-step={k + 1}
                      data-state={done ? "done" : next ? "next" : "todo"}
                      className={`gx-chip ${i === 0 ? "front" : ""}`}
                      style={{ background: FLAVORS[f].color }}
                    >
                      {i === 0 ? FLAVORS[f].name[0] : ""}
                    </span>
                  );
                })}
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full border border-border bg-muted" aria-hidden="true">
                <i className="block h-full rounded-full bg-(--gx-green)" style={{ width: `${Math.max(0, c.patience)}%` }} />
              </div>
            </li>
          ))}
          {extra > 0 && (
            <li aria-label={`그 밖의 주문표 ${extra}장`} className="gx-ticket more">
              +{extra}
            </li>
          )}
        </ol>
      </div>

      <div className={`gx-scene ${toast?.kind === "mistake" ? "gx-shake" : ""}`}>
        <div className="gx-path" />
        <div className="gx-stall" aria-hidden="true">
          <div className="gx-stall-back" />
          <div className="gx-chef">
            <CatSprite look={0} size={58} chef happy />
          </div>
          <div className="gx-shelf">
            {FLAVORS.map((f) => (
              <span key={f.name} className="-mt-[22px] h-[14px] w-[38px] rounded-t-full border-2 border-(--gx-shadow) border-b-0" style={{ background: f.color }} />
            ))}
          </div>
          <div className="gx-awning" />
          <span className="gx-sign">스쿱 타이쿤</span>
        </div>
        <div className="absolute top-14 left-1 z-[1]"><TreeSprite size={64} /></div>
        <div className="absolute top-[150px] right-1 z-[1]"><TreeSprite size={58} /></div>
        <div className="absolute top-[236px] left-3 z-[1]"><BushSprite size={56} /></div>
        <div className="absolute top-[110px] right-3 z-[1]"><BushSprite size={46} /></div>

        <div aria-label="손님 줄">
          {shown.map((c, i) => (
            <div
              key={c.id}
              className={`gx-cust ${i === 0 ? "front" : ""}`}
              style={{
                left: `${50 + (i % 2 ? 7 : -3)}%`,
                top: LANE_TOP[i],
                zIndex: 5 + i,
              }}
            >
              <CatSprite look={c.look} size={LANE_SIZE[i]} />
            </div>
          ))}
        </div>

        {waiting > 0 && (
          <div className="gx-pill absolute top-2 left-2 z-[12] px-2.5 py-0.5 text-xs">
            🐾 뒤에 {waiting}명 대기
          </div>
        )}
        <div
          role="status"
          className={`absolute inset-x-6 top-[124px] z-[20] rounded-2xl border-[3px] border-(--gx-shadow) bg-white px-2 py-1.5 text-center text-[13px] font-extrabold shadow-[0_3px_0_var(--gx-shadow)] ${
            toast ? "" : "hidden"
          } ${toast?.kind === "served" || toast?.kind === "served-fast" ? "text-(--gx-green)" : "text-destructive"}`}
        >
          {toast ? TOAST_TEXT[toast.kind](toast.amount) : ""}
        </div>

        <div className="absolute right-2 bottom-2 z-[15] min-w-[76px] rounded-2xl border-[3px] border-border bg-white/95 px-2 pt-1 pb-1.5 text-center">
          <small className="block text-[11px] font-extrabold text-muted-foreground">
            내 콘 <output aria-label="내 콘">{state.cone.length}/{front?.total ?? 0}</output>
          </small>
          <div className="mt-0.5 flex flex-col-reverse items-center">
            <ConeSprite size={30} />
            {state.cone.map((f, i) => (
              <div key={i} className="-mb-[9px]"><ScoopSprite flavor={f} size={32} /></div>
            ))}
          </div>
        </div>
      </div>

      <div className="gx-bar" aria-hidden="true">
        <i
          style={{
            width: `${front ? Math.max(0, front.patience) : 0}%`,
            background:
              !front || front.patience > 50 ? "var(--gx-green)" : front.patience > 25 ? "var(--gx-gold)" : "var(--destructive)",
          }}
        />
      </div>

      <div className="gx-counter sticky bottom-2 px-2 pt-2 pb-2">
        <div className="mb-1.5 flex items-center justify-between px-1 text-xs font-extrabold">
          <span>🍦 주문 순서대로 통을 눌러요</span>
          <Button
            type="button"
            variant="secondary"
            onClick={() => dispatch({ type: "clear" })}
            className="h-auto rounded-xl border-2 border-(--gx-shadow) bg-white px-3 py-0.5 text-xs font-extrabold shadow-[0_2px_0_var(--gx-shadow)]"
          >
            비우기
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {FLAVORS.map((flavor, i) => (
            <button
              key={flavor.name}
              type="button"
              aria-label={`${flavor.name} 통`}
              onClick={() => dispatch({ type: "scoop", flavor: i as FlavorIndex })}
              className="flex touch-manipulation flex-col items-center gap-0.5 rounded-2xl border-2 border-(--gx-shadow) bg-white px-0.5 pt-1.5 pb-1 text-[13px] font-extrabold shadow-[0_3px_0_var(--gx-shadow)] active:translate-y-0.5 active:shadow-[0_1px_0_var(--gx-shadow)]"
            >
              <TubSprite flavor={i as FlavorIndex} size={80} />
              <span aria-hidden="true">{flavor.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

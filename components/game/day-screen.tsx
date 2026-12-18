"use client";

import { useEffect, useReducer, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  addScoop,
  clearCone,
  createDay,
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
  ConeSprite,
  CustomerSprite,
  ScoopSprite,
  TreeSprite,
  TubSprite,
} from "./pixel";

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

// 길 위에서 앞 손님은 크고 가깝게, 뒤 손님은 작고 멀리 서 있다.
const LANE_BOTTOM = [0, 62, 108, 142, 168, 188];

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
      <div className="gx-panel flex justify-between gap-2 px-2.5 py-2 text-[13px] font-bold">
        <span>
          ☀ {day}일차 · <output aria-label="남은 시간">{Math.ceil(state.time)}</output>초
        </span>
        <span>
          번 돈 <output aria-label="번 돈">{state.money.toLocaleString("ko-KR")}원</output>
        </span>
        <span>
          명성 <output aria-label="명성">{Math.round(state.reputation)}%</output>
        </span>
      </div>

      <div className="gx-panel px-1.5 pt-1 pb-1.5">
        <div className="mb-1.5 flex justify-between border-b-[3px] border-border pb-0.5 text-xs font-extrabold">
          <span>📋 주문표</span>
          <span>대기 {state.queue.length}장</span>
        </div>
        <ol aria-label="주문표" className="flex h-[96px] items-start gap-1.5 overflow-hidden">
          {shown.map((c, i) => (
            <li key={c.id} aria-label={describeOrder(c)} aria-current={i === 0 ? "true" : undefined} className="gx-ticket">
              <div className="mb-0.5 flex items-center gap-1" aria-hidden="true">
                <CustomerSprite look={c.look} px={2} headOnly />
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
              <div className="mt-[3px] h-1 border border-border bg-muted" aria-hidden="true">
                <i className="block h-full bg-(--gx-green)" style={{ width: `${Math.max(0, c.patience)}%` }} />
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
        <div className="gx-awning" />
        <div className="gx-path" />
        <div className="gx-fence left-0 w-[24%]" style={{ top: 96 }} />
        <div className="gx-fence right-0 w-[24%]" style={{ top: 96 }} />
        <div className="absolute top-10 left-1 z-[1]"><TreeSprite px={4} /></div>
        <div className="absolute top-[46px] right-1 z-[1]"><TreeSprite px={4} /></div>
        <div className="absolute top-[150px] left-2 z-[1]"><BushSprite px={5} /></div>
        <div className="absolute top-[156px] right-2 z-[1]"><BushSprite px={5} /></div>

        <div aria-label="손님 줄">
          {shown.map((c, i) => (
            <div
              key={c.id}
              className={`gx-cust ${i === 0 ? "front" : ""}`}
              style={{
                left: `${50 - i * 6 + (i % 2 ? 3 : 0)}%`,
                bottom: 4 + LANE_BOTTOM[i],
                zIndex: 10 - i,
              }}
            >
              <CustomerSprite look={c.look} px={Math.max(2.5, 6 - i * 0.7)} />
            </div>
          ))}
        </div>

        {waiting > 0 && (
          <div className="absolute top-[30px] left-1.5 z-[5] border-2 border-border bg-card px-1.5 py-0.5 text-xs font-extrabold">
            뒤에 {waiting}명 대기
          </div>
        )}
        <div
          role="status"
          className={`absolute inset-x-2 top-[26px] z-[8] border-[3px] border-border bg-card p-1 text-center text-[13px] font-extrabold ${
            toast ? "" : "hidden"
          } ${toast?.kind === "served" || toast?.kind === "served-fast" ? "text-(--gx-green)" : "text-destructive"}`}
        >
          {toast ? TOAST_TEXT[toast.kind](toast.amount) : ""}
        </div>

        <div className="absolute right-2 bottom-2 z-[7] min-w-[76px] border-[3px] border-border bg-card/90 px-2 pt-1 pb-1.5 text-center">
          <small className="block text-[11px] font-extrabold text-muted-foreground">
            내 콘 <output aria-label="내 콘">{state.cone.length}/{front?.total ?? 0}</output>
          </small>
          <div className="mt-0.5 flex flex-col-reverse items-center">
            <ConeSprite px={5} />
            {state.cone.map((f, i) => (
              <div key={i} className="-mb-[7px]"><ScoopSprite flavor={f} px={5} /></div>
            ))}
          </div>
        </div>
      </div>

      <div className="gx-bar -mt-1.5" aria-hidden="true">
        <i
          style={{
            width: `${front ? Math.max(0, front.patience) : 0}%`,
            background:
              !front || front.patience > 50 ? "var(--gx-green)" : front.patience > 25 ? "var(--gx-gold)" : "var(--destructive)",
          }}
        />
      </div>

      <div className="gx-counter sticky bottom-0 px-1.5 pt-2 pb-1.5">
        <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-card [text-shadow:1px_1px_0_var(--gx-shadow)]">
          <span>🍨 주문표 순서대로 통을 눌러요</span>
          <Button
            type="button"
            variant="secondary"
            onClick={() => dispatch({ type: "clear" })}
            className="h-auto border-[3px] border-border px-2 py-0.5 text-xs font-extrabold shadow-[2px_2px_0_var(--gx-shadow)]"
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
              className="flex touch-manipulation flex-col items-center gap-[3px] border-[3px] border-(--gx-shadow) bg-card px-0.5 pt-1.5 pb-1 text-[13px] font-extrabold shadow-[3px_3px_0_var(--gx-shadow)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_var(--gx-shadow)]"
            >
              <TubSprite flavor={i as FlavorIndex} px={5} />
              <span aria-hidden="true">{flavor.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

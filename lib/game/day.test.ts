import { describe, expect, test } from "vitest";

import {
  addScoop,
  clearCone,
  createDay,
  DAY_SECONDS,
  settleCone,
  summarizeDay,
  tickDay,
  type Customer,
  type DayState,
} from "./day";
import type { Counts, FlavorIndex } from "./flavors";

const base = () => createDay({ guests: 3, price: 1000, reputation: 70, seed: 7 });

/** 맛별 개수(counts)를 0번 맛부터 차례로 늘어놓은 주문 순서로 바꿔 손님을 만든다. */
function customer(id: number, counts: Counts, patience = 100): Customer {
  const order = counts.flatMap((n, flavor) => Array<FlavorIndex>(n).fill(flavor as FlavorIndex));
  return { id, look: 0, order, total: order.length, patience };
}

function withQueue(queue: Customer[], patch: Partial<DayState> = {}): DayState {
  return { ...base(), time: 30, spawned: 3, queue, ...patch };
}

describe("하루 진행", () => {
  test("하루는 40초에서 시작하고 첫 손님은 영업이 시작되자마자 도착한다", () => {
    const start = base();
    expect(start.time).toBe(DAY_SECONDS);
    const after = tickDay(start, 0.1);
    expect(after.queue).toHaveLength(1);
    expect(after.time).toBeCloseTo(39.9, 5);
  });

  test.each([
    [1, 1, 3],
    [3, 2, 4],
    [5, 3, 5],
    [7, 4, 6],
    [10, 4, 6],
  ])("%i일차 주문은 스쿱 %i~%i개이고 맛이 섞일 수 있다", (day, min, max) => {
    let s = createDay({ guests: 30, price: 1000, reputation: 70, seed: 3, day });
    const totals = new Set<number>();
    let mixed = false;
    for (let i = 0; i < 400; i++) {
      s = tickDay(s, 0.1);
      s = { ...s, queue: s.queue.map((c) => ({ ...c, patience: 100 })) };
    }
    for (const c of s.queue) {
      totals.add(c.total);
      expect(c.order).toHaveLength(c.total);
      if (new Set(c.order).size > 1) mixed = true;
    }
    expect([...totals].every((t) => t >= min && t <= max)).toBe(true);
    expect(totals.size).toBeGreaterThan(1);
    expect(mixed).toBe(true);
  });

  test("손님이 도착하는 시간 폭이 짧으면 같은 시각에 더 많이 도착한다", () => {
    const at = (window: number) => {
      let s = createDay({ guests: 10, price: 1000, reputation: 70, seed: 1, window });
      for (let i = 0; i < 100; i++) s = { ...tickDay(s, 0.1), queue: [] };
      return s.spawned;
    };
    expect(at(20)).toBeGreaterThan(at(34));
  });

  test("손님은 시간에 걸쳐 나눠 도착하고, 하루가 끝나면 정해진 인원이 모두 왔다", () => {
    let s = createDay({ guests: 8, price: 1000, reputation: 70, seed: 1 });
    s = tickDay(s, 0.1);
    expect(s.spawned).toBeLessThan(8);
    for (let i = 0; i < 400; i++) s = tickDay(s, 0.1);
    expect(s.spawned).toBe(8);
    expect(s.time).toBe(0);
  });

  test("스쿱 1개짜리 주문이면 맨 앞 손님의 인내심은 초당 약 15.4%, 뒤 손님은 약 9.9% 줄어든다", () => {
    const s = tickDay(withQueue([customer(1, [1, 0, 0]), customer(2, [0, 1, 0])], { spawned: 3 }), 1);
    expect(s.queue[0].patience).toBeCloseTo(100 - 100 / 6.5, 5);
    expect(s.queue[1].patience).toBeCloseTo(100 - ((100 / 6.5) * 9) / 14, 5);
  });

  test("큰 주문일수록 인내심이 천천히 닳는다", () => {
    const s = tickDay(withQueue([customer(1, [3, 3, 0])], { spawned: 3 }), 1);
    expect(s.queue[0].patience).toBeCloseTo(100 - 100 / 14, 5);
  });

  test("인내심 닳는 속도 배율을 주면 앞·뒤 손님 모두 그만큼 빨리 닳는다", () => {
    const start = createDay({ guests: 3, price: 1000, reputation: 70, seed: 7, drainScale: 1.5 });
    const s = tickDay(
      { ...start, time: 30, spawned: 3, queue: [customer(1, [1, 0, 0]), customer(2, [0, 1, 0])] },
      1,
    );
    expect(s.queue[0].patience).toBeCloseTo(100 - (100 / 6.5) * 1.5, 5);
    expect(s.queue[1].patience).toBeCloseTo(100 - ((100 / 6.5) * 9 * 1.5) / 14, 5);
  });

  test("영업 시간이 끝나면 새 손님이 오지 않는다", () => {
    const s = tickDay(
      { ...base(), time: 0.05, spawned: 0, queue: [] },
      0.1,
    );
    expect(s.time).toBe(0);
    expect(s.queue).toHaveLength(0);
    expect(s.done).toBe(true);
  });

  test("시간이 끝나도 남은 손님이 있으면 하루는 끝나지 않는다", () => {
    const s = tickDay(withQueue([customer(1, [1, 0, 0])], { time: 0.05 }), 0.1);
    expect(s.time).toBe(0);
    expect(s.done).toBe(false);
  });
});

describe("스쿱 전달", () => {
  test("주문한 개수에 도달하면 콘이 잠기고 정산을 기다린다", () => {
    let s = withQueue([customer(1, [1, 0, 1])]);
    s = addScoop(s, 0);
    expect(s.awaiting).toBe(false);
    s = addScoop(s, 2);
    expect(s.cone).toEqual([0, 2]);
    expect(s.awaiting).toBe(true);
  });

  test("주문한 순서대로 담으면 성공한다. 빠르면 돈 +, 명성 +1.5", () => {
    let s = withQueue([customer(1, [1, 0, 1]), customer(2, [0, 1, 0])]);
    s = addScoop(s, 0);
    s = addScoop(s, 2);
    s = settleCone(s);
    expect(s.money).toBe(2000);
    expect(s.served).toBe(1);
    expect(s.reputation).toBeCloseTo(71.5, 5);
    expect(s.queue.map((c) => c.id)).toEqual([2]);
    expect(s.cone).toEqual([]);
    expect(s.awaiting).toBe(false);
    expect(s.event?.kind).toBe("served-fast");
  });

  test("맛과 개수가 맞아도 순서가 다르면 실수다", () => {
    let s = withQueue([customer(1, [1, 0, 1])]);
    s = settleCone(addScoop(addScoop(s, 2), 0));
    expect(s.served).toBe(0);
    expect(s.mistakes).toBe(1);
    expect(s.event?.kind).toBe("mistake");
  });

  test("여러 맛이 섞인 긴 주문도 순서대로 담으면 성공한다", () => {
    const long: Customer = { id: 1, look: 0, order: [2, 0, 1, 1, 0, 2], total: 6, patience: 100 };
    let s = withQueue([long]);
    for (const flavor of long.order) s = addScoop(s, flavor);
    s = settleCone(s);
    expect(s.served).toBe(1);
    expect(s.money).toBe(6000);
  });

  test("같은 맛 여러 개 주문도 개수만 맞으면 성공한다", () => {
    let s = withQueue([customer(1, [0, 3, 0])]);
    s = settleCone(addScoop(addScoop(addScoop(s, 1), 1), 1));
    expect(s.money).toBe(3000);
  });

  test("인내심이 절반 이하일 때 전달하면 명성은 +0.5만 오른다", () => {
    let s = withQueue([customer(1, [1, 0, 0], 40)]);
    s = settleCone(addScoop(s, 0));
    expect(s.reputation).toBeCloseTo(70.5, 5);
    expect(s.event?.kind).toBe("served");
  });

  test("맛이나 개수가 다르면 실수다. 명성 -1, 콘 비움, 손님은 그대로 기다린다", () => {
    let s = withQueue([customer(1, [1, 0, 1])]);
    s = settleCone(addScoop(addScoop(s, 0), 0));
    expect(s.mistakes).toBe(1);
    expect(s.money).toBe(0);
    expect(s.reputation).toBe(69);
    expect(s.cone).toEqual([]);
    expect(s.queue.map((c) => c.id)).toEqual([1]);
    expect(s.event?.kind).toBe("mistake");
  });

  test("주문한 개수를 넘겨서 담을 수 없다", () => {
    let s = withQueue([customer(1, [1, 0, 0])]);
    s = addScoop(s, 0);
    expect(addScoop(s, 1).cone).toEqual([0]);
  });

  test("손님이 없으면 스쿱을 담을 수 없다", () => {
    expect(addScoop(withQueue([]), 0).cone).toEqual([]);
  });

  test("비우기는 불이익 없이 콘을 비운다", () => {
    let s = withQueue([customer(1, [2, 0, 0])]);
    s = clearCone(addScoop(s, 1));
    expect(s.cone).toEqual([]);
    expect(s.mistakes).toBe(0);
    expect(s.reputation).toBe(70);
  });

  test("정산을 기다리는 동안에는 비우기가 막힌다", () => {
    let s = withQueue([customer(1, [1, 0, 0])]);
    s = addScoop(s, 0);
    expect(clearCone(s).cone).toEqual([0]);
  });

  test("명성은 0점 아래로 내려가지 않고, 위로는 한계 없이 오른다", () => {
    let hi = withQueue([customer(1, [1, 0, 0])], { reputation: 99.5 });
    hi = settleCone(addScoop(hi, 0));
    expect(hi.reputation).toBe(101);
    let lo = withQueue([customer(1, [1, 0, 0])], { reputation: 0.5 });
    lo = settleCone(addScoop(addScoop(lo, 1), 1));
    expect(lo.reputation).toBe(0);
  });
});

describe("손님 놓침", () => {
  test("인내심이 다 닳으면 손님이 떠나고 명성이 -3 떨어진다", () => {
    let s = withQueue([customer(1, [1, 0, 0], 1), customer(2, [0, 1, 0])]);
    s = tickDay(s, 0.2);
    expect(s.missed).toBe(1);
    expect(s.reputation).toBe(67);
    expect(s.queue.map((c) => c.id)).toEqual([2]);
    expect(s.event?.kind).toBe("missed");
  });

  test("맨 앞 손님이 떠나면 담던 콘이 비워진다", () => {
    let s = withQueue([customer(1, [2, 0, 0], 1)]);
    s = addScoop(s, 0);
    s = tickDay(s, 0.2);
    expect(s.cone).toEqual([]);
    expect(s.awaiting).toBe(false);
  });

  test("뒤에서 기다리던 손님이 떠나도 담던 콘은 유지된다", () => {
    let s = withQueue([customer(1, [2, 0, 0]), customer(2, [0, 1, 0], 1)]);
    s = addScoop(s, 0);
    s = tickDay(s, 0.2);
    expect(s.missed).toBe(1);
    expect(s.cone).toEqual([0]);
  });
});

describe("하루 요약", () => {
  test("번 돈, 성공·놓침·실수 횟수, 명성 변화를 담는다", () => {
    let s = withQueue([customer(1, [1, 0, 0]), customer(2, [1, 0, 0], 1)]);
    s = settleCone(addScoop(s, 0));
    s = tickDay(s, 0.2);
    expect(summarizeDay(s)).toEqual({
      money: 1000,
      served: 1,
      missed: 1,
      mistakes: 0,
      reputationFrom: 70,
      reputationTo: 69,
    });
  });
});

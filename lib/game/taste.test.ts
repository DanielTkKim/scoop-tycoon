import { describe, expect, test } from "vitest";

import { drainScale, MIN_SPAWN_WINDOW, orderSizeRange, reputationGuests, spawnWindow } from "./progress";
import { averageQuality, dayPlan, rollTaste, tasteRange } from "./taste";

describe("맛 점수", () => {
  test("재료 품질의 평균을 구한다", () => {
    expect(averageQuality([1, 2, 3])).toBe(2);
    expect(averageQuality([3, 3, 2])).toBeCloseTo(2.667, 3);
  });

  test("평균 품질별 맛 점수 범위는 중심값 ±15%포인트다", () => {
    expect(tasteRange(1)).toEqual([15, 45]);
    expect(tasteRange(2)).toEqual([30, 60]);
    expect(tasteRange(3)).toEqual([45, 75]);
    expect(tasteRange(5)).toEqual([75, 100]);
  });

  test("난수가 가장 낮으면 범위의 아래끝, 가장 높으면 위끝이 나온다", () => {
    expect(rollTaste(2, () => 0)).toBe(30);
    expect(rollTaste(2, () => 0.999999)).toBe(60);
  });

  test("같은 재료라도 난수에 따라 다른 점수가 나온다", () => {
    expect(rollTaste(3, () => 0.1)).not.toBe(rollTaste(3, () => 0.9));
  });

  test("품질이 높은 조합은 어떤 난수에서도 낮은 조합보다 점수가 높다", () => {
    for (const r of [0, 0.25, 0.5, 0.75, 0.999999]) {
      expect(rollTaste(4, () => r)).toBeGreaterThan(rollTaste(1, () => 1));
    }
  });
});

describe("하루 계획", () => {
  test("맛 점수 0%와 100%의 손님 수와 스쿱 가격", () => {
    expect(dayPlan(0)).toEqual({ guests: 4, price: 800 });
    expect(dayPlan(100)).toEqual({ guests: 8, price: 1800 });
  });

  test("맛 점수 78%이면 손님 7명, 스쿱당 1,580원이다", () => {
    expect(dayPlan(78)).toEqual({ guests: 7, price: 1580 });
  });

  test("맛 점수가 오르면 손님 수와 가격은 줄지 않는다", () => {
    for (let score = 1; score <= 100; score++) {
      const before = dayPlan(score - 1);
      const after = dayPlan(score);
      expect(after.guests).toBeGreaterThanOrEqual(before.guests);
      expect(after.price).toBeGreaterThanOrEqual(before.price);
    }
  });
});

describe("날짜별 난이도", () => {
  test("손님은 3일마다 1명씩 늘고 가격은 같다", () => {
    expect(dayPlan(78, 1)).toEqual({ guests: 7, price: 1580 });
    expect(dayPlan(78, 3)).toEqual({ guests: 7, price: 1580 });
    expect(dayPlan(78, 4)).toEqual({ guests: 8, price: 1580 });
    expect(dayPlan(78, 10)).toEqual({ guests: 10, price: 1580 });
  });

  test("명성이 높을수록 손님이 늘어난다 (50점 이하 +0, 15점마다 +1, 상한 없음)", () => {
    expect(reputationGuests(40)).toBe(0);
    expect(reputationGuests(64)).toBe(0);
    expect(reputationGuests(65)).toBe(1);
    expect(reputationGuests(70)).toBe(1);
    expect(reputationGuests(80)).toBe(2);
    expect(reputationGuests(95)).toBe(3);
    expect(reputationGuests(200)).toBe(10);
    expect(dayPlan(78, 1, 95).guests).toBe(dayPlan(78, 1, 0).guests + 3);
  });

  test("날이 갈수록 주문이 커진다: 최대 3 → 4 → 5 → 6개, 최소는 최대보다 2 작다", () => {
    expect(orderSizeRange(1)).toEqual([1, 3]);
    expect(orderSizeRange(2)).toEqual([1, 3]);
    expect(orderSizeRange(3)).toEqual([2, 4]);
    expect(orderSizeRange(5)).toEqual([3, 5]);
    expect(orderSizeRange(7)).toEqual([4, 6]);
    expect(orderSizeRange(10)).toEqual([4, 6]);
  });

  test("날이 갈수록, 명성이 높을수록 손님이 도착하는 시간 폭이 짧아진다", () => {
    expect(spawnWindow(1, 0)).toBeCloseTo(34, 5);
    expect(spawnWindow(10, 0)).toBeLessThan(spawnWindow(1, 0));
    // 명성이 오를수록 더 빨리 몰리고, 그 폭은 무한히 줄지 않는다.
    expect(spawnWindow(1, 50)).toBe(spawnWindow(1, 0));
    expect(spawnWindow(1, 100)).toBeCloseTo(28, 5);
    expect(spawnWindow(1, 150)).toBeLessThan(spawnWindow(1, 100));
    expect(spawnWindow(10, 500)).toBe(MIN_SPAWN_WINDOW);
  });

  test("날짜를 주지 않으면 1일차로 본다", () => {
    expect(dayPlan(78)).toEqual(dayPlan(78, 1));
  });

  test("인내심이 닳는 속도는 1일차 1배에서 날마다 0.06배씩 빨라진다", () => {
    expect(drainScale(1)).toBe(1);
    expect(drainScale(2)).toBeCloseTo(1.06, 5);
    expect(drainScale(3)).toBeCloseTo(1.12, 5);
    expect(drainScale(11)).toBeCloseTo(1.6, 5);
  });
});

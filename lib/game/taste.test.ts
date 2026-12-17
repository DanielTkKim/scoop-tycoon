import { describe, expect, test } from "vitest";

import { drainScale } from "./progress";
import { averageQuality, dayPlan, rollTaste, tasteRange } from "./taste";

describe("맛 점수", () => {
  test("재료 품질의 평균을 구한다", () => {
    expect(averageQuality([1, 2, 3])).toBe(2);
    expect(averageQuality([3, 3, 2])).toBeCloseTo(2.667, 3);
  });

  test("평균 품질별 맛 점수 범위는 중심값 ±15%포인트다", () => {
    expect(tasteRange(1)).toEqual([25, 55]);
    expect(tasteRange(2)).toEqual([48, 78]);
    expect(tasteRange(3)).toEqual([70, 100]);
  });

  test("난수가 가장 낮으면 범위의 아래끝, 가장 높으면 위끝이 나온다", () => {
    expect(rollTaste(2, () => 0)).toBe(48);
    expect(rollTaste(2, () => 0.999999)).toBe(78);
  });

  test("같은 재료라도 난수에 따라 다른 점수가 나온다", () => {
    expect(rollTaste(3, () => 0.1)).not.toBe(rollTaste(3, () => 0.9));
  });

  test("품질이 높은 조합은 어떤 난수에서도 낮은 조합보다 점수가 높다", () => {
    for (const r of [0, 0.25, 0.5, 0.75, 0.999999]) {
      expect(rollTaste(3, () => r)).toBeGreaterThan(rollTaste(1, () => 1));
    }
  });
});

describe("하루 계획", () => {
  test("맛 점수 0%와 100%의 손님 수와 스쿱 가격", () => {
    expect(dayPlan(0)).toEqual({ guests: 6, price: 800 });
    expect(dayPlan(100)).toEqual({ guests: 16, price: 1800 });
  });

  test("맛 점수 78%이면 손님 14명, 스쿱당 1,580원이다", () => {
    expect(dayPlan(78)).toEqual({ guests: 14, price: 1580 });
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
  test("같은 맛 점수에서 N일차는 1일차보다 손님이 N-1명 많고 가격은 같다", () => {
    expect(dayPlan(78, 1)).toEqual({ guests: 14, price: 1580 });
    expect(dayPlan(78, 2)).toEqual({ guests: 15, price: 1580 });
    expect(dayPlan(78, 5)).toEqual({ guests: 18, price: 1580 });
  });

  test("날짜를 주지 않으면 1일차로 본다", () => {
    expect(dayPlan(78)).toEqual(dayPlan(78, 1));
  });

  test("인내심이 닳는 속도는 1일차 1배에서 날마다 0.1배씩 빨라진다", () => {
    expect(drainScale(1)).toBe(1);
    expect(drainScale(2)).toBeCloseTo(1.1, 5);
    expect(drainScale(3)).toBeCloseTo(1.2, 5);
    expect(drainScale(11)).toBeCloseTo(2, 5);
  });
});

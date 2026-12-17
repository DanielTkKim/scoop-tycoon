import { expect, test } from "vitest";

import { brewCost, MIN_BREW_COST, START_MONEY } from "./progress";

test("처음 시작할 때 보유 금액은 10,000원이다", () => {
  expect(START_MONEY).toBe(10000);
});

test("재료비는 품질별 가격(★1 500원, ★2 1,000원, ★3 2,000원)의 합이다", () => {
  expect(brewCost([1, 1, 1])).toBe(1500);
  expect(brewCost([1, 2, 3])).toBe(3500);
  expect(brewCost([3, 3, 3])).toBe(6000);
});

test("가장 싼 조합의 재료비가 만들 수 있는 최소 금액이다", () => {
  expect(MIN_BREW_COST).toBe(1500);
});

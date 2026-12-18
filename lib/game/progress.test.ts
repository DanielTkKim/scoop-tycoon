import { expect, test } from "vitest";

import { brewCost, MIN_BREW_COST, START_MONEY, TARGET_MONEY, TARGET_REPUTATION, TOTAL_DAYS } from "./progress";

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

test("상점 재료 가격: ★4 4,000원, ★5 8,000원", () => {
  expect(brewCost([4, 4, 4])).toBe(12000);
  expect(brewCost([5, 5, 5])).toBe(24000);
});

test("게임은 10일이고, 마지막 날 끝에 명성 90% 이상과 200,000원 이상이어야 이긴다", () => {
  expect(TOTAL_DAYS).toBe(10);
  expect(TARGET_REPUTATION).toBe(90);
  expect(TARGET_MONEY).toBe(200000);
});

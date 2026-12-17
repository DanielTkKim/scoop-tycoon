import { INGREDIENT_PRICE } from "./ingredients";

/** 날이 갈수록 손님 인내심이 닳는 속도: 1일차 1배, 날마다 0.1배씩 빨라진다. */
export function drainScale(day: number): number {
  return 1 + 0.1 * (day - 1);
}

/** 날이 갈수록 손님이 1명씩 늘어난다. */
export function extraGuests(day: number): number {
  return day - 1;
}

export const START_MONEY = 10000;

export function brewCost(qualities: readonly (1 | 2 | 3)[]): number {
  return qualities.reduce((sum, q) => sum + INGREDIENT_PRICE[q], 0);
}

/** 가장 싼 조합(전부 ★1)의 재료비. 보유 금액이 이보다 적으면 더는 만들 수 없다. */
export const MIN_BREW_COST = brewCost([1, 1, 1]);

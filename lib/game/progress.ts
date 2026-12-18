import { INGREDIENT_PRICE, type Quality } from "./ingredients";

export const TOTAL_DAYS = 10;
/** 마지막 날 끝에 이 금액 이상 갖고 있어야 한다. */
export const TARGET_MONEY = 250000;
/** 마지막 날 끝에 이 명성 점수 이상이어야 한다. */
export const TARGET_REPUTATION = 90;

/** 날이 갈수록 손님 인내심이 닳는 속도: 1일차 1배, 날마다 0.06배씩 빨라진다. */
export function drainScale(day: number): number {
  return 1 + 0.06 * (day - 1);
}

/** 한 주문의 스쿱 수 범위. 1~2일차 1~3개 → 3~4일차 2~4개 → 5~6일차 3~5개 → 7일차부터 4~6개. */
export function orderSizeRange(day: number): [number, number] {
  const max = Math.min(6, 3 + Math.floor((day - 1) / 2));
  return [Math.max(1, max - 2), max];
}

/** 명성 점수는 계속 오르지만, 난이도에 반영되는 점수는 여기까지다. 그 위로는 더 어려워지지 않는다. */
export const DIFFICULTY_REPUTATION_CAP = 100;
const forDifficulty = (reputation: number) => Math.min(DIFFICULTY_REPUTATION_CAP, reputation);

/** 명성이 높을수록 찾아오는 손님이 늘어난다. 명성 50점 이하는 0명, 70점은 1명, 90점 이상은 2명. */
export function reputationGuests(reputation: number): number {
  return Math.floor(Math.max(0, forDifficulty(reputation) - 50) / 20);
}

/** 손님이 도착하는 시간 폭(초). 날이 갈수록, 명성이 높을수록 짧아져 더 빠르게 몰린다. */
export function spawnWindow(day: number, reputation: number): number {
  return Math.max(20, 34 - (day - 1) * 0.8 - forDifficulty(reputation) * 0.06);
}

export const START_MONEY = 10000;

export function brewCost(qualities: readonly Quality[]): number {
  return qualities.reduce((sum, q) => sum + INGREDIENT_PRICE[q], 0);
}

/** 가장 싼 조합(전부 ★1)의 재료비. 보유 금액이 이보다 적으면 더는 만들 수 없다. */
export const MIN_BREW_COST = brewCost([1, 1, 1]);

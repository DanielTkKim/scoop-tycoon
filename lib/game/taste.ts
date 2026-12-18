import { reputationGuests } from "./progress";

const SPREAD = 15;

export function averageQuality(qualities: readonly number[]): number {
  return qualities.reduce((sum, q) => sum + q, 0) / qualities.length;
}

/** 평균 재료 품질(1~5)이 정하는 맛 점수 범위. 품질 1이면 중심 30%, 3이면 60%, 5이면 90%. */
export function tasteRange(average: number): [number, number] {
  const center = 30 + (average - 1) * 15;
  return [
    Math.max(0, Math.round(center - SPREAD)),
    Math.min(100, Math.round(center + SPREAD)),
  ];
}

export function rollTaste(average: number, rng: () => number = Math.random): number {
  const [low, high] = tasteRange(average);
  return Math.round(low + rng() * (high - low));
}

/** 맛 점수·날짜·명성이 정하는 그날의 손님 수와 스쿱 가격. 가격은 날짜와 명성에 상관없다. */
export function dayPlan(score: number, day = 1, reputation = 0): { guests: number; price: number } {
  return {
    guests: Math.round(4 + (score / 100) * 4) + Math.floor((day - 1) / 3) + reputationGuests(reputation),
    price: Math.round((800 + score * 10) / 10) * 10,
  };
}

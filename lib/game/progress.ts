/** 날이 갈수록 손님 인내심이 닳는 속도: 1일차 1배, 날마다 0.1배씩 빨라진다. */
export function drainScale(day: number): number {
  return 1 + 0.1 * (day - 1);
}

/** 날이 갈수록 손님이 1명씩 늘어난다. */
export function extraGuests(day: number): number {
  return day - 1;
}

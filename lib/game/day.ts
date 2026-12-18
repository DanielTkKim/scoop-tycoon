import type { FlavorIndex } from "./flavors";
import { orderSizeRange } from "./progress";
import { nextRandom } from "./rng";

export const DAY_SECONDS = 40;
export const START_REPUTATION = 70;

export type Customer = {
  id: number;
  look: number;
  /** 담아야 하는 맛 순서. 처음 담는 스쿱(맨 아래)부터 차례로. */
  order: FlavorIndex[];
  total: number;
  patience: number;
};

export type DayEvent = {
  seq: number;
  kind: "served" | "served-fast" | "mistake" | "missed";
  amount: number;
};

export type DayState = {
  time: number;
  guests: number;
  price: number;
  spawned: number;
  nextId: number;
  queue: Customer[];
  cone: FlavorIndex[];
  awaiting: boolean;
  money: number;
  served: number;
  missed: number;
  mistakes: number;
  startReputation: number;
  reputation: number;
  seed: number;
  drainScale: number;
  day: number;
  window: number;
  done: boolean;
  event: DayEvent | null;
};

export type DaySummary = {
  money: number;
  served: number;
  missed: number;
  mistakes: number;
  reputationFrom: number;
  reputationTo: number;
};

const SPAWN_WINDOW = 34;
const PATIENCE_BASE = 5;
const PATIENCE_PER_SCOOP = 1.5;
const QUEUE_DRAIN_RATIO = 9 / 14;
const LOOKS = 5;
const FAST_PATIENCE = 50;
const REPUTATION_FAST = 1.5;
const REPUTATION_SLOW = 0.5;
const REPUTATION_MISTAKE = 1;
const REPUTATION_MISSED = 3;

/** 명성은 점수라서 위로는 한계가 없고, 0점 아래로만 내려가지 않는다. */
const clampReputation = (value: number) => Math.max(0, value);

export function createDay(input: {
  guests: number;
  price: number;
  reputation: number;
  seed: number;
  drainScale?: number;
  day?: number;
  window?: number;
}): DayState {
  return {
    time: DAY_SECONDS,
    guests: input.guests,
    price: input.price,
    spawned: 0,
    nextId: 1,
    queue: [],
    cone: [],
    awaiting: false,
    money: 0,
    served: 0,
    missed: 0,
    mistakes: 0,
    startReputation: input.reputation,
    reputation: input.reputation,
    seed: input.seed,
    drainScale: input.drainScale ?? 1,
    day: input.day ?? 1,
    window: input.window ?? SPAWN_WINDOW,
    done: false,
    event: null,
  };
}

function withEvent(s: DayState, kind: DayEvent["kind"], amount = 0): DayState {
  return { ...s, event: { seq: (s.event?.seq ?? 0) + 1, kind, amount } };
}

function spawnCustomer(s: DayState): DayState {
  let seed = s.seed;
  const draw = () => {
    const [value, next] = nextRandom(seed);
    seed = next;
    return value;
  };
  const [minSize, maxSize] = orderSizeRange(s.day);
  const total = minSize + Math.floor(draw() * (maxSize - minSize + 1));
  const order: FlavorIndex[] = [];
  for (let i = 0; i < total; i++) order.push(Math.floor(draw() * 3) as FlavorIndex);
  const look = Math.floor(draw() * LOOKS);
  const customer: Customer = { id: s.nextId, look, order, total, patience: 100 };
  return {
    ...s,
    seed,
    nextId: s.nextId + 1,
    spawned: s.spawned + 1,
    queue: [...s.queue, customer],
  };
}

/** 맨 앞에서 기다릴 때 초당 닳는 인내심(%). 큰 주문일수록 천천히 닳는다. */
export function frontDrain(total: number): number {
  return 100 / (PATIENCE_BASE + PATIENCE_PER_SCOOP * total);
}

export function tickDay(state: DayState, dt: number): DayState {
  if (state.done) return state;
  let s: DayState = { ...state, time: Math.max(0, +(state.time - dt).toFixed(3)) };

  if (s.time > 0) {
    const elapsed = DAY_SECONDS - s.time;
    while (s.spawned < s.guests && elapsed >= (s.spawned * s.window) / s.guests) {
      s = spawnCustomer(s);
    }
  }

  const frontId = s.queue[0]?.id;
  const drained = s.queue.map((c, i) => ({
    ...c,
    patience: c.patience - frontDrain(c.total) * (i === 0 ? 1 : QUEUE_DRAIN_RATIO) * s.drainScale * dt,
  }));
  const left = drained.filter((c) => c.patience <= 1e-9);
  if (left.length > 0) {
    const frontLeft = left.some((c) => c.id === frontId);
    s = {
      ...s,
      queue: drained.filter((c) => c.patience > 1e-9),
      missed: s.missed + left.length,
      reputation: clampReputation(s.reputation - REPUTATION_MISSED * left.length),
      cone: frontLeft ? [] : s.cone,
      awaiting: frontLeft ? false : s.awaiting,
    };
    s = withEvent(s, "missed");
  } else {
    s = { ...s, queue: drained };
  }

  return { ...s, done: s.time <= 0 && s.queue.length === 0 };
}

export function addScoop(s: DayState, flavor: FlavorIndex): DayState {
  const front = s.queue[0];
  if (s.done || s.awaiting || !front || s.cone.length >= front.total) return s;
  const cone = [...s.cone, flavor];
  return { ...s, cone, awaiting: cone.length === front.total };
}

export function clearCone(s: DayState): DayState {
  if (s.awaiting || s.cone.length === 0) return s;
  return { ...s, cone: [] };
}

/** 주문한 개수만큼 담긴 콘을 손님에게 건네고 결과를 정산한다. */
export function settleCone(s: DayState): DayState {
  const front = s.queue[0];
  if (!s.awaiting || !front) return { ...s, awaiting: false, cone: [] };

  const correct = s.cone.every((flavor, i) => flavor === front.order[i]);

  if (!correct) {
    return withEvent(
      {
        ...s,
        cone: [],
        awaiting: false,
        mistakes: s.mistakes + 1,
        reputation: clampReputation(s.reputation - REPUTATION_MISTAKE),
      },
      "mistake",
    );
  }

  const fast = front.patience > FAST_PATIENCE;
  const pay = front.total * s.price;
  const settled: DayState = {
    ...s,
    cone: [],
    awaiting: false,
    queue: s.queue.slice(1),
    money: s.money + pay,
    served: s.served + 1,
    reputation: clampReputation(s.reputation + (fast ? REPUTATION_FAST : REPUTATION_SLOW)),
  };
  const next = withEvent(settled, fast ? "served-fast" : "served", pay);
  return { ...next, done: next.time <= 0 && next.queue.length === 0 };
}

export function summarizeDay(s: DayState): DaySummary {
  return {
    money: s.money,
    served: s.served,
    missed: s.missed,
    mistakes: s.mistakes,
    reputationFrom: Math.round(s.startReputation),
    reputationTo: Math.round(s.reputation),
  };
}

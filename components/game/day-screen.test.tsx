import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { DayScreen } from "./day-screen";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const advance = (ms: number) =>
  act(async () => {
    vi.advanceTimersByTime(ms);
  });

const tickets = () => within(screen.getByRole("list", { name: "주문표" })).queryAllByRole("listitem");

/** 맨 앞 주문표의 aria-label("... 딸기 2개, 말차 1개")에서 맛별 개수를 읽는다. */
function frontOrder(): [number, number, number] {
  const label = tickets()[0].getAttribute("aria-label") ?? "";
  const read = (name: string) => Number(new RegExp(`${name} (\\d)개`).exec(label)?.[1] ?? 0);
  return [read("딸기"), read("초코"), read("말차")];
}

const tub = (name: string) => screen.getByRole("button", { name: `${name} 통` });

function scoopOrder(order: [number, number, number]) {
  ["딸기", "초코", "말차"].forEach((name, i) => {
    for (let n = 0; n < order[i]; n++) fireEvent.click(tub(name));
  });
}

test("영업이 시작되면 손님이 오고 주문표가 생긴다", async () => {
  render(<DayScreen taste={70} seed={1} onFinish={() => {}} />);
  await advance(200);
  expect(tickets()).toHaveLength(1);
  expect(tickets()[0]).toHaveAttribute("aria-current", "true");
  const total = frontOrder().reduce((a, b) => a + b, 0);
  expect(total).toBeGreaterThanOrEqual(1);
  expect(total).toBeLessThanOrEqual(3);
});

test("시간이 지나면 손님이 쌓이고 뒤에 기다리는 손님 수가 보인다", async () => {
  render(<DayScreen taste={100} seed={1} onFinish={() => {}} />);
  await advance(4000);
  expect(tickets().length).toBeGreaterThan(1);
  expect(screen.getByText(/뒤에 \d+명 대기/)).toBeInTheDocument();
  expect(tickets().filter((t) => t.getAttribute("aria-current") === "true")).toHaveLength(1);
});

test("통을 눌러 주문대로 담으면 전달되어 번 돈이 늘고 주문표가 한 장 줄어든다", async () => {
  render(<DayScreen taste={0} seed={1} onFinish={() => {}} />);
  await advance(200);
  const order = frontOrder();
  const total = order[0] + order[1] + order[2];

  scoopOrder(order);
  expect(screen.getByLabelText("내 콘")).toHaveTextContent(`${total}/${total}`);
  await advance(400);

  // 맛 점수 0%의 스쿱 가격은 800원
  expect(screen.getByLabelText("번 돈")).toHaveTextContent(`${(total * 800).toLocaleString("ko-KR")}원`);
  expect(screen.getByLabelText("명성")).toHaveTextContent("72%");
});

test("주문과 다르게 담으면 실수로 명성이 떨어지고 같은 손님이 계속 기다린다", async () => {
  render(<DayScreen taste={0} seed={1} onFinish={() => {}} />);
  await advance(200);
  const order = frontOrder();
  const total = order[0] + order[1] + order[2];
  const firstLabel = tickets()[0].getAttribute("aria-label");

  // 주문에 없는 조합을 만든다: 가장 적게 시킨 맛으로만 채운다
  const wrong = order.indexOf(Math.min(...order)) as 0 | 1 | 2;
  const names = ["딸기", "초코", "말차"];
  for (let n = 0; n < total; n++) fireEvent.click(tub(names[wrong]));
  await advance(400);

  expect(screen.getByLabelText("명성")).toHaveTextContent("69%");
  expect(screen.getByLabelText("번 돈")).toHaveTextContent("0원");
  expect(tickets()[0].getAttribute("aria-label")).toBe(firstLabel);
});

test("비우기는 불이익 없이 담던 콘을 비운다", async () => {
  render(<DayScreen taste={0} seed={1} onFinish={() => {}} />);
  await advance(200);
  fireEvent.click(tub("딸기"));
  expect(screen.getByLabelText("내 콘")).toHaveTextContent(/^1\//);
  fireEvent.click(screen.getByRole("button", { name: "비우기" }));
  expect(screen.getByLabelText("내 콘")).toHaveTextContent(/^0\//);
  expect(screen.getByLabelText("명성")).toHaveTextContent("70%");
});

test("아무도 받지 못하고 시간이 다 지나면 놓친 손님 수와 명성 하락이 결과로 넘어간다", async () => {
  const onFinish = vi.fn();
  render(<DayScreen taste={0} seed={1} onFinish={onFinish} />);
  await advance(80_000);

  expect(onFinish).toHaveBeenCalledTimes(1);
  // 맛 점수 0%이면 손님 6명, 놓칠 때마다 명성 -3
  expect(onFinish).toHaveBeenCalledWith({
    money: 0,
    served: 0,
    missed: 6,
    mistakes: 0,
    reputationFrom: 70,
    reputationTo: 52,
  });
});

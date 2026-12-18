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

/** 맨 앞 주문표의 aria-label("1번 손님 주문: 딸기, 말차, 딸기 순서대로")에서 맛 이름을 순서대로 읽는다. */
function frontOrder(): string[] {
  const label = tickets()[0].getAttribute("aria-label") ?? "";
  return (/주문: (.+) 순서대로/.exec(label)?.[1] ?? "").split(", ");
}

const tub = (name: string) => screen.getByRole("button", { name: `${name} 통` });

function scoopOrder(order: string[]) {
  for (const name of order) fireEvent.click(tub(name));
}

test("영업이 시작되면 손님이 오고 주문표가 생긴다", async () => {
  render(<DayScreen taste={70} seed={1} onFinish={() => {}} />);
  await advance(200);
  expect(tickets()).toHaveLength(1);
  expect(tickets()[0]).toHaveAttribute("aria-current", "true");
  const total = frontOrder().length;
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
  const total = order.length;

  scoopOrder(order);
  expect(screen.getByLabelText("내 콘")).toHaveTextContent(`${total}/${total}`);
  await advance(400);

  // 맛 점수 0%의 스쿱 가격은 800원
  expect(screen.getByLabelText("번 돈")).toHaveTextContent(`${(total * 800).toLocaleString("ko-KR")}원`);
  expect(screen.getByLabelText("명성")).toHaveTextContent("72점");
});

test("주문과 다르게 담으면 실수로 명성이 떨어지고 같은 손님이 계속 기다린다", async () => {
  render(<DayScreen taste={0} seed={1} onFinish={() => {}} />);
  await advance(200);
  const order = frontOrder();
  const firstLabel = tickets()[0].getAttribute("aria-label");

  // 첫 스쿱만 다른 맛으로 담는다
  const names = ["딸기", "초코", "말차"];
  const other = names[(names.indexOf(order[0]) + 1) % 3];
  scoopOrder([other, ...order.slice(1)]);
  await advance(400);

  expect(screen.getByLabelText("명성")).toHaveTextContent("69점");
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
  expect(screen.getByLabelText("명성")).toHaveTextContent("70점");
});

test("아무도 받지 못하고 시간이 다 지나면 놓친 손님 수와 명성 하락이 결과로 넘어간다", async () => {
  const onFinish = vi.fn();
  render(<DayScreen taste={0} seed={1} onFinish={onFinish} />);
  await advance(80_000);

  expect(onFinish).toHaveBeenCalledTimes(1);
  // 맛 점수 0%, 명성 70점이면 손님 5명(기본 4명 + 명성 보너스 1명), 놓칠 때마다 명성 -3
  expect(onFinish).toHaveBeenCalledWith({
    money: 0,
    served: 0,
    missed: 5,
    mistakes: 0,
    reputationFrom: 70,
    reputationTo: 55,
  });
});

test("맛과 개수는 맞아도 순서가 다르면 실수다", async () => {
  // 서로 다른 맛이 섞인 주문이 나오는 시드를 쓴다
  render(<DayScreen taste={0} seed={2} day={7} onFinish={() => {}} />);
  await advance(200);
  const order = frontOrder();
  expect(new Set(order).size).toBeGreaterThan(1);
  expect(order.length).toBeGreaterThanOrEqual(4);

  scoopOrder([...order].reverse().every((f, i) => f === order[i]) ? [...order.slice(1), order[0]] : [...order].reverse());
  await advance(400);
  expect(screen.getByLabelText("명성")).toHaveTextContent("69점");
  expect(screen.getByLabelText("번 돈")).toHaveTextContent("0원");
});

test("주문표는 맛 이름을 순서대로 읽어 주고, 앞 손님은 담은 만큼 표시가 바뀐다", async () => {
  render(<DayScreen taste={0} seed={1} onFinish={() => {}} />);
  await advance(200);
  const order = frontOrder();
  const chips = () => tickets()[0].querySelectorAll("[data-step]");
  expect(chips()).toHaveLength(order.length);
  expect(chips()[0]).toHaveAttribute("data-state", "next");
  fireEvent.click(tub(order[0]));
  expect(chips()[0]).toHaveAttribute("data-state", "done");
});

test("날이 갈수록 주문이 커져 7일차에는 스쿱 4~6개 주문이 나온다", async () => {
  render(<DayScreen taste={100} seed={5} day={7} onFinish={() => {}} />);
  await advance(10_000);
  for (const t of tickets()) {
    const n = (t.getAttribute("aria-label") ?? "").split(", ").length;
    expect(n).toBeGreaterThanOrEqual(4);
    expect(n).toBeLessThanOrEqual(6);
  }
});

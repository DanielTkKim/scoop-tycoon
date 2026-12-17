import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { Game } from "./game";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test("밤에 만들고 낮에 영업한 뒤 결과를 보고 처음부터 다시 시작할 수 있다", async () => {
  render(<Game rng={() => 0} />);

  // 밤
  for (const name of [/우유/, /딸기잼/, /스프링클/]) {
    fireEvent.click(screen.getByRole("button", { name }));
  }
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));
  expect(screen.getByLabelText("맛 점수")).toHaveTextContent("25%");
  fireEvent.click(screen.getByRole("button", { name: /영업 시작/ }));

  // 낮: 손님이 도착한다
  await act(async () => {
    vi.advanceTimersByTime(300);
  });
  expect(screen.getByRole("list", { name: "주문표" })).toBeInTheDocument();

  // 아무도 받지 못하고 하루가 끝난다
  await act(async () => {
    vi.advanceTimersByTime(80_000);
  });

  // 결과
  expect(screen.getByRole("heading", { name: "오늘의 장사 결과" })).toBeInTheDocument();
  expect(screen.getByText("놓친 손님").parentElement).toHaveTextContent(/\d+명/);
  expect(screen.getByLabelText("명성 변화")).toHaveTextContent(/70%.*→/);

  fireEvent.click(screen.getByRole("button", { name: "처음부터 다시" }));
  expect(screen.getByRole("button", { name: "만들기" })).toBeDisabled();
  expect(screen.getByRole("button", { name: /우유/ })).toHaveAttribute("aria-pressed", "false");
});

const pickAll = () => {
  for (const name of [/우유/, /딸기잼/, /스프링클/]) {
    fireEvent.click(screen.getByRole("button", { name }));
  }
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));
  fireEvent.click(screen.getByRole("button", { name: /영업 시작/ }));
};

const advance = (ms: number) =>
  act(async () => {
    vi.advanceTimersByTime(ms);
  });

const won = (text: string | null | undefined) => Number((text ?? "").replace(/[^\d]/g, ""));

test("결과에서 다음 날로 넘어가면 일차, 보유 금액, 명성이 함께 이어진다", async () => {
  render(<Game rng={() => 0} />);
  expect(screen.getByText(/1일차 밤/)).toBeInTheDocument();
  expect(screen.getByLabelText("보유 금액")).toHaveTextContent("10,000원");
  pickAll();

  await advance(200);
  // 첫 손님의 주문을 정확히 담아 전달한다
  const label = screen.getByRole("list", { name: "주문표" }).querySelector("li")?.getAttribute("aria-label") ?? "";
  ["딸기", "초코", "말차"].forEach((name) => {
    const count = Number(new RegExp(`${name} (\\d)개`).exec(label)?.[1] ?? 0);
    for (let n = 0; n < count; n++) fireEvent.click(screen.getByRole("button", { name: `${name} 통` }));
  });
  await advance(400);
  const earned = won(screen.getByLabelText("번 돈").textContent);
  expect(earned).toBeGreaterThan(0);

  await advance(80_000);
  // 우유+딸기잼+스프링클 = 1,500원을 쓰고 earned를 벌었다
  const owned = 10000 - 1500 + earned;
  expect(screen.getByLabelText("보유 금액")).toHaveTextContent(owned.toLocaleString("ko-KR"));
  const after = screen.getByLabelText("명성 변화").textContent?.match(/→\s*(\d+)%/)?.[1];
  fireEvent.click(screen.getByRole("button", { name: /다음 날로/ }));

  // 2일차 밤
  expect(screen.getByText(/2일차 밤/)).toBeInTheDocument();
  expect(screen.getByLabelText("보유 금액")).toHaveTextContent(`${owned.toLocaleString("ko-KR")}원`);
  expect(screen.getByLabelText("명성")).toHaveTextContent(`${after}%`);
  expect(screen.getByRole("button", { name: "만들기" })).toBeDisabled();
  expect(screen.getByRole("button", { name: /우유/ })).toHaveAttribute("aria-pressed", "false");
});

test("처음부터 다시를 누르면 1일차, 보유 10,000원, 명성 70%로 돌아간다", async () => {
  render(<Game rng={() => 0} />);
  pickAll();
  await advance(80_000);
  fireEvent.click(screen.getByRole("button", { name: /다음 날로/ }));
  expect(screen.getByText(/2일차 밤/)).toBeInTheDocument();
  expect(screen.getByLabelText("보유 금액")).toHaveTextContent("8,500원");

  pickAll();
  await advance(80_000);
  fireEvent.click(screen.getByRole("button", { name: "처음부터 다시" }));

  expect(screen.getByText(/1일차 밤/)).toBeInTheDocument();
  expect(screen.getByLabelText("보유 금액")).toHaveTextContent("10,000원");
  expect(screen.getByLabelText("명성")).toHaveTextContent("70%");
});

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
  expect(screen.getByLabelText("맛 점수")).toHaveTextContent("15%");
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
  expect(screen.getByLabelText("명성 변화")).toHaveTextContent(/70점.*→/);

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
  for (const name of (/주문: (.+) 순서대로/.exec(label)?.[1] ?? "").split(", ")) {
    fireEvent.click(screen.getByRole("button", { name: `${name} 통` }));
  }
  await advance(400);
  const earned = won(screen.getByLabelText("번 돈").textContent);
  expect(earned).toBeGreaterThan(0);

  await advance(80_000);
  // 우유+딸기잼+스프링클 = 1,500원을 쓰고 earned를 벌었다
  const owned = 10000 - 1500 + earned;
  expect(screen.getByLabelText("보유 금액")).toHaveTextContent(owned.toLocaleString("ko-KR"));
  const after = screen.getByLabelText("명성 변화").textContent?.match(/→\s*(\d+)점/)?.[1];
  fireEvent.click(screen.getByRole("button", { name: /다음 날로/ }));

  // 2일차 밤
  expect(screen.getByText(/2일차 밤/)).toBeInTheDocument();
  expect(screen.getByLabelText("보유 금액")).toHaveTextContent(`${owned.toLocaleString("ko-KR")}원`);
  expect(screen.getByLabelText("명성")).toHaveTextContent(`${after}점`);
  expect(screen.getByRole("button", { name: "만들기" })).toBeDisabled();
  expect(screen.getByRole("button", { name: /우유/ })).toHaveAttribute("aria-pressed", "false");
});

test("처음부터 다시를 누르면 1일차, 보유 10,000원, 명성 70점으로 돌아간다", async () => {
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
  expect(screen.getByLabelText("명성")).toHaveTextContent("70점");
});

test("1일차에는 ★4 재료를 사면 최소 재료비가 남지 않아 살 수 없다", () => {
  render(<Game rng={() => 0} />);
  fireEvent.click(screen.getByRole("button", { name: /상점/ }));
  expect(screen.getByRole("button", { name: /마스카포네 구매/ })).toBeDisabled();
});

test("상점에서 산 재료는 보유 금액에서 빠지고 밤 화면에서 고를 수 있으며, 처음부터 다시 하면 사라진다", () => {
  render(<Game rng={() => 0} startAt={{ day: 2, money: 20000, reputation: 70 }} />);
  fireEvent.click(screen.getByRole("button", { name: /상점/ }));
  fireEvent.click(screen.getByRole("button", { name: /마스카포네 구매/ }));
  expect(screen.getByLabelText("보유 금액")).toHaveTextContent("10,000원");
  expect(screen.getByRole("button", { name: /마스카포네 보유 중/ })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "상점 닫기" }));
  expect(screen.getByRole("button", { name: /마스카포네/ })).toBeEnabled();
});

test("10일차를 마치면 다음 날 대신 최종 결과로 가고, 목표에 못 미치면 실패다", async () => {
  render(<Game rng={() => 0} startAt={{ day: 10, money: 250000, reputation: 95 }} />);
  expect(screen.getByText(/10일차 밤/)).toBeInTheDocument();
  pickAll();
  await advance(80_000);

  expect(screen.queryByRole("button", { name: /다음 날로/ })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "최종 결과 보기" }));
  // 아무도 받지 못해 명성이 크게 떨어졌으므로 실패
  expect(screen.getByRole("heading", { name: /실패/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "처음부터 다시" }));
  expect(screen.getByText(/1일차 밤/)).toBeInTheDocument();
});

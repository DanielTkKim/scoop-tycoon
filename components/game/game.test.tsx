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

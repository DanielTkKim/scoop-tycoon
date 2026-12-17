import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { NightScreen } from "./night-screen";

const pick = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const pickBest = () => {
  pick(/바닐라빈/);
  pick(/제주 말차/);
  pick(/금박/);
};

test("재료를 3종류 모두 고르기 전에는 만들 수 없다", () => {
  render(<NightScreen onStartDay={() => {}} />);
  const make = screen.getByRole("button", { name: "만들기" });
  expect(make).toBeDisabled();

  pick(/우유/);
  pick(/다크초코/);
  expect(make).toBeDisabled();

  pick(/쿠키 조각/);
  expect(make).toBeEnabled();
});

test("같은 종류에서 다시 고르면 선택이 바뀐다", () => {
  render(<NightScreen onStartDay={() => {}} />);
  pick(/우유/);
  pick(/생크림/);
  expect(screen.getByRole("button", { name: /우유/ })).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByRole("button", { name: /생크림/ })).toHaveAttribute("aria-pressed", "true");
});

test("최고 품질 재료는 난수에 따라 70~100% 사이의 맛 점수가 나온다", () => {
  const { unmount } = render(<NightScreen onStartDay={() => {}} rng={() => 0} />);
  pickBest();
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));
  expect(screen.getByLabelText("맛 점수")).toHaveTextContent("70%");
  unmount();

  render(<NightScreen onStartDay={() => {}} rng={() => 0.999999} />);
  pickBest();
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));
  expect(screen.getByLabelText("맛 점수")).toHaveTextContent("100%");
});

test("맛 점수에 따른 예상 손님 수와 스쿱 가격을 보여 준다", () => {
  render(<NightScreen onStartDay={() => {}} rng={() => 0} />);
  pickBest();
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));
  expect(screen.getByText(/예상 손님/)).toHaveTextContent("13명");
  expect(screen.getByText(/스쿱 1개당/)).toHaveTextContent("1,500원");
});

test("맛 점수가 정해진 뒤에는 재료를 바꾸거나 다시 만들 수 없고, 영업 시작으로 넘어간다", () => {
  const onStartDay = vi.fn();
  render(<NightScreen onStartDay={onStartDay} rng={() => 0} />);
  pickBest();
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));

  expect(screen.getByRole("button", { name: /우유/ })).toBeDisabled();
  expect(screen.queryByRole("button", { name: "만들기" })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /영업 시작/ }));
  expect(onStartDay).toHaveBeenCalledWith(70);
});

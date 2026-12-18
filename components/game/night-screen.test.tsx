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

test("★3 재료는 난수에 따라 45~75% 사이의 맛 점수가 나온다", () => {
  const { unmount } = render(<NightScreen onStartDay={() => {}} rng={() => 0} />);
  pickBest();
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));
  expect(screen.getByLabelText("맛 점수")).toHaveTextContent("45%");
  unmount();

  render(<NightScreen onStartDay={() => {}} rng={() => 0.999999} />);
  pickBest();
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));
  expect(screen.getByLabelText("맛 점수")).toHaveTextContent("75%");
});

test("맛 점수에 따른 예상 손님 수와 스쿱 가격을 보여 준다", () => {
  render(<NightScreen onStartDay={() => {}} rng={() => 0} />);
  pickBest();
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));
  // 맛 45%: 기본 6명 + 명성 70점의 보너스 1명
  expect(screen.getByText(/예상 손님/)).toHaveTextContent("7명");
  expect(screen.getByText(/스쿱 1개당/)).toHaveTextContent("1,250원");
});

test("맛 점수가 정해진 뒤에는 재료를 바꾸거나 다시 만들 수 없고, 영업 시작으로 넘어간다", () => {
  const onStartDay = vi.fn();
  render(<NightScreen onStartDay={onStartDay} rng={() => 0} />);
  pickBest();
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));

  expect(screen.getByRole("button", { name: /우유/ })).toBeDisabled();
  expect(screen.queryByRole("button", { name: "만들기" })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /영업 시작/ }));
  expect(onStartDay).toHaveBeenCalledWith(45, 6000);
});

test("재료마다 가격이 보인다", () => {
  render(<NightScreen onStartDay={() => {}} />);
  expect(screen.getByRole("button", { name: /우유/ })).toHaveTextContent("500원");
  expect(screen.getByRole("button", { name: /다크초코/ })).toHaveTextContent("1,000원");
  expect(screen.getByRole("button", { name: /바닐라빈/ })).toHaveTextContent("2,000원");
});

test("재료를 고를 때마다 재료비 합계가 바뀐다", () => {
  render(<NightScreen onStartDay={() => {}} />);
  expect(screen.getByLabelText("재료비")).toHaveTextContent("0원");
  pick(/우유/);
  expect(screen.getByLabelText("재료비")).toHaveTextContent("500원");
  pick(/다크초코/);
  pick(/금박/);
  expect(screen.getByLabelText("재료비")).toHaveTextContent("3,500원");
  pick(/제주 말차/);
  pick(/생크림/);
  pick(/쿠키 조각/);
  expect(screen.getByLabelText("재료비")).toHaveTextContent("4,000원");
});

test("만들면 재료비만큼 보유 금액이 줄고, 처음 보유 금액은 10,000원이다", () => {
  render(<NightScreen onStartDay={() => {}} rng={() => 0} />);
  expect(screen.getByLabelText("보유 금액")).toHaveTextContent("10,000원");
  pickBest();
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));
  expect(screen.getByLabelText("보유 금액")).toHaveTextContent("4,000원");
});

test("재료비가 보유 금액보다 크면 만들 수 없고 모자란 금액을 알려 준다", () => {
  render(<NightScreen onStartDay={() => {}} money={5000} />);
  pickBest();
  expect(screen.getByRole("button", { name: "만들기" })).toBeDisabled();
  expect(screen.getByText(/돈이 부족해요/)).toHaveTextContent("1,000원");
  // 더 싼 재료로 바꾸면 만들 수 있다
  pick(/생크림/);
  expect(screen.getByRole("button", { name: "만들기" })).toBeEnabled();
});

test("가장 싼 조합도 살 수 없으면 돈이 바닥났다고 알리고 처음부터 다시만 할 수 있다", () => {
  const onRestart = vi.fn();
  render(<NightScreen onStartDay={() => {}} money={1000} onRestart={onRestart} />);
  pick(/우유/);
  pick(/딸기잼/);
  pick(/스프링클/);
  expect(screen.getByRole("button", { name: "만들기" })).toBeDisabled();
  expect(screen.getByText(/돈이 바닥났어요/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "처음부터 다시" }));
  expect(onRestart).toHaveBeenCalledTimes(1);
});

test("돈이 충분하면 처음부터 다시 버튼은 보이지 않는다", () => {
  render(<NightScreen onStartDay={() => {}} onRestart={() => {}} />);
  expect(screen.queryByRole("button", { name: "처음부터 다시" })).not.toBeInTheDocument();
});

test("재료 버튼마다 아이콘이 있다", () => {
  render(<NightScreen onStartDay={() => {}} />);
  for (const name of [/우유/, /딸기잼/, /금박/]) {
    expect(screen.getByRole("button", { name }).querySelector("svg[data-icon]")).not.toBeNull();
  }
});

test("산 재료만 고를 수 있고, 가격과 별은 ★4~5로 보인다", () => {
  const { rerender } = render(<NightScreen onStartDay={() => {}} money={50000} />);
  expect(screen.queryByRole("button", { name: /마스카포네/ })).not.toBeInTheDocument();

  rerender(<NightScreen onStartDay={() => {}} money={50000} owned={["mascarpone", "uji"]} />);
  expect(screen.getByRole("button", { name: /마스카포네/ })).toHaveTextContent("★★★★☆");
  expect(screen.getByRole("button", { name: /마스카포네/ })).toHaveTextContent("4,000원");
  expect(screen.getByRole("button", { name: /우지 말차/ })).toHaveTextContent("8,000원");
  pick(/마스카포네/);
  pick(/우지 말차/);
  pick(/금박/);
  expect(screen.getByLabelText("재료비")).toHaveTextContent("14,000원");
  // 평균 품질 ★4 → 60~90%
  expect(screen.getByText(/평균 품질/)).toHaveTextContent("60~90%");
});

test("상점에서 ★4~5 재료를 살 수 있고, 돈이 모자라면 살 수 없다", () => {
  const onBuy = vi.fn();
  render(<NightScreen onStartDay={() => {}} money={12000} onBuy={onBuy} />);
  fireEvent.click(screen.getByRole("button", { name: /상점/ }));
  expect(screen.getByRole("heading", { name: /재료 상점/ })).toBeInTheDocument();

  // ★5는 30,000원이라 못 산다. ★4는 10,000원이고 사도 1,500원 이상 남는다.
  expect(screen.getByRole("button", { name: /골든 크림 구매/ })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: /마스카포네 구매 10,000원/ }));
  expect(onBuy).toHaveBeenCalledWith(expect.objectContaining({ id: "mascarpone" }));

  fireEvent.click(screen.getByRole("button", { name: "상점 닫기" }));
  expect(screen.getByRole("button", { name: "만들기" })).toBeInTheDocument();
});

test("사고 나서 가장 싼 재료비도 못 낼 정도면 살 수 없다", () => {
  render(<NightScreen onStartDay={() => {}} money={11000} />);
  fireEvent.click(screen.getByRole("button", { name: /상점/ }));
  expect(screen.getByRole("button", { name: /마스카포네 구매/ })).toBeDisabled();
});

test("이미 산 재료는 보유 중으로 보이고 다시 살 수 없다", () => {
  render(<NightScreen onStartDay={() => {}} money={50000} owned={["mascarpone"]} />);
  fireEvent.click(screen.getByRole("button", { name: /상점/ }));
  expect(screen.getByRole("button", { name: /마스카포네 보유 중/ })).toBeDisabled();
});

test("맛을 만든 뒤에는 상점을 열 수 없다", () => {
  render(<NightScreen onStartDay={() => {}} rng={() => 0} />);
  pickBest();
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));
  expect(screen.getByRole("button", { name: /상점/ })).toBeDisabled();
});

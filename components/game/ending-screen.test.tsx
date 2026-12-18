import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { EndingScreen, judgeEnding } from "./ending-screen";

test("돈 250,000원 이상, 명성 90% 이상이어야 성공이다", () => {
  expect(judgeEnding(250000, 90)).toBe(true);
  expect(judgeEnding(199999, 95)).toBe(false);
  expect(judgeEnding(300000, 89)).toBe(false);
});

test("성공하면 축하 문구와 달성 표시를 보여 준다", () => {
  render(<EndingScreen money={250000} reputation={92} onRestart={() => {}} />);
  expect(screen.getByRole("heading", { name: /성공/ })).toBeInTheDocument();
  expect(screen.getAllByText(/달성/)).toHaveLength(2);
});

test("실패하면 어느 쪽이 모자란지 보여 주고 다시 시작할 수 있다", () => {
  const onRestart = vi.fn();
  render(<EndingScreen money={250000} reputation={80} onRestart={onRestart} />);
  expect(screen.getByRole("heading", { name: /실패/ })).toBeInTheDocument();
  expect(screen.getByText(/목표 250,000원 달성/)).toBeInTheDocument();
  expect(screen.getByText(/목표 90% 미달/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "처음부터 다시" }));
  expect(onRestart).toHaveBeenCalledTimes(1);
});

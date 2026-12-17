import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import Home from "@/app/page";

test("홈 화면은 1일차 밤의 아이스크림 만들기로 시작한다", () => {
  render(<Home />);

  expect(screen.getByRole("heading", { level: 2, name: "오늘의 아이스크림 만들기" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "만들기" })).toBeDisabled();
});

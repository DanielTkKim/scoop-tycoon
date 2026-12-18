import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { Game } from "./game";
import { MusicToggle } from "./music-toggle";

const toggle = () => screen.getByRole("button", { name: "배경음악" });

beforeEach(() => localStorage.clear());
afterEach(() => vi.useRealTimers());

test("처음에는 음악이 켜져 있고, 끄면 다음 방문에도 꺼진 채로 남는다", () => {
  const { unmount } = render(<MusicToggle track="night" />);
  expect(toggle()).toHaveAttribute("aria-pressed", "true");
  expect(toggle()).toHaveTextContent("음악 켜짐");

  fireEvent.click(toggle());
  expect(toggle()).toHaveAttribute("aria-pressed", "false");
  expect(toggle()).toHaveTextContent("음악 꺼짐");
  expect(localStorage.getItem("scoop-tycoon:music")).toBe("off");

  unmount();
  render(<MusicToggle track="night" />);
  expect(toggle()).toHaveAttribute("aria-pressed", "false");

  fireEvent.click(toggle());
  expect(toggle()).toHaveAttribute("aria-pressed", "true");
});

test("밤에는 밤 곡, 낮 영업에는 낮 곡, 결과 화면에서는 다시 밤 곡을 고른다", async () => {
  vi.useFakeTimers();
  render(<Game rng={() => 0} />);
  expect(toggle()).toHaveAttribute("data-track", "night");

  for (const name of [/우유/, /딸기잼/, /스프링클/]) {
    fireEvent.click(screen.getByRole("button", { name }));
  }
  fireEvent.click(screen.getByRole("button", { name: "만들기" }));
  fireEvent.click(screen.getByRole("button", { name: /영업 시작/ }));
  expect(toggle()).toHaveAttribute("data-track", "day");

  await act(async () => {
    vi.advanceTimersByTime(80_000);
  });
  expect(screen.getByRole("heading", { name: "오늘의 장사 결과" })).toBeInTheDocument();
  expect(toggle()).toHaveAttribute("data-track", "night");
});

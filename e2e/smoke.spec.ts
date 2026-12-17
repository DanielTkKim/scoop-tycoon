import { expect, test } from "@playwright/test";

test("홈 화면이 열리고 밤의 아이스크림 만들기가 보인다", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("스쿱 타이쿤");
  await expect(page.getByRole("heading", { level: 2 })).toContainText("오늘의 아이스크림 만들기");
});

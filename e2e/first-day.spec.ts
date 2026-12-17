import { expect, test } from "@playwright/test";

test("밤에 아이스크림을 만들고 낮에 영업해 결과 화면까지 간다", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");

  for (const name of [/바닐라빈/, /제주 말차/, /금박/]) {
    await page.getByRole("button", { name }).click();
  }
  await page.getByRole("button", { name: "만들기" }).click();
  const score = Number((await page.getByLabel("맛 점수").textContent())?.replace("%", ""));
  expect(score).toBeGreaterThanOrEqual(70);
  expect(score).toBeLessThanOrEqual(100);

  await page.getByRole("button", { name: /영업 시작/ }).click();
  await page.clock.runFor(500);
  await expect(page.getByRole("list", { name: "주문표" }).getByRole("listitem").first()).toBeVisible();

  // 아무도 받지 않고 하루를 끝낸다
  await page.clock.runFor(90_000);
  await expect(page.getByRole("heading", { name: "오늘의 장사 결과" })).toBeVisible();

  await page.getByRole("button", { name: "처음부터 다시" }).click();
  await expect(page.getByRole("button", { name: "만들기" })).toBeDisabled();
});

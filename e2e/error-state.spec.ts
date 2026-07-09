import { expect, test } from "@playwright/test";

test("shows a friendly error state for unrecognized paste input", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder(/Paste EXPLAIN/).fill("this is not a plan at all\njust some random pasted text");

  await expect(page.getByText(/Couldn.t parse this plan/)).toBeVisible();
  await expect(page.getByText("Nested Loop")).toHaveCount(0);

  await page.getByRole("button", { name: "Load example" }).first().click();
  await expect(page.getByText(/Couldn.t parse this plan/)).toHaveCount(0);
  await expect(page.locator("span.font-semibold", { hasText: "Seq Scan" })).toBeVisible();
});

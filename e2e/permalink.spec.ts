import { expect, test } from "@playwright/test";

const POSTGRES_PLAN = `Seq Scan on orders  (cost=0.00..18584.00 rows=49821 width=48) (actual time=0.012..45.678 rows=49821 loops=1)
  Filter: (customer_id = 5)
Planning Time: 0.123 ms
Execution Time: 47.891 ms
`;

test("saves a plan, shares a permalink, and reloads to the same tree", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder(/Paste EXPLAIN/).fill(POSTGRES_PLAN);
  await expect(page.getByText("Seq Scan")).toBeVisible();

  await page.getByRole("button", { name: "Share permalink" }).click();
  await expect(page).toHaveURL(/\/p\/[\w-]+$/);
  await expect(page.getByRole("heading", { name: "Shared plan" })).toBeVisible();
  await expect(page.locator("span.font-semibold", { hasText: "Seq Scan" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Shared plan" })).toBeVisible();
  await expect(page.locator("span.font-semibold", { hasText: "Seq Scan" })).toBeVisible();
  await expect(page.getByText(/est rows=49,821/)).toBeVisible();
});

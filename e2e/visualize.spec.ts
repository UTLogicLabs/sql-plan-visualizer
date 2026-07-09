import { expect, test } from "@playwright/test";

const POSTGRES_PLAN = `Nested Loop  (cost=0.85..16.92 rows=1 width=96) (actual time=0.045..12.678 rows=500 loops=1)
  ->  Seq Scan on orders  (cost=0.00..18584.00 rows=49821 width=48) (actual time=0.012..45.678 rows=49821 loops=1)
        Filter: (customer_id = 5)
  ->  Index Scan using customers_pkey on customers  (cost=0.43..0.85 rows=1 width=48) (actual time=0.005..0.006 rows=1 loops=49821)
        Index Cond: (id = orders.customer_id)
Planning Time: 0.234 ms
Execution Time: 13.012 ms
`;

test("pastes a Postgres plan, sees the tree, toggles color mode, and collapses a subtree", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder(/Paste EXPLAIN/).fill(POSTGRES_PLAN);

  await expect(page.locator("span.font-semibold", { hasText: "Nested Loop" })).toBeVisible();
  await expect(page.locator("span.font-semibold", { hasText: "Seq Scan" })).toBeVisible();

  await page.getByRole("button", { name: "Est. vs Actual" }).click();
  await expect(page.getByRole("button", { name: "Est. vs Actual" })).toHaveClass(/bg-primary/);

  const collapseButtons = page.getByRole("button", { name: "Collapse" });
  await collapseButtons.first().click();
  await expect(page.getByText(/nodes hidden/)).toBeVisible();
});

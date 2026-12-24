import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "allow" });

test("une page visitée se relit sans réseau, une autre est expliquée", async ({ page, context }) => {
  const gardee = (u: string) => page.evaluate(async (u) => !!(await (await caches.open("openbook-pages-1")).match(u, { ignoreVary: true })), u);
  await page.goto("/devops/docker");
  await expect.poll(() => gardee("/devops/docker"), { timeout: 15_000 }).toBe(true);
  await expect.poll(() => gardee("/hors-ligne"), { timeout: 15_000 }).toBe(true);
  await context.setOffline(true);

  await page.goto("/devops/docker");
  await expect(page.locator("h1")).toHaveText("Docker");
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".entete")!).position)).toBe("sticky");
  await page.goto("/soc/mitre-attack");
  await expect(page.locator("h1")).toHaveText("Lecture hors ligne");
  await page.getByRole("link", { name: "Docker", exact: true }).last().click();
  await expect(page.locator("h1")).toHaveText("Docker");
});

test("tout le site peut être gardé", async ({ page, context }) => {
  test.setTimeout(60_000);
  await page.goto("/hors-ligne");
  await page.getByRole("button", { name: "Garder tout le site" }).click();
  await expect(page.getByText("Tout le site est gardé")).toBeVisible({ timeout: 45_000 });
  await context.setOffline(true);
  await page.goto("/soc/mitre-attack");
  await expect(page.locator("h1")).toContainText("ATT&CK");
});

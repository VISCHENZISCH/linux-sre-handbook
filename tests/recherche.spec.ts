import { expect, mobile, test } from "./base";

test("Ctrl K ouvre la recherche et Entrée ouvre le résultat", async ({ page }) => {
  await page.goto("/");
  const champ = page.locator(".recherche input"), resultats = page.locator(".recherche li");
  await expect(async () => { await page.keyboard.press("Control+k"); await expect(champ).toBeVisible({ timeout: 500 }); }).toPass();
  for (const q of ["137", "deadlock", "MCP", "ssh", "kubernetes", "OWASP", "exit code 137", "mémoire", "memoire"]) {
    await champ.fill(q);
    await expect(resultats.first(), q).toBeVisible();
  }
  await champ.fill("zzzz");
  await expect(page.locator(".recherche .vide").first()).toContainText("Rien pour");
  await champ.fill("phishing");
  await expect(resultats.first()).toContainText("phishing");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/phishing/);
});

test("le champ de l'accueil se pilote au clavier", async ({ page }) => {
  await page.goto("/");
  const resultats = page.locator(".accueil .resultats li");
  await page.locator(".accueil .champ input").fill("signal");
  await expect(resultats.first()).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(resultats.nth(1)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator(".accueil .resultats")).toBeHidden();
});

test.describe("sur téléphone", () => {
  test.use(mobile);
  test("la recherche s'ouvre depuis le menu, et seulement là", async ({ page }) => {
    await page.goto("/");
    const loupe = page.getByRole("button", { name: "Rechercher", exact: true });
    await expect(page.locator(".recherche-accueil")).toBeHidden();
    await expect(loupe).toHaveCount(0);
    await page.locator(".burger").tap();
    await expect(loupe).toHaveCount(1);
    await loupe.tap();
    await expect(page.locator("#menu")).toBeHidden();
    await page.locator(".recherche input").fill("phishing");
    await page.locator(".recherche li").first().tap();
    await expect(page).toHaveURL(/phishing/);
  });
});

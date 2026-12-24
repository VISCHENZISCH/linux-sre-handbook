import { expect, mobile, pages, test } from "./base";

test("le menu Domaines mène à un domaine et se referme", async ({ page }) => {
  await page.goto("/");
  await page.locator(".deroulant summary").click();
  await page.locator(".panneau-domaines").getByText("SOC Analyst").click();
  await expect(page).toHaveURL(/\/soc$/);
  await expect(page.locator(".deroulant")).not.toHaveAttribute("open");
});

test("copier reprend la commande exacte", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/devops/kubernetes");
  await page.locator(".copier").first().click();
  await expect(page.locator(".copier").first()).toHaveAttribute("data-etat", "copie");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^kubectl get pods/);
});

test("le thème choisi est gardé", async ({ page }) => {
  await page.goto("/");
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  const avant = await theme();
  await page.locator(".theme").click();
  await expect.poll(theme).not.toBe(avant);
  const apres = await theme();
  await page.reload();
  expect(await theme()).toBe(apres);
});

test("le diagnostic explique chaque message", async ({ page }) => {
  await page.goto("/");
  const vus = new Set<string>();
  for (const b of await page.locator(".messages li button").all()) { await b.click(); vus.add((await page.locator(".sens").textContent())!); }
  expect(vus.size).toBe(await page.locator(".messages li button").count());
});

test.describe("sur téléphone", () => {
  test.use(mobile);

  test("le bouton de menu ouvre et ferme le panneau", async ({ page }) => {
    await page.goto("/");
    const menu = page.locator("#menu"), bouton = page.locator(".burger");
    await bouton.tap(); await expect(menu).toBeVisible();
    // Tout le menu tient dans l'écran, sans défiler
    expect(await menu.evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThan(2);
    await bouton.tap(); await expect(menu).toBeHidden();
    await bouton.tap(); await page.keyboard.press("Escape"); await expect(menu).toBeHidden();
    await bouton.tap(); await page.touchscreen.tap(195, 780); await expect(menu).toBeHidden();
    await expect(page.locator(".recherche")).toBeHidden();
    await bouton.tap(); await menu.getByRole("link", { name: "Jargon" }).tap();
    await expect(page).toHaveURL(/jargon/);
    await bouton.tap();
    await menu.getByText("Docker").tap();
    await expect(page).toHaveURL(/docker/);
    await expect(menu).toBeHidden();
  });

  test("l'en-tête s'efface en descendant et revient en remontant", async ({ page }) => {
    await page.goto("/devops/kubernetes", { waitUntil: "networkidle" });
    const bas = () => page.locator(".entete").evaluate((e) => e.getBoundingClientRect().bottom);
    // On descend par petits pas, comme un doigt : un seul saut passerait inaperçu si React n'est pas encore prêt
    await page.evaluate(() => scrollTo(0, 900)); await expect.poll(async () => { await page.evaluate(() => scrollBy(0, 20)); return bas(); }).toBeLessThan(3);
    await page.evaluate(() => scrollTo(0, 700)); await expect.poll(bas).toBeGreaterThan(50);
  });

  for (const largeur of [320, 390]) test(`rien ne dépasse à ${largeur} px`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: largeur, height: 700 });
    const mal: string[] = [];
    for (const u of pages) {
      await page.goto(u, { waitUntil: "domcontentloaded" });
      const trop = await page.evaluate(() => { document.querySelectorAll("details").forEach((d) => { d.open = d.closest(".prose") ? true : d.open; }); return document.documentElement.scrollWidth - innerWidth + [...document.querySelectorAll(".table")].filter((t) => t.scrollWidth > t.clientWidth + 1).length; });
      if (trop > 0) mal.push(u);
    }
    expect(mal).toEqual([]);
  });
});

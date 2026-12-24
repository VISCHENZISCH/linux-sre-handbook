import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "./base";

const racine = join(process.cwd(), "content", "fiches");
const fiches = readdirSync(racine).flatMap((d) => readdirSync(join(racine, d)).map((f) => `${d}/${f}`));

test("chaque fiche a un cas pas à pas, des erreurs fréquentes et un exercice corrigé", () => {
  const incompletes = fiches.filter((f) => {
    const t = readFileSync(join(racine, f), "utf8");
    return ![/^##+ .*, pas à pas$/m, /^## Les erreurs fréquentes$/m, /^## Exercice$/m, /<summary>Voir la correction<\/summary>/].every((r) => r.test(t));
  });
  expect(incompletes).toEqual([]);
});

test("la correction d'un exercice s'ouvre au toucher", async ({ page }) => {
  await page.goto("/systeme/signaux");
  const correction = page.locator("details", { has: page.getByText("Voir la correction") });
  await expect(correction.getByText("SIGTERM et SIGINT")).toBeHidden();
  await correction.locator("summary").click();
  await expect(correction.getByText("SIGTERM et SIGINT")).toBeVisible();
});

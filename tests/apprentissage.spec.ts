import { expect, test } from "./base";
import { questions } from "../lib/questions";

test("une fiche marquée lue l'est aussi sur le domaine et le parcours", async ({ page }) => {
  await page.goto("/devops/docker");
  const bouton = page.locator(".lire");
  await bouton.click();
  await expect(bouton).toHaveAttribute("aria-pressed", "true");
  await page.goto("/devops");
  await expect(page.locator(".carte .lue")).toHaveCount(1);
  await expect(page.locator(".mesures")).toContainText("1 lue");
  await page.goto("/parcours");
  await expect(page.locator("#devops .avancee")).toContainText("1 sur 11 fiches lues");
  await expect(page.locator(".bilan")).toContainText("1 fiche sur");
});

test("une question ratée revient le lendemain", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-03-02T09:00:00"));
  await page.goto("/questions#crashloop");
  const q = page.locator("#crashloop");
  await expect(q).toHaveAttribute("open", "");
  await q.getByRole("button", { name: "À revoir" }).click();
  await expect(q.locator(".echeance")).toHaveText("Révision demain");
  await expect(page.locator(".reviser")).toContainText("Prochaine révision demain");

  await page.clock.setFixedTime(new Date("2026-03-03T09:00:00"));
  await page.goto("/questions?revoir=1");
  await expect(page.locator(".qr")).toHaveCount(1);
  await q.locator("summary").click();
  await q.getByRole("button", { name: "Je sais" }).click();
  await expect(page.locator(".reviser")).toContainText("dans 3 jours");
  await expect(page.locator(".qr")).toHaveCount(questions.length);
});

test("la progression survit au rechargement et peut être masquée", async ({ page }) => {
  await page.goto("/questions#crashloop");
  await page.locator("#crashloop").getByRole("button", { name: "Je sais" }).click();
  await page.reload();
  await expect(page.locator(".progres span").first()).toHaveText(`1 sur ${questions.length} sues`);
  await page.getByLabel("Masquer celles que je sais").check();
  await expect(page.locator(".qr")).toHaveCount(questions.length - 1);
});

test("un stockage abîmé ne casse pas la page", async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem("questions-sues", "{"); localStorage.setItem("revision", '{"a":1}'); localStorage.setItem("fiches-lues", "7"); });
  await page.goto("/questions");
  await expect(page.locator(".qr")).toHaveCount(questions.length);
});

test("le quiz de l'accueil donne la réponse et change de domaine", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Voir la réponse" }).click();
  await expect(page.locator(".reponse")).toBeVisible();
  await page.getByLabel("Question suivante").click();
  await expect(page.locator(".reponse")).toHaveCount(0);
  await page.locator(".quiz .choix").getByText("SOC").click();
  await page.locator(".quiz").getByRole("link", { name: /questions SOC/ }).click();
  await expect(page.locator(".qr")).toHaveCount(questions.filter((q) => q.d === "soc").length);
});

test("la correction d'un exercice est repliée, puis s'ouvre", async ({ page }) => {
  await page.goto("/devops/systemd-et-paquets");
  const correction = page.locator(".prose details");
  await expect(correction.locator(".code")).toBeHidden();
  await correction.locator("summary").click();
  await expect(correction.locator(".code")).toBeVisible();
});

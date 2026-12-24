import { expect, test as base } from "@playwright/test";
import { pages, test } from "./base";

test("les en-têtes de sécurité sont là", async ({ request }) => {
  const h = (await request.get("/")).headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["permissions-policy"]).toContain("camera=()");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("chaque page n'autorise que ses propres scripts", async ({ request }) => {
  for (const u of pages) expect(await (await request.get(u)).text(), u).toMatch(/<meta http-equiv="Content-Security-Policy" content="script-src 'self' 'sha256-/);
});

base("un script injecté est bloqué", async ({ page }) => {
  await page.goto("/devops/docker");
  await page.evaluate(() => { const s = document.createElement("script"); s.textContent = "window.pirate = 1"; document.body.append(s); document.body.insertAdjacentHTML("beforeend", '<img src="data:," onerror="window.pirate = 1">'); });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as unknown as { pirate?: number }).pirate)).toBeUndefined();
});

test("security.txt est valide et n'expire pas bientôt", async ({ request }) => {
  const t = await (await request.get("/.well-known/security.txt")).text();
  expect(t).toMatch(/^Contact: https:\/\//m);
  expect(Date.parse(t.match(/^Expires: (.+)$/m)![1])).toBeGreaterThan(Date.now() + 30 * 86400000);
});

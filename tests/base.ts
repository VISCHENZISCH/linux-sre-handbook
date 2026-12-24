import { expect, test as base } from "@playwright/test";
import { domaines, fichesDe } from "../lib/domaines";

export const sections = ["/", "/questions", "/jargon", "/parcours", "/ressources", "/hors-ligne"];
export const pages = [...sections, ...domaines.flatMap((d) => [`/${d.id}`, ...fichesDe(d).map((f) => `/${d.id}/${f.slug}`)])];
export const mobile = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

// Chaque test échoue aussi sur une erreur JavaScript, un script bloqué par la CSP ou un fichier manquant.
export const test = base.extend<{ sansErreur: void }>({
  sansErreur: [async ({ page }, use) => {
    const erreurs: string[] = [];
    page.on("pageerror", (e) => erreurs.push(`page : ${e.message}`));
    page.on("console", (m) => { if (m.type() === "error") erreurs.push(`console : ${m.text()}`); });
    await use();
    expect(erreurs).toEqual([]);
  }, { auto: true }],
});
export { expect };

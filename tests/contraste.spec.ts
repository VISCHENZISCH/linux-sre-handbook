import { expect, test } from "./base";

// Tout texte visible doit avoir un contraste d'au moins 4,5 avec son fond (WCAG AA).
const faibles = () => {
  const nombres = (s: string) => s.match(/[\d.]+/g)!.map(Number);
  const clarte = (c: number[]) => { const [r, v, b] = c.map((x) => (x / 255 <= 0.03928 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * v + 0.0722 * b; };
  const mal = new Set<string>(), textes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (textes.nextNode()) {
    const t = textes.currentNode as Text, e = t.parentElement!;
    if (!t.data.trim() || !e.offsetHeight || e.closest("script, [aria-hidden=true]")) continue;
    let f: HTMLElement | null = e;
    while (f && nombres(getComputedStyle(f).backgroundColor)[3] === 0) f = f.parentElement;
    const a = clarte(nombres(getComputedStyle(e).color)), b = clarte(f ? nombres(getComputedStyle(f).backgroundColor) : [255, 255, 255]);
    if ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 4.5) mal.add(`${e.className || e.tagName} : ${t.data.trim().slice(0, 30)}`);
  }
  return [...mal];
};
for (const [ecran, width] of [["ordinateur", 1360], ["téléphone", 390]] as const) for (const theme of ["light", "dark"] as const) test(`contraste suffisant sur ${ecran}, thème ${theme}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await page.addInitScript(() => { localStorage.setItem("fiches-lues", '["devops/docker"]'); localStorage.setItem("questions-sues", '["zombie"]'); localStorage.setItem("revision", '{"probes":{"e":0,"j":1}}'); });
  for (const u of ["/", "/devops", "/devops/docker", "/devops/systemd-et-paquets", "/systeme/signaux", "/questions", "/jargon", "/parcours", "/ressources", "/hors-ligne"]) {
    await page.goto(u);
    await page.evaluate(() => document.querySelectorAll<HTMLDetailsElement>(".prose details, #zombie, #probes").forEach((d) => { d.open = true; }));
    expect(await page.evaluate(faibles), u).toEqual([]);
  }
});

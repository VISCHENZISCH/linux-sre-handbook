import { expect, pages, test } from "./base";

test("chaque lien interne et chaque ancre existent", async ({ request }) => {
  const ids = new Map<string, Set<string>>(), liens: [string, string][] = [], file = [...pages];
  const lire = async (u: string) => {
    ids.set(u, new Set());
    const r = await request.get(u);
    expect(r.status(), u).toBe(200);
    const html = await r.text();
    ids.set(u, new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])));
    for (const [, l] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) if (!/^https?:/.test(l)) liens.push([u, l.startsWith("#") ? u + l : l]);
  };
  while (file.length) {
    await Promise.all(file.splice(0, 8).map(lire));
    for (const [, l] of liens) { const p = l.split(/[?#]/)[0]; if (!ids.has(p) && !file.includes(p)) file.push(p); }
  }
  for (const e of await (await request.get("/recherche.json")).json()) liens.push(["recherche", e.u]);
  const morts = liens.filter(([, l]) => { const [p, ancre] = l.split("#"), connu = ids.get(p.split("?")[0]); return !connu || (ancre && !connu.has(decodeURIComponent(ancre))); });
  expect([...new Set(morts.map((m) => m.join(" → ")))]).toEqual([]);
});

test("les anciennes adresses .html redirigent", async ({ request }) => {
  for (const [ancienne, nouvelle] of [["admin", "/devops/durcir-un-serveur"], ["reference", "/questions"], ["index", "/"]]) {
    const r = await request.get(`/${ancienne}.html`);
    expect([r.status(), new URL(r.url()).pathname]).toEqual([200, nouvelle]);
  }
});

test("le plan du site liste toutes les pages publiques", async ({ request }) => {
  const plan = await (await request.get("/sitemap.xml")).text();
  const urls = [...plan.matchAll(/<loc>https:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
  expect(urls.sort()).toEqual(pages.filter((p) => p !== "/hors-ligne").sort());
  expect(await (await request.get("/robots.txt")).text()).toContain("/sitemap.xml");
});

test("chaque page a son titre, son adresse officielle et son aperçu", async ({ request }) => {
  const titres = new Set<string>();
  for (const u of pages.filter((p) => p !== "/hors-ligne")) {
    const html = await (await request.get(u)).text(), lire = (r: RegExp) => html.match(r)?.[1] ?? "";
    titres.add(lire(/<title>([^<]+)/));
    expect(new URL(lire(/rel="canonical" href="([^"]+)/)).pathname, u).toBe(u);
    const image = await request.get(new URL(lire(/property="og:image" content="([^"]+)/)).pathname);
    expect(image.headers()["content-type"], u).toBe("image/png");
    expect(lire(/name="twitter:card" content="([^"]+)/), u).toBe("summary_large_image");
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) expect(JSON.parse(json)["@context"]).toBe("https://schema.org");
  }
  expect(titres.size).toBe(pages.length - 1);
});

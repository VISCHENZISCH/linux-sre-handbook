// Lecture hors ligne. Une page visitée reste lisible sans réseau ; en ligne, c'est toujours la version récente qui s'affiche.
const PAGES = "openbook-pages-1", FICHIERS = "openbook-fichiers-1", MAX = 400;
const DEPART = ["/", "/hors-ligne", "/questions", "/jargon", "/parcours", "/ressources"];
const LIBRE = { ignoreVary: true };

async function garderFichier(boite, url) {
  if (await boite.match(url, LIBRE)) return;
  const r = await fetch(url);
  if (r.ok) await boite.put(url, r);
}
// Une page n'est utile hors ligne qu'avec ses styles, ses scripts et ses logos
async function garderPage(chemin) {
  const r = await fetch(chemin, { cache: "no-cache" });
  if (!r.ok || r.redirected || !(r.headers.get("content-type") ?? "").includes("text/html")) return;
  const html = await r.clone().text(), boite = await caches.open(FICHIERS);
  const liens = new Set(html.match(/\/(?:_next\/static|logos)\/[^"'\\\s?)]+/g) ?? []);
  await Promise.allSettled([...liens].map((l) => garderFichier(boite, l)));
  await (await caches.open(PAGES)).put(chemin, r);
}
async function alleger() {
  const boite = await caches.open(FICHIERS), cles = await boite.keys();
  await Promise.all(cles.slice(0, Math.max(0, cles.length - MAX)).map((c) => boite.delete(c)));
}

addEventListener("install", (e) => { skipWaiting(); e.waitUntil(Promise.allSettled([...DEPART.map(garderPage), caches.open(PAGES).then((c) => c.add("/recherche.json"))])); });
addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith("openbook-") && n !== PAGES && n !== FICHIERS) await caches.delete(n);
  await alleger();
  await clients.claim();
})()));

addEventListener("message", (e) => {
  if (!Array.isArray(e.data?.garder)) return;
  e.waitUntil((async () => {
    let n = 0;
    const file = e.data.garder.filter((p) => typeof p === "string" && p.startsWith("/") && !p.startsWith("//"));
    const suivant = async () => { while (file.length) { await garderPage(file.shift()).catch(() => {}); e.ports[0]?.postMessage(++n); } };
    await Promise.all([suivant(), suivant(), suivant(), suivant()]);
  })());
});

async function reseauDabord(req, boite, chemin) {
  try {
    const r = await fetch(req);
    if (r.ok && !r.redirected) { const copie = r.clone(); caches.open(boite).then((c) => c.put(chemin, copie)); }
    return r;
  } catch {
    return (await caches.match(chemin, LIBRE)) ?? (req.mode === "navigate" ? Response.redirect("/hors-ligne") : Response.error());
  }
}
async function cacheDabord(req) {
  const connu = await caches.match(req, LIBRE);
  if (connu) return connu;
  const r = await fetch(req);
  if (r.status === 200) { const copie = r.clone(); caches.open(FICHIERS).then((c) => c.put(req, copie)); }
  return r;
}

addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (e.request.mode === "navigate" || u.pathname === "/recherche.json") e.respondWith(reseauDabord(e.request, PAGES, u.pathname));
  else if (/^\/(_next\/static|logos|photos)\//.test(u.pathname)) e.respondWith(cacheDabord(e.request));
});

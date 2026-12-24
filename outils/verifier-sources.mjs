// Ouvre chaque lien externe du site. Échoue si une page a disparu.
// Certains sites refusent les robots (403, 429…) : ils sont listés, sans faire échouer la vérification.
import { readFileSync } from "node:fs";

const lire = (f) => JSON.parse(readFileSync(f, "utf8"));
const liens = [...new Set([...Object.values(lire("lib/sources.json")).map((s) => s.url), ...lire("lib/ressources.json").flatMap((r) => r.liens.map((l) => l.url))])];
const essayer = async (url) => {
  try {
    const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; link-check)", Accept: "text/html,*/*" }, signal: AbortSignal.timeout(20000) });
    await r.body?.cancel();
    return r.status;
  } catch (e) { return e.cause?.code ?? e.name; }
};
const morts = [], flous = [], file = [...liens];
await Promise.all(Array.from({ length: 12 }, async () => {
  while (file.length) {
    const url = file.shift();
    let s = await essayer(url);
    if (s !== 200) { await new Promise((f) => setTimeout(f, 3000)); s = await essayer(url); }
    if ([404, 410, "ENOTFOUND"].includes(s)) morts.push(`${s}  ${url}`);
    else if (typeof s !== "number" || s >= 400) flous.push(`${s}  ${url}`);
  }
}));
console.log(`${liens.length} liens vérifiés, ${morts.length} morts, ${flous.length} à ouvrir à la main`);
if (flous.length) console.log("\nÀ ouvrir à la main :\n" + flous.join("\n"));
if (morts.length) { console.error("\nMorts :\n" + morts.join("\n")); process.exit(1); }

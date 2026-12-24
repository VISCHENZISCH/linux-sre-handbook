// Après « next build » : autorise les scripts écrits dans chaque page par leur empreinte, et refuse tous les autres.
// L'en-tête CSP de next.config.ts couvre le reste (styles, images, connexions). Le navigateur applique les deux.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dossier = ".next/server/app";
const pages = readdirSync(dossier, { recursive: true }).filter((f) => f.endsWith(".html"));
let nb = 0;
for (const f of pages) {
  const chemin = join(dossier, f), html = readFileSync(chemin, "utf8").replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, "");
  const empreintes = new Set();
  for (const [, attributs, code] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=|application\/ld\+json/.test(attributs)) continue;
    empreintes.add(`'sha256-${createHash("sha256").update(code).digest("base64")}'`);
  }
  const regle = `<meta http-equiv="Content-Security-Policy" content="script-src 'self' ${[...empreintes].join(" ")}">`;
  const pose = html.replace(/<meta charSet="utf-8"\s*\/?>/i, (m) => m + regle);
  if (pose === html) throw new Error(`Balise charset introuvable dans ${f}`);
  writeFileSync(chemin, pose);
  nb++;
}
if (!nb) throw new Error("Aucune page trouvée : la CSP n'a pas été posée");
console.log(`CSP : ${nb} pages`);

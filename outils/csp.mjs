// Après « next build » : autorise les scripts écrits dans chaque page par leur empreinte, et refuse tous les autres.
// L'en-tête CSP de next.config.ts couvre le reste (styles, images, connexions). Le navigateur applique les deux.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// « next start » lit .next/server. Sur Vercel, l'adaptateur publie .next/output et range les pages autrement dans .next/server.
const lister = (d) => existsSync(d) ? readdirSync(d, { recursive: true }).filter((f) => f.endsWith(".html")).map((f) => join(d, f)) : [];
const publie = lister(".next/output");
if (existsSync(".next/output") && !publie.length) throw new Error("Aucune page dans .next/output : Vercel publierait un site sans CSP");
let nb = 0;
for (const chemin of [...lister(".next/server"), ...publie]) {
  const html = readFileSync(chemin, "utf8").replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, "");
  const empreintes = new Set();
  for (const [, attributs, code] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=|application\/ld\+json/.test(attributs)) continue;
    empreintes.add(`'sha256-${createHash("sha256").update(code).digest("base64")}'`);
  }
  const regle = `<meta http-equiv="Content-Security-Policy" content="script-src 'self' ${[...empreintes].join(" ")}">`;
  if (!empreintes.size && !/<script/.test(html)) continue; // page d'erreur de secours, sans script
  const pose = html.replace(/<meta charSet="utf-8"\s*\/?>/i, (m) => m + regle);
  if (pose === html) throw new Error(`Balise charset introuvable dans ${chemin}`);
  writeFileSync(chemin, pose);
  nb++;
}
if (!nb) throw new Error("Aucune page trouvée : la CSP n'a pas été posée");
console.log(`CSP : ${nb} pages`);

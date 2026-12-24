import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Marked } from "marked";
import { blocDeCode, colorer } from "./code";
import { ancre } from "./jargon";

const lecteur = (systeme: boolean) => new Marked({ renderer: { code: ({ text, lang }) => blocDeCode(text, lang || "text", systeme) } });
const lecteurs = { autre: lecteur(false), systeme: lecteur(true) };

// Espaces insécables avant la ponctuation française, sauf dans le code
const typographie = (html: string) =>
  html.split(/(<figure class="code[^>]*>[\s\S]*?<\/figure>|<code>.*?<\/code>|<[^>]+>)/).map((p) =>
    p.startsWith("<") ? p : p.replace(/ (?=[?!:;»%](?![\w&]))/g, "\u00a0").replace(/« /g, "«\u00a0")).join("");

export const markdown = (md: string, domaine = "") => typographie(lecteurs[domaine === "systeme" ? "systeme" : "autre"].parse(md, { async: false }) as string);

// À partir de trois colonnes, le tableau devient une suite de blocs sur téléphone : chaque case porte alors le nom de sa colonne.
// Les rôles gardent la structure du tableau pour les lecteurs d'écran, que display: block efface.
function tableau(html: string) {
  const noms = [...html.matchAll(/<th[^>]*>(.*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").replace(/"/g, "&quot;"));
  if (noms.length < 3) return `<div class="table">${html}</div>`;
  const corps = html
    .replace("<table>", '<table role="table">').replace(/<(thead|tbody)>/g, '<$1 role="rowgroup">').replace(/<th(?=[ >])/g, '<th role="columnheader"')
    .replace(/<tr>([\s\S]*?)<\/tr>/g, (_, ligne: string) => {
      let i = 0;
      return `<tr role="row">${ligne.replace(/<td([^>]*)>(.*?)<\/td>/g, (_t, a: string, c: string) => `<td role="cell"${/^\d+$/.test(c) ? ' class="rang"' : ""} data-nom="${noms[i++]}"${a}><span>${c}</span></td>`)}</tr>`;
    });
  return `<div class="table large">${corps}</div>`;
}

export function lireFiche(domaine: string, slug: string) {
  const brut = markdown(readFileSync(join(process.cwd(), "content", "fiches", domaine, `${slug}.md`), "utf8"), domaine);
  const sommaire: { id: string; titre: string }[] = [];
  const html = brut
    .replace(/<h2(?: id="[^"]*")?>(.*?)<\/h2>/g, (_, t: string) => {
      const titre = t.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
      const id = ancre(titre);
      sommaire.push({ id, titre });
      return `<h2 id="${id}">${t}</h2>`;
    })
    .replace(/<table>[\s\S]*?<\/table>/g, tableau);
  const minutes = Math.max(2, Math.round(html.replace(/<[^>]+>/g, " ").split(/\s+/).length / 180));
  return { html, sommaire, minutes };
}

// Un bloc de code d'une fiche, retrouvé par son nom de fichier
export function lireConfig(fiche: string, nom: string) {
  const md = readFileSync(join(process.cwd(), "content", "fiches", `${fiche}.md`), "utf8");
  const bloc = [...md.matchAll(/^```(\w+) (\S+)\n([\s\S]*?)\n```/gm)].find((b) => b[2] === nom);
  if (!bloc) throw new Error(`Bloc ${nom} introuvable dans ${fiche}`);
  return colorer(bloc[3], bloc[1]);
}

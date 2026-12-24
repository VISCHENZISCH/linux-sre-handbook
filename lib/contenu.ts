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
    .replace(/<table/g, '<div class="table"><table').replace(/<\/table>/g, "</table></div>");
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

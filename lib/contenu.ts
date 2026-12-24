import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";
import { ancre } from "./jargon";

const commentaires = (html: string) =>
  html.replace(/<pre><code class="language-(\w+)">([\s\S]*?)<\/code><\/pre>/g, (_, lang, code) => {
    const motif = lang === "c" ? /(^|\s)(\/\/.*)$/gm : /(^|\s)(#(?!include|define).*)$/gm;
    return `<pre data-lang="${lang}"><code>${lang === "text" ? code : code.replace(motif, '$1<span class="c-comment">$2</span>')}</code></pre>`;
  });

// Espaces insécables avant la ponctuation française, sauf dans le code
const typographie = (html: string) =>
  html.split(/(<pre[\s\S]*?<\/pre>|<code>.*?<\/code>|<[^>]+>)/).map((p) =>
    p.startsWith("<") ? p : p.replace(/ (?=[?!:;»%](?![\w&]))/g, "\u00a0").replace(/« /g, "«\u00a0")).join("");

export const markdown = (md: string) => typographie(commentaires(marked.parse(md, { async: false })));

export function lireFiche(domaine: string, slug: string) {
  const brut = markdown(readFileSync(join(process.cwd(), "content", "fiches", domaine, `${slug}.md`), "utf8"));
  const sommaire: { id: string; titre: string }[] = [];
  const html = brut
    .replace(/<h2(?: id="[^"]*")?>(.*?)<\/h2>/g, (_, t: string) => {
      const titre = t.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
      const id = ancre(titre);
      sommaire.push({ id, titre });
      return `<h2 id="${id}">${t}</h2>`;
    })
    .replace(/<table/g, '<div class="table"><table').replace(/<\/table>/g, "</table></div>")
    .replace(/<pre/g, '<pre tabindex="0"');
  const minutes = Math.max(2, Math.round(html.replace(/<[^>]+>/g, " ").split(/\s+/).length / 180));
  return { html, sommaire, minutes };
}

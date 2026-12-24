import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";
import { ancre } from "./jargon";

const commentaires = (html: string) =>
  html.replace(/<pre><code class="language-(\w+)">([\s\S]*?)<\/code><\/pre>/g, (_, lang, code) => {
    const motif = lang === "c" ? /(^|\s)(\/\/.*)$/gm : /(^|\s)(#(?!include|define).*)$/gm;
    return `<pre data-lang="${lang}"><code>${lang === "text" ? code : code.replace(motif, '$1<span class="c-comment">$2</span>')}</code></pre>`;
  });

export const markdown = (md: string) => commentaires(marked.parse(md, { async: false }));

export function lireFiche(domaine: string, slug: string) {
  const base = join(process.cwd(), "content", "fiches", domaine, slug);
  const brut = existsSync(`${base}.md`) ? markdown(readFileSync(`${base}.md`, "utf8")) : readFileSync(`${base}.html`, "utf8");
  const sommaire: { id: string; titre: string }[] = [];
  let html = brut
    .replace(/<h2(?: id="[^"]*")?>(.*?)<\/h2>/g, (_, t: string) => {
      const titre = t.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
      const id = ancre(titre);
      sommaire.push({ id, titre });
      return `<h2 id="${id}">${t}</h2>`;
    })
    .replace(/<table/g, '<div class="table"><table').replace(/<\/table>/g, "</table></div>")
    .replace(/<pre/g, '<pre tabindex="0"');
  // Une seule grande partie : le sommaire descend aux sous-titres
  if (sommaire.length === 1) {
    html = html.replace(/<h([34])>(.*?)<\/h\1>/g, (_, n, t: string) => {
      const titre = t.replace(/<span.*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
      const id = ancre(titre);
      sommaire.push({ id, titre });
      return `<h${n} id="${id}">${t}</h${n}>`;
    });
  }
  const minutes = Math.max(2, Math.round(html.replace(/<[^>]+>/g, " ").split(/\s+/).length / 180));
  return { html, sommaire, minutes };
}

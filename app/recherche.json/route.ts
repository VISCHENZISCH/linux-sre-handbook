import { domaines, fichesDe, nomCourt } from "@/lib/domaines";
import { questions } from "@/lib/questions";
import { ancre, jargon, themes } from "@/lib/jargon";
import ressources from "@/lib/ressources.json";

export const dynamic = "force-static";
export type Entree = { t: string; s: string; k: "Fiche" | "Question" | "Jargon" | "Ressource"; u: string; m?: string };

export function GET() {
  const index: Entree[] = [
    ...domaines.flatMap((d) => fichesDe(d).map((f) => ({ t: f.titre, s: f.resume, k: "Fiche" as const, u: `/${d.id}/${f.slug}`, m: `${d.nom} ${f.mots ?? ""}` }))),
    ...jargon.map((j) => ({ t: j.t, s: j.d, k: "Jargon" as const, u: `/jargon#${ancre(j.t)}`, m: themes[j.c] })),
    ...questions.map((q) => ({ t: q.q.replace(/`/g, ""), s: nomCourt[q.d], k: "Question" as const, u: `/questions#${q.id}`, m: q.r })),
    ...ressources.flatMap((r) => r.liens.map((l) => ({ t: l.titre, s: l.desc, k: "Ressource" as const, u: `/ressources#${r.id}`, m: r.titre }))),
  ];
  return Response.json(index);
}

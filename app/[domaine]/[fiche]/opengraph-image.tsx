import { apercu, taille } from "@/lib/apercu";
import { domaines, fichesDe, getDomaine } from "@/lib/domaines";
import { logoDomaine, logosFiche } from "@/lib/logos";

export const size = taille, contentType = "image/png", alt = "Fiche OpenBook";
export const dynamicParams = false;
export const generateStaticParams = () => domaines.flatMap((d) => fichesDe(d).map((f) => ({ domaine: d.id, fiche: f.slug })));
export default async function Image({ params }: { params: Promise<{ domaine: string; fiche: string }> }) {
  const p = await params, d = getDomaine(p.domaine)!, f = fichesDe(d).find((x) => x.slug === p.fiche)!;
  return apercu(f.titre, f.resume, logosFiche(f.slug)[0] ?? logoDomaine[d.id]);
}

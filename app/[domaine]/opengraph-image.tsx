import { apercu, taille } from "@/lib/apercu";
import { domaines, getDomaine } from "@/lib/domaines";
import { logoDomaine } from "@/lib/logos";

export const size = taille, contentType = "image/png", alt = "Domaine OpenBook";
export const dynamicParams = false;
export const generateStaticParams = () => domaines.map((d) => ({ domaine: d.id }));
export default async function Image({ params }: { params: Promise<{ domaine: string }> }) {
  const d = getDomaine((await params).domaine)!;
  return apercu(d.nom, d.intro, logoDomaine[d.id]);
}

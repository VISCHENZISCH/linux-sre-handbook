import devops from "@/app/illustrations/devops.webp";
import devsecops from "@/app/illustrations/devsecops.webp";
import soc from "@/app/illustrations/soc.webp";
import systeme from "@/app/illustrations/systeme.webp";
import type { DomaineId } from "@/lib/domaines";

const images = { devops, devsecops, soc, systeme };

// Image d'un domaine. Le titre voisin porte le sens, d'où le alt vide.
export function Illustration({ id }: { id: DomaineId }) {
  const { src, width, height } = images[id];
  return <span className={`illustration ${id}`}><img alt="" src={src} width={width} height={height} decoding="async" /></span>;
}

import marque from "@/lib/marque.json";

// Le symbole (deux livres debout, vus en volume), puis le nom en Aladin (Sudtipos, licence OFL), converti en tracés.
// lib/marque.json est la seule source du dessin.
const place = "translate(-86.6 -99.6) scale(0.4535)";

export const Logo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 -38 810 210" role="img" aria-label="OpenBook" fill="currentColor">
    <path className="logo-vert" transform={place} d={marque.symbole} />
    <g transform="translate(191 0)">
      <path d={marque.open} />
      <path className="logo-vert" d={marque.book} />
    </g>
  </svg>
);

// Le même dessin en texte, pour les images de partage
export const svgLogo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -38 810 210"><path fill="${marque.vert}" transform="${place}" d="${marque.symbole}"/><g transform="translate(191 0)"><path fill="#151515" d="${marque.open}"/><path fill="${marque.vert}" d="${marque.book}"/></g></svg>`;

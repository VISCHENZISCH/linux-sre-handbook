export type Sujet = "port" | "coffre" | "phare" | "puce" | "livre";
const hauteur: Record<Sujet, number> = { port: 1200, coffre: 1200, phare: 1200, puce: 1200, livre: 1280 };
const largeurs = [640, 1280, 1920];

// Image d'ambiance, déjà déclinée en trois largeurs. Le texte voisin porte le sens, d'où le alt vide.
export function Photo({ nom, sizes, priorite }: { nom: Sujet; sizes: string; priorite?: boolean }) {
  return (
    <span className="photo">
      <img alt="" width={1920} height={hauteur[nom]} sizes={sizes} loading={priorite ? "eager" : "lazy"} fetchPriority={priorite ? "high" : "auto"} decoding="async"
        src={`/photos/${nom}-1280.webp`} srcSet={largeurs.map((l) => `/photos/${nom}-${l}.webp ${l}w`).join(", ")} />
    </span>
  );
}

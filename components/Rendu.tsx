export type Objet = "boucle" | "cadenas" | "radar" | "puce" | "livre";
const hauteur: Record<Objet, number> = { boucle: 2259, cadenas: 3339, radar: 3339, puce: 3339, livre: 2560 };
const largeurs = [640, 1280, 2200, 3840];

// Un rendu 3D par thème, déjà redimensionné. Le CSS masque l'autre thème, que le navigateur ne charge donc pas.
export function Rendu({ nom, sizes, className = "" }: { nom: Objet; sizes: string; className?: string }) {
  return (
    <span className={`rendu ${className}`} aria-hidden="true">
      {(["clair", "sombre"] as const).map((t) => (
        <img key={t} className={t} loading="lazy" decoding="async" alt="" width={3840} height={hauteur[nom]} sizes={sizes}
          src={`/rendus/${nom}-${t}-1280.webp`} srcSet={largeurs.map((l) => `/rendus/${nom}-${t}-${l}.webp ${l}w`).join(", ")} />
      ))}
    </span>
  );
}

import { nomsLogos, type Logo } from "@/lib/logos";

// « seul » : le logo n'a pas de texte à côté, son nom est donc lu par les lecteurs d'écran.
export const LogoTech = ({ nom, seul, petit }: { nom: Logo; seul?: boolean; petit?: boolean }) => (
  <span className={petit ? "tech petit" : "tech"} title={seul ? nomsLogos[nom] : undefined}><img src={`/logos/${nom}.svg`} alt={seul ? nomsLogos[nom] : ""} width={24} height={24} decoding="async" /></span>
);

export const LogosTech = ({ noms }: { noms: Logo[] }) => (
  <span className="techs">
    {noms.length ? noms.map((n) => <LogoTech key={n} nom={n} seul />)
      : <span className="tech"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg></span>}
  </span>
);

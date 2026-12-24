import Link from "next/link";
import { domaines } from "@/lib/domaines";
import { LogoBook, LogoOpen } from "./Logo";
import { Rendu } from "./Rendu";

export function Footer() {
  return (
    <footer className="pied">
      <div className="cadre pied-grille">
        <p>Un carnet de terrain, en français simple, pour ceux qui font tourner les machines et ceux qui les défendent.</p>
        <nav aria-label="Domaines"><h2>Apprendre</h2>{domaines.map((d) => <Link key={d.id} href={`/${d.id}`}>{d.nom}</Link>)}</nav>
        <nav aria-label="S'entraîner"><h2>S'entraîner</h2><Link href="/questions">Questions d'entretien</Link><Link href="/parcours">Parcours</Link></nav>
        <nav aria-label="Vérifier"><h2>Vérifier</h2><Link href="/jargon">Jargon</Link><Link href="/ressources">Sources et ressources</Link></nav>
      </div>
      <div className="cadre enseigne" aria-hidden="true"><LogoOpen /><Rendu nom="livre" sizes="(max-width: 700px) 40vw, 30vw" /><LogoBook /></div>
    </footer>
  );
}

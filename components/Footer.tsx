import Link from "next/link";
import { domaines } from "@/lib/domaines";
import { Logo } from "./Logo";
import { Reseaux } from "./Reseaux";
import { BoutonTheme } from "./Theme";

export function Footer() {
  return (
    <footer className="pied">
      <div className="cadre pied-grille">
        <div><Logo className="logo" /><p>Fiches, questions d'entretien et jargon pour ceux qui font tourner les machines et ceux qui les défendent.</p><Reseaux /><BoutonTheme /></div>
        <nav aria-label="Domaines"><h2>Domaines</h2>{domaines.map((d) => <Link key={d.id} href={`/${d.id}`}>{d.nom}</Link>)}</nav>
        <nav aria-label="S'entraîner"><h2>S'entraîner</h2><Link href="/questions">Questions d'entretien</Link><Link href="/parcours">Parcours</Link></nav>
        <nav aria-label="Vérifier"><h2>Vérifier</h2><Link href="/jargon">Jargon</Link><Link href="/ressources">Sources et ressources</Link><Link href="/hors-ligne">Lecture hors ligne</Link></nav>
      </div>
    </footer>
  );
}

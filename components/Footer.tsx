import Link from "next/link";
import { domaines } from "@/lib/domaines";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="pied">
      <div className="cadre pied-grille">
        <div><Logo className="logo" /><p>Un livre ouvert sur les métiers qui font tourner les machines.</p></div>
        <nav aria-label="Domaines"><h2>Domaines</h2>{domaines.map((d) => <Link key={d.id} href={`/${d.id}`}>{d.nom}</Link>)}</nav>
        <nav aria-label="Réviser"><h2>Réviser</h2><Link href="/questions">Questions</Link><Link href="/jargon">Jargon</Link><Link href="/parcours">Parcours</Link><Link href="/ressources">Ressources</Link></nav>
      </div>
    </footer>
  );
}

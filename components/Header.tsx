"use client";
import { Loupe } from "./ChampFiltre";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { domaines } from "@/lib/domaines";
import { Logo } from "./Logo";
import { MenuDomaines } from "./MenuDomaines";
import { BoutonRecherche, Recherche } from "./Recherche";

const liens = [["/questions", "Questions"], ["/jargon", "Jargon"], ["/parcours", "Parcours"], ["/ressources", "Ressources"]];

export function Header() {
  const chemin = usePathname();
  const [menu, setMenu] = useState(false);
  const deroulant = useRef<HTMLDetailsElement>(null);
  const fermer = () => { setMenu(false); if (deroulant.current) deroulant.current.open = false; };
  // Sur mobile, le menu déplie tout d'un coup sous l'en-tête : domaines, technologies et pages.
  const basculer = () => {
    if (menu) return fermer();
    if (deroulant.current) deroulant.current.open = true;
    setMenu(true);
  };
  // On ferme en changeant de page, pas au chargement : le menu a pu être ouvert avant que React soit prêt
  const cheminAvant = useRef(chemin);
  useEffect(() => { if (cheminAvant.current !== chemin) { cheminAvant.current = chemin; fermer(); } }, [chemin]);
  // Sur mobile, l'en-tête s'efface quand on descend et revient dès qu'on remonte (voir --haut dans le CSS).
  useEffect(() => {
    let avant = scrollY;
    const suivre = () => {
      const y = scrollY;
      if (Math.abs(y - avant) < 8) return;
      document.documentElement.toggleAttribute("data-descend", y > avant && y > 90);
      avant = y;
    };
    addEventListener("scroll", suivre, { passive: true });
    return () => { removeEventListener("scroll", suivre); document.documentElement.removeAttribute("data-descend"); };
  }, []);
  useEffect(() => {
    const touche = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    const clic = (e: MouseEvent) => { const c = e.target as Element; if (deroulant.current && !deroulant.current.contains(c) && !c.closest(".burger")) fermer(); };
    addEventListener("keydown", touche);
    addEventListener("click", clic);
    return () => { removeEventListener("keydown", touche); removeEventListener("click", clic); };
  }, []);
  const ici = (u: string) => chemin === u || chemin.startsWith(u + "/");
  return (
    <header className="entete">
      <div className="cadre entete-ligne">
        <Link href="/" aria-label="OpenBook, accueil"><Logo className="logo" /></Link>
        <nav id="menu" className={menu ? "nav ouvert" : "nav"} aria-label="Navigation principale">
          <details ref={deroulant} className="deroulant">
            <summary className={domaines.some((d) => ici(`/${d.id}`)) ? "actif" : ""}>Domaines<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" /></svg></summary>
            <MenuDomaines ici={ici} />
          </details>
          {liens.map(([u, t]) => <Link key={u} href={u} aria-current={ici(u) ? "page" : undefined}>{t}</Link>)}
          {/* Sur mobile, la seule entrée vers la recherche : elle ferme le menu et ouvre la fenêtre */}
          <span className="menu-recherche" onClick={fermer}><BoutonRecherche><Loupe />Rechercher</BoutonRecherche></span>
        </nav>
        <div className="outils">
          <BoutonRecherche className="bouton petit loupe" label="Rechercher">Rechercher</BoutonRecherche>
          <button type="button" className="icone burger" aria-label={menu ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={menu} aria-controls="menu" onClick={basculer}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={menu ? "M7 7l10 10M17 7 7 17" : "M5.6 7.2h0M10.2 7.2h8.4M5.6 12h0M10.2 12h8.4M5.6 16.8h0M10.2 16.8h8.4"} /></svg>
          </button>
        </div>
      </div>
      <Recherche />
    </header>
  );
}

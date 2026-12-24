"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { domaines } from "@/lib/domaines";
import { BarreMobile } from "./BarreMobile";
import { Logo } from "./Logo";
import { MenuDomaines } from "./MenuDomaines";
import { BoutonRecherche, Recherche } from "./Recherche";

const liens = [["/questions", "Questions"], ["/jargon", "Jargon"], ["/parcours", "Parcours"], ["/ressources", "Ressources"]];

export function Header() {
  const chemin = usePathname();
  const [menu, setMenu] = useState(false);
  const deroulant = useRef<HTMLDetailsElement>(null);
  const fermer = () => { setMenu(false); if (deroulant.current) deroulant.current.open = false; };
  // Au doigt, « Domaines » ouvre le panneau en plein écran, entre l'en-tête et la barre du bas.
  const basculer = () => {
    if (menu) return fermer();
    if (deroulant.current) deroulant.current.open = true;
    setMenu(true);
  };
  useEffect(fermer, [chemin]);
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
    const clic = (e: MouseEvent) => { const c = e.target as Element; if (deroulant.current && !deroulant.current.contains(c) && !c.closest(".barre")) fermer(); };
    addEventListener("keydown", touche);
    addEventListener("click", clic);
    return () => { removeEventListener("keydown", touche); removeEventListener("click", clic); };
  }, []);
  const ici = (u: string) => chemin === u || chemin.startsWith(u + "/");
  return (
    <>
    <header className="entete">
      <div className="cadre entete-ligne">
        <Link href="/" aria-label="OpenBook, accueil"><Logo className="logo" /></Link>
        <nav id="menu" className={menu ? "nav ouvert" : "nav"} aria-label="Navigation principale">
          <details ref={deroulant} className="deroulant">
            <summary className={domaines.some((d) => ici(`/${d.id}`)) ? "actif" : ""}>Domaines<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" /></svg></summary>
            <MenuDomaines ici={ici} />
          </details>
          {liens.map(([u, t]) => <Link key={u} href={u} aria-current={ici(u) ? "page" : undefined}>{t}</Link>)}
        </nav>
        <div className="outils">
          <BoutonRecherche className="bouton petit loupe" label="Rechercher"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg><span>Rechercher</span></BoutonRecherche>
        </div>
      </div>
      <Recherche />
    </header>
    <BarreMobile chemin={chemin} ici={ici} menu={menu} dansDomaine={ici("/ressources") || domaines.some((d) => ici(`/${d.id}`))} onDomaines={basculer} onLien={fermer} />
    </>
  );
}

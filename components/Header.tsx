"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { domaines } from "@/lib/domaines";
import { Logo } from "./Logo";
import { BoutonRecherche, Recherche } from "./Recherche";

const liens = [["/questions", "Questions"], ["/jargon", "Jargon"], ["/parcours", "Parcours"], ["/ressources", "Ressources"]];

export function Header() {
  const chemin = usePathname();
  const [menu, setMenu] = useState(false);
  const deroulant = useRef<HTMLDetailsElement>(null);
  const fermer = () => { setMenu(false); if (deroulant.current) deroulant.current.open = false; };
  useEffect(fermer, [chemin]);
  useEffect(() => {
    const touche = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    const clic = (e: MouseEvent) => { if (deroulant.current && !deroulant.current.contains(e.target as Node)) deroulant.current.open = false; };
    addEventListener("keydown", touche);
    addEventListener("click", clic);
    return () => { removeEventListener("keydown", touche); removeEventListener("click", clic); };
  }, []);
  const theme = () => {
    const r = document.documentElement;
    const changer = () => { r.dataset.theme = suivant; };
    const suivant = r.dataset.theme === "dark" ? "light" : "dark";
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(changer); else changer();
    try { localStorage.setItem("theme", suivant); } catch {}
  };
  const ici = (u: string) => chemin === u || chemin.startsWith(u + "/");
  return (
    <header className="entete">
      <div className="cadre entete-ligne">
        <Link href="/" aria-label="OpenBook, accueil"><Logo className="logo" /></Link>
        <nav id="menu" className={menu ? "nav ouvert" : "nav"} aria-label="Navigation principale">
          <details ref={deroulant} className="deroulant">
            <summary className={domaines.some((d) => ici(`/${d.id}`)) ? "actif" : ""}>Domaines<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" /></svg></summary>
            <div>{domaines.map((d) => <Link key={d.id} href={`/${d.id}`} aria-current={ici(`/${d.id}`) ? "page" : undefined}><strong>{d.nom}</strong><span>{d.accroche}</span></Link>)}</div>
          </details>
          {liens.map(([u, t]) => <Link key={u} href={u} aria-current={ici(u) ? "page" : undefined}>{t}</Link>)}
        </nav>
        <div className="outils">
          <button className="icone" aria-label="Changer de thème" onClick={theme}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" /></svg>
          </button>
          <BoutonRecherche className="bouton petit loupe" label="Rechercher"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg><span>Rechercher</span></BoutonRecherche>
          <button className="icone burger" aria-label="Menu" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{menu ? <path d="M5 5l14 14M19 5 5 19" /> : <path d="M3 8h18M3 16h18" />}</svg>
          </button>
        </div>
      </div>
      <Recherche />
    </header>
  );
}

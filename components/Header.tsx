"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { domaines, nomCourt } from "@/lib/domaines";
import { Logo } from "./Logo";
import { Recherche } from "./Recherche";

const liens = [["/questions", "Questions"], ["/jargon", "Jargon"], ["/parcours", "Parcours"], ["/ressources", "Ressources"]];

export function Header() {
  const chemin = usePathname();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [chemin]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, []);
  const theme = () => {
    const r = document.documentElement;
    r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", r.dataset.theme); } catch {}
  };
  const actif = (u: string) => (chemin === u || chemin.startsWith(u + "/") ? "page" as const : undefined);
  return (
    <header className={`entete ${chemin === "/" ? "entete-vert" : ""}`}>
      <div className="cadre entete-ligne">
        <Link href="/" aria-label="OpenBook, accueil"><Logo className="logo" /></Link>
        <nav id="menu" className={menu ? "nav ouvert" : "nav"} aria-label="Navigation principale">
          {domaines.map((d) => <Link key={d.id} href={`/${d.id}`} aria-current={actif(`/${d.id}`)}>{nomCourt[d.id]}</Link>)}
          <span className="nav-sep" aria-hidden="true" />
          {liens.map(([u, t]) => <Link key={u} href={u} aria-current={actif(u)}>{t}</Link>)}
        </nav>
        <div className="outils">
          <button className="rond" aria-label="Rechercher" onClick={() => dispatchEvent(new Event("ouvrir-recherche"))}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
          </button>
          <button className="rond" aria-label="Changer de thème" onClick={theme}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" /></svg>
          </button>
          <button className="rond burger" aria-label="Menu" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{menu ? <path d="M5 5l14 14M19 5 5 19" /> : <path d="M3 7h18M3 12h18M3 17h18" />}</svg>
          </button>
        </div>
      </div>
      <Recherche />
    </header>
  );
}
